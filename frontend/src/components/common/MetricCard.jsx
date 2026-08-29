import React from 'react';

export const MetricCard = ({ title, value, subtitle, trend, progress, status, icon: Icon, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl bg-white border border-[#F1E3DD] p-4.5 sm:p-5 flex flex-col justify-between transition-all duration-200 shadow-subtle ${
        onClick ? 'cursor-pointer hover:border-[#FFB199] hover:shadow-card hover:-translate-y-0.5' : ''
      }`}
    >
      <div>
        {/* Top Header: Title & Clean Icon Container */}
        <div className="flex items-start justify-between gap-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] leading-tight">
            {title}
          </span>
          {Icon && (
            <div className="w-8 h-8 rounded-xl bg-[#FFF1EA] border border-[#FFD6C2] flex items-center justify-center text-[#F26B4F] flex-shrink-0 shadow-xs">
              <Icon className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Primary Metric Value */}
        <div className="mt-2.5 mb-1.5 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight font-sans">
            {value}
          </span>
        </div>

        {/* Subtle Micro Progress Bar (Sleek 3px pill, soft gradient) */}
        {progress !== undefined && (
          <div className="w-full h-1 bg-[#F5EBE6] rounded-full overflow-hidden mt-2 mb-1">
            <div
              className="h-full bg-gradient-to-r from-[#FFB199] to-[#F26B4F] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, Number(progress)))}%` }}
            />
          </div>
        )}
      </div>

      {/* Card Footer: Subtitle & Clean Pill Badge */}
      <div className="flex items-center justify-between text-xs pt-3 mt-2 border-t border-[#F1E3DD]/70">
        <span className="text-[#64748B] text-[11px] font-medium truncate max-w-[65%]">
          {subtitle}
        </span>
        {trend && (
          <span className="text-[10px] font-bold text-[#F26B4F] bg-[#FFF0EA] px-2 py-0.5 rounded-full border border-[#FFD6C2] flex items-center gap-0.5 flex-shrink-0">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
};
