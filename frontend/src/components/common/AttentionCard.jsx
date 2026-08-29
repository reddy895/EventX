import React from 'react';
import { AlertTriangle, Zap, Info, ArrowRight } from 'lucide-react';
import { Badge } from './Badge';

export const AttentionCard = ({ type = 'WARNING', title, problem, recommendation, actionLabel, onAction }) => {
  const typeConfig = {
    WARNING: {
      badge: 'warning',
      icon: AlertTriangle,
      label: 'WARNING',
      iconColor: 'text-[#F59E0B]',
      accentBg: 'bg-[#FFFBEB]',
      accentBorder: 'border-[#FDE68A]',
    },
    ACTION: {
      badge: 'danger',
      icon: Zap,
      label: 'ACTION REQUIRED',
      iconColor: 'text-[#EF4444]',
      accentBg: 'bg-[#FEF2F2]',
      accentBorder: 'border-[#FECACA]',
    },
    INFO: {
      badge: 'peach',
      icon: Info,
      label: 'OPERATIONAL NOTE',
      iconColor: 'text-[#F26B4F]',
      accentBg: 'bg-[#FFF1EA]',
      accentBorder: 'border-[#FFD6C2]',
    },
  };

  const config = typeConfig[type] || typeConfig.INFO;
  const Icon = config.icon;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white border border-[#F1E3DD] p-4.5 sm:p-5 flex flex-col justify-between shadow-subtle hover:border-[#FFB199] hover:shadow-card transition-all duration-200 h-full">
      <div className="space-y-3">
        {/* Card Header: Clean Single Badge */}
        <div className="flex items-center justify-between">
          <Badge variant={config.badge} size="xs" className="font-extrabold uppercase tracking-wider">
            <Icon className={`w-3 h-3 ${config.iconColor}`} />
            <span>{config.label}</span>
          </Badge>
        </div>

        {/* Title / Problem */}
        <h4 className="font-extrabold text-sm text-[#171717] leading-snug">
          {title || problem}
        </h4>

        {/* Clean Recommendation Box */}
        {recommendation && (
          <div className="p-2.5 bg-[#FFF9F6] rounded-xl border border-[#F1E3DD] text-xs text-[#64748B] leading-relaxed">
            <span className="font-bold text-[#171717]">Recommended: </span>
            {recommendation}
          </div>
        )}
      </div>

      {/* Card Footer: Action Button */}
      {actionLabel && (
        <div className="mt-4 pt-3 border-t border-[#F1E3DD]/70 flex justify-end">
          <button
            onClick={onAction}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#F26B4F] hover:text-[#E85337] transition-colors"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
