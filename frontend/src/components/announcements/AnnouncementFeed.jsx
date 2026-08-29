import React, { useState } from 'react';
import { PriorityBadge } from './PriorityBadge';
import { Clock, Filter, Radio, Bell } from 'lucide-react';

export const AnnouncementFeed = ({ announcements = [] }) => {
  const [filterPriority, setFilterPriority] = useState('ALL');

  const filtered = announcements.filter((a) => {
    if (filterPriority === 'ALL') return true;
    return a.priority?.toUpperCase() === filterPriority;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-subtle">
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900">Live Announcement Stream</h3>
            <p className="text-[11px] text-slate-500">{announcements.length} broadcasts published</p>
          </div>
        </div>

        {/* Priority Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap text-xs">
          {['ALL', 'URGENT', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
            <button
              key={p}
              onClick={() => setFilterPriority(p)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                filterPriority === p
                  ? 'bg-blue-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Feed List */}
      {filtered.length === 0 ? (
        <div className="text-center py-8 text-slate-400 text-xs">
          <p>No announcements matching the selected filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-white transition-all shadow-subtle"
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <h4 className="font-bold text-sm text-slate-900">{item.title}</h4>
                <PriorityBadge priority={item.priority} />
              </div>

              <p className="text-xs text-slate-700 leading-relaxed mb-3">{item.message}</p>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <span className="font-semibold text-slate-700">{item.sender}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
