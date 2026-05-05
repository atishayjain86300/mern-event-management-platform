import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { eventService } from './services/api';
import { EventItem } from './services/store';

// Components
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { EventCard } from './components/EventCard';
import { EventDetailsModal } from './components/EventDetailsModal';
import { CreateEventModal } from './components/CreateEventModal';
import { Chatbot } from './components/Chatbot';
import { UserDashboard } from './components/UserDashboard';
import { OrganizerDashboard } from './components/OrganizerDashboard';
import { AdminDashboard } from './components/AdminDashboard';

const MainLayout: React.FC = () => {
  const { searchQuery, selectedCategory } = useApp();
  const [events, setEvents] = useState<EventItem[]>([]);
  
  // Modal Visibility states
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [dashboardView, setDashboardView] = useState<'user' | 'organizer' | 'admin' | null>(null);

  const fetchEvents = () => {
    setEvents(eventService.getApproved());
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Compute Filtered Events
  const filteredEvents = events.filter(evt => {
    const matchesCategory = selectedCategory === 'All' || evt.category === selectedCategory;
    
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      evt.title.toLowerCase().includes(query) ||
      evt.description.toLowerCase().includes(query) ||
      evt.venue.toLowerCase().includes(query) ||
      evt.category.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Dynamic Header */}
      <Navbar
        onOpenDashboard={(view) => setDashboardView(view)}
        onOpenCreateEvent={() => setIsCreateOpen(true)}
      />

      {/* Hero Backdrop */}
      <Hero />

      {/* Events Listing Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
          Upcoming Events
          {selectedCategory !== 'All' && (
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400">
              {selectedCategory}
            </span>
          )}
        </h2>

        {filteredEvents.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6">
            <p className="text-slate-400 text-sm mb-1 font-semibold">No events match your criteria</p>
            <p className="text-slate-400 text-xs">Try adapting the keywords or toggling different scopes.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredEvents.map(evt => (
              <EventCard
                key={evt.id}
                event={evt}
                onOpenDetails={(e) => setSelectedEvent(e)}
              />
            ))}
          </div>
        )}
      </main>

      {/* AI Bot helper */}
      <Chatbot />

      {/* Overlays */}
      {selectedEvent && (
        <EventDetailsModal
          isOpen={true}
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onUpdateEvent={(updated) => {
            setSelectedEvent(updated);
            fetchEvents();
          }}
        />
      )}

      <CreateEventModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onEventCreated={() => {
          fetchEvents();
        }}
      />

      <UserDashboard
        isOpen={dashboardView === 'user'}
        onClose={() => setDashboardView(null)}
        onOpenDetails={(e) => setSelectedEvent(e)}
      />

      <OrganizerDashboard
        isOpen={dashboardView === 'organizer'}
        onClose={() => setDashboardView(null)}
        onOpenCreate={() => {
          setDashboardView(null);
          setIsCreateOpen(true);
        }}
      />

      <AdminDashboard
        isOpen={dashboardView === 'admin'}
        onClose={() => setDashboardView(null)}
        onRefreshEvents={() => {
          fetchEvents();
        }}
      />
      
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
