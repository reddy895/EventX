import React from 'react';
import { Sparkles } from 'lucide-react';

export const MatchScoreBadge = ({ score = 0, size = 'md' }) => {
  let colorClass = 'bg-[#FFF9F6] text-[#64748B] border-[#F1E3DD]';
  let badgeLabel = 'Match';

  if (score >= 85) {
    colorClass = 'bg-[#FFF0EA] text-[#F26B4F] border-[#FFD6C2] font-bold';
    badgeLabel = 'Top Match';
  } else if (score >= 70) {
    colorClass = 'bg-[#FFF7F2] text-[#E85337] border-[#FFD6C2] font-semibold';
    badgeLabel = 'Good Fit';
  } else if (score >= 50) {
    colorClass = 'bg-[#FFF9F6] text-[#64748B] border-[#F1E3DD]';
    badgeLabel = 'Compatible';
  }

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5 font-bold',
  };

  return (
    <div className={`inline-flex items-center gap-1 rounded-full border font-medium ${colorClass} ${sizeClasses[size]}`}>
      <Sparkles className="w-3 h-3 text-[#F26B4F]" />
      <span>{score}% {badgeLabel}</span>
    </div>
  );
};
