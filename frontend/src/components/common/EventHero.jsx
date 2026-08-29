import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Badge } from './Badge';
import {
  MapPin,
  Users,
  Activity,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Award,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Radio
} from 'lucide-react';

export const EventHero = ({ event, eventConfig }) => {
  const { user, isAdmin, isOrganizer, isJudge, isParticipant } = useAuth();
  const navigate = useNavigate();

  const domain = eventConfig?.domain || 'GENERAL_TECH';
  const categoryBadge = eventConfig?.badgeText || 'GLOBAL EVENT';
  const subBadge = eventConfig?.subBadge || 'INNOVATION';
  const eventName = event?.name || 'Smart Event Operations';
  const venue = event?.venue || 'San Francisco Tech Pavilion & Live Stream';
  const isLive = event?.status === 'ONGOING' || event?.status === 'LIVE' || true;

  // Role-Specific Primary CTA configuration
  let primaryAction = {
    label: 'Enter Command Center',
    route: '/broadcasts',
    icon: ArrowRight,
  };

  if (isAdmin) {
    primaryAction = {
      label: 'Manage Event & Users',
      route: '/admin/users',
      icon: ShieldCheck,
    };
  } else if (isOrganizer) {
    primaryAction = {
      label: 'Resolve Operational Issues',
      route: '/broadcasts',
      icon: AlertTriangle,
    };
  } else if (isJudge) {
    primaryAction = {
      label: 'Start Next Evaluation',
      route: '/judging',
      icon: Award,
    };
  } else if (isParticipant) {
    primaryAction = {
      label: 'Continue to My Event',
      route: '/teams',
      icon: ArrowRight,
    };
  }

  const ActionIcon = primaryAction.icon;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-white border border-[#F1E3DD] shadow-hero transition-all duration-300">
      {/* Dynamic Event-Specific Abstract Visual Gradient & Ambient Glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#FFF1EA] via-[#FFD6C2]/40 to-[#FFF9F6] pointer-events-none" />

      {/* Domain-Specific Subtle Geometric/Vector Background Pattern */}
      {domain === 'FINTECH' && (
        <svg
          className="absolute right-0 top-0 h-full w-2/5 text-[#FFB199]/20 pointer-events-none"
          viewBox="0 0 400 220"
          fill="none"
        >
          <path d="M0,180 Q100,60 200,120 T400,30" stroke="currentColor" strokeWidth="2.5" fill="none" strokeDasharray="6 4" />
          <path d="M50,220 Q150,110 250,160 T450,80" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <circle cx="200" cy="120" r="6" fill="#F26B4F" fillOpacity="0.4" />
          <circle cx="300" cy="75" r="4" fill="#F26B4F" fillOpacity="0.3" />
          <circle cx="100" cy="140" r="5" fill="#F26B4F" fillOpacity="0.3" />
        </svg>
      )}

      {domain === 'HEALTHTECH' && (
        <svg
          className="absolute right-0 top-0 h-full w-2/5 text-[#FFB199]/20 pointer-events-none"
          viewBox="0 0 400 220"
          fill="none"
        >
          <path d="M0,110 L80,110 L100,40 L120,180 L140,80 L160,130 L180,110 L400,110" stroke="currentColor" strokeWidth="2.5" fill="none" />
          <circle cx="100" cy="40" r="5" fill="#F26B4F" fillOpacity="0.4" />
          <circle cx="120" cy="180" r="5" fill="#F26B4F" fillOpacity="0.4" />
          <circle cx="280" cy="110" r="4" fill="#F26B4F" fillOpacity="0.3" />
        </svg>
      )}

      {domain === 'GENERAL_TECH' && (
        <svg
          className="absolute right-0 top-0 h-full w-2/5 text-[#FFB199]/20 pointer-events-none"
          viewBox="0 0 400 220"
          fill="none"
        >
          <line x1="120" y1="40" x2="280" y2="180" stroke="currentColor" strokeWidth="1.5" />
          <line x1="280" y1="40" x2="120" y2="180" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="120" cy="40" r="6" fill="#F26B4F" fillOpacity="0.4" />
          <circle cx="280" cy="40" r="5" fill="#F26B4F" fillOpacity="0.3" />
          <circle cx="200" cy="110" r="8" fill="#F26B4F" fillOpacity="0.5" />
          <circle cx="120" cy="180" r="5" fill="#F26B4F" fillOpacity="0.3" />
          <circle cx="280" cy="180" r="6" fill="#F26B4F" fillOpacity="0.4" />
        </svg>
      )}

      {/* Main Content Area (Compact 160-200px Height) */}
      <div className="relative z-10 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Left Side: Event Details */}
        <div className="space-y-3 max-w-2xl">
          {/* Top Badges & Live Status */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F26B4F] bg-white px-2.5 py-0.5 rounded-full border border-[#FFD6C2] shadow-subtle">
              {categoryBadge}
            </span>
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wide">
              {subBadge}
            </span>

            {isLive && (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-[#F26B4F] bg-[#FFF0EA] px-2.5 py-0.5 rounded-full border border-[#FFD6C2]">
                <span className="w-2 h-2 rounded-full bg-[#F26B4F] animate-pulse" />
                <span>LIVE ON-SITE</span>
              </span>
            )}
          </div>

          {/* Event Title */}
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#171717] tracking-tight leading-snug">
              {eventName}
            </h1>
            <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5 text-[#F26B4F] flex-shrink-0" />
              <span>{venue}</span>
            </p>
          </div>

          {/* Turnout & Velocity Micro Bar */}
          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#171717]">
              <Users className="w-3.5 h-3.5 text-[#F26B4F]" />
              <span>1,036 checked in</span>
              <span className="text-[#94A3B8] font-normal">&bull;</span>
              <span className="text-[#F26B4F]">83% attendance</span>
            </div>

            <div className="w-24 sm:w-32 h-2 bg-[#F1E3DD] rounded-full overflow-hidden border border-[#F1E3DD]">
              <div
                className="h-full bg-gradient-to-r from-[#FFB199] to-[#F26B4F] rounded-full"
                style={{ width: '83%' }}
              />
            </div>
          </div>
        </div>

        {/* Right Side: Role-Specific Single Primary CTA */}
        <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-center gap-2 flex-shrink-0">
          <button
            onClick={() => navigate(primaryAction.route)}
            className="px-6 py-3.5 btn-primary-gradient text-white rounded-xl text-xs font-bold shadow-card flex items-center gap-2 hover:shadow-peach-glow group"
          >
            <span>{primaryAction.label}</span>
            <ActionIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <span className="text-[10px] text-[#64748B] text-right font-medium">
            Authorized role: <strong className="text-[#171717] uppercase">{user?.role || 'ORGANIZER'}</strong>
          </span>
        </div>
      </div>
    </section>
  );
};
