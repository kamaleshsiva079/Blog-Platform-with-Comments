import React, { useState } from 'react';
import { api } from '../api';
import { User } from '../types';
import { Mail, Lock, LogIn, ShieldAlert, Sparkles, User as UserIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginPageProps {
  onLoginSuccess: (token: string, user: User) => void;
  onNavigate: (page: string, params?: any) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all details.');
      return;
    }

    try {
      setError(null);
      setLoading(true);
      const data = await api.login({ email, password });
      onLoginSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  // 1-Click login helper for developers
  const handleQuickLogin = (role: 'admin' | 'writer') => {
    if (role === 'admin') {
      setEmail('admin@blog.com');
      setPassword('admin123');
    } else {
      setEmail('writer@blog.com');
      setPassword('writer123');
    }
  };

  return (
    <div id="login_view" className="max-w-md mx-auto my-16 px-6">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-cream p-8 rounded-3xl border border-cream-dark shadow-md text-cream-darker"
      >
        <div className="text-center mb-8">
          <h2 className="font-display font-black text-2xl text-cream-darker tracking-tight">
            Sign In to Sonder
          </h2>
          <p className="text-xs text-cream-neutral mt-2 font-normal leading-relaxed">
            Enter your credentials to publish posts and participate in comments thread.
          </p>
        </div>

        {error && (
          <div className="bg-red-950/40 text-red-200 p-3.5 mb-6 rounded-xl border border-red-900/40 flex items-start gap-2 text-xs">
            <Lock size={14} className="shrink-0 mt-0.5 text-red-400" />
            <div>
              <p className="font-semibold text-red-300">Authentication failure</p>
              <p className="font-light mt-0.5 text-red-200/90">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative flex items-center">
              <input
                id="login_email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full bg-cream-light hover:bg-white focus:bg-cream-light text-xs border border-cream-dark focus:border-cream-accent focus:outline-none rounded-xl pl-9.5 pr-4 py-2.5 transition-all text-cream-darker font-semibold placeholder-cream-neutral/50"
              />
              <Mail size={14} className="absolute left-3.5 text-cream-neutral/60" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="login_password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-cream-light hover:bg-white focus:bg-cream-light text-xs border border-cream-dark focus:border-cream-accent focus:outline-none rounded-xl pl-9.5 pr-4 py-2.5 transition-all text-cream-darker font-semibold placeholder-cream-neutral/50"
              />
              <Lock size={14} className="absolute left-3.5 text-cream-neutral/60" />
            </div>
          </div>

          <button
            id="login_submit_btn"
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-cream-darker hover:bg-cream-neutral text-cream font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
          >
            {loading ? (
              <div className="w-4 h-4 rounded-full border-2 border-cream border-t-transparent animate-spin" />
            ) : (
              <>
                <LogIn size={14} />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        {/* Diagnostic Preset Accounts */}
        <div className="mt-8 border-t border-cream-dark/40 pt-6">
          <div className="flex items-center gap-1.5 mb-3 text-cream-accent animate-pulse">
            <Sparkles size={11} className="stroke-[2.5]" />
            <h4 className="text-[10px] font-mono font-black uppercase tracking-widest">
              Diagnostic Account Presets
            </h4>
          </div>
          <p className="text-[11px] text-cream-neutral font-light mb-4 leading-relaxed">
            Skip writing dynamic registration forms during review. Choose a seeded server profile to sign in instantly:
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="preset_admin"
              type="button"
              onClick={() => handleQuickLogin('admin')}
              className="flex items-center gap-1.5 justify-center py-2 border border-cream-dark hover:border-cream-darker rounded-xl bg-cream-light text-[11px] px-2.5 text-cream-darker transition-all font-bold hover:bg-cream-dark/35 cursor-pointer shadow-3xs"
            >
              <ShieldAlert size={12} className="text-cream-accent" />
              <span>Admin Profile</span>
            </button>
            <button
              id="preset_writer"
              type="button"
              onClick={() => handleQuickLogin('writer')}
              className="flex items-center gap-1.5 justify-center py-2 border border-cream-dark hover:border-cream-darker rounded-xl bg-cream-light text-[11px] px-2.5 text-cream-darker transition-all font-bold hover:bg-cream-dark/35 cursor-pointer shadow-3xs"
            >
              <UserIcon size={12} className="text-blue-650" />
              <span>Standard User</span>
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-cream-neutral mt-6 font-normal">
          Don't have an account?{' '}
          <span 
            onClick={() => onNavigate('register')} 
            className="text-cream-accent font-bold cursor-pointer hover:underline"
          >
            Register here
          </span>
        </p>
      </motion.div>
    </div>
  );
};
