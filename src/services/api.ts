import { getDB, setDB, User, EventItem, Registration, Report, createNotification } from './store';

// Helper for unique IDs
const uuid = () => 'id_' + Math.random().toString(36).substr(2, 9);

// Auth Services
export const authService = {
  login: (email: string, password: string): { user: User; token: string } => {
    const users = getDB<User>('eventora_users');
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) throw new Error('Invalid email or password');
    if (user.isBlocked) throw new Error('Your account has been blocked by admin');
    
    const token = `fake-jwt-token-for-${user.id}`;
    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword as User, token };
  },

  signup: (userData: Omit<User, 'id' | 'balance' | 'wishlist' | 'isBlocked' | 'createdAt'>): { user: User; token: string } => {
    const users = getDB<User>('eventora_users');
    if (users.find(u => u.email === userData.email)) throw new Error('Email already registered');

    const newUser: User = {
      ...userData,
      id: uuid(),
      balance: 1000, // starting balance for mock checkout
      wishlist: [],
      isBlocked: false,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    setDB('eventora_users', users);

    const token = `fake-jwt-token-for-${newUser.id}`;
    return { user: newUser, token };
  },

  updateProfile: (userId: string, data: Partial<User>): User => {
    const users = getDB<User>('eventora_users');
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) throw new Error('User not found');
    
    users[index] = { ...users[index], ...data };
    setDB('eventora_users', users);
    return users[index];
  },

  getUsers: (): User[] => getDB<User>('eventora_users'),

  toggleBlockUser: (userId: string): User => {
    const users = getDB<User>('eventora_users');
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) throw new Error('User not found');
    
    users[index].isBlocked = !users[index].isBlocked;
    setDB('eventora_users', users);
    return users[index];
  }
};

// Event Services
export const eventService = {
  getAll: (): EventItem[] => {
    return getDB<EventItem>('eventora_events');
  },

  getApproved: (): EventItem[] => {
    return getDB<EventItem>('eventora_events').filter(e => e.status === 'approved');
  },

  getById: (id: string): EventItem => {
    const event = getDB<EventItem>('eventora_events').find(e => e.id === id);
    if (!event) throw new Error('Event not found');
    return event;
  },

  create: (organizer: User, eventData: Omit<EventItem, 'id' | 'organizerId' | 'organizerName' | 'ticketsSold' | 'status' | 'comments' | 'ratings' | 'announcements'>): EventItem => {
    const events = getDB<EventItem>('eventora_events');
    const newEvent: EventItem = {
      ...eventData,
      id: uuid(),
      organizerId: organizer.id,
      organizerName: organizer.name,
      ticketsSold: 0,
      status: organizer.role === 'admin' ? 'approved' : 'pending',
      comments: [],
      ratings: [],
      announcements: []
    };
    events.push(newEvent);
    setDB('eventora_events', events);
    
    // Notify admin
    const admins = getDB<User>('eventora_users').filter(u => u.role === 'admin');
    admins.forEach(admin => {
      createNotification(admin.id, `New event submission: "${newEvent.title}" awaits approval.`, 'info');
    });

    return newEvent;
  },

  updateStatus: (eventId: string, status: 'approved' | 'rejected'): EventItem => {
    const events = getDB<EventItem>('eventora_events');
    const index = events.findIndex(e => e.id === eventId);
    if (index === -1) throw new Error('Event not found');
    
    events[index].status = status;
    setDB('eventora_events', events);

    // Notify organizer
    createNotification(
      events[index].organizerId, 
      `Your event "${events[index].title}" has been ${status}.`,
      status === 'approved' ? 'success' : 'error'
    );

    return events[index];
  },

  addComment: (eventId: string, user: User, text: string): EventItem => {
    const events = getDB<EventItem>('eventora_events');
    const index = events.findIndex(e => e.id === eventId);
    if (index === -1) throw new Error('Event not found');

    const newComment = {
      id: uuid(),
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      text,
      createdAt: new Date().toISOString()
    };
    
    events[index].comments.push(newComment);
    setDB('eventora_events', events);
    return events[index];
  },

  addRating: (eventId: string, userId: string, rating: number): EventItem => {
    const events = getDB<EventItem>('eventora_events');
    const index = events.findIndex(e => e.id === eventId);
    if (index === -1) throw new Error('Event not found');

    const existingRatingIndex = events[index].ratings.findIndex(r => r.userId === userId);
    if (existingRatingIndex > -1) {
      events[index].ratings[existingRatingIndex].rating = rating;
    } else {
      events[index].ratings.push({ id: uuid(), userId, rating, createdAt: new Date().toISOString() });
    }

    setDB('eventora_events', events);
    return events[index];
  },

  addAnnouncement: (eventId: string, title: string, message: string): EventItem => {
    const events = getDB<EventItem>('eventora_events');
    const index = events.findIndex(e => e.id === eventId);
    if (index === -1) throw new Error('Event not found');

    const newAnnouncement = {
      id: uuid(),
      title,
      message,
      createdAt: new Date().toISOString()
    };
    
    events[index].announcements.push(newAnnouncement);
    setDB('eventora_events', events);

    // Notify all registered attendees
    const registrations = getDB<Registration>('eventora_registrations').filter(r => r.eventId === eventId);
    registrations.forEach(reg => {
      createNotification(reg.userId, `Announcement for ${events[index].title}: ${title}`, 'warning');
    });

    return events[index];
  }
};

// Ticket Services
export const ticketService = {
  bookTicket: (userId: string, eventId: string, count: number): { registration: Registration; updatedUser: User } => {
    const users = getDB<User>('eventora_users');
    const events = getDB<EventItem>('eventora_events');
    const registrations = getDB<Registration>('eventora_registrations');

    const userIndex = users.findIndex(u => u.id === userId);
    const eventIndex = events.findIndex(e => e.id === eventId);

    if (userIndex === -1) throw new Error('User not found');
    if (eventIndex === -1) throw new Error('Event not found');

    const event = events[eventIndex];
    const user = users[userIndex];

    if (event.ticketsSold + count > event.capacity) throw new Error('Not enough tickets available');
    
    const totalCost = event.price * count;
    if (user.balance < totalCost) throw new Error('Insufficient funds. Top up your balance to book.');

    // Deduct balance
    users[userIndex].balance -= totalCost;
    event.ticketsSold += count;

    // Create Registration
    const newReg: Registration = {
      id: 'reg_' + Date.now() + Math.random().toString(36).substr(2, 4),
      userId,
      eventId,
      ticketCount: count,
      totalPaid: totalCost,
      qrCode: `EVENTORA-TICKET-${eventId}-${userId}-${Date.now()}`,
      status: 'active',
      purchaseDate: new Date().toISOString()
    };

    registrations.push(newReg);

    setDB('eventora_users', users);
    setDB('eventora_events', events);
    setDB('eventora_registrations', registrations);

    createNotification(userId, `Successfully booked ${count} ticket(s) for "${event.title}"!`, 'success');
    
    // Payout simulated for Organizer
    const orgIndex = users.findIndex(u => u.id === event.organizerId);
    if (orgIndex !== -1) {
      users[orgIndex].balance += totalCost;
      setDB('eventora_users', users);
      createNotification(event.organizerId, `You sold ${count} ticket(s) for "${event.title}"! Revenue: $${totalCost.toFixed(2)}`, 'success');
    }

    return { registration: newReg, updatedUser: users[userIndex] };
  },

  getUserRegistrations: (userId: string): (Registration & { event: EventItem })[] => {
    const registrations = getDB<Registration>('eventora_registrations').filter(r => r.userId === userId);
    const events = getDB<EventItem>('eventora_events');

    return registrations.map(reg => {
      const event = events.find(e => e.id === reg.eventId) || {
        id: reg.eventId,
        title: 'Deleted Event',
        description: '',
        category: 'Other',
        date: '',
        time: '',
        venue: '',
        organizerId: '',
        organizerName: '',
        price: 0,
        capacity: 0,
        ticketsSold: 0,
        image: '',
        status: 'rejected',
        comments: [],
        ratings: [],
        announcements: []
      } as EventItem;
      return { ...reg, event };
    });
  },

  cancelBooking: (registrationId: string): { updatedUser: User } => {
    const registrations = getDB<Registration>('eventora_registrations');
    const users = getDB<User>('eventora_users');
    const events = getDB<EventItem>('eventora_events');

    const regIndex = registrations.findIndex(r => r.id === registrationId);
    if (regIndex === -1) throw new Error('Registration not found');

    const reg = registrations[regIndex];
    if (reg.status === 'cancelled') throw new Error('Already cancelled');

    const userIndex = users.findIndex(u => u.id === reg.userId);
    const eventIndex = events.findIndex(e => e.id === reg.eventId);

    if (userIndex !== -1) {
      // Refund user
      users[userIndex].balance += reg.totalPaid;
    }

    if (eventIndex !== -1) {
      events[eventIndex].ticketsSold = Math.max(0, events[eventIndex].ticketsSold - reg.ticketCount);
    }

    registrations[regIndex].status = 'cancelled';

    setDB('eventora_registrations', registrations);
    setDB('eventora_users', users);
    setDB('eventora_events', events);

    if (userIndex !== -1) {
      createNotification(reg.userId, `Booking cancelled. Refund of $${reg.totalPaid.toFixed(2)} added to your balance.`, 'warning');
      return { updatedUser: users[userIndex] };
    }

    throw new Error('User context lost during cancellation');
  }
};

// Wishlist
export const wishlistService = {
  toggle: (userId: string, eventId: string): string[] => {
    const users = getDB<User>('eventora_users');
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) throw new Error('User not found');

    const wishlist = users[index].wishlist || [];
    const wishlistIndex = wishlist.indexOf(eventId);
    
    if (wishlistIndex > -1) {
      wishlist.splice(wishlistIndex, 1);
    } else {
      wishlist.push(eventId);
    }

    users[index].wishlist = wishlist;
    setDB('eventora_users', users);
    return wishlist;
  }
};

// Report content
export const reportService = {
  create: (userId: string, targetId: string, targetType: 'event' | 'comment', reason: string): Report => {
    const reports = getDB<Report>('eventora_reports');
    const newReport: Report = {
      id: uuid(),
      reportedBy: userId,
      targetId,
      targetType,
      reason,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    reports.push(newReport);
    setDB('eventora_reports', reports);
    return newReport;
  },
  getAll: (): Report[] => getDB<Report>('eventora_reports'),
  resolve: (reportId: string): void => {
    const reports = getDB<Report>('eventora_reports');
    const index = reports.findIndex(r => r.id === reportId);
    if (index !== -1) {
      reports[index].status = 'resolved';
      setDB('eventora_reports', reports);
    }
  }
};

// AI Assistant Response Handler
export const getAIBotResponse = (query: string): string => {
  const q = query.toLowerCase();
  const events = eventService.getApproved();

  if (q.includes('recommend') || q.includes('suggest') || q.includes('what should i')) {
    const matched = events.slice(0, 2);
    if (matched.length === 0) return "I don't see any upcoming events currently, but check back soon!";
    return `Based on user interests, I highly recommend checking out "${matched[0].title}" on ${matched[0].date}. If you're a fan of ${matched[0].category}, you will love it! Also look at "${matched[1].title}".`;
  }
  
  if (q.includes('music') || q.includes('concert')) {
    const musicEvents = events.filter(e => e.category === 'Music');
    if (musicEvents.length === 0) return "We don't have any music events approved right now.";
    return `We have the following music events coming up: ${musicEvents.map(e => `"${e.title}"`).join(', ')}. Which one sparks your interest?`;
  }

  if (q.includes('tech') || q.includes('ai') || q.includes('robot')) {
    const techEvents = events.filter(e => e.category === 'Tech');
    if (techEvents.length === 0) return "We don't have any tech events right now.";
    return `Here's what's trending in tech: ${techEvents.map(e => `"${e.title}"`).join(', ')}.`;
  }

  if (q.includes('ticket') || q.includes('book') || q.includes('how to buy')) {
    return "To buy a ticket, navigate to any Event Details page, select your ticket quantity, and click 'Book Now'. Ensure your profile balance covers the cost.";
  }

  if (q.includes('organizer') || q.includes('create event')) {
    return "To create an event, log in with an Organizer account or request Organizer capabilities. You can click 'Create Event' from the navbar.";
  }

  if (q.includes('price') || q.includes('free')) {
    const freeEvents = events.filter(e => e.price === 0);
    if (freeEvents.length > 0) {
      return `Good news! We have free events including: ${freeEvents.map(e => `"${e.title}"`).join(', ')}. Go grab your tickets!`;
    }
    return "Prices depend on the event organizer. Most range from $15 to $100. Feel free to use filters!";
  }

  return "I'm your Eventora Assistant! I can recommend curated events, tell you how ticket booking works, or find events in categories like Music, Tech, and Art. What are you looking to do today?";
};
