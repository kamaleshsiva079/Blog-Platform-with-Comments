import { useState, useEffect } from 'react';
import { api } from './api';
import { User } from './types';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CreatePostPage } from './pages/CreatePostPage';
import { BlogDetailsPage } from './pages/BlogDetailsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ShieldCheck, Sparkles, Feather } from 'lucide-react';

export default function App() {
  // Navigation State
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [navigationParams, setNavigationParams] = useState<any>({});

  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [appReady, setAppReady] = useState<boolean>(false);

  // Restore authenticated session on mount
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('blog_token');
      if (token) {
        try {
          const user = await api.getMe();
          setCurrentUser(user);
        } catch (error) {
          console.warn("Stored JWT was expired or invalid, cleaning token local state.");
          localStorage.removeItem('blog_token');
          setCurrentUser(null);
        }
      }
      setAppReady(true);
    };

    restoreSession();
  }, []);

  const handleNavigate = (page: string, params: any = {}) => {
    setCurrentPage(page);
    setNavigationParams(params);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleLoginSuccess = (token: string, user: User) => {
    localStorage.setItem('blog_token', token);
    setCurrentUser(user);
    handleNavigate('home');
  };

  const handleRegisterSuccess = (token: string, user: User) => {
    localStorage.setItem('blog_token', token);
    setCurrentUser(user);
    handleNavigate('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('blog_token');
    setCurrentUser(null);
    handleNavigate('home');
  };

  const handleProfileUpdated = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  if (!appReady) {
    return (
      <div id="loader_splash" className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center">
        <div className="flex items-center gap-3 mb-6 animate-pulse select-none">
          <div className="p-2.2 bg-cream-darker text-cream rounded-xl">
            <Feather size={22} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-display font-black text-xl tracking-tight text-cream m-0">
              Sonder<span className="text-cream-accent font-medium">.press</span>
            </h1>
            <p className="text-[10px] font-mono text-cream-neutral uppercase tracking-widest leading-none mt-0.5">
              Secure Cloud Session...
            </p>
          </div>
        </div>
        <div className="w-16 h-0.5 bg-cream-neutral/20 overflow-hidden rounded relative">
          <div className="absolute top-0 left-0 h-full bg-cream-accent w-1/3 animate-[loadingBar_1.3s_infinite]" />
        </div>
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes loadingBar {
            0% { left: -30%; width: 30%; }
            50% { left: 40%; width: 50%; }
            100% { left: 110%; width: 10%; }
          }
        `}} />
      </div>
    );
  }

  return (
    <div id="app_container" className="min-h-screen bg-neutral-950 flex flex-col font-sans text-cream">
      
      {/* Top sticky navbar */}
      <Navbar
        currentUser={currentUser}
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      {/* Main client routing stage */}
      <div id="route_layer" className="flex-1 pb-16">
        
        {/* Route: home */}
        {currentPage === 'home' && (
          <HomePage onNavigate={handleNavigate} />
        )}

        {/* Route: login */}
        {currentPage === 'login' && (
          <LoginPage 
            onLoginSuccess={handleLoginSuccess} 
            onNavigate={handleNavigate} 
          />
        )}

        {/* Route: register */}
        {currentPage === 'register' && (
          <RegisterPage 
            onRegisterSuccess={handleRegisterSuccess} 
            onNavigate={handleNavigate} 
          />
        )}

        {/* Route: dashboard */}
        {currentPage === 'dashboard' && (
          <DashboardPage 
            currentUser={currentUser} 
            onNavigate={handleNavigate} 
          />
        )}

        {/* Route: create-post (Handles Edit mode too!) */}
        {currentPage === 'create-post' && (
          <CreatePostPage
            currentUser={currentUser}
            editPostId={navigationParams.editPostId}
            onNavigate={handleNavigate}
            onPostSuccess={() => handleNavigate('home')}
          />
        )}

        {/* Route: post-detail */}
        {currentPage === 'post-detail' && (
          <BlogDetailsPage
            currentUser={currentUser}
            postId={navigationParams.id}
            onNavigate={handleNavigate}
            onEditPostRequested={(pId) => handleNavigate('create-post', { editPostId: pId })}
            onDeleteSuccess={() => handleNavigate('home')}
          />
        )}

        {/* Route: profile */}
        {currentPage === 'profile' && (
          <ProfilePage
            currentUser={currentUser}
            profileUserId={navigationParams.userId}
            onNavigate={handleNavigate}
            onProfileUpdated={handleProfileUpdated}
          />
        )}

      </div>

      {/* Footer */}
      <footer className="border-t border-cream-dark/20 py-8 bg-neutral-950 text-center text-xs text-cream-neutral font-mono mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 font-bold uppercase tracking-widest text-[9px] text-cream-accent">
            <ShieldCheck size={12} className="text-cream-accent" />
            <span>Secure Persistent Storage Active</span>
          </div>

          <p className="font-light text-[10px]">
            &copy; 2026 Sonder Press. Full-Stack Blogging Platform. Seeded admin: <strong className="font-semibold text-cream">admin@blog.com / admin123</strong>
          </p>
        </div>
      </footer>

    </div>
  );
}
