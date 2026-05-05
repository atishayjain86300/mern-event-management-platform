import React from 'react';
import { Heart, Calendar, MapPin, CheckCircle, Clock } from 'lucide-react';
import { EventItem } from '../services/store';
import { useApp } from '../context/AppContext';
import { wishlistService } from '../services/api';

interface EventCardProps {
  event: EventItem;
  onOpenDetails: (event: EventItem) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onOpenDetails }) => {
  const { user, updateUser, t } = useApp();

  const isWishlisted = user?.wishlist?.includes(event.id) || false;

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      alert('Please login to add events to your wishlist.');
      return;
    }
    const updatedWishlist = wishlistService.toggle(user.id, event.id);
    updateUser({ ...user, wishlist: updatedWishlist });
  };

  const calculateAvgRating = () => {
    if (!event.ratings || event.ratings.length === 0) return 'New';
    const sum = event.ratings.reduce((acc, r) => acc + r.rating, 0);
    return (sum / event.ratings.length).toFixed(1) + ' ★';
  };

  const isSoldOut = event.ticketsSold >= event.capacity;

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Music': return 'bg-pink-500/10 text-pink-500 border-pink-500/20';
      case 'Tech': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'Art': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'Food': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Business': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'Sports': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  return (
    <div
      onClick={() => onOpenDetails(event)}
      className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col h-full relative"
    >
      {/* Event Banner */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent" />

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md shadow-md border transition duration-200 ${
            isWishlisted
              ? 'bg-red-500 text-white border-red-400'
              : 'bg-white/90 dark:bg-slate-900/90 text-slate-400 hover:text-red-500 border-slate-200/20'
          }`}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Category Badge */}
        <span className={`absolute bottom-3 left-3 px-2.5 py-1 text-[10px] font-bold uppercase rounded-lg border backdrop-blur-md shadow-sm ${getCategoryColor(event.category)}`}>
          {event.category}
        </span>

        {/* Rating */}
        <span className="absolute top-3 left-3 px-2 py-1 bg-black/50 backdrop-blur-md text-white text-[10px] font-bold rounded-lg flex items-center gap-1">
          {calculateAvgRating()}
        </span>
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 mb-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors line-clamp-1">
          {event.title}
        </h3>
        
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {event.description}
        </p>

        {/* Details Snippet */}
        <div className="space-y-2 mt-auto text-xs text-slate-600 dark:text-slate-300 font-medium">
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-violet-500" />
            <span>{event.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-violet-500" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={14} className="text-violet-500" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">{t.price}</span>
          <span className="text-sm font-black text-slate-800 dark:text-slate-100">
            {event.price === 0 ? t.free : `$${event.price.toFixed(2)}`}
          </span>
        </div>

        {isSoldOut ? (
          <span className="px-2.5 py-1 bg-red-50 dark:bg-red-950/20 text-red-500 text-[10px] font-bold rounded-md">
            Sold Out
          </span>
        ) : event.capacity - event.ticketsSold <= 15 ? (
          <span className="px-2.5 py-1 bg-orange-50 dark:bg-orange-950/20 text-orange-500 text-[10px] font-bold rounded-md animate-pulse">
            Only {event.capacity - event.ticketsSold} left!
          </span>
        ) : (
          <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-md flex items-center gap-1">
            <CheckCircle size={10} />
            Available
          </span>
        )}
      </div>
    </div>
  );
};
