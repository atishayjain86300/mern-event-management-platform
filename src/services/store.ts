// Eventora Local Database & Full-Stack Simulation Store

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'user' | 'organizer' | 'admin';
  avatar: string;
  balance: number;
  wishlist: string[]; // eventIds
  isBlocked: boolean;
  createdAt: string;
}

export interface EventComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: string;
}

export interface EventRating {
  id: string;
  userId: string;
  rating: number; // 1-5
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  createdAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: 'Music' | 'Tech' | 'Art' | 'Food' | 'Business' | 'Sports' | 'Other';
  date: string;
  time: string;
  venue: string;
  organizerId: string;
  organizerName: string;
  price: number;
  capacity: number;
  ticketsSold: number;
  image: string;
  status: 'pending' | 'approved' | 'rejected';
  comments: EventComment[];
  ratings: EventRating[];
  announcements: Announcement[];
  isFeatured?: boolean;
}

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  ticketCount: number;
  totalPaid: number;
  qrCode: string;
  status: 'active' | 'cancelled';
  purchaseDate: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface Report {
  id: string;
  reportedBy: string;
  targetId: string;
  targetType: 'event' | 'comment';
  reason: string;
  status: 'pending' | 'resolved';
  createdAt: string;
}

// Multi-language dictionary
export const translations = {
  en: {
    welcome: 'Welcome to Eventora',
    discover: 'Discover extraordinary events near you',
    searchPlaceholder: 'Search events, venues, organizers...',
    categories: 'Categories',
    all: 'All',
    login: 'Login',
    signup: 'Sign Up',
    logout: 'Log Out',
    myTickets: 'My Tickets',
    dashboard: 'Dashboard',
    profile: 'Profile',
    createEvent: 'Create Event',
    bookNow: 'Book Now',
    price: 'Price',
    free: 'Free',
    featured: 'Featured Events',
    darkMode: 'Dark Mode',
    language: 'Language',
    reviews: 'Reviews',
    comments: 'Comments',
    wishlist: 'Wishlist',
    adminPanel: 'Admin Panel',
    buyTicket: 'Buy Tickets',
    addToWishlist: 'Add to Wishlist',
    success: 'Success',
    error: 'Error',
    manageEvents: 'Manage Events',
    sales: 'Sales Tracking',
    announcements: 'Announcements',
  },
  es: {
    welcome: 'Bienvenido a Eventora',
    discover: 'Descubre eventos extraordinarios cerca de ti',
    searchPlaceholder: 'Buscar eventos, lugares, organizadores...',
    categories: 'Categorías',
    all: 'Todo',
    login: 'Iniciar sesión',
    signup: 'Registrarse',
    logout: 'Cerrar sesión',
    myTickets: 'Mis Entradas',
    dashboard: 'Panel',
    profile: 'Perfil',
    createEvent: 'Crear Evento',
    bookNow: 'Reservar ahora',
    price: 'Precio',
    free: 'Gratis',
    featured: 'Eventos destacados',
    darkMode: 'Modo oscuro',
    language: 'Idioma',
    reviews: 'Reseñas',
    comments: 'Comentarios',
    wishlist: 'Favoritos',
    adminPanel: 'Panel Admin',
    buyTicket: 'Comprar Entradas',
    addToWishlist: 'Guardar en Favoritos',
    success: 'Éxito',
    error: 'Error',
    manageEvents: 'Gestionar Eventos',
    sales: 'Seguimiento de Ventas',
    announcements: 'Anuncios',
  },
  fr: {
    welcome: 'Bienvenue sur Eventora',
    discover: 'Découvrez des événements extraordinaires',
    searchPlaceholder: 'Rechercher des événements, lieux...',
    categories: 'Catégories',
    all: 'Tous',
    login: 'Connexion',
    signup: 'Inscription',
    logout: 'Déconnexion',
    myTickets: 'Mes Billets',
    dashboard: 'Tableau de bord',
    profile: 'Profil',
    createEvent: 'Créer un Événement',
    bookNow: 'Réserver',
    price: 'Prix',
    free: 'Gratuit',
    featured: 'Événements Vedettes',
    darkMode: 'Mode Sombre',
    language: 'Langue',
    reviews: 'Avis',
    comments: 'Commentaires',
    wishlist: 'Favoris',
    adminPanel: 'Admin',
    buyTicket: 'Acheter',
    addToWishlist: 'Ajouter aux favoris',
    success: 'Succès',
    error: 'Erreur',
    manageEvents: 'Gérer les Événements',
    sales: 'Suivi des Ventes',
    announcements: 'Annonces',
  }
};

const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    name: 'Admin User',
    email: 'admin@eventora.com',
    password: 'password123',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60',
    balance: 500,
    wishlist: [],
    isBlocked: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'u2',
    name: 'John Organizer',
    email: 'org@eventora.com',
    password: 'password123',
    role: 'organizer',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=60',
    balance: 1200,
    wishlist: [],
    isBlocked: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'u3',
    name: 'Sarah User',
    email: 'user@eventora.com',
    password: 'password123',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=60',
    balance: 300,
    wishlist: [],
    isBlocked: false,
    createdAt: new Date().toISOString()
  }
];

const INITIAL_EVENTS: EventItem[] = [
  {
    id: 'e1',
    title: 'Glow Music Festival 2026',
    description: 'Experience the ultimate electronic music experience with world-class DJs, visual arts, and neon light shows. An unforgettable evening of sound and color!',
    category: 'Music',
    date: '2026-06-15',
    time: '20:00',
    venue: 'Sunset Arena, Los Angeles',
    organizerId: 'u2',
    organizerName: 'John Organizer',
    price: 89.99,
    capacity: 500,
    ticketsSold: 124,
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=60',
    status: 'approved',
    comments: [
      { id: 'c1', userId: 'u3', userName: 'Sarah User', userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=60', text: 'Can\'t wait for this festival! Last year was amazing.', createdAt: '2026-01-10T12:00:00.000Z' }
    ],
    ratings: [{ id: 'r1', userId: 'u3', rating: 5, createdAt: '2026-01-10T12:00:00.000Z' }],
    announcements: [
      { id: 'a1', title: 'Lineup Update', message: 'Special Guest DJ Spark will be performing!', createdAt: '2026-01-12T10:00:00.000Z' }
    ],
    isFeatured: true
  },
  {
    id: 'e2',
    title: 'Tech Frontiers Expo',
    description: 'Explore cutting-edge advancements in AI, robotics, biotechnology, and quantum computing. Network with global tech visionaries and startup founders.',
    category: 'Tech',
    date: '2026-04-22',
    time: '09:00',
    venue: 'Convention Center, San Francisco',
    organizerId: 'u2',
    organizerName: 'John Organizer',
    price: 49.99,
    capacity: 300,
    ticketsSold: 88,
    image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&auto=format&fit=crop&q=60',
    status: 'approved',
    comments: [],
    ratings: [],
    announcements: [],
    isFeatured: true
  },
  {
    id: 'e3',
    title: 'Gourmet Food & Wine Fair',
    description: 'Taste the finest culinary delights from Michelin star chefs paired with award-winning wines from exclusive vineyards around the world.',
    category: 'Food',
    date: '2026-05-02',
    time: '13:00',
    venue: 'Botanical Gardens, New York',
    organizerId: 'u2',
    organizerName: 'John Organizer',
    price: 35.00,
    capacity: 200,
    ticketsSold: 45,
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=60',
    status: 'approved',
    comments: [],
    ratings: [],
    announcements: []
  },
  {
    id: 'e4',
    title: 'Modern Art Showcase',
    description: 'View breathtaking works of modern sculpture, digital art, and abstract expressionism from contemporary independent artists.',
    category: 'Art',
    date: '2026-07-10',
    time: '10:00',
    venue: 'Downtown Art Museum',
    organizerId: 'u2',
    organizerName: 'John Organizer',
    price: 0,
    capacity: 150,
    ticketsSold: 30,
    image: 'https://images.unsplash.com/photo-1460661419201-fd4cecea8f82?w=800&auto=format&fit=crop&q=60',
    status: 'pending',
    comments: [],
    ratings: [],
    announcements: []
  }
];

// Initialize DB in LocalStorage
export const initDB = () => {
  if (!localStorage.getItem('eventora_users')) {
    localStorage.setItem('eventora_users', JSON.stringify(INITIAL_USERS));
  }
  if (!localStorage.getItem('eventora_events')) {
    localStorage.setItem('eventora_events', JSON.stringify(INITIAL_EVENTS));
  }
  if (!localStorage.getItem('eventora_registrations')) {
    localStorage.setItem('eventora_registrations', JSON.stringify([]));
  }
  if (!localStorage.getItem('eventora_notifications')) {
    localStorage.setItem('eventora_notifications', JSON.stringify([]));
  }
  if (!localStorage.getItem('eventora_reports')) {
    localStorage.setItem('eventora_reports', JSON.stringify([]));
  }
};

// Database Getter/Setter Helpers
export const getDB = <T>(key: string): T[] => {
  initDB();
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

export const setDB = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const createNotification = (userId: string, message: string, type: Notification['type'] = 'info') => {
  const notifications = getDB<Notification>('eventora_notifications');
  const newNotif: Notification = {
    id: 'n_' + Date.now() + Math.random().toString(36).substr(2, 4),
    userId,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString()
  };
  notifications.push(newNotif);
  setDB('eventora_notifications', notifications);

  // Dispatch a simulated real-time event for updates
  window.dispatchEvent(new CustomEvent('new_notification', { detail: newNotif }));
};
