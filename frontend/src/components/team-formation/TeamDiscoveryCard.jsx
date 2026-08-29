import React from 'react';
import { MatchScoreBadge } from './MatchScoreBadge';
import { Badge } from '../common/Badge';
import { Users, UserPlus, CheckCircle2, Shield, ArrowRight } from 'lucide-react';

export const TeamDiscoveryCard = ({ team, onJoin, onLeave, isCurrentMember, isCurrentLeader, userSkills = [] }) => {
  const { name, description, openRoles = [], tags = [], members = [], maxMembers = 4, matchPercentage, matchReason, matchedSkills = [] } = team;
  const isFull = members.length >= maxMembers;

  return (
    <div className="bg-white rounded-xl border border-[#EDE4DE] p-5 shadow-subtle hover:shadow-card hover:border-[#FFB09A] transition-all flex flex-col justify-between h-full">
      <div>
        {/* Top Header & Match Badge */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h3 className="font-bold text-base text-[#171717] leading-snug">{name}</h3>
            <div className="flex items-center gap-2 mt-1 text-xs text-[#686868]">
              <span className="flex items-center gap-1 font-medium">
                <Users className="w-3.5 h-3.5 text-[#F45D48]" />
                {members.length}/{maxMembers} Members
              </span>
              {isFull ? (
                <Badge variant="warning" size="xs">Full Team</Badge>
              ) : (
                <span className="text-[10px] font-bold text-[#E85D48] bg-[#FFF0EA] px-2 py-0.5 rounded border border-[#FFD2C5]">
                  {maxMembers - members.length} Open Slots
                </span>
              )}
            </div>
          </div>
          {matchPercentage !== undefined && <MatchScoreBadge score={matchPercentage} size="sm" />}
        </div>

        {/* Description */}
        <p className="text-xs text-[#686868] line-clamp-3 mb-4 leading-relaxed">{description || 'No description provided.'}</p>

        {/* Match Breakdown & Skills Match */}
        {matchedSkills.length > 0 && (
          <div className="mb-3 p-2 bg-[#FFF7F2] rounded-lg border border-[#FFD2C5] text-[11px] text-[#E85D48]">
            <span className="font-semibold">Matching your skills: </span>
            <span className="font-medium">{matchedSkills.join(', ')}</span>
          </div>
        )}

        {/* Desired Open Roles */}
        {openRoles.length > 0 && (
          <div className="mb-3">
            <p className="text-[10px] font-bold text-[#999999] uppercase tracking-wider mb-1.5">Seeking Expertise:</p>
            <div className="flex flex-wrap gap-1.5">
              {openRoles.map((role, idx) => (
                <span
                  key={idx}
                  className="text-[11px] bg-[#FFF0EA] text-[#E85D48] px-2 py-0.5 rounded-md border border-[#FFD2C5] font-medium"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tech Tags */}
        {tags.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-1">
              {tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[10px] bg-[#FFF9F5] text-[#686868] px-2 py-0.5 rounded font-mono border border-[#EDE4DE]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Team Members List Avatars */}
        <div className="border-t border-[#EDE4DE] pt-3 mb-4">
          <p className="text-[10px] font-bold text-[#999999] uppercase tracking-wider mb-2">Current Roster:</p>
          <div className="flex items-center gap-2 flex-wrap">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-1.5 bg-[#FFF9F5] border border-[#EDE4DE] px-2 py-1 rounded-full text-xs"
                title={m.user?.name}
              >
                {m.user?.avatar ? (
                  <img src={m.user.avatar} alt={m.user.name} className="w-5 h-5 rounded-full object-cover" />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-[#171717] text-white flex items-center justify-center font-bold text-[10px]">
                    {m.user?.name?.[0] || 'U'}
                  </div>
                )}
                <span className="font-medium text-[#171717] text-[11px] truncate max-w-[90px]">{m.user?.name}</span>
                {m.role === 'leader' && <Shield className="w-3 h-3 text-[#F45D48]" title="Team Leader" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2 border-t border-[#EDE4DE]">
        {isCurrentMember ? (
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-xs text-[#16A085] font-bold">
              <CheckCircle2 className="w-4 h-4 text-[#F45D48]" /> You're in this team
            </span>
            <button
              onClick={() => onLeave(team.id)}
              className="text-xs text-[#E45757] hover:underline font-semibold"
            >
              Leave Team
            </button>
          </div>
        ) : (
          <button
            onClick={() => onJoin(team.id)}
            disabled={isFull}
            className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              isFull
                ? 'bg-[#FFF9F5] text-[#999999] cursor-not-allowed border border-[#EDE4DE]'
                : 'btn-primary-gradient text-white shadow-subtle'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{isFull ? 'Team is Full' : 'Request Collaboration'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
