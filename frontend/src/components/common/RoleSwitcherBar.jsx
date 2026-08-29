import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, Calendar, Award, User, Sparkles } from 'lucide-react';

const roles = [
  { id: 'ADMIN', label: 'Admin', icon: ShieldCheck, color: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100' },
  { id: 'ORGANIZER', label: 'Organizer', icon: Calendar, color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
  { id: 'JUDGE', label: 'Judge', icon: Award, color: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100' },
  { id: 'PARTICIPANT', label: 'Participant', icon: User, color: 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100' },
];

export const RoleSwitcherBar = () => {
  const { user, demoLogin } = useAuth();

  return (
    <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between text-xs gap-2 shadow-sm">
      <div className="flex items-center gap-2 text-slate-600">
        <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
        <span className="font-semibold text-slate-800">1-Click Role Simulation:</span>
        <span className="hidden sm:inline text-slate-500">Test different permission dashboards instantaneously</span>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {roles.map((r) => {
          const Icon = r.icon;
          const isActive = user?.role?.toUpperCase() === r.id;
          return (
            <button
              key={r.id}
              onClick={() => demoLogin(r.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-medium transition-all ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm font-semibold'
                  : r.color
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{r.label}</span>
              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5 animate-ping" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};
