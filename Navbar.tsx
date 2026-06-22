import React from 'react';
import { User } from '../types';
import { BookOpen, LogOut, LayoutDashboard, User as UserIcon, LogIn, Sparkles, Feather } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  currentPage: string;
  onNavigate: (page: string, params?: any) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  currentPage,
  onNavigate,
  onLogout,
}) => {
  return (
    <header id="nav_header" className="sticky top-0 z-50 bg-cream/95 backdrop-blur-md border-b border-cream-dark px-6 py-3.5 shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          id="nav_brand"
          onClick={() => onNavigate('home')} 
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <div className="p-2 bg-cream-darker text-cream rounded-xl transition-all duration-300 group-hover:bg-cream-neutral">
            <Feather size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-display font-black text-lg tracking-tight text-cream-darker m-0">
              Sonder<span className="text-cream-accent font-medium">.press</span>
            </h1>
            <p className="text-[9px] font-mono text-cream-neutral uppercase tracking-widest leading-none">
              Vivid Inner Lives
            </p>
          </div>
        </div>

        {/* Links & Auth Actions */}
        <nav id="nav_links" className="flex items-center gap-2 md:gap-4">
          <button
            id="nav_link_home"
            onClick={() => onNavigate('home')}
            className={`px-3 py-2 text-sm font-semibold rounded-lg transition-all ${
              currentPage === 'home' 
                ? 'bg-cream-dark/60 text-cream-darker' 
                : 'text-cream-neutral hover:text-cream-darker hover:bg-cream-dark/20'
            }`}
          >
            Home Feed
          </button>

          {currentUser ? (
            <>
              {/* Dashboard Access */}
              <button
                id="nav_link_dash"
                onClick={() => onNavigate('dashboard')}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-all ${
                  currentPage === 'dashboard' 
                    ? 'bg-cream-dark/60 text-cream-darker' 
                    : 'text-cream-neutral hover:text-cream-darker hover:bg-cream-dark/20'
                }`}
              >
                <LayoutDashboard size={16} />
                <span className="hidden sm:inline">Dashboard</span>
              </button>

              {/* Compose Button */}
              <button
                id="nav_link_compose"
                onClick={() => onNavigate('create-post')}
                className={`flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-cream bg-cream-darker hover:bg-cream-neutral rounded-lg shadow-xs transition-all cursor-pointer`}
              >
                <Feather size={14} className="stroke-[2.5]" />
                <span className="hidden sm:inline">Compose</span>
              </button>

              <div className="h-4 w-px bg-cream-dark mx-1"></div>

              {/* User Avatar Action */}
              <button
                id="nav_link_profile"
                onClick={() => onNavigate('profile', { userId: currentUser.id })}
                className={`flex items-center gap-2 pl-2 pr-3 py-1 rounded-full border border-cream-dark transition-all hover:bg-cream-light ${
                  currentPage === 'profile' ? 'bg-cream-light ring-2 ring-cream-accent/20' : 'bg-transparent'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-cream-dark flex items-center justify-center text-xs font-black text-cream-darker uppercase shadow-2xs">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-left leading-none hidden md:block">
                  <p className="text-xs font-bold text-cream-darker">{currentUser.name}</p>
                  <p className="text-[8px] font-mono font-bold text-cream-accent uppercase bg-cream-light px-1 py-0.5 rounded mt-0.5 inline-block border border-cream-dark">
                    {currentUser.role}
                  </p>
                </div>
              </button>

              <button
                id="nav_link_logout"
                onClick={onLogout}
                title="Log out"
                className="p-2 text-cream-neutral hover:text-red-600 hover:bg-red-50/20 rounded-lg transition-all"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                id="nav_link_login"
                onClick={() => onNavigate('login')}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-cream-neutral hover:text-cream-darker transition-all"
              >
                <LogIn size={15} />
                <span>Sign In</span>
              </button>
              <button
                id="nav_link_register"
                onClick={() => onNavigate('register')}
                className="px-3.5 py-2 text-sm font-bold text-cream bg-cream-darker hover:bg-cream-neutral rounded-lg transition-all"
              >
                Register
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
