import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { User, Post, Comment } from '../types';
import { 
  User as UserIcon, BookOpen, MessageSquare, Feather, 
  MapPin, Clock, Edit2, Check, X, Calendar, ArrowUpRight 
} from 'lucide-react';
import { motion } from 'motion/react';

interface ProfilePageProps {
  currentUser: User | null;
  profileUserId: string; // the profile ID we want to inspect
  onNavigate: (page: string, params?: any) => void;
  onProfileUpdated: (updatedUser: User) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  currentUser,
  profileUserId,
  onNavigate,
  onProfileUpdated,
}) => {
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [commentHistory, setCommentHistory] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit fields state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // Are we inspecting our own profile?
  const isOwnProfile = currentUser?.id === profileUserId;

  useEffect(() => {
    loadProfileAndAssets();
  }, [profileUserId]);

  const loadProfileAndAssets = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getUserProfile(profileUserId);
      setProfileUser(data.user);
      setUserPosts(data.posts);
      setCommentHistory(data.commentsHistory);

      // Initialize inputs if editing
      setEditName(data.user.name);
      setEditBio(data.user.bio || '');
    } catch (err: any) {
      setError(err.message || 'Failed to render profile analytics.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfileChanges = async () => {
    if (!editName.trim()) {
      alert("Name field cannot be left blank.");
      return;
    }

    try {
      setSubmitLoading(true);
      setError(null);
      const updated = await api.updateProfile({ name: editName, bio: editBio });
      setProfileUser(updated);
      onProfileUpdated(updated);
      setIsEditing(false);
      // reload posts list to instantly reflect name updates
      await loadProfileAndAssets();
    } catch (err: any) {
      setError(err.message || 'Profile modification failed.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading && !profileUser) {
    return (
      <div className="max-w-3xl mx-auto py-24 text-center">
        <div className="w-8 h-8 rounded-full border-2 border-cream border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-xs font-mono text-cream-neutral">Loading profile portfolio...</p>
      </div>
    );
  }

  if (error && !profileUser) {
    return (
      <div className="max-w-3xl mx-auto py-24 px-6 text-center">
        <p className="text-sm font-bold text-cream-accent mb-2">Failed to retrieve profile portfolio</p>
        <p className="text-xs text-cream-neutral mb-6">{error}</p>
        <button
          onClick={() => onNavigate('home')}
          className="bg-cream text-cream-darker border border-cream-dark hover:bg-transparent hover:text-cream-light text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
        >
          Return to Feed
        </button>
      </div>
    );
  }

  if (!profileUser) return null;

  return (
    <div id="profile_view" className="max-w-4xl mx-auto px-6 py-10">
      
      {/* Header Profile Section */}
      <section id="profile_portfolio" className="bg-cream rounded-3xl border border-cream-dark p-6 md:p-8 shadow-md mb-8 leading-normal text-cream-darker">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
          <div className="flex items-start gap-5">
            {/* Visual Avatar */}
            <div className="w-16 h-16 rounded-2xl bg-cream-darker text-cream flex items-center justify-center font-display font-black text-2xl uppercase shadow-sm select-none">
              {profileUser.name.charAt(0)}
            </div>

            {/* Profile textual metadata */}
            <div className="text-left font-sans">
              {isEditing ? (
                <div className="space-y-3.5 mb-2 mt-1 max-w-sm">
                  <div>
                    <label className="block text-[8px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1">Full Name</label>
                    <input
                      id="profile_edit_name_field"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-cream-light hover:bg-white focus:bg-cream-light text-xs border border-cream-dark focus:border-cream-accent/50 focus:outline-none rounded-lg px-2.5 py-1.5 transition-all text-cream-darker font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1">Author biography</label>
                    <textarea
                      id="profile_edit_bio_field"
                      rows={2}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      placeholder="Brief description of your creative focus..."
                      className="w-full bg-cream-light hover:bg-white focus:bg-cream-light text-xs border border-cream-dark focus:border-cream-accent/50 focus:outline-none rounded-lg p-2.5 transition-all text-cream-darker font-semibold leading-relaxed resize-none placeholder-cream-neutral/50"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-black text-xl md:text-2xl text-cream-darker tracking-tight m-0">
                      {profileUser.name}
                    </h2>
                    <span className="px-2 py-0.5 font-mono text-[9px] font-bold rounded uppercase border bg-cream-dark border-cream-darker/20 text-cream-darker">
                      {profileUser.role}
                    </span>
                  </div>
                  <p className="text-xs text-cream-neutral mt-1 font-semibold leading-none">{profileUser.email}</p>
                  
                  <p className="text-xs text-neutral-800 mt-3 max-w-md font-medium leading-relaxed whitespace-pre-line font-serif">
                    {profileUser.bio || 'This contributor keeps their profile thoughts brief.'}
                  </p>
                </>
              )}

              <div className="flex items-center gap-4 text-[10px] font-mono text-cream-neutral font-semibold uppercase mt-4">
                <span className="flex items-center gap-1">
                  <Calendar size={12} className="shrink-0 text-cream-accent" /> Registered: {formatDate(profileUser.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Edit triggers */}
          {isOwnProfile && (
            <div className="shrink-0 pt-1">
              {isEditing ? (
                <div className="flex gap-1.5">
                  <button
                    onClick={() => { setIsEditing(false); loadProfileAndAssets(); }}
                    className="p-1 px-3 border border-cream-dark hover:bg-cream hover:bg-cream-dark/20 rounded-xl text-cream-darker text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="profile_save_btn"
                    onClick={handleSaveProfileChanges}
                    disabled={submitLoading}
                    className="p-1 px-3 bg-cream-darker hover:bg-cream-neutral text-cream text-xs font-bold rounded-xl flex items-center gap-1 transition-all cursor-pointer shadow-3xs"
                  >
                    <Check size={13} />
                    <span>Save</span>
                  </button>
                </div>
              ) : (
                <button
                  id="profile_edit_toggle_btn"
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 px-3 border border-cream-dark hover:border-cream-darker rounded-xl text-cream-neutral hover:text-cream-darker text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer hover:bg-cream-dark/20"
                >
                  <Edit2 size={12} />
                  <span>Edit Biography</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Split section: Left is posts, Right is comment logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Author Posts */}
        <div className="lg:col-span-7 bg-cream p-6 rounded-3xl border border-cream-dark shadow-sm leading-normal text-cream-darker">
          <div className="flex items-center gap-2 border-b border-cream-dark/40 pb-3 mb-4">
            <BookOpen size={15} className="text-cream-accent" />
            <h3 className="font-display font-black text-sm text-cream-darker">
              Authored Articles
            </h3>
            <span className="font-mono text-[10px] bg-cream-dark text-cream-darker font-bold rounded-full px-2.5 py-0.5 ml-1">
              {userPosts.length}
            </span>
          </div>

          <div className="space-y-4">
            {userPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => onNavigate('post-detail', { id: post.id })}
                className="group p-4 bg-cream-light/60 rounded-2xl border border-cream-dark hover:bg-cream-light/95 transition-all cursor-pointer flex gap-4"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-cream relative border border-cream-dark/40 shadow-3xs">
                  <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-102 transition-transform" referrerPolicy="no-referrer" />
                </div>

                <div className="text-left font-sans flex flex-col justify-between flex-1 truncate">
                  <div className="truncate">
                    <p className="text-[9px] font-mono font-bold text-cream-neutral uppercase tracking-widest leading-none mb-1.5">{post.category || 'Discourse'}</p>
                    <h4 className="text-xs font-black text-cream-darker group-hover:text-cream-accent transition-colors truncate m-0 leading-tight">
                      {post.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-4 text-[10px] font-mono text-cream-neutral mt-2">
                    <span className="font-medium">{formatDate(post.createdAt)}</span>
                    <span className="flex items-center gap-0.5"><MessageSquare size={10} />{post.commentsCount}</span>
                  </div>
                </div>
              </div>
            ))}

            {userPosts.length === 0 && (
              <p className="text-xs text-cream-neutral font-medium italic py-6 text-center select-none">
                No articles published under this account.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: User Comment History */}
        <div className="lg:col-span-5 bg-cream p-6 rounded-3xl border border-cream-dark shadow-sm leading-normal text-cream-darker">
          <div className="flex items-center gap-2 border-b border-cream-dark/40 pb-3 mb-4">
            <MessageSquare size={15} className="text-cream-accent" />
            <h3 className="font-display font-black text-sm text-cream-darker">
              Comments Activity History
            </h3>
            <span className="font-mono text-[10px] bg-cream-dark text-cream-darker font-bold rounded-full px-2.5 py-0.5 ml-1">
              {commentHistory.length}
            </span>
          </div>

          <div className="space-y-4">
            {commentHistory.slice(0, 10).map((comment) => (
              <div
                key={comment.id}
                onClick={() => onNavigate('post-detail', { id: comment.postId })}
                className="group/comm p-3.5 bg-cream-light/65 rounded-2xl border border-cream-dark hover:bg-cream-light/95 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[9px] font-bold font-mono text-cream-accent bg-cream-accent/20 border border-cream-accent/30 px-1.5 py-0.5 rounded uppercase tracking-wider">
                      Response Loop
                    </span>
                    <span className="text-[9px] font-mono text-cream-neutral font-bold shrink-0 flex items-center gap-0.5 hover:text-cream-darker transition-colors">
                      View article <ArrowUpRight size={10} />
                    </span>
                  </div>
                  
                  {comment.postTitle && (
                    <p className="text-[10px] font-sans text-cream-neutral font-medium truncate mb-2">
                      on article "{comment.postTitle}"
                    </p>
                  )}
                  
                  <p className="text-xs text-neutral-800 leading-relaxed font-light italic bg-cream/70 border border-cream-dark/40 rounded-xl p-2.5">
                    "{comment.content}"
                  </p>
                </div>

                <div className="text-right text-[9px] font-mono text-cream-neutral font-bold mt-2">
                  {formatDate(comment.createdAt)}
                </div>
              </div>
            ))}

            {commentHistory.length === 0 && (
              <p className="text-xs text-cream-neutral font-medium italic py-6 text-center select-none">
                No comment responses recorded.
              </p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
