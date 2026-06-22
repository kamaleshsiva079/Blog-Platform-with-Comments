import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { User, Comment, Post } from '../types';
import { 
  Heart, MessageSquare, ThumbsUp, ChevronLeft, Calendar, 
  Trash2, Edit3, Send, Check, X, ShieldAlert, BookOpen, Clock 
} from 'lucide-react';
import { motion } from 'motion/react';

interface BlogDetailsPageProps {
  currentUser: User | null;
  postId: string;
  onNavigate: (page: string, params?: any) => void;
  onEditPostRequested: (postId: string) => void;
  onDeleteSuccess: () => void;
}

export const BlogDetailsPage: React.FC<BlogDetailsPageProps> = ({
  currentUser,
  postId,
  onNavigate,
  onEditPostRequested,
  onDeleteSuccess,
}) => {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPostAndComments();
  }, [postId]);

  const fetchPostAndComments = async () => {
    try {
      setLoading(true);
      setError(null);
      const [fetchedPost, fetchedComments] = await Promise.all([
        api.getPost(postId),
        api.getComments(postId)
      ]);
      setPost(fetchedPost);
      setComments(fetchedComments);
    } catch (err: any) {
      setError(err.message || 'Error occurred retrieving article details.');
    } finally {
      setLoading(false);
    }
  };

  const handlePostLike = async () => {
    if (!post) return;
    try {
      const response = await api.likePost(post.id);
      setPost(prev => prev ? { ...prev, likes: response.likes } : null);
    } catch (err: any) {
      console.error('Failed to trigger post like: ', err.message);
    }
  };

  const handleDeletePost = async () => {
    if (!post) return;
    const isConfirmed = window.confirm(
      `DELETE PERMANENTLY?\nAre you completely sure you want to delete this article: "${post.title}"?\nThis wipes the article text and all comments associated with it from database file persistence.`
    );
    if (!isConfirmed) return;

    try {
      setLoading(true);
      await api.deletePost(post.id);
      onDeleteSuccess();
    } catch (err: any) {
      setError(err.message || 'Removal request failed.');
      setLoading(false);
    }
  };

  const handleAddCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !post) return;

    try {
      setCommentSubmitting(true);
      setError(null);
      const newlyAdded = await api.addComment(post.id, newCommentText);
      
      // Concat new comment and increment local UI counters
      setComments(prev => [...prev, newlyAdded]);
      setPost(prev => prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : null);
      setNewCommentText('');
    } catch (err: any) {
      setError(err.message || 'Writing comment failed.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleStartCommentEdit = (cId: string, currentContent: string) => {
    setEditingCommentId(cId);
    setEditingCommentText(currentContent);
  };

  const handleSaveCommentEdit = async (cId: string) => {
    if (!editingCommentText.trim()) return;

    try {
      const updated = await api.updateComment(cId, editingCommentText);
      setComments(prev => prev.map(c => c.id === cId ? { ...c, content: updated.content } : c));
      setEditingCommentId(null);
      setEditingCommentText('');
    } catch (err: any) {
      alert(err.message || 'Comment edit submission failed.');
    }
  };

  const handleDeleteComment = async (cId: string) => {
    const isConfirmed = window.confirm("Are you sure you want to delete this comment response?");
    if (!isConfirmed) return;

    try {
      await api.deleteComment(cId);
      setComments(prev => prev.filter(c => c.id !== cId));
      setPost(prev => prev ? { ...prev, commentsCount: Math.max(0, prev.commentsCount - 1) } : null);
    } catch (err: any) {
      alert(err.message || 'Comment deletion failed.');
    }
  };

  const getReadTime = (text: string) => {
    const words = text ? text.split(/\s+/).length : 0;
    const minutes = Math.max(1, Math.ceil(words / 225));
    return `${minutes} min read`;
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading && !post) {
    return (
      <div className="max-w-3xl mx-auto py-24 text-center">
        <div className="w-8 h-8 rounded-full border-2 border-cream border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-xs font-mono text-cream-neutral">Loading reading workspace...</p>
      </div>
    );
  }

  if (error && !post) {
    return (
      <div className="max-w-3xl mx-auto py-24 px-6 text-center">
        <ShieldAlert size={48} className="mx-auto text-cream-accent mb-4" />
        <h2 className="font-display font-medium text-lg text-cream-light">Post not found</h2>
        <p className="text-xs text-cream-dark/70 mt-2">{error}</p>
        <button
          onClick={() => onNavigate('home')}
          className="mt-6 bg-cream text-cream-darker font-bold text-xs px-5 py-2.5 rounded-xl border border-cream hover:bg-transparent hover:text-cream transition-all cursor-pointer"
        >
          Return to home feed
        </button>
      </div>
    );
  }

  if (!post) return null;

  const isPostAuthorOrAdmin = currentUser && (post.authorId === currentUser.id || currentUser.role === 'admin');

  return (
    <div id="blog_details_view" className="max-w-3xl mx-auto px-6 py-8">
      {/* Return to home feed link */}
      <button
        onClick={() => onNavigate('home')}
        className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-cream-neutral hover:text-cream transition-all mb-6 group cursor-pointer"
      >
        <ChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
        <span>Return to Feed</span>
      </button>

      {/* Main post layout */}
      <article className="bg-cream rounded-3xl border border-cream-dark overflow-hidden shadow-sm mb-10 text-cream-darker">
        {/* Banner graphic */}
        <div className="w-full h-80 bg-neutral-900 relative">
          <img
            src={post.imageUrl}
            alt={post.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-8">
            <span className="bg-cream text-cream-darker border border-cream-dark text-[10px] font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              {post.category || 'Opinion'}
            </span>
          </div>
        </div>

        {/* Article contents */}
        <div className="p-6 md:p-8">
          
          {/* Metadata row */}
          <div className="flex md:items-center justify-between flex-col md:flex-row gap-4 border-b border-cream-dark/40 pb-5 mb-6">
            <div className="flex items-center gap-3">
              <div 
                onClick={() => onNavigate('profile', { userId: post.authorId })}
                className="w-10 h-10 rounded-full bg-cream-dark border border-cream-dark flex items-center justify-center font-bold text-cream-darker uppercase cursor-pointer select-none"
              >
                {post.authorName.charAt(0)}
              </div>
              <div className="text-left leading-tight">
                <p 
                  onClick={() => onNavigate('profile', { userId: post.authorId })}
                  className="text-xs font-bold text-cream-darker hover:underline cursor-pointer"
                >
                  {post.authorName}
                </p>
                <p className="text-[10px] font-mono font-medium text-cream-neutral uppercase tracking-widest flex items-center gap-1 mt-0.5 animate-pulse">
                  <Calendar size={11} className="shrink-0" /> {formatDate(post.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-cream-neutral border-t md:border-t-0 border-cream-dark/20 pt-3 md:pt-0">
              <span className="flex items-center gap-1.5 text-cream-neutral">
                <Clock size={12} className="shrink-0 text-cream-accent" /> {getReadTime(post.content)}
              </span>

              {/* Edit / Delete actions for administrators or author */}
              {isPostAuthorOrAdmin && (
                <div className="flex items-center gap-1 text-xs">
                  <button
                    id="post_edit_shortcut_btn"
                    onClick={() => onEditPostRequested(post.id)}
                    className="p-1.5 text-cream-neutral hover:text-cream-darker hover:bg-cream-dark/40 rounded-lg transition-all"
                    title="Edit draft content"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    id="post_delete_shortcut_btn"
                    onClick={handleDeletePost}
                    className="p-1.5 text-cream-neutral hover:text-red-700 hover:bg-red-50/20 rounded-lg transition-all"
                    title="Purge post permanently"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Heading */}
          <h1 className="font-display font-black text-2xl md:text-4xl text-cream-darker tracking-tight leading-tight m-0 mb-6">
            {post.title}
          </h1>

          {/* Body content */}
          <p className="text-xs md:text-sm text-cream-neutral font-medium leading-relaxed whitespace-pre-line font-serif mb-10 text-neutral-800">
            {post.content}
          </p>

          {/* Likes & Interactions row */}
          <div className="flex items-center justify-between border-t border-b border-cream-dark/40 py-4 mb-4">
            <div className="flex items-center gap-4">
              <button
                id="post_like_trigger_btn"
                onClick={handlePostLike}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-cream-dark hover:border-cream-darker hover:bg-cream-dark/25 text-cream-neutral hover:text-cream-accent transition-all font-mono text-xs font-semibold cursor-pointer select-none"
              >
                <Heart size={14} className="fill-transparent hover:fill-red-500/10 stroke-[2]" />
                <span>Recommend ({post.likes})</span>
              </button>

              <span className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-cream-dark/20 text-cream-neutral bg-cream-light font-mono text-xs font-medium">
                <MessageSquare size={14} />
                <span>Responses ({post.commentsCount})</span>
              </span>
            </div>

            <span className="text-[10px] font-mono text-cream-neutral font-semibold uppercase tracking-widest hidden sm:inline">
              Author ID: {post.authorId.substring(0, 8)}
            </span>
          </div>
        </div>
      </article>

      {/* --- Comments responses thread --- */}
      <section id="comments_section" className="bg-cream rounded-3xl border border-cream-dark p-6 md:p-8 shadow-sm text-cream-darker">
        <h3 className="font-display font-black text-lg text-cream-darker border-b border-cream-dark/40 pb-4 mb-6 flex items-center gap-2">
          <span>Discussion Responses</span>
          <span className="font-mono text-xs bg-cream-dark/60 text-cream-darker font-bold px-2.5 py-0.5 rounded-full">{comments.length}</span>
        </h3>

        {/* Input area: Requires login */}
        {currentUser ? (
          <form onSubmit={handleAddCommentSubmit} className="mb-8 border-b border-cream-dark/30 pb-8">
            <p className="text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-2">
              Join the discourse as <strong className="text-cream-darker font-black">{currentUser.name}</strong>
            </p>
            <div className="relative">
              <textarea
                id="comment_input_box"
                rows={3}
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder="Share your thoughts or elaborate on a point raised by the author..."
                className="w-full bg-cream-light hover:bg-white focus:bg-cream-light border border-cream-dark focus:border-cream-darker focus:outline-none rounded-xl p-4 transition-all text-cream-darker font-semibold leading-relaxed resize-none placeholder-cream-neutral/50 text-xs"
              />
              <button
                id="comment_submit_btn"
                type="submit"
                disabled={commentSubmitting || !newCommentText.trim()}
                className="absolute right-3.5 bottom-3.5 bg-cream-darker hover:bg-cream-neutral text-cream font-bold text-xs px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1 select-none cursor-pointer disabled:opacity-45 shadow-3xs"
              >
                <Send size={11} />
                <span>{commentSubmitting ? 'Posting...' : 'Publish'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="mb-8 p-5 bg-cream-light border border-cream-dark rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-center sm:text-left shadow-2xs">
            <div>
              <h4 className="text-xs font-bold text-cream-darker">Sign in to participate in the thread</h4>
              <p className="text-[11px] text-cream-neutral mt-0.5 font-light">Join the conversation by registering standard contributor credentials.</p>
            </div>
            <button
              onClick={() => onNavigate('login')}
              className="px-4 py-2 bg-cream-darker hover:bg-cream-neutral text-cream font-bold text-xs rounded-lg transition-all whitespace-nowrap"
            >
              Log In Response
            </button>
          </div>
        )}

        {/* Display Comments list */}
        <div id="comments_list" className="space-y-4">
          {comments.map((comment, idx) => {
            const isEditingThisComment = editingCommentId === comment.id;
            const isCommentAuthorOrAdmin = currentUser && (comment.authorId === currentUser.id || currentUser.role === 'admin');

            return (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.05, 0.4) }}
                className="p-4 bg-cream-light/65 rounded-2xl border border-cream-dark transition-all hover:bg-cream-light/95"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span 
                      onClick={() => onNavigate('profile', { userId: comment.authorId })}
                      className="w-6 h-6 rounded-full bg-cream-dark flex items-center justify-center font-bold text-[10px] text-cream-darker uppercase cursor-pointer"
                    >
                      {comment.authorName.charAt(0)}
                    </span>
                    
                    <p 
                      onClick={() => onNavigate('profile', { userId: comment.authorId })}
                      className="text-xs font-bold text-cream-darker hover:underline cursor-pointer font-display"
                    >
                      {comment.authorName}
                    </p>
                    
                    {/* Role badge if admin user comments */}
                    {comment.authorId === 'usr_admin' && (
                      <span className="text-[8px] font-mono leading-none bg-cream-accent/20 text-cream-accent uppercase border border-cream-accent/30 font-bold px-1.5 py-0.5 rounded">
                        Admin Creator
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[9px] text-cream-neutral">
                    <span>{formatDate(comment.createdAt)}</span>
                    
                    {/* Interaction buttons */}
                    {isCommentAuthorOrAdmin && !isEditingThisComment && (
                      <div className="flex items-center gap-1 ml-1.5">
                        {/* Only comment author can edit comment! */}
                        {currentUser?.id === comment.authorId && (
                          <button
                            id={`comment_edit_btn_${comment.id}`}
                            onClick={() => handleStartCommentEdit(comment.id, comment.content)}
                            className="p-1 hover:text-cream-darker hover:bg-cream-dark/30 rounded transition-colors"
                            title="Edit response content"
                          >
                            <Edit3 size={11} />
                          </button>
                        )}
                        <button
                          id={`comment_delete_btn_${comment.id}`}
                          onClick={() => handleDeleteComment(comment.id)}
                          className="p-1 hover:text-red-700 hover:bg-red-55/10 rounded transition-colors"
                          title="Purge response"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Comment contents with inline editor */}
                {isEditingThisComment ? (
                  <div className="mt-2 space-y-2 animate-fadeIn">
                    <textarea
                      id={`comment_edit_box_${comment.id}`}
                      rows={2}
                      value={editingCommentText}
                      onChange={(e) => setEditingCommentText(e.target.value)}
                      className="w-full bg-cream-light text-xs border border-cream-dark focus:border-cream-accent focus:outline-none rounded-xl p-3 text-cream-darker font-semibold"
                    />
                    <div className="flex items-center gap-1.5 justify-end">
                      <button
                        onClick={() => { setEditingCommentId(null); setEditingCommentText(''); }}
                        className="px-2.5 py-1 bg-cream hover:bg-cream-dark text-cream-darker text-[11px] font-bold rounded-lg border border-cream-dark transition-all cursor-pointer shadow-3xs"
                      >
                        Cancel
                      </button>
                      <button
                        id={`comment_save_btn_${comment.id}`}
                        onClick={() => handleSaveCommentEdit(comment.id)}
                        className="px-2.5 py-1 bg-cream-darker hover:bg-cream-neutral text-cream text-[11px] font-bold rounded-lg shadow-2xs transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Check size={11} />
                        <span>Save Change</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-cream-neutral font-medium leading-relaxed whitespace-pre-line pl-1.5 text-neutral-800">
                    {comment.content}
                  </p>
                )}
              </motion.div>
            );
          })}

          {comments.length === 0 && (
            <p className="text-center text-xs text-cream-neutral italic py-6 select-none font-light">
              No replies published yet. Be the first to start the discussion!
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
