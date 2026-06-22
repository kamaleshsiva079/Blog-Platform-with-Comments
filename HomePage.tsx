import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Post } from '../types';
import { Search, Heart, MessageSquare, ArrowRight, BookOpen, Clock, Calendar, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface HomePageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [popularPosts, setPopularPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMainData();
  }, [selectedCategory]);

  const fetchMainData = async () => {
    try {
      setLoading(true);
      const [fetchedPosts, fetchedPopular, fetchedCats] = await Promise.all([
        api.getPosts({ 
          search: searchQuery ? searchQuery : undefined, 
          category: selectedCategory ? selectedCategory : undefined 
        }),
        api.getPopularPosts(),
        api.getCategories(),
      ]);
      setPosts(fetchedPosts);
      setPopularPosts(fetchedPopular);
      setCategories(fetchedCats);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Could not fetch posts.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMainData();
  };

  const handleLike = async (postId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent card click navigation
    try {
      const response = await api.likePost(postId);
      // update state locally
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: response.likes } : p));
      setPopularPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: response.likes } : p));
    } catch (err: any) {
      console.error("Failed to like post: ", err.message);
    }
  };

  const getReadTime = (text: string) => {
    const words = text ? text.split(/\s+/).length : 0;
    const minutes = Math.max(1, Math.ceil(words / 225));
    return `${minutes} min read`;
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div id="home_view" className="max-w-7xl mx-auto px-6 py-8">
      {/* Editorial Header Hero in warm cream paper */}
      <section id="hero_section" className="relative mb-12 rounded-3xl overflow-hidden bg-cream border border-cream-dark text-cream-darker p-8 md:p-12 shadow-sm">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cream-light via-cream to-cream-dark/10 opacity-75"></div>
        <div className="relative z-10 max-w-2xl flex flex-col items-start justify-center">
          <div className="flex items-center gap-2 bg-cream-darker text-cream rounded-full px-3.5 py-1 text-xs font-semibold mb-6 shadow-xs border border-cream-darker">
            <Sparkles size={12} className="text-cream-accent" />
            <span>Introducing Sonder.press</span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-5xl leading-tight tracking-tight mb-4 text-cream-darker">
            Where thoughtful ideas find simple structures.
          </h1>
          <p className="text-cream-neutral text-sm md:text-base mb-8 max-w-lg leading-relaxed font-light">
            Write cleanly, read unbothered, and comment with deep discourse. Select from design, minimal workflows, technology, and more.
          </p>
          <div className="flex gap-4">
            <button
              id="hero_compose_btn"
              onClick={() => onNavigate('create-post')}
              className="bg-cream-darker hover:bg-cream-neutral text-cream font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <span>Publish Article</span>
              <ArrowRight size={15} />
            </button>
            <a
              href="#writing_feed"
              className="border border-cream-dark hover:bg-cream-dark/30 text-cream-darker font-bold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center"
            >
              Start Reading
            </a>
          </div>
        </div>
      </section>

      {/* Main Grid: Left is Articles Feed, Right is Side widget */}
      <div id="writing_feed" className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
        {/* Left Side: Filter, Search, and Feed */}
        <main className="lg:col-span-8">
          
          {/* Subheading + Filters Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cream-dark/50 pb-5 mb-6">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-6 bg-cream-accent rounded-full"></span>
              <h2 className="font-display font-black text-xl text-cream-light tracking-tight">
                {selectedCategory ? `${selectedCategory} Articles` : 'All Articles'}
              </h2>
              <span className="font-mono text-xs text-cream-darker bg-cream px-2.5 py-0.5 rounded-full border border-cream-dark font-bold font-semibold shadow-2xs">
                {posts.length}
              </span>
            </div>

            {/* Category Pill Filters */}
            <div className="flex flex-wrap gap-1.5">
              <button
                id="cat_all"
                onClick={() => setSelectedCategory('')}
                className={`px-3 py-1 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                  selectedCategory === '' 
                    ? 'bg-cream text-cream-darker border-cream shadow-xs' 
                    : 'bg-transparent text-cream-dark/80 border-cream-dark/45 hover:text-cream hover:border-cream'
                }`}
              >
                All
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                    selectedCategory === cat 
                      ? 'bg-cream text-cream-darker border-cream shadow-xs' 
                      : 'bg-transparent text-cream-dark/80 border-cream-dark/45 hover:text-cream hover:border-cream'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Loader or Feed list */}
          {loading && posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-cream/10 rounded-2xl border border-dashed border-cream-dark/30">
              <div className="w-8 h-8 rounded-full border-2 border-cream border-t-transparent animate-spin mb-4" />
              <p className="text-xs font-mono text-cream-dark/70">Retrieving articles from persistent server storage...</p>
            </div>
          ) : error ? (
            <div className="p-6 bg-red-950/40 text-red-200 rounded-2xl border border-red-900/60">
              <p className="text-sm font-semibold mb-2 text-red-300">Failed to load articles</p>
              <p className="text-xs">{error}</p>
              <button 
                onClick={fetchMainData} 
                className="mt-3 px-4 py-1.5 text-xs font-semibold text-red-900 bg-red-200 hover:bg-neutral-100 rounded"
              >
                Retry Request
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-cream/5 rounded-2xl border border-dashed border-cream-dark/20 text-center px-4">
              <div className="w-12 h-12 rounded-full bg-cream/10 flex items-center justify-center text-cream-dark mb-4">
                <BookOpen size={20} />
              </div>
              <h3 className="text-sm font-bold text-cream-light">No blog posts found</h3>
              <p className="text-xs text-cream-dark/70 max-w-sm mt-1Description">
                {searchQuery ? `Your search parameters ("${searchQuery}") returned no hits.` : `No articles published under "${selectedCategory || 'this domain'}" yet.`}
              </p>
              <button
                onClick={() => { setSelectedCategory(''); setSearchQuery(''); }}
                className="mt-4 px-4 py-1.5 text-xs font-bold text-cream border border-cream-dark hover:bg-cream-dark/15 rounded-lg transition-all cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {posts.map((post, idx) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.3) }}
                  onClick={() => onNavigate('post-detail', { id: post.id })}
                  className="group relative flex flex-col gap-6 bg-cream p-5 md:p-6 rounded-3xl border border-cream-dark/65 hover:border-cream shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer text-cream-darker"
                >
                  {/* Featured Image Thumbnail - MASSIVE view on top of description */}
                  <div className="w-full h-64 sm:h-80 md:h-96 shrink-0 rounded-2xl overflow-hidden bg-cream-light relative shadow-xs border border-cream-dark/40">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.015] transition-all duration-500"
                    />
                    <span className="absolute top-4 left-4 bg-cream text-cream-darker border border-cream-dark text-[10px] font-black px-3.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      {post.category || 'Opinion'}
                    </span>
                  </div>

                  {/* Text Contents - Rendered downward gracefully below image */}
                  <div className="flex flex-col justify-between py-1 flex-1">
                    <div>
                      {/* Author row */}
                      <p className="text-[11px] font-mono font-bold text-cream-neutral flex items-center gap-2 mb-2.5 uppercase tracking-wide">
                        <span className="text-cream-darker font-black">{post.authorName}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar size={11} className="shrink-0" /> {formatDate(post.createdAt)}
                        </span>
                      </p>

                      <h3 className="font-display font-black text-xl md:text-2xl text-cream-darker group-hover:text-cream-accent transition-colors m-0 leading-tight tracking-tight mb-3">
                        {post.title}
                      </h3>

                      <p className="text-xs md:text-sm text-cream-neutral line-clamp-3 leading-relaxed mb-5 font-normal">
                        {post.content}
                      </p>
                    </div>

                    {/* Metadata indicators */}
                    <div className="flex items-center justify-between border-t border-cream-dark/30 pt-3.5 mt-2">
                      <div className="flex items-center gap-4 text-xs font-mono text-cream-neutral">
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {getReadTime(post.content)}
                        </span>
                        
                        <button
                          onClick={(e) => handleLike(post.id, e)}
                          className="flex items-center gap-1 group/like text-cream-neutral hover:text-cream-accent transition-all font-mono"
                        >
                          <Heart size={13} className="fill-transparent group-hover/like:fill-red-500/10" />
                          <span>{post.likes}</span>
                        </button>

                        <span className="flex items-center gap-1 font-mono">
                          <MessageSquare size={12} />
                          <span>{post.commentsCount}</span>
                        </span>
                      </div>

                      <div className="text-cream-darker text-xs font-bold flex items-center gap-1 group-hover:translate-x-1.5 transition-transform duration-300">
                        <span>Read perspective</span>
                        <ArrowRight size={13} className="text-cream-accent" />
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </main>

        {/* Right Side: Search and Popular Widget Panel */}
        <aside className="lg:col-span-4 flex flex-col gap-8">
          
          {/* Dynamic Search Box */}
          <div className="bg-cream p-5 rounded-3xl border border-cream-dark shadow-sm text-cream-darker">
            <h3 className="font-display font-black text-sm text-cream-darker mb-3">
              Search Content
            </h3>
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                placeholder="Search authors, title text..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-cream-light hover:bg-white focus:bg-white text-xs border border-cream-dark focus:border-cream-darker focus:outline-none rounded-xl pl-9.5 pr-4 py-2.5 transition-all text-cream-darker font-medium shadow-2xs placeholder-cream-neutral/55"
              />
              <Search size={14} className="absolute left-3.5 text-cream-neutral" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setSelectedCategory(''); }}
                  className="absolute right-3 text-[10px] font-mono leading-none bg-cream shadow-2xs hover:bg-cream-dark text-cream-darker px-1.5 py-0.5 rounded cursor-pointer"
                >
                  Clear
                </button>
              )}
            </form>
          </div>

          {/* Popular Posts list styled with luxury cream */}
          <div className="bg-cream p-5 rounded-3xl border border-cream-dark shadow-sm text-cream-darker">
            <div className="flex items-center justify-between mb-4 border-b border-cream-dark/30 pb-2">
              <h3 className="font-display font-black text-sm text-cream-darker">
                Popular Discussions
              </h3>
              <div className="w-1.5 h-1.5 bg-cream-accent rounded-full animate-ping"></div>
            </div>

            <div className="flex flex-col gap-4">
              {popularPosts.slice(0, 3).map((popPost, idx) => (
                <div
                  key={popPost.id}
                  onClick={() => onNavigate('post-detail', { id: popPost.id })}
                  className="group/pop flex items-start gap-3.5 cursor-pointer pb-3.5 last:pb-0 last:border-0 border-b border-cream-dark/20"
                >
                  {/* Visual Count */}
                  <span className="font-display font-black text-2xl text-cream-dark/65 group-hover/pop:text-cream-accent transition-colors leading-none pt-0.5 select-none shrink-0 w-6">
                    0{idx + 1}
                  </span>

                  <div>
                    <h4 className="text-xs font-bold text-cream-darker group-hover/pop:text-cream-accent transition-all leading-snug font-display line-clamp-2">
                      {popPost.title}
                    </h4>
                    
                    <div className="flex items-center gap-3 text-[10px] font-mono text-cream-neutral mt-1.5 uppercase tracking-wide">
                      <span className="font-bold text-cream-darker">{popPost.authorName}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Heart size={10} className="text-cream-accent shrink-0 fill-cream-accent/10" />
                        {popPost.likes}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {popularPosts.length === 0 && (
                <p className="text-xs text-cream-neutral text-center py-2 italic font-light">No content available.</p>
              )}
            </div>
          </div>

          {/* Technical Info Box */}
          <div className="bg-cream-dark/40 p-5 rounded-3xl border border-cream-dark text-cream-darker">
            <h4 className="font-mono text-[9px] font-black text-cream-neutral uppercase tracking-widest mb-2.5">
              System Guidelines
            </h4>
            <div className="text-[11px] text-cream-darker leading-relaxed font-normal space-y-2.5">
              <p>
                This space runs as an active full-stack showcase with an <strong className="font-bold">Express.ts</strong> server syncing to database file <strong className="font-mono bg-cream-light text-[10px] px-1 py-0.5 select-all rounded font-bold text-cream-darker border border-cream-dark/30">data/blog_db.json</strong>.
              </p>
              <p>
                Administrative overrides are granted for account <strong className="font-bold">admin@blog.com</strong> using password credentials <strong className="font-mono text-cream-accent font-black bg-cream-light px-1 py-0.5 border border-cream-dark/30 rounded">admin123</strong>.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
