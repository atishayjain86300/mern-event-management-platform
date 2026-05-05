import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, translations, initDB, getDB, Notification } from '../services/store';

type Language = 'en' | 'es' | 'fr';
type Theme = 'light' | 'dark';

interface AppContextType {
  user: User | null;
  token: string | null;
  language: Language;
  theme: Theme;
  t: typeof translations.en;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
  setLanguage: (lang: Language) => void;
  toggleTheme: () => void;
  notifications: Notification[];
  unreadNotifCount: number;
  markNotificationsAsRead: () => void;
  refreshNotifications: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('dark');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    initDB();

    const savedUser = localStorage.getItem('eventora_auth_user');
    const savedToken = localStorage.getItem('eventora_auth_token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }

    const savedTheme = localStorage.getItem('eventora_theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else {
      document.documentElement.classList.add('dark');
    }

    const savedLang = localStorage.getItem('eventora_lang') as Language;
    if (savedLang) {
      setLanguage(savedLang);
    }
  }, []);

  const refreshNotifications = () => {
    if (!user) {
      setNotifications([]);
      return;
    }
    const allNotifs = getDB<Notification>('eventora_notifications');
    const userNotifs = allNotifs.filter(n => n.userId === user.id).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setNotifications(userNotifs);
  };

  useEffect(() => {
    refreshNotifications();

    const handleNewNotif = () => refreshNotifications();
    window.addEventListener('new_notification', handleNewNotif);
    
    return () => {
      window.removeEventListener('new_notification', handleNewNotif);
    };
  }, [user]);

  const login = (userData: User, userToken: string) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('eventora_auth_user', JSON.stringify(userData));
    localStorage.setItem('eventora_auth_token', userToken);
    refreshNotifications();
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('eventora_auth_user');
    localStorage.removeItem('eventora_auth_token');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('eventora_auth_user', JSON.stringify(updatedUser));
  };

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('eventora_lang', lang);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('eventora_theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const markNotificationsAsRead = () => {
    if (!user) return;
    const allNotifs = getDB<Notification>('eventora_notifications');
    const updated = allNotifs.map(n => n.userId === user.id ? { ...n, read: true } : n);
    localStorage.setItem('eventora_notifications', JSON.stringify(updated));
    refreshNotifications();
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;
  const t = translations[language] || translations.en;

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        language,
        theme,
        t,
        login,
        logout,
        updateUser,
        setLanguage: changeLanguage,
        toggleTheme,
        notifications,
        unreadNotifCount,
        markNotificationsAsRead,
        refreshNotifications,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
