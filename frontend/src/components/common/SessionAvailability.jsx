import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Sparkles, Clock, ArrowRight, MapPin } from 'lucide-react';
import { Badge } from './Badge';

export const SessionAvailability = ({ sessions = [], networking = [], isSummit = false }) => {
  const defaultSessions = [
    { name: 'AI & Banking Keynote', current: 82, max: 100, pct: 82, status: 'Available' },
    { name: 'Autonomous Finance Panel', current: 32, max: 50, pct: 64, status: 'Available' },
    { name: 'Future of Payments Lab', current: 55, max: 60, pct: 91, status: 'Nearly Full' },
    { name: 'Networking Lounge', current: 24, max: 50, pct: 48, status: 'Available' },
  ];

  const defaultNetworking = [
    { title: 'Investor Meetup & VC Hours', time: '10:30 AM', location: 'Private Suite 401' },
    { title: 'Founder Connect & Speed Pitching', time: '01:30 PM', location: 'Lounge A' },
    { title: 'AI Banking Leaders Roundtable', time: '03:00 PM', location: 'Executive Boardroom' },
    { title: 'Summit Networking Mixer', time: '06:00 PM', location: 'Rooftop Terrace' },
  ];

  const sessionList = sessions.length > 0 ? sessions : defaultSessions;
  const networkingList = networking.length > 0 ? networking : defaultNetworking;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Session Capacity & Availability */}
      <div className="app-card p-5 bg-white border-[#F1E3DD] flex flex-col justify-between shadow-subtle">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
              Session Availability & Occupancy
            </h3>
            <Badge variant="peach" size="xs">Live Telemetry</Badge>
          </div>
          <p className="text-xs text-[#64748B] mb-4">Real-time room occupancy and seat availability</p>

          <div className="space-y-3.5">
            {sessionList.map((s, idx) => {
              const isNearlyFull = s.pct >= 90;
              const isFull = s.pct >= 100;

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#171717]">{s.name}</span>
                    <span className="font-mono text-xs text-[#64748B]">
                      {s.current} / {s.max} ({s.pct}%)
                      {isNearlyFull && (
                        <span className="text-[#F59E0B] font-bold font-sans ml-1.5">&bull; Nearly Full</span>
                      )}
                      {isFull && (
                        <span className="text-[#EF4444] font-bold font-sans ml-1.5">&bull; Full</span>
                      )}
                    </span>
                  </div>

                  <div className="w-full h-2 bg-[#F1E3DD] rounded-full overflow-hidden border border-[#F1E3DD]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isFull
                          ? 'bg-[#EF4444]'
                          : isNearlyFull
                          ? 'bg-[#F59E0B]'
                          : 'bg-gradient-to-r from-[#FFB199] to-[#F26B4F]'
                      }`}
                      style={{ width: `${Math.min(100, s.pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#F1E3DD] flex justify-between items-center text-xs">
          <span className="text-[11px] text-[#94A3B8]">Updated 15s ago</span>
          <Link to="/schedule" className="font-bold text-[#F26B4F] hover:text-[#E85337] hover:underline flex items-center gap-1">
            <span>Explore All Rooms</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Networking Opportunities */}
      <div className="app-card p-5 bg-white border-[#F1E3DD] flex flex-col justify-between shadow-subtle">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F26B4F]" />
              <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
                Networking Opportunities
              </h3>
            </div>
            <span className="text-[10px] font-bold text-[#F26B4F] bg-[#FFF0EA] px-2 py-0.5 rounded border border-[#FFD6C2]">
              {networkingList.length} Active Today
            </span>
          </div>
          <p className="text-xs text-[#64748B] mb-3">1:1 investor meetings, peer roundtables & founder lounges</p>

          <div className="space-y-2.5">
            {networkingList.map((net, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-[#FFF9F6] rounded-xl border border-[#F1E3DD] flex items-center justify-between text-xs"
              >
                <div>
                  <h4 className="font-bold text-[#171717]">{net.title}</h4>
                  <p className="text-[11px] text-[#64748B] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[#F26B4F]" />
                    <span>{net.location}</span>
                  </p>
                </div>

                <span className="font-mono text-xs font-bold text-[#F26B4F] bg-white px-2 py-1 rounded-lg border border-[#F1E3DD]">
                  {net.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#F1E3DD] flex justify-between items-center text-xs">
          <span className="text-[11px] text-[#94A3B8]">Smart Matching Enabled</span>
          <Link to="/teams" className="font-bold text-[#F26B4F] hover:text-[#E85337] hover:underline flex items-center gap-1">
            <span>Explore Networking &rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
