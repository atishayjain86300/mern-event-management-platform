import React, { useState } from 'react';
import { Search, Sun, Moon, Bell, Globe, LogOut, LayoutDashboard, Ticket, PlusSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AuthModal } from './AuthModal';

interface NavbarProps {
  onOpenDashboard: (view: 'user' | 'organizer' | 'admin') => void;
  onOpenCreateEvent: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenDashboard, onOpenCreateEvent }) => {
  const {
    user,
    logout,
    theme,
    toggleTheme,
    language,
    setLanguage,
    t,
    notifications,
    unreadNotifCount,
    markNotificationsAsRead,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory
  } = useApp();

  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const handleNotifClick = () => {
    setShowNotifMenu(!showNotifMenu);
    if (!showNotifMenu) {
      markNotificationsAsRead();
    }
  };

  const categories = ['All', 'Music', 'Tech', 'Art', 'Food', 'Business', 'Sports'];

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}>
              <span className="text-2xl font-black bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
                Eventora
              </span>
            </div>

            {/* Global Search */}
            <div className="hidden md:flex flex-1 max-w-md mx-8 relative">
              <Search size={18} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-800 dark:text-white focus:outline-none focus:border-violet-500 focus:bg-white dark:focus:bg-slate-900 transition"
              />
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                title={t.darkMode}
              >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
              </button>

              {/* Language Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowLangMenu(!showLangMenu)}
                  className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition flex items-center gap-1"
                >
                  <Globe size={20} />
                  <span className="text-xs font-bold uppercase">{language}</span>
                </button>
                {showLangMenu && (
                  <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl z-50">
                    {(['en', 'es', 'fr'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => { setLanguage(lang); setShowLangMenu(false); }}
                        className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition ${
                          language === lang ? 'text-violet-600' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {lang === 'en' ? 'English' : lang === 'es' ? 'Español' : 'Français'}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Authenticated Controls */}
              {user ? (
                <>
                  {/* Notifications */}
                  <div className="relative">
                    <button
                      onClick={handleNotifClick}
                      className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition relative"
                    >
                      <Bell size={20} />
                      {unreadNotifCount > 0 && (
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
                      )}
                      {unreadNotifCount > 0 && (
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full" />
                      )}
                    </button>
                    {showNotifMenu && (
                      <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl z-50">
                        <div className="p-3 font-semibold text-sm border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                          Notifications
                        </div>
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-xs text-slate-400">No notifications yet.</div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              className={`p-3 text-xs border-b border-slate-50 dark:border-slate-800/50 last:border-0 ${
                                !n.read ? 'bg-violet-50/40 dark:bg-violet-950/20' : ''
                              }`}
                            >
                              <p className="text-slate-700 dark:text-slate-300">{n.message}</p>
                              <span className="text-[10px] text-slate-400 block mt-1">
                                {new Date(n.createdAt).toLocaleTimeString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  {/* Dynamic Action Button */}
                  {user.role === 'organizer' && (
                    <button
                      onClick={onOpenCreateEvent}
                      className="hidden sm:flex items-center gap-1 px-3 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold rounded-xl transition"
                    >
                      <PlusSquare size={16} />
                      {t.createEvent}
                    </button>
                  )}

                  {/* Profile Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                      />
                    </button>
                    {showUserMenu && (
                      <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl z-50 py-1">
                        <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
                          <p className="text-[10px] text-slate-400 truncate uppercase tracking-wider font-bold">{user.role}</p>
                          <p className="text-xs font-bold text-green-600 dark:text-green-400 mt-1">Bal: ${user.balance.toFixed(2)}</p>
                        </div>

                        <button
                          onClick={() => { onOpenDashboard('user'); setShowUserMenu(false); }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                        >
                          <Ticket size={16} />
                          {t.myTickets}
                        </button>

                        {(user.role === 'organizer' || user.role === 'admin') && (
                          <button
                            onClick={() => { onOpenDashboard(user.role); setShowUserMenu(false); }}
                            className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                          >
                            <LayoutDashboard size={16} />
                            {user.role === 'admin' ? t.adminPanel : t.dashboard}
                          </button>
                        )}

                        <button
                          onClick={() => { logout(); setShowUserMenu(false); }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition border-t border-slate-100 dark:border-slate-800"
                        >
                          <LogOut size={16} />
                          {t.logout}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setAuthTab('login'); setAuthOpen(true); }}
                    className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-violet-600 transition"
                  >
                    {t.login}
                  </button>
                  <button
                    onClick={() => { setAuthTab('signup'); setAuthOpen(true); }}
                    className="px-3.5 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold rounded-xl transition shadow-sm shadow-violet-600/30"
                  >
                    {t.signup}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sub-Navbar Categories */}
          <div className="flex gap-4 overflow-x-auto pb-2 -mb-2 mt-1 border-t border-slate-100 dark:border-slate-800/40">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-semibold py-2 px-3 whitespace-nowrap transition-all duration-200 border-b-2 ${
                  selectedCategory === cat
                    ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {cat === 'All' ? t.all : cat}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Global Search Bar for Mobile */}
      <div className="md:hidden p-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none"
          />
        </div>
      </div>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} defaultTab={authTab} />
    </>
  );
};
