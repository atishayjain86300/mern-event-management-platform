import React, { useState, useEffect } from 'react';
import { X, Shield, Check, AlertOctagon, UserCheck, FolderOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { eventService, authService, reportService } from '../services/api';
import { EventItem, User, Report } from '../services/store';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshEvents: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ isOpen, onClose, onRefreshEvents }) => {
  const { user } = useApp();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [activeTab, setActiveTab] = useState<'approvals' | 'users' | 'reports'>('approvals');

  useEffect(() => {
    if (user && isOpen) {
      loadData();
    }
  }, [user, isOpen]);

  const loadData = () => {
    setEvents(eventService.getAll());
    setUsers(authService.getUsers());
    setReports(reportService.getAll());
  };

  if (!isOpen || !user || user.role !== 'admin') return null;

  const handleUpdateStatus = (eventId: string, status: 'approved' | 'rejected') => {
    try {
      eventService.updateStatus(eventId, status);
      alert(`Event status updated to ${status}`);
      loadData();
      onRefreshEvents();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleBlock = (userId: string) => {
    try {
      authService.toggleBlockUser(userId);
      alert('User access updated.');
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleResolveReport = (reportId: string) => {
    try {
      reportService.resolve(reportId);
      alert('Report marked as resolved.');
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const pendingEvents = events.filter(e => e.status === 'pending');

  return (
    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-[90] flex justify-end animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-slideLeft">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-2">
            <Shield className="text-violet-500" size={24} />
            <div>
              <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">SuperAdmin Workspace</h2>
              <span className="text-[10px] bg-violet-600 text-white font-bold px-2 py-0.5 rounded-full uppercase">Moderator view</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X size={20} />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-400">
          <button
            onClick={() => setActiveTab('approvals')}
            className={`flex-1 py-3 border-b-2 flex items-center justify-center gap-1.5 transition ${
              activeTab === 'approvals'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent hover:text-slate-600'
            }`}
          >
            <FolderOpen size={16} /> Pending ({pendingEvents.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex-1 py-3 border-b-2 flex items-center justify-center gap-1.5 transition ${
              activeTab === 'users'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent hover:text-slate-600'
            }`}
          >
            <UserCheck size={16} /> Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex-1 py-3 border-b-2 flex items-center justify-center gap-1.5 transition ${
              activeTab === 'reports'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent hover:text-slate-600'
            }`}
          >
            <AlertOctagon size={16} /> Reports ({reports.filter(r => r.status === 'pending').length})
          </button>
        </div>

        {/* Panels */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">

          {activeTab === 'approvals' && (
            pendingEvents.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-12">No event submissions awaiting approval.</p>
            ) : (
              pendingEvents.map(evt => (
                <div key={evt.id} className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <img src={evt.image} alt="" className="w-12 h-12 object-cover rounded-xl" />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">{evt.title}</span>
                      <span className="text-slate-400">By {evt.organizerName} • ${evt.price}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus(evt.id, 'approved')}
                      className="p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition"
                      title="Approve"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(evt.id, 'rejected')}
                      className="p-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition"
                      title="Reject"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ))
            )
          )}

          {activeTab === 'users' && (
            users.map(u => (
              <div key={u.id} className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img src={u.avatar} alt="" className="w-10 h-10 object-cover rounded-full" />
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block">{u.name}</span>
                    <span className="text-slate-400 uppercase font-bold text-[9px] tracking-wider bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded mt-0.5 inline-block">{u.role}</span>
                  </div>
                </div>
                {u.id !== user.id && (
                  <button
                    onClick={() => handleToggleBlock(u.id)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                      u.isBlocked
                        ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                        : 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white'
                    }`}
                  >
                    {u.isBlocked ? 'Unblock' : 'Block / Ban'}
                  </button>
                )}
              </div>
            ))
          )}

          {activeTab === 'reports' && (
            reports.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-12">All reports cleared.</p>
            ) : (
              reports.map(rep => (
                <div key={rep.id} className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs space-y-2">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-red-500">Flagged {rep.targetType}</span>
                    <span className={`px-2 py-0.5 rounded capitalize ${rep.status === 'pending' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-200 text-slate-500'}`}>{rep.status}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">Reason: {rep.reason}</p>
                  <span className="block text-[10px] text-slate-400">Target ID: {rep.targetId}</span>
                  {rep.status === 'pending' && (
                    <button
                      onClick={() => handleResolveReport(rep.id)}
                      className="px-3 py-1 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-lg mt-1"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))
            )
          )}

        </div>

      </div>
    </div>
  );
};
