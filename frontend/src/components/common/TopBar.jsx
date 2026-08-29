import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useEvent } from '../../context/EventContext';
import { Sparkles, MapPin, LogIn, Radio, Shield } from 'lucide-react';

export const TopBar = ({ onOpenLogin, onOpenCopilot }) => {
  const { user, isAuthenticated } = useAuth();
  const { activeEvent } = useEvent();

  return (
    <header className="h-16 bg-white border-b border-[#F1E3DD] px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-20 shadow-subtle">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
        {/* Left: Active Event Breadcrumb & Real-time Indicator */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-black text-xs sm:text-sm text-[#171717] truncate max-w-xs sm:max-w-md">
                {activeEvent?.name || 'Global AI & Web3 Innovators Hackathon 2026'}
              </h2>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#F26B4F] bg-[#FFF0EA] px-2.5 py-0.5 rounded-full border border-[#FFD6C2] flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F26B4F] animate-pulse" />
                <span>● LIVE</span>
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] truncate max-w-md hidden sm:flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-[#F26B4F] flex-shrink-0" />
              <span className="truncate">{activeEvent?.venue || 'San Francisco Tech Pavilion & Live Stream'}</span>
            </p>
          </div>
        </div>

        {/* Right: Live Telemetry, Single Ask EVENTX Button, Role Badge */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-[#FFF0EA] border border-[#FFD6C2] rounded-full text-xs font-bold text-[#F26B4F]">
            <span className="w-2 h-2 rounded-full bg-[#F26B4F] animate-pulse" />
            <span>1,036 checked in &bull; 83% attendance</span>
          </div>

          {/* Single "Ask EVENTX" Trigger */}
          <button
            onClick={onOpenCopilot}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-[#FFF0EA] border border-[#FFD6C2] text-[#171717] hover:text-[#F26B4F] rounded-xl text-xs font-bold transition-all shadow-subtle group"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F26B4F] transition-transform group-hover:scale-110" />
            <span>Ask EVENTX</span>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2 pl-2 border-l border-[#F1E3DD]">
              <div className="flex items-center gap-1.5 bg-[#FFF9F6] border border-[#F1E3DD] px-2.5 py-1 rounded-lg text-xs font-bold">
                <Shield className="w-3.5 h-3.5 text-[#F26B4F]" />
                <span className="text-[#171717] uppercase text-[11px]">{user?.role}</span>
              </div>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="text-xs font-bold btn-primary-gradient text-white px-4 py-2 rounded-xl shadow-subtle flex items-center gap-1.5 transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
