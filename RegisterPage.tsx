import React, { useState } from 'react';
import { api } from '../api';
import { User } from '../types';
import { Mail, Lock, User as UserIcon, UserPlus, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface RegisterPageProps {
  onRegisterSuccess: (token: string, user: User) => void;
  onNavigate: (page: string, params?: any) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onRegisterSuccess, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all details.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords must match.');
      return;
    }

    try {
      setError(null);
      setLoading(true);
      const data = await api.register({
        name,
        email,
        password,
        confirmPassword,
        role
      });
      onRegisterSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Try registering with another email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="register_view" className="max-w-md mx-auto my-12 px-6">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-cream p-8 rounded-3xl border border-cream-dark shadow-md text-cream-darker"
      >
        <div className="text-center mb-6">
          <h2 className="font-display font-black text-2xl text-cream-darker tracking-tight">
            Create an Account
          </h2>
          <p className="text-xs text-cream-neutral mt-2 font-normal leading-relaxed">
            Register a profile and start publishing posts and commenting.
          </p>
        </div>

        {error && (
          <div className="bg-red-950/40 text-red-200 p-3.5 mb-6 rounded-xl border border-red-900/40 flex items-start gap-2 text-xs">
            <Lock size={14} className="shrink-0 mt-0.5 text-red-500" />
            <div>
              <p className="font-semibold text-red-300">Registration failure</p>
              <p className="font-light mt-0.5 text-red-200/90">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative flex items-center">
              <input
                id="reg_name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full bg-cream-light hover:bg-white focus:bg-cream-light text-xs border border-cream-dark focus:border-cream-accent focus:outline-none rounded-xl pl-9.5 pr-4 py-2.5 transition-all text-cream-darker font-semibold placeholder-cream-neutral/50"
              />
              <UserIcon size={14} className="absolute left-3.5 text-cream-neutral/60" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative flex items-center">
              <input
                id="reg_email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@domain.com"
                className="w-full bg-cream-light hover:bg-white focus:bg-cream-light text-xs border border-cream-dark focus:border-cream-accent focus:outline-none rounded-xl pl-9.5 pr-4 py-2.5 transition-all text-cream-darker font-semibold placeholder-cream-neutral/50"
              />
              <Mail size={14} className="absolute left-3.5 text-cream-neutral/60" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
              Selected Role
            </label>
            <select
              id="reg_role"
              value={role}
              onChange={(e) => setRole(e.target.value as 'user' | 'admin')}
              className="w-full bg-cream-light hover:bg-white focus:bg-cream-light text-xs border border-cream-dark focus:border-cream-accent focus:outline-none rounded-xl px-3.5 py-2.5 transition-all text-cream-darker font-bold cursor-pointer"
            >
              <option value="user">Standard Contributor (User Role)</option>
              <option value="admin">System Administrator (Admin Role)</option>
            </select>
            <div className="mt-1.5 flex items-start gap-1.5 p-2 bg-cream-light border border-cream-dark/60 rounded-xl">
              <Info size={11} className="text-cream-accent shrink-0 mt-0.5" />
              <p className="text-[10px] text-cream-neutral font-normal leading-snug">
                {role === 'admin' 
                  ? 'Administrator accounts possess authority to moderate and delete ANY post, comment, or user.' 
                  : 'Contributors own and manage only their authored posts and written comments.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="reg_password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-cream-light hover:bg-white focus:bg-cream-light text-xs border border-cream-dark focus:border-cream-accent focus:outline-none rounded-xl pl-9.5 pr-4 py-2.5 transition-all text-cream-darker font-semibold placeholder-cream-neutral/50"
                />
                <Lock size={14} className="absolute left-3.5 text-cream-neutral/60" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1.5">
                Confirm
              </label>
              <div className="relative flex items-center">
                <input
                  id="reg_confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-cream-light hover:bg-white focus:bg-cream-light text-xs border border-cream-dark focus:border-cream-accent focus:outline-none rounded-xl pl-9.5 pr-4 py-2.5 transition-all text-cream-darker font-semibold placeholder-cream-neutral/50"
                />
                <Lock size={14} className="absolute left-3.5 text-cream-neutral/60" />
              </div>
            </div>
          </div>

          <button
            id="register_submit_btn"
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-cream-darker hover:bg-cream-neutral text-cream font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
          >
            {loading ? (
              <div className="w-4 h-4 rounded-full border-2 border-cream border-t-transparent animate-spin" />
            ) : (
              <>
                <UserPlus size={14} />
                <span>Register Credentials</span>
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-cream-neutral mt-6 font-normal">
          Already registered?{' '}
          <span 
            onClick={() => onNavigate('login')} 
            className="text-cream-accent font-bold cursor-pointer hover:underline"
          >
            Sign In here
          </span>
        </p>
      </motion.div>
    </div>
  );
};
