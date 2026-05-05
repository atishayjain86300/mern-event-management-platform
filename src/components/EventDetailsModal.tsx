import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, Share2, AlertTriangle, MessageSquare, Star, Heart, CalendarPlus } from 'lucide-react';
import { EventItem } from '../services/store';
import { useApp } from '../context/AppContext';
import { eventService, ticketService, wishlistService, reportService } from '../services/api';
import confetti from 'canvas-confetti';

interface EventDetailsModalProps {
  event: EventItem;
  isOpen: boolean;
  onClose: () => void;
  onUpdateEvent: (updated: EventItem) => void;
}

export const EventDetailsModal: React.FC<EventDetailsModalProps> = ({ event, isOpen, onClose, onUpdateEvent }) => {
  const { user, updateUser, t } = useApp();
  const [ticketCount, setTicketCount] = useState(1);
  const [commentText, setCommentText] = useState('');
  const [userRating, setUserRating] = useState(5);
  const [checkoutStep, setCheckoutStep] = useState<'details' | 'payment'>('details');
  const [isProcessing, setIsProcessing] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);

  if (!isOpen) return null;

  const isWishlisted = user?.wishlist?.includes(event.id) || false;
  const isSoldOut = event.ticketsSold >= event.capacity;
  const totalCost = event.price * ticketCount;

  const handleWishlist = () => {
    if (!user) return alert('Please log in.');
    const updated = wishlistService.toggle(user.id, event.id);
    updateUser({ ...user, wishlist: updated });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert('Please log in to comment.');
    if (!commentText.trim()) return;

    const updatedEvent = eventService.addComment(event.id, user, commentText);
    onUpdateEvent(updatedEvent);
    setCommentText('');
  };

  const handleAddRating = (rating: number) => {
    if (!user) return alert('Please log in to rate.');
    const updatedEvent = eventService.addRating(event.id, user.id, rating);
    onUpdateEvent(updatedEvent);
    setUserRating(rating);
  };

  const handleBookTicket = async () => {
    if (!user) return alert('Please log in to purchase tickets.');
    setIsProcessing(true);

    // Simulate Stripe payment gateway latency
    setTimeout(() => {
      try {
        const { updatedUser } = ticketService.bookTicket(user.id, event.id, ticketCount);
        updateUser(updatedUser);
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        setCheckoutStep('details');
        setTicketCount(1);
        setIsProcessing(false);
        const refreshedEvent = eventService.getById(event.id);
        onUpdateEvent(refreshedEvent);
        alert(`Booking successful! Paid $${totalCost.toFixed(2)}.`);
      } catch (err: any) {
        alert(err.message || 'Payment failed.');
        setIsProcessing(false);
      }
    }, 1500);
  };

  const handleReportEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    reportService.create(user.id, event.id, 'event', reportReason);
    alert('Report submitted for admin review.');
    setReportReason('');
    setShowReportForm(false);
  };

  const shareEvent = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    alert('Event link copied to clipboard!');
  };

  const getGoogleCalendarLink = () => {
    const startStr = event.date.replace(/-/g, '') + 'T' + event.time.replace(':', '') + '00Z';
    const endStr = event.date.replace(/-/g, '') + 'T235900Z';
    return `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${startStr}/${endStr}&details=${encodeURIComponent(event.description)}&location=${encodeURIComponent(event.venue)}`;
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-950 w-full max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden shadow-2xl flex flex-col border border-slate-200 dark:border-slate-800">
        
        {/* Header Image Panel */}
        <div className="relative h-64 md:h-80 w-full shrink-0">
          <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition"
          >
            <X size={20} />
          </button>

          <div className="absolute bottom-6 left-6 right-6">
            <span className="px-2.5 py-1 text-xs font-bold uppercase rounded-md bg-violet-600 text-white shadow-md">
              {event.category}
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white mt-3">{event.title}</h2>
            <p className="text-slate-200 text-xs mt-1">Organized by {event.organizerName}</p>
          </div>
        </div>

        {/* Content Panel (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left Details Panel */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2">About Event</h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{event.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <Calendar className="text-violet-500" size={18} />
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Date</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{event.date}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="text-violet-500" size={18} />
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Time</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{event.time}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 col-span-2">
                <MapPin className="text-violet-500" size={18} />
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Location</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{event.venue}</span>
                </div>
              </div>
            </div>

            {/* Social Share & Calendar Sync */}
            <div className="flex gap-2">
              <button
                onClick={shareEvent}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition"
              >
                <Share2 size={16} /> Share Event
              </button>
              <a
                href={getGoogleCalendarLink()}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition"
              >
                <CalendarPlus size={16} /> Add to Google Calendar
              </a>
            </div>

            {/* Announcements */}
            {event.announcements && event.announcements.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{t.announcements}</h4>
                {event.announcements.map(ann => (
                  <div key={ann.id} className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-xl text-xs">
                    <span className="font-bold block mb-1">📢 {ann.title}</span>
                    <p>{ann.message}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Comments & Ratings */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <MessageSquare size={16} /> Comments ({event.comments?.length || 0})
                </h4>
                
                {/* Star Ratings */}
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button key={star} onClick={() => handleAddRating(star)}>
                      <Star
                        size={16}
                        className={star <= userRating ? 'text-amber-500' : 'text-slate-300'}
                        fill={star <= userRating ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment Entry */}
              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Ask a question or leave a comment..."
                  className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent dark:text-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold rounded-xl transition"
                >
                  Send
                </button>
              </form>

              {/* Comments Scrollable list */}
              <div className="max-h-48 overflow-y-auto space-y-3 pr-2">
                {event.comments?.map(comm => (
                  <div key={comm.id} className="flex gap-3 bg-slate-50/50 dark:bg-slate-900/40 p-3 rounded-xl">
                    <img src={comm.userAvatar} alt="" className="w-8 h-8 rounded-full" />
                    <div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{comm.userName}</span>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{comm.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Moderation / Report Form */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
              {!showReportForm ? (
                <button
                  onClick={() => setShowReportForm(true)}
                  className="text-[10px] text-red-500 hover:underline flex items-center gap-1 font-semibold"
                >
                  <AlertTriangle size={12} /> Report this event
                </button>
              ) : (
                <form onSubmit={handleReportEvent} className="mt-2 flex gap-2">
                  <input
                    type="text"
                    required
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Reason for reporting..."
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-red-200 dark:border-red-900/40 bg-transparent text-slate-800 dark:text-slate-200"
                  />
                  <button type="submit" className="px-3 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700">
                    Report
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Ticket Sidebar (Checkout Mock) */}
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 h-fit space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ticket Price</span>
              <span className="text-xl font-black text-slate-800 dark:text-slate-100">
                {event.price === 0 ? t.free : `$${event.price.toFixed(2)}`}
              </span>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 my-4" />

            {checkoutStep === 'details' ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Quantity</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                      className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold hover:bg-slate-300 dark:hover:bg-slate-700"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{ticketCount}</span>
                    <button
                      onClick={() => setTicketCount(Math.min(10, ticketCount + 1))}
                      className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold hover:bg-slate-300 dark:hover:bg-slate-700"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Subtotal</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200">${totalCost.toFixed(2)}</span>
                </div>

                <button
                  onClick={() => user ? setCheckoutStep('payment') : alert('Please log in first.')}
                  disabled={isSoldOut}
                  className={`w-full py-3 text-sm font-bold rounded-xl text-white shadow-md transition duration-200 flex items-center justify-center gap-2 ${
                    isSoldOut
                      ? 'bg-slate-400 cursor-not-allowed shadow-none'
                      : 'bg-violet-600 hover:bg-violet-700 shadow-violet-600/20'
                  }`}
                >
                  {isSoldOut ? 'Sold Out' : t.buyTicket}
                </button>

                <button
                  onClick={handleWishlist}
                  className={`w-full py-3 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800/40 transition duration-200 ${
                    isWishlisted ? 'text-red-500 font-bold' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
                  {isWishlisted ? 'Saved in Wishlist' : t.addToWishlist}
                </button>
              </>
            ) : (
              /* Payment Step Mock (Stripe checkout) */
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Secure Checkout</span>
                
                <div className="p-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs space-y-2">
                  <p className="text-slate-500">Pay using Eventora Balance</p>
                  <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                    <span>Available Balance:</span>
                    <span>${user?.balance.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200 border-t pt-1">
                    <span>Total Cost:</span>
                    <span className="text-violet-500">${totalCost.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={handleBookTicket}
                  disabled={isProcessing}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-md disabled:bg-slate-400 transition flex items-center justify-center gap-2"
                >
                  {isProcessing ? 'Processing...' : `Pay $${totalCost.toFixed(2)} Now`}
                </button>

                <button
                  onClick={() => setCheckoutStep('details')}
                  className="w-full text-center text-xs font-bold text-slate-500 hover:underline"
                >
                  Go Back
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
