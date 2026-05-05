import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authService } from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, defaultTab = 'login' }) => {
  const { login: setAuth, t } = useApp();
  const [tab, setTab] = useState<'login' | 'signup'>(defaultTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'user' | 'organizer'>('user');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (tab === 'login') {
        const { user, token } = authService.login(email, password);
        setAuth(user, token);
        onClose();
      } else {
        if (!name.trim()) throw new Error('Name is required');
        const defaultAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
        const { user, token } = authService.signup({
          name,
          email,
          password,
          role,
          avatar: defaultAvatar,
        });
        setAuth(user, token);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl p-6 shadow-2xl relative border border-slate-200 dark:border-slate-800">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          <X size={20} />
        </button>

        <div className="flex gap-4 mb-6 border-b border-slate-100 dark:border-slate-800">
          <button
            onClick={() => { setTab('login'); setError(''); }}
            className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition ${
              tab === 'login'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {t.login}
          </button>
          <button
            onClick={() => { setTab('signup'); setError(''); }}
            className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition ${
              tab === 'signup'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {t.signup}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <UserIcon size={18} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {tab === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('user')}
                  className={`py-2 px-3 text-xs font-medium border rounded-xl transition ${
                    role === 'user'
                      ? 'border-violet-600 bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Attendee / User
                </button>
                <button
                  type="button"
                  onClick={() => setRole('organizer')}
                  className={`py-2 px-3 text-xs font-medium border rounded-xl transition ${
                    role === 'organizer'
                      ? 'border-violet-600 bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Organizer
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl text-sm transition shadow-md shadow-violet-600/20"
          >
            {tab === 'login' ? t.login : t.signup}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6 leading-relaxed">
          Demo Accounts:<br />
          <span className="font-semibold text-slate-500 dark:text-slate-300">admin@eventora.com</span> / password123 (Admin)<br />
          <span className="font-semibold text-slate-500 dark:text-slate-300">org@eventora.com</span> / password123 (Organizer)
        </p>
      </div>
    </div>
  );
};
