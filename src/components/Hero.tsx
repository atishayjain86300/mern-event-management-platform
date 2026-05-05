import React from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Hero: React.FC = () => {
  const { t } = useApp();

  return (
    <div className="relative bg-slate-950 text-white overflow-hidden py-24 sm:py-32">
      {/* Background Graphic */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-900/40 via-slate-950 to-slate-950" />
      <div className="absolute top-0 right-0 left-0 bottom-0 bg-[url('https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1600&auto=format&fit=crop&q=80')] opacity-[0.08] bg-cover bg-center" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-600/20 border border-violet-500/30 text-violet-300 text-xs font-bold mb-6 tracking-wide animate-pulse">
          <Sparkles size={14} />
          <span>{t.featured}</span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight mb-6 bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent max-w-4xl leading-[1.1]">
          {t.welcome}
        </h1>

        {/* Subtext */}
        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed">
          {t.discover} Explore live concerts, tech forums, food festivals, workshops, and high-impact webinars.
        </p>

        {/* Interactive stats */}
        <div className="grid grid-cols-3 gap-6 sm:gap-12 max-w-xl text-center border-t border-slate-800/60 pt-8 w-full">
          <div>
            <span className="block text-2xl sm:text-3xl font-black text-violet-400">10k+</span>
            <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Active Users</span>
          </div>
          <div>
            <span className="block text-2xl sm:text-3xl font-black text-fuchsia-400">500+</span>
            <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Total Events</span>
          </div>
          <div>
            <span className="block text-2xl sm:text-3xl font-black text-emerald-400">$0</span>
            <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Booking Fees</span>
          </div>
        </div>
      </div>
    </div>
  );
};
