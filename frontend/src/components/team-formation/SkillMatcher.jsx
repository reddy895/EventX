import React from 'react';
import { Sparkles, Check, ArrowRight } from 'lucide-react';
import { MatchScoreBadge } from './MatchScoreBadge';

export const SkillMatcher = ({ userSkills = [], teams = [], onSelectTeam }) => {
  const topMatches = [...teams]
    .filter((t) => (t.matchPercentage || 0) >= 60 && !t.isFull)
    .slice(0, 3);

  if (topMatches.length === 0) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#FFF1EA] via-[#FFD6C2]/40 to-[#FFF9F6] p-5 border border-[#FFD6C2] mb-6 shadow-subtle">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#F26B4F] text-white flex items-center justify-center shadow-subtle flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#171717]">Smart AI Skill Matchmaker</h3>
            <p className="text-xs text-[#64748B]">
              Matched against your profile skills: <span className="font-bold text-[#171717]">{userSkills.slice(0, 4).join(', ') || 'General'}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {topMatches.map((team) => (
          <div
            key={team.id}
            onClick={() => onSelectTeam && onSelectTeam(team)}
            className="bg-white p-4 rounded-xl border border-[#F1E3DD] hover:border-[#FFB199] hover:shadow-card cursor-pointer transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="font-extrabold text-xs text-[#171717] truncate">{team.name}</span>
                <MatchScoreBadge score={team.matchPercentage} size="sm" />
              </div>
              <p className="text-[11px] text-[#64748B] line-clamp-2 mb-2.5">{team.description}</p>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-[#F1E3DD] text-[11px]">
              <span className="text-[#64748B] font-medium">{team.members?.length || 1}/{team.maxMembers || 4} members</span>
              <span className="text-[#F26B4F] font-bold flex items-center gap-0.5 hover:underline">
                View <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
