import React from 'react';
import { AlertCircle, AlertTriangle, Info, Bell } from 'lucide-react';

export const PriorityBadge = ({ priority = 'MEDIUM' }) => {
  const norm = String(priority).toUpperCase();

  switch (norm) {
    case 'URGENT':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md animate-pulse">
          <AlertCircle className="w-3 h-3 text-rose-600" />
          <span>URGENT</span>
        </span>
      );
    case 'HIGH':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          <span>HIGH</span>
        </span>
      );
    case 'LOW':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
          <Info className="w-3 h-3 text-teal-600" />
          <span>INFO</span>
        </span>
      );
    case 'MEDIUM':
    default:
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
          <Bell className="w-3 h-3 text-blue-600" />
          <span>UPDATE</span>
        </span>
      );
  }
};
