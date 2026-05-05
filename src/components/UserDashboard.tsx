import React, { useState, useEffect } from 'react';
import { X, Ticket, Heart, Calendar, RefreshCw, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ticketService, eventService } from '../services/api';
import { EventItem } from '../services/store';

interface UserDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDetails: (event: EventItem) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ isOpen, onClose, onOpenDetails }) => {
  const { user, updateUser, t } = useApp();
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [wishlistEvents, setWishlistEvents] = useState<EventItem[]>([]);
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [activeTab, setActiveTab] = useState<'tickets' | 'wishlist' | 'profile'>('tickets');
  const [activeQR, setActiveQR] = useState<{ code: string; title: string } | null>(null);

  useEffect(() => {
    if (user && isOpen) {
      loadData();
    }
  }, [user, isOpen]);

  const loadData = () => {
    if (!user) return;
    const regs = ticketService.getUserRegistrations(user.id);
    setRegistrations(regs);

    const allEvents = eventService.getApproved();
    const wish = allEvents.filter(e => user.wishlist?.includes(e.id));
    setWishlistEvents(wish);
  };

  if (!isOpen || !user) return null;

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...user, name, avatar };
    const users = JSON.parse(localStorage.getItem('eventora_users') || '[]');
    const idx = users.findIndex((u: any) => u.id === user.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], name, avatar };
      localStorage.setItem('eventora_users', JSON.stringify(users));
    }
    updateUser(updated);
    alert('Profile updated successfully!');
  };

  const handleCancelTicket = (regId: string) => {
    if (confirm('Are you sure you want to cancel this booking? You will receive a full refund.')) {
      try {
        const { updatedUser } = ticketService.cancelBooking(regId);
        updateUser(updatedUser);
        loadData();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-[90] flex justify-end animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-slideLeft">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/60">
          <div>
            <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">{t.dashboard}</h2>
            <span className="text-xs text-green-600 dark:text-green-400 font-bold">Balance: ${user.balance.toFixed(2)}</span>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X size={20} />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('tickets')}
            className={`flex-1 py-3 border-b-2 flex items-center justify-center gap-1 transition ${
              activeTab === 'tickets'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent text-slate-400'
            }`}
          >
            <Ticket size={16} /> {t.myTickets}
          </button>
          <button
            onClick={() => setActiveTab('wishlist')}
            className={`flex-1 py-3 border-b-2 flex items-center justify-center gap-1 transition ${
              activeTab === 'wishlist'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent text-slate-400'
            }`}
          >
            <Heart size={16} /> {t.wishlist}
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-3 border-b-2 flex items-center justify-center gap-1 transition ${
              activeTab === 'profile'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent text-slate-400'
            }`}
          >
            <RefreshCw size={16} /> {t.profile}
          </button>
        </div>

        {/* Tab Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">

          {activeTab === 'tickets' && (
            registrations.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-12">No tickets purchased yet.</p>
            ) : (
              registrations.map(reg => (
                <div
                  key={reg.id}
                  className={`p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 relative flex items-center gap-4 ${
                    reg.status === 'cancelled' ? 'opacity-40' : ''
                  }`}
                >
                  <img
                    src={reg.event.image}
                    alt=""
                    className="w-16 h-16 object-cover rounded-xl border dark:border-slate-700"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{reg.event.title}</h4>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-1"><Calendar size={12} /> {reg.event.date}</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mt-1">{reg.ticketCount} Ticket(s) • ${reg.totalPaid.toFixed(2)}</span>
                  </div>

                  {reg.status !== 'cancelled' && (
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => setActiveQR({ code: reg.qrCode, title: reg.event.title })}
                        className="p-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition flex items-center justify-center"
                        title="Show Ticket QR"
                      >
                        <Smartphone size={16} />
                      </button>
                      <button
                        onClick={() => handleCancelTicket(reg.id)}
                        className="text-[10px] text-red-500 hover:underline font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  {reg.status === 'cancelled' && (
                    <span className="text-xs font-bold text-slate-400 absolute top-4 right-4 uppercase tracking-wider">Refunded</span>
                  )}
                </div>
              ))
            )
          )}

          {activeTab === 'wishlist' && (
            wishlistEvents.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-12">Wishlist empty.</p>
            ) : (
              wishlistEvents.map(evt => (
                <div
                  key={evt.id}
                  onClick={() => { onClose(); onOpenDetails(evt); }}
                  className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer flex items-center gap-3 hover:border-violet-500 transition duration-200"
                >
                  <img src={evt.image} alt="" className="w-12 h-12 object-cover rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{evt.title}</h5>
                    <span className="text-[10px] text-violet-500">{evt.category}</span>
                  </div>
                  <span className="text-xs font-black text-slate-800 dark:text-slate-100">${evt.price.toFixed(2)}</span>
                </div>
              ))
            )
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Avatar Image URL</label>
                <input
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent dark:text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl transition"
              >
                Save Changes
              </button>
            </form>
          )}

        </div>

        {/* QR Ticket Modal overlay */}
        {activeQR && (
          <div className="absolute inset-0 bg-black/90 z-20 flex flex-col items-center justify-center p-6 text-center text-white">
            <Smartphone size={48} className="text-violet-400 animate-bounce mb-2" />
            <h3 className="font-bold text-base">{activeQR.title}</h3>
            <p className="text-xs text-slate-400 mt-1 mb-6">Scan this QR Code at the entrance</p>
            
            <div className="bg-white p-4 rounded-2xl mb-8">
              <div className="w-40 h-40 bg-[url('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=EventoraCheckout')] bg-center bg-no-repeat" />
            </div>

            <button
              onClick={() => setActiveQR(null)}
              className="px-4 py-2 border border-slate-700 hover:bg-slate-800 rounded-xl text-xs font-semibold"
            >
              Close Ticket
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
