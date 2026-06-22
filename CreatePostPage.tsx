import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { User, Post } from '../types';
import { Image, Heading, Tag, FileText, ChevronLeft, Save, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface CreatePostPageProps {
  currentUser: User | null;
  editPostId?: string | null; // if provided, we are editing this post!
  onNavigate: (page: string, params?: any) => void;
  onPostSuccess: () => void;
}

// Curated stock landscape graphics to let writers pick elegant templates immediately
const STOCK_BANNERS = [
  { name: 'Warm Desk workspace', url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80' },
  { name: 'Dark Monocode coding workspace', url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80' },
  { name: 'Modern Laptop minimal setup', url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80' },
  { name: 'Cosmic Sky starry abstract', url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=800&q=80' },
  { name: 'Aesthetic Desert landscape dunes', url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80' },
];

export const CreatePostPage: React.FC<CreatePostPageProps> = ({
  currentUser,
  editPostId,
  onNavigate,
  onPostSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState(STOCK_BANNERS[0].url);
  const [isCustomImg, setIsCustomImg] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isEditing = !!editPostId;

  useEffect(() => {
    if (isEditing && editPostId) {
      loadPostForEdit();
    }
  }, [editPostId]);

  const loadPostForEdit = async () => {
    try {
      setLoading(true);
      const post = await api.getPost(editPostId!);
      
      // Ownership or Admin safety check
      if (post.authorId !== currentUser?.id && currentUser?.role !== 'admin') {
        setError('Unauthorized edit attempt.');
        return;
      }

      setTitle(post.title);
      setCategory(post.category);
      setContent(post.content);
      setImageUrl(post.imageUrl);
      
      // Check if image URL matches one of our stock picks
      const isStock = STOCK_BANNERS.some(b => b.url === post.imageUrl);
      setIsCustomImg(!isStock);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve entry contents.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !category || !content) {
      setError('Title, category, and writing body are mandatory fields.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload = {
        title: title.trim(),
        category: category.trim(),
        content: content,
        imageUrl: imageUrl.trim(),
      };

      if (isEditing && editPostId) {
        await api.updatePost(editPostId, payload);
      } else {
        await api.createPost(payload);
      }

      onPostSuccess();
    } catch (err: any) {
      setError(err.message || 'Execution error during publishing.');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <FileText size={48} className="mx-auto text-cream-accent mb-4" />
        <h2 className="font-display font-black text-2xl text-cream-light">Sign in to write</h2>
        <p className="text-sm text-cream-neutral mt-2 max-w-sm mx-auto font-serif">
          Please register or sign into your profile credentials to compose and organize articles in this workspace.
        </p>
        <button
          onClick={() => onNavigate('login')}
          className="mt-6 bg-cream hover:bg-transparent text-cream-darker hover:text-cream border border-cream font-bold px-6 py-2.5 rounded-xl text-xs transition-all cursor-pointer"
        >
          Sign In Now
        </button>
      </div>
    );
  }

  return (
    <div id="create_post_view" className="max-w-4xl mx-auto px-6 py-8">
      {/* Back button link */}
      <button
        onClick={() => onNavigate('home')}
        className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-cream-neutral hover:text-cream transition-all mb-6 group cursor-pointer"
      >
        <ChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
        <span>Return to Feed</span>
      </button>

      <div className="bg-cream rounded-3xl border border-cream-dark p-6 md:p-8 shadow-md text-cream-darker">
        <div className="flex items-center gap-2 mb-6">
          <span className="w-1.5 h-6 bg-cream-accent rounded-full" />
          <h1 className="font-display font-black text-2xl text-cream-darker tracking-tight">
            {isEditing ? 'Revise Article' : 'Compose New Article'}
          </h1>
        </div>

        {error && (
          <div className="bg-red-955/50 text-red-200 p-4 mb-6 rounded-2xl border border-red-900/40 text-xs">
            <p className="font-bold mb-0.5">Execution Failed</p>
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Post Title */}
          <div>
            <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
              Article Title
            </label>
            <div className="relative flex items-center">
              <input
                id="post_field_title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="The Subtle Power of Distraction-Free Environments"
                className="w-full bg-cream-light hover:bg-cream-dark focus:bg-cream text-sm border border-cream-dark focus:border-cream-darker focus:outline-none rounded-xl pl-9.5 pr-4 py-3.5 transition-all text-cream-darker font-bold placeholder:text-cream-neutral/50"
              />
              <Heading size={14} className="absolute left-3.5 text-cream-neutral" />
            </div>
          </div>

          {/* Category & Custom Header Image selector */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category tag */}
            <div>
              <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
                Topic Category
              </label>
              <div className="relative flex items-center">
                <input
                  id="post_field_category"
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Design, Technology, Minimal, etc."
                  className="w-full bg-cream-light hover:bg-cream-dark focus:bg-cream text-xs border border-cream-dark focus:border-cream-darker focus:outline-none rounded-xl pl-9.5 pr-4 py-3 transition-all text-cream-darker font-bold placeholder:text-cream-neutral/50"
                />
                <Tag size={13} className="absolute left-3.5 text-cream-neutral" />
              </div>
            </div>

            {/* Featured Image choice handler */}
            <div>
              <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
                Featured Banner Type
              </label>
              <div className="flex gap-2 bg-cream-light border border-cream-dark p-1.5 rounded-xl">
                <button
                  type="button"
                  onClick={() => setIsCustomImg(false)}
                  className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                    !isCustomImg 
                      ? 'bg-cream text-cream-darker shadow-sm border border-cream-dark' 
                      : 'text-cream-neutral hover:text-cream-darker'
                  }`}
                >
                  Curated Stock Banners
                </button>
                <button
                  type="button"
                  onClick={() => setIsCustomImg(true)}
                  className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                    isCustomImg 
                      ? 'bg-cream text-cream-darker shadow-sm border border-cream-dark' 
                      : 'text-cream-neutral hover:text-cream-darker'
                  }`}
                >
                  Submit Photo URL
                </button>
              </div>
            </div>
          </div>

          {/* Featured Image Input details */}
          {isCustomImg ? (
            <div className="animate-fadeIn">
              <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
                Target Custom Image URL
              </label>
              <div className="relative flex items-center">
                <input
                  id="post_field_img_url"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/your-custom-selection"
                  className="w-full bg-cream-light hover:bg-cream-dark focus:bg-cream text-xs border border-cream-dark focus:border-cream-darker focus:outline-none rounded-xl pl-9.5 pr-4 py-3 transition-all text-cream-darker font-bold placeholder:text-cream-neutral/50"
                />
                <Image size={13} className="absolute left-3.5 text-cream-neutral" />
              </div>
            </div>
          ) : (
            <div className="animate-fadeIn">
              <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-2">
                Select Curated Workspace Banners
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {STOCK_BANNERS.map((banner) => (
                  <div
                    key={banner.name}
                    id={`stock_pic_${banner.name.toLowerCase().replace(/\s+/g, '_')}`}
                    onClick={() => setImageUrl(banner.url)}
                    className={`cursor-pointer rounded-xl overflow-hidden border-2 relative h-16 group/pic transition-all ${
                      imageUrl === banner.url 
                        ? 'border-cream-tint ring-2 ring-cream-tint/35' 
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img 
                      src={banner.url} 
                      alt={banner.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover/pic:scale-102 transition-transform duration-500" 
                    />
                    <div className="absolute inset-0 bg-black/35 flex items-end p-1.5">
                      <p className="text-[9px] text-white leading-tight font-sans truncate w-full font-light">{banner.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actual text body Content */}
          <div>
            <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
              Article Body Content
            </label>
            <div className="relative">
              <textarea
                id="post_field_content"
                rows={12}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start typing your article narrative here using clean formatting. Break paragraphs beautifully..."
                className="w-full bg-cream-light hover:bg-cream-dark focus:bg-cream text-xs border border-cream-dark focus:border-cream-darker focus:outline-none rounded-2xl p-5 transition-all text-cream-darker font-serif leading-relaxed resize-y min-h-60"
              />
            </div>
          </div>

          {/* Buttons row */}
          <div className="flex md:items-center justify-between flex-col md:flex-row gap-4 pt-4 border-t border-cream-dark/40 mt-8">
            <div className="flex items-center gap-1.5 bg-cream-light border border-cream-dark rounded-lg px-3 py-1 text-[10px] text-cream-neutral font-mono w-fit">
              <Sparkles size={11} className="text-cream-accent" />
              <span>Draft will save to file persistence</span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-5 py-2.5 border border-cream-dark hover:bg-cream-dark text-xs font-bold text-cream-darker rounded-xl transition-all cursor-pointer"
              >
                Cancel Draft
              </button>
              
              <button
                id="post_submit_btn"
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 bg-cream-tint hover:bg-cream hover:text-cream-darker text-cream-darker border border-transparent font-black text-xs px-6 py-2.5 rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                <Save size={13} />
                <span>
                  {loading ? 'Processing...' : isEditing ? 'Update & Save Changes' : 'Publish Article'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
