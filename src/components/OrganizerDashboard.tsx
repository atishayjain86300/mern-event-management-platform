import React, { useState, useEffect } from 'react';
import { X, Plus, BarChart3, Users, DollarSign, Megaphone, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { eventService } from '../services/api';
import { EventItem } from '../services/store';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface OrganizerDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCreate: () => void;
}

export const OrganizerDashboard: React.FC<OrganizerDashboardProps> = ({ isOpen, onClose, onOpenCreate }) => {
  const { user } = useApp();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');

  useEffect(() => {
    if (user && isOpen) {
      const allEvents = eventService.getAll();
      const orgEvents = allEvents.filter(e => e.organizerId === user.id);
      setEvents(orgEvents);
      if (orgEvents.length > 0) {
        setSelectedEventId(orgEvents[0].id);
      }
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  // Compute stats
  const totalEvents = events.length;
  const approvedEvents = events.filter(e => e.status === 'approved').length;
  const totalTicketsSold = events.reduce((acc, e) => acc + (e.ticketsSold || 0), 0);
  const totalRevenue = events.reduce((acc, e) => acc + ((e.ticketsSold || 0) * e.price), 0);

  // Generate fake chart data based on tickets sold
  const chartData = events.map(e => ({
    name: e.title.substring(0, 10) + '...',
    sales: e.ticketsSold * e.price
  }));

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId) return alert('Select an event');
    if (!annTitle.trim() || !annMessage.trim()) return alert('All fields required');

    try {
      eventService.addAnnouncement(selectedEventId, annTitle, annMessage);
      alert('Announcement pushed successfully to all attendees!');
      setAnnTitle('');
      setAnnMessage('');
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-[90] flex justify-end animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-slideLeft">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/60">
          <div>
            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">Organizer Dashboard</h2>
            <p className="text-xs text-slate-500">Manage operations and live tracking</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X size={20} />
          </button>
        </div>

        {/* Analytics Highlights */}
        <div className="grid grid-cols-4 gap-3 p-6 bg-slate-50/50 dark:bg-slate-950/20 border-b border-slate-100 dark:border-slate-800">
          <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-center">
            <BarChart3 className="mx-auto mb-1 text-violet-500" size={18} />
            <span className="block text-xs font-bold text-slate-400">Events</span>
            <span className="text-base font-black text-slate-800 dark:text-slate-100">{totalEvents}</span>
          </div>
          <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-center">
            <CheckCircle className="mx-auto mb-1 text-emerald-500" size={18} />
            <span className="block text-xs font-bold text-slate-400">Approved</span>
            <span className="text-base font-black text-slate-800 dark:text-slate-100">{approvedEvents}</span>
          </div>
          <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-center">
            <Users className="mx-auto mb-1 text-blue-500" size={18} />
            <span className="block text-xs font-bold text-slate-400">Attendees</span>
            <span className="text-base font-black text-slate-800 dark:text-slate-100">{totalTicketsSold}</span>
          </div>
          <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-center">
            <DollarSign className="mx-auto mb-1 text-amber-500" size={18} />
            <span className="block text-xs font-bold text-slate-400">Revenue</span>
            <span className="text-sm font-black text-slate-800 dark:text-slate-100">${totalRevenue.toFixed(0)}</span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Revenue Chart */}
          {chartData.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Revenue distribution</h4>
              <div className="h-40 bg-slate-50 dark:bg-slate-800/40 rounded-xl p-2 border border-slate-200 dark:border-slate-800">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <XAxis dataKey="name" fontSize={10} tickLine={false} />
                    <YAxis fontSize={10} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="sales" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.1} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Manage Event Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">My Event Inventory</h4>
              <button
                onClick={onOpenCreate}
                className="flex items-center gap-1 text-xs font-bold text-violet-500 hover:underline"
              >
                <Plus size={16} /> New Event
              </button>
            </div>
            {events.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-6">No events created yet.</p>
            ) : (
              <div className="space-y-2">
                {events.map(evt => (
                  <div key={evt.id} className="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-200">{evt.title}</span>
                      <span className="block text-slate-400 mt-0.5">Tickets: {evt.ticketsSold}/{evt.capacity}</span>
                    </div>
                    <span className={`px-2 py-0.5 font-bold rounded-md capitalize ${
                      evt.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' :
                      evt.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'
                    }`}>
                      {evt.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Push Announcements */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1">
              <Megaphone size={16} className="text-violet-500" /> Send Attendee Announcement
            </h4>
            <form onSubmit={handlePostAnnouncement} className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Select Event</label>
                <select
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                >
                  <option value="">-- Choose an Event --</option>
                  {events.filter(e => e.status === 'approved').map(e => (
                    <option key={e.id} value={e.id}>{e.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <input
                  type="text"
                  required
                  placeholder="Announcement Title"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>
              <div>
                <textarea
                  required
                  rows={2}
                  placeholder="Message to attendees..."
                  value={annMessage}
                  onChange={(e) => setAnnMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl transition"
              >
                Send Announcement
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};
