import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { User, ActivityLog, DashboardStats } from '../types';
import { 
  FileText, MessageSquare, Users, Activity, Trash2, ShieldAlert, 
  User as UserIcon, Calendar, ArrowRight, BarChart3, Clock 
} from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardPageProps {
  currentUser: User | null;
  onNavigate: (page: string, params?: any) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ currentUser, onNavigate }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'activity'>('overview');

  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedStats = await api.getStats();
      setStats(fetchedStats);

      if (isAdmin) {
        const users = await api.getAdminUsers();
        setAdminUsers(users);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load dashboard calculations.');
    } finally {
      setLoading(false);
    }
  };

  const handlePurgeUser = async (userId: string, userName: string) => {
    const isConfirmed = window.confirm(
      `CRITICAL ACTION:\nAre you absolutely sure you want to purge user "${userName}"?\nThis deletes their profile and PURGES all associated blog posts & comments synchronously!`
    );

    if (!isConfirmed) return;

    try {
      setActionLoading(userId);
      setError(null);
      await api.deleteUserByAdmin(userId);
      // Refresh views
      await fetchDashboardData();
    } catch (err: any) {
      setError(err.message || 'purging operation failed.');
    } finally {
      setActionLoading(null);
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'post_created':
        return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'comment_created':
        return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'user_registered':
        return 'text-indigo-600 bg-indigo-50 border-indigo-100';
      case 'post_deleted':
      case 'comment_deleted':
        return 'text-rose-600 bg-rose-50 border-rose-100';
      default:
        return 'text-neutral-600 bg-neutral-50 border-neutral-100';
    }
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if(!currentUser) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <ShieldAlert size={48} className="mx-auto text-cream-accent mb-4" />
        <h2 className="font-display font-black text-2xl text-cream-light">Protected Dashboard</h2>
        <p className="text-sm text-cream-neutral mt-2 max-w-sm mx-auto">
          Please log in to explore database stats, logs, and administer content models.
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
    <div id="dashboard_view" className="max-w-7xl mx-auto px-6 py-8">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-cream-neutral font-bold mb-1">
            System Operations Panel
          </p>
          <h1 className="font-display font-black text-2xl md:text-3xl text-cream-light tracking-tight">
            Console Metrics & Activity
          </h1>
        </div>

        {/* Action controllers */}
        <div className="flex items-center gap-2">
          <button
            onClick={fetchDashboardData}
            className="px-3.5 py-1.5 border border-cream-dark bg-cream hover:bg-cream-dark text-xs font-bold text-cream-darker rounded-xl transition-all h-9 cursor-pointer"
          >
            Refresh Metrics
          </button>
          
          <button
            onClick={() => onNavigate('create-post')}
            className="flex items-center gap-1.5 bg-cream hover:border-cream border border-transparent hover:bg-transparent hover:text-cream text-cream-darker font-black text-xs px-4 py-1.5 rounded-xl transition-all h-9 cursor-pointer shadow-xs"
          >
            <FileText size={13} />
            <span>New Blog Post</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-955/50 text-red-200 p-4 mb-8 rounded-2xl border border-red-900/40 text-xs flex items-center justify-between">
          <p>{error}</p>
          <button onClick={() => setError(null)} className="font-bold underline cursor-pointer hover:text-red-300">Dismiss</button>
        </div>
      )}

      {/* Overview Stat Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        
        {/* Card 1: Posts */}
        <div className="bg-cream p-6 rounded-3xl border border-cream-dark shadow-md flex items-center justify-between text-cream-darker">
          <div>
            <p className="text-xs font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1">Total Published Posts</p>
            {loading ? (
              <div className="h-8 w-16 bg-cream-dark rounded animate-pulse mt-1" />
            ) : (
              <h2 className="text-3xl font-display font-black text-cream-darker leading-none">
                {stats?.totalPosts || 0}
              </h2>
            )}
            <p className="text-[10px] text-cream-neutral mt-2 font-normal leading-relaxed">Articles written and persisted on server</p>
          </div>
          <div className="p-4 bg-cream-dark text-cream-darker border border-cream-darker/10 rounded-2xl shrink-0">
            <FileText size={22} className="stroke-[1.8]" />
          </div>
        </div>

        {/* Card 2: Comments */}
        <div className="bg-cream p-6 rounded-3xl border border-cream-dark shadow-md flex items-center justify-between text-cream-darker">
          <div>
            <p className="text-xs font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1">Total Interactions</p>
            {loading ? (
              <div className="h-8 w-16 bg-cream-dark rounded animate-pulse mt-1" />
            ) : (
              <h2 className="text-3xl font-display font-black text-cream-darker leading-none">
                {stats?.totalComments || 0}
              </h2>
            )}
            <p className="text-[10px] text-cream-neutral mt-2 font-normal leading-relaxed">Aggregated reader responses thread-wide</p>
          </div>
          <div className="p-4 bg-cream-dark text-cream-darker border border-cream-darker/10 rounded-2xl shrink-0">
            <MessageSquare size={22} className="stroke-[1.8]" />
          </div>
        </div>

        {/* Card 3: Users database */}
        <div className="bg-cream p-6 rounded-3xl border border-cream-dark shadow-md flex items-center justify-between text-cream-darker">
          <div>
            <p className="text-xs font-mono font-bold text-cream-neutral uppercase tracking-wider mb-1">User Registrations</p>
            {loading ? (
              <div className="h-8 w-16 bg-cream-dark rounded animate-pulse mt-1" />
            ) : (
              <h2 className="text-3xl font-display font-black text-cream-darker leading-none">
                {stats?.totalUsers || 0}
              </h2>
            )}
            <p className="text-[10px] text-cream-neutral mt-2 font-normal leading-relaxed">Includes standard contributors & admins</p>
          </div>
          <div className="p-4 bg-cream-dark text-cream-darker border border-cream-darker/10 rounded-2xl shrink-0">
            <Users size={22} className="stroke-[1.8]" />
          </div>
        </div>

      </div>

      {/* Tabs list */}
      <div className="flex border-b border-cream-dark/50 mb-6 gap-6">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 text-xs font-bold font-mono tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            activeTab === 'overview' 
              ? 'border-cream text-cream' 
              : 'border-transparent text-cream-neutral hover:text-cream-light'
          }`}
        >
          General Overview
        </button>
        {isAdmin && (
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 text-xs font-bold font-mono tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'users' 
                ? 'border-cream text-cream' 
                : 'border-transparent text-cream-neutral hover:text-cream-light'
            }`}
          >
            Manage User Base ({adminUsers.length})
          </button>
        )}
        <button
          onClick={() => setActiveTab('activity')}
          className={`pb-3 text-xs font-bold font-mono tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            activeTab === 'activity' 
              ? 'border-cream text-cream' 
              : 'border-transparent text-cream-neutral hover:text-cream-light'
          }`}
        >
          Raw Logs Stream
        </button>
      </div>

      {/* TAB CONTENT: Overview Tab */}
      {activeTab === 'overview' && (
        <section id="tab_overview" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Recent Activity Mini log (2/3 width) */}
          <div className="lg:col-span-8 bg-cream p-6 rounded-3xl border border-cream-dark shadow-md text-cream-darker">
            <div className="flex items-center gap-3 border-b border-cream-dark/40 pb-4 mb-4">
              <Activity size={16} className="text-cream-accent" />
              <h3 className="font-display font-black text-sm text-cream-darker">
                Recent Operations Feed
              </h3>
            </div>

            {loading ? (
              <div className="space-y-4 py-4">
                {[1, 2, 3].map(n => (
                  <div key={n} className="h-10 bg-cream-dark rounded-xl animate-pulse" />
                ))}
              </div>
            ) : !stats || stats.recentActivity.length === 0 ? (
              <p className="text-xs text-cream-neutral italic font-light py-8 text-center">No system events logged.</p>
            ) : (
              <div className="flex flex-col gap-3 max-h-120 overflow-y-auto pr-1">
                {stats.recentActivity.slice(0, 8).map((log, idx) => (
                  <div 
                    key={log.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-cream-light/60 rounded-xl border border-cream-dark text-xs hover:bg-cream-light transition-all text-cream-darker"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-semibold border ${getActivityColor(log.type)}`}>
                        {log.type.replace('_', ' ')}
                      </span>
                      <p className="text-[11px] text-cream-neutral font-medium">
                        <strong className="font-semibold text-cream-darker">{log.userName}</strong>: {log.details}
                      </p>
                    </div>

                    <span className="text-[10px] font-mono text-cream-neutral shrink-0 flex items-center gap-1">
                      <Clock size={11} />
                      {formatDate(log.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Shortcuts / Guide (1/3 width) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-cream-dark text-cream-darker p-6 rounded-3xl shadow-md border border-cream-darker/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <BarChart3 size={150} />
              </div>
              
              <div className="relative z-10">
                <h4 className="font-display font-black text-sm mb-3 text-cream-darker">Welcome to operations</h4>
                <p className="text-cream-neutral text-[11px] font-normal leading-relaxed mb-6 font-serif">
                  Select and inspect user audit lists to manage content, reset directories, or test different user roles as either a System Admin or standard Contributor.
                </p>
                <div className="space-y-2 border-t border-cream-darker/20 pt-4 text-[10px] font-mono text-cream-neutral">
                  <div className="flex justify-between">
                    <span>Account:</span>
                    <span className="text-cream-accent font-bold">{currentUser.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Level:</span>
                    <span className="uppercase text-cream-darker font-bold">{currentUser.role}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Platform Metrics stats box */}
            <div className="bg-cream p-5 rounded-3xl border border-cream-dark text-cream-darker">
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-cream-neutral mb-3 block">
                Database Diagnostic
              </h4>
              <div className="space-y-2 text-xs text-cream-neutral font-medium mb-1">
                <div className="flex justify-between border-b border-cream-dark/30 pb-1.5">
                  <span>Engine:</span>
                  <span className="font-mono text-[10px] font-bold text-cream-darker uppercase">Express IO JSON DB</span>
                </div>
                <div className="flex justify-between border-b border-cream-dark/30 pb-1.5">
                  <span>Status:</span>
                  <span className="text-green-700 font-mono text-[10px] font-bold">● Operational</span>
                </div>
                <div className="flex justify-between">
                  <span>Persistence Path:</span>
                  <span className="font-mono text-[9px] bg-cream-light text-cream-darker px-1.5 py-0.5 rounded select-all border border-cream-dark">/data/blog_db.json</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB CONTENT: User base table (Admin only) */}
      {activeTab === 'users' && isAdmin && (
        <section id="tab_users" className="bg-cream p-6 rounded-3xl border border-cream-dark shadow-md animate-fadeIn text-cream-darker">
          <div className="flex items-center gap-2 border-b border-cream-dark/40 pb-4 mb-5">
            <Users size={16} className="text-cream-accent" />
            <h3 className="font-display font-black text-sm text-cream-darker">
              Registered Accounts Auditing Index
            </h3>
          </div>

          <p className="text-xs text-cream-neutral font-medium mb-6 leading-relaxed">
            As a System Administrator, you can view the complete database directory below. Click the <strong className="text-cream-accent">Purge</strong> action next to any user account to permanently delete their account and wipe all corresponding posts and comments they authored.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-cream-dark/45 bg-cream-light/40 text-cream-neutral font-mono uppercase text-[10px]">
                  <th className="py-3 px-4 font-bold">User Details</th>
                  <th className="py-3 px-4 font-bold">UID Path</th>
                  <th className="py-3 px-4 font-bold">Security Role</th>
                  <th className="py-3 px-4 font-bold">Registered At</th>
                  <th className="py-3 px-4 font-bold text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminUsers.map((user) => (
                  <tr key={user.id} className="border-b border-cream-dark/30 hover:bg-cream-light/30 transition-all font-medium text-cream-darker">
                    <td className="py-3.5 px-4 font-bold text-cream-darker">
                      <div>
                        <p className="font-black text-sm">{user.name}</p>
                        <p className="text-[11px] text-cream-neutral mt-0.5">{user.email}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[10px] text-cream-neutral select-all">{user.id}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 font-mono text-[9px] font-bold rounded uppercase border ${
                        user.role === 'admin' 
                           ? 'bg-cream-accent/20 text-cream-accent border-cream-accent/40' 
                           : 'bg-cream-dark border border-cream-darker/10 text-cream-darker'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-cream-neutral">{formatDate(user.createdAt)}</td>
                    <td className="py-3.5 px-4 text-right">
                      {user.id === currentUser.id ? (
                        <span className="text-[10px] font-bold text-cream-neutral italic">Active Administrator</span>
                      ) : (
                        <button
                          onClick={() => handlePurgeUser(user.id, user.name)}
                          disabled={actionLoading === user.id}
                          className="px-2.5 py-1.5 text-[11px] font-bold bg-red-950/20 text-red-500 hover:bg-red-950/40 border border-red-900/30 rounded-lg transition-all flex items-center gap-1 ml-auto cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 size={12} />
                          {actionLoading === user.id ? 'Purging...' : 'Purge Profile'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB CONTENT: Raw log audit stream */}
      {activeTab === 'activity' && (
        <section id="tab_logs" className="bg-cream p-6 rounded-3xl border border-cream-dark shadow-md text-cream-darker">
          <div className="flex items-center gap-2 border-b border-cream-dark/40 pb-4 mb-5">
            <Clock size={16} className="text-cream-accent" />
            <h3 className="font-display font-black text-sm text-cream-darker">
              Raw Audit Stream
            </h3>
          </div>

          <div className="flex flex-col gap-3">
            {stats?.recentActivity.map((log) => (
              <div 
                key={log.id}
                className="p-4 bg-cream-light/60 rounded-xl border border-cream-dark text-xs flex flex-col md:flex-row md:items-center justify-between gap-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold uppercase border ${getActivityColor(log.type)}`}>
                    {log.type.replace('_', ' ')}
                  </span>
                  
                  <span className="text-[10px] font-mono text-cream-neutral font-bold select-all">[{log.id}]</span>
                  
                  <p className="text-neutral-800">
                    User <strong className="font-black text-cream-darker">{log.userName}</strong> (ID: <span className="font-mono text-[10px] bg-cream px-1.5 py-0.5 border border-cream-dark rounded select-all">{log.userId}</span>) {log.details}
                  </p>
                </div>
                
                <span className="text-[10px] font-mono text-cream-neutral font-bold shrink-0 uppercase">
                  {formatDate(log.createdAt)}
                </span>
              </div>
            ))}
            {(!stats || stats.recentActivity.length === 0) && (
              <p className="text-center text-xs text-cream-neutral italic py-6">No operation events available.</p>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
