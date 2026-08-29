import React, { useState } from 'react';
import { useEvent } from '../context/EventContext';
import { Badge } from '../components/common/Badge';
import { Calendar, Clock, MapPin, Sparkles, User, Bell, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export const Schedule = () => {
  const { activeEvent } = useEvent();
  const [dayFilter, setDayFilter] = useState('DAY_1');

  const scheduleData = [
    {
      id: 1,
      time: '08:30 AM - 09:30 AM',
      title: 'Badge Pick-up, Breakfast & Team Formation Networking',
      room: 'Main Hall & Lounge 4',
      speaker: 'Event Operations Team',
      track: 'General',
      isLive: false,
      isCompleted: true,
    },
    {
      id: 2,
      time: '09:30 AM - 10:15 AM',
      title: 'Opening Keynote: Autonomous AI Agents & Real-Time Tool Calling',
      room: 'Main Hall',
      speaker: 'Dr. Evelyn Reed (Google DeepMind Fellow)',
      track: 'AI Keynote',
      isLive: false,
      isCompleted: true,
    },
    {
      id: 3,
      time: '10:30 AM - 12:00 PM',
      title: 'Workshop A: Multi-Agent Systems in Production with WebSocket Telemetry',
      room: 'Workshop A (Lab 1)',
      speaker: 'Marcus Vance (Principal AI Architect)',
      track: 'AI Architecture',
      isLive: true,
      isCompleted: false,
    },
    {
      id: 4,
      time: '11:00 AM - 12:30 PM',
      title: 'Workshop B: ZK Proofs & High-Throughput Sub-Second State Channels',
      room: 'Workshop B (Lab 2)',
      speaker: 'Elena Rostova (Cryptographic Engineer)',
      track: 'Web3 & Security',
      isLive: false,
      isCompleted: false,
    },
    {
      id: 5,
      time: '01:00 PM - 02:00 PM',
      title: 'Builder Lunch & 1:1 Technical Mentor Office Hours',
      room: 'Lounge 4 & Patio',
      speaker: '20+ Industry Mentors',
      track: 'Mentorship',
      isLive: false,
      isCompleted: false,
    },
    {
      id: 6,
      time: '05:00 PM - 05:30 PM',
      title: 'Project Submission Code Freeze & GitHub Repository Lock',
      room: 'Online Portal',
      speaker: 'Judging Committee',
      track: 'Milestone',
      isLive: false,
      isCompleted: false,
    },
    {
      id: 7,
      time: '06:00 PM - 08:00 PM',
      title: 'Top 10 Live Demo Pitches & Awards Ceremony',
      room: 'Main Hall Stage',
      speaker: 'Judging Panel & Sponsors',
      track: 'Championship',
      isLive: false,
      isCompleted: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="brand" size="xs">EVENT TIMELINE</Badge>
            <span className="text-xs text-ink-secondary">{activeEvent?.name}</span>
          </div>
          <h1 className="text-2xl font-black text-ink-primary mt-1 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-brand-orange" />
            <span>Master Event Schedule</span>
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Real-time sessions, workshop capacities, and key hackathon milestones
          </p>
        </div>

        <div className="flex items-center gap-1 bg-canvas-card p-1 rounded-xl border border-canvas-border self-start sm:self-auto">
          <button
            onClick={() => setDayFilter('DAY_1')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              dayFilter === 'DAY_1'
                ? 'bg-canvas-warm text-brand-orange shadow-subtle border border-canvas-border'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            Day 1: Build & Keynotes
          </button>
          <button
            onClick={() => setDayFilter('DAY_2')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              dayFilter === 'DAY_2'
                ? 'bg-canvas-warm text-brand-orange shadow-subtle border border-canvas-border'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            Day 2: Demos & Awards
          </button>
        </div>
      </div>

      {/* Schedule Timeline List */}
      <div className="space-y-3">
        {scheduleData.map((item) => (
          <div
            key={item.id}
            className={`app-card p-5 transition-all ${
              item.isLive
                ? 'border-brand-orange bg-[#FDF2EE]/20 shadow-card'
                : item.isCompleted
                ? 'opacity-70 bg-canvas-card'
                : 'bg-canvas-card'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-ink-primary flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-brand-orange" />
                    <span>{item.time}</span>
                  </span>

                  <Badge variant={item.isLive ? 'brand' : 'default'} size="xs">
                    {item.track}
                  </Badge>

                  {item.isLive && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-ops-teal bg-ops-light px-2 py-0.5 rounded border border-[#CCFBF1]">
                      <span className="w-1.5 h-1.5 rounded-full bg-ops-teal animate-ping" />
                      <span>HAPPENING NOW</span>
                    </span>
                  )}

                  {item.isCompleted && (
                    <span className="flex items-center gap-1 text-[11px] text-ink-subtle">
                      <CheckCircle2 className="w-3 h-3 text-state-success" />
                      <span>Concluded</span>
                    </span>
                  )}
                </div>

                <h3 className="font-extrabold text-base text-ink-primary">{item.title}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary pt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-ink-subtle" />
                    <span className="font-semibold text-ink-primary">{item.room}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-ink-subtle" />
                    <span>{item.speaker}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto">
                <button
                  onClick={() => toast.success(`Reminder set for: ${item.title}`)}
                  className="px-3 py-1.5 bg-canvas-warm hover:bg-[#FDF2EE] border border-canvas-border hover:border-brand-orange text-ink-primary hover:text-brand-orange rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Notify Me</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
