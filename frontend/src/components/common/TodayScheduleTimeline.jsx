import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Calendar, ArrowRight, CheckCircle2, PlayCircle } from 'lucide-react';
import { Badge } from './Badge';

export const TodayScheduleTimeline = ({ schedule = [] }) => {
  const defaultSchedule = [
    { time: '09:00 AM', title: 'Opening Keynote & Plenary', location: 'Main Stage', status: 'COMPLETED' },
    { time: '11:00 AM', title: 'AI Agent Swarms & Tooling Lab', location: 'Workshop Lab A', status: 'LIVE' },
    { time: '01:00 PM', title: 'Networking Lunch & Office Hours', location: 'Patio & Lounge 4', status: 'UPCOMING' },
    { time: '03:00 PM', title: 'Final Project Reviews & Demos', location: 'Innovation Arena', status: 'UPCOMING' },
    { time: '05:00 PM', title: 'Closing Awards & Celebration', location: 'Main Auditorium', status: 'UPCOMING' },
  ];

  const items = schedule.length > 0 ? schedule : defaultSchedule;

  return (
    <section className="app-card p-5 bg-white border-[#F1E3DD] space-y-4 shadow-subtle">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#F1E3DD] pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#F26B4F]" />
          <h2 className="font-black text-xs uppercase tracking-wider text-[#171717]">
            Today at EVENTX
          </h2>
          <Badge variant="brand" size="xs">Live Master Timeline</Badge>
        </div>

        <Link
          to="/schedule"
          className="text-xs font-bold text-[#F26B4F] hover:text-[#E85337] hover:underline flex items-center gap-1"
        >
          <span>View Full Schedule</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Horizontal / Grid Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {items.map((item, idx) => {
          const isLive = item.status === 'LIVE';
          const isCompleted = item.status === 'COMPLETED';

          return (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                isLive
                  ? 'bg-[#FFF0EA] border-[#FFD6C2] shadow-subtle ring-1 ring-[#FFD6C2]'
                  : isCompleted
                  ? 'bg-[#FFF9F6] border-[#F1E3DD] opacity-80'
                  : 'bg-white border-[#F1E3DD] hover:border-[#FFD6C2]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="font-mono text-[11px] font-bold text-[#171717] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#F26B4F]" />
                    <span>{item.time}</span>
                  </span>

                  {isLive && (
                    <span className="inline-flex items-center gap-1 text-[9px] font-black text-[#F26B4F] bg-white px-1.5 py-0.5 rounded border border-[#FFD6C2]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F26B4F] animate-pulse" />
                      <span>NOW</span>
                    </span>
                  )}

                  {isCompleted && (
                    <span className="text-[9px] font-bold text-[#64748B]">
                      ✓ Done
                    </span>
                  )}
                </div>

                <h3 className="font-black text-xs text-[#171717] leading-snug line-clamp-2">
                  {item.title}
                </h3>
              </div>

              <p className="text-[10px] text-[#64748B] mt-2 pt-2 border-t border-[#F1E3DD] truncate">
                {item.location}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
