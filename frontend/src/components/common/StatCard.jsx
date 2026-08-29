import React from 'react';

export const StatCard = ({ title, value, subtitle, icon: Icon, color = 'blue', trend, onClick }) => {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50 text-blue-600',
      accent: 'border-l-4 border-l-blue-600',
    },
    indigo: {
      bg: 'bg-indigo-50 text-indigo-600',
      accent: 'border-l-4 border-l-indigo-600',
    },
    teal: {
      bg: 'bg-teal-50 text-teal-600',
      accent: 'border-l-4 border-l-teal-600',
    },
    slate: {
      bg: 'bg-slate-100 text-slate-700',
      accent: 'border-l-4 border-l-slate-500',
    },
  };

  const selected = colorMap[color] || colorMap.blue;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl p-5 border border-slate-200 shadow-subtle hover:shadow-card transition-all ${
        onClick ? 'cursor-pointer hover:border-slate-300' : ''
      } ${selected.accent}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        {Icon && (
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${selected.bg}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
          {trend && (
            <span className="font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
              {trend}
            </span>
          )}
          {subtitle && <span>{subtitle}</span>}
        </div>
      )}
    </div>
  );
};
