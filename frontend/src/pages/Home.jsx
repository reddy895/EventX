import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { Badge } from '../components/common/Badge';
import {
  Layers,
  Sparkles,
  QrCode,
  Users,
  Radio,
  Award,
  BarChart3,
  ArrowRight,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Activity,
  Zap,
  Bot
} from 'lucide-react';

export const Home = () => {
  const { isAuthenticated, demoLogin } = useAuth();
  const { events } = useEvent();

  const features = [
    {
      icon: QrCode,
      title: 'QR Check-in & Real-Time Velocity',
      description: 'High-speed badge verification with camera scanning, offline local queue, and live telemetry occupancy gauges.',
      badge: 'Live Sync',
    },
    {
      icon: Sparkles,
      title: 'Smart AI Team Matchmaker',
      description: 'Algorithmic compatibility matching participant skills and preferred roles to open team vacancies with match % scores.',
      badge: 'AI Matching',
    },
    {
      icon: Radio,
      title: 'WebSocket Broadcast Center',
      description: 'Instant synchronized announcement feed with priority alarms, scheduled notices, and direct attendee notifications.',
      badge: 'Real-Time',
    },
    {
      icon: Award,
      title: '5-Criteria Evaluation Rubric',
      description: 'Focused evaluation screen across Innovation, Architecture, UX, Impact, and Demo with blind review mode.',
      badge: 'Fair Review',
    },
    {
      icon: BarChart3,
      title: 'Live Podium & Segmented Analytics',
      description: 'Real-time leaderboard with rank shift movements and segmented attendance & talent heatmaps.',
      badge: 'Telemetry',
    },
    {
      icon: Bot,
      title: 'EVENTX Embedded Intelligence',
      description: 'Natural language operational intelligence that answers capacity bottlenecks, attendance velocity, and review backlog.',
      badge: 'Copilot',
    },
  ];

  return (
    <div className="space-y-12 py-2">
      {/* Editorial Hero with Official Logo */}
      <section className="app-card p-8 sm:p-12 bg-white border-[#EDE4DE] text-center relative overflow-hidden shadow-card">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex justify-center mb-2">
            <img
              src="/eventx-logo.png"
              alt="EVENTX - ONE EVENT. ONE PLATFORM. ZERO CHAOS."
              className="h-24 sm:h-32 w-auto object-contain drop-shadow-xs"
            />
          </div>

          <p className="text-sm sm:text-base text-[#686868] max-w-2xl mx-auto leading-relaxed">
            Consolidate registrations, QR check-in stations, AI team matchmaking, WebSocket broadcasts, 5-criteria judging rubrics, and embedded AI telemetry into a single high-density command dashboard.
          </p>

          {/* CTA Buttons with Signature Gradient */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/dashboard"
              className="px-6 py-3 btn-primary-gradient text-white rounded-xl font-bold text-xs shadow-subtle transition-all flex items-center gap-2"
            >
              <span>Launch Command Center</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/events"
              className="px-6 py-3 bg-white hover:bg-[#FFF0EA] text-[#171717] hover:text-[#E85D48] border border-[#FFD2C5] rounded-xl font-bold text-xs shadow-subtle transition-all flex items-center gap-2"
            >
              <Calendar className="w-4 h-4 text-[#F45D48]" />
              <span>Explore Active Events</span>
            </Link>
          </div>

          {/* Role Simulation Shortcuts */}
          <div className="pt-6 border-t border-[#EDE4DE] max-w-lg mx-auto">
            <p className="text-[10px] font-bold text-[#999999] uppercase tracking-wider mb-2">
              Instant 1-Click Demo Login:
            </p>
            <div className="flex items-center justify-center gap-2 flex-wrap text-xs">
              <button
                onClick={() => demoLogin('ORGANIZER')}
                className="px-3 py-1 bg-[#FFF9F5] border border-[#EDE4DE] hover:border-[#FFB09A] text-[#171717] hover:text-[#E85D48] font-bold rounded-lg transition-all"
              >
                Organizer Station
              </button>
              <button
                onClick={() => demoLogin('JUDGE')}
                className="px-3 py-1 bg-[#FFF9F5] border border-[#EDE4DE] hover:border-[#FFB09A] text-[#171717] hover:text-[#E85D48] font-bold rounded-lg transition-all"
              >
                Judge Portal
              </button>
              <button
                onClick={() => demoLogin('PARTICIPANT')}
                className="px-3 py-1 bg-[#FFF9F5] border border-[#EDE4DE] hover:border-[#FFB09A] text-[#171717] hover:text-[#E85D48] font-bold rounded-lg transition-all"
              >
                Participant Hub
              </button>
              <button
                onClick={() => demoLogin('ADMIN')}
                className="px-3 py-1 bg-[#FFF9F5] border border-[#EDE4DE] hover:border-[#FFB09A] text-[#171717] hover:text-[#E85D48] font-bold rounded-lg transition-all"
              >
                Admin RBAC
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Suite */}
      <section className="space-y-4">
        <div className="text-center max-w-xl mx-auto">
          <Badge variant="brand" size="xs" className="mb-1">BUILT FOR SCALE</Badge>
          <h2 className="text-xl sm:text-2xl font-black text-[#171717]">
            Complete Operations & Intelligence Tooling
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="app-card p-5 bg-white flex flex-col justify-between hover:border-[#FFB09A] hover:shadow-card transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-[#F45D48] bg-[#FFF1E8] border border-[#FFD1B8] shadow-subtle">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant="peach" size="xs">{feat.badge}</Badge>
                  </div>

                  <h3 className="font-black text-sm text-[#171717] mb-1.5">{feat.title}</h3>
                  <p className="text-xs text-[#686868] leading-relaxed">{feat.description}</p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-[#EDE4DE] flex items-center gap-1.5 text-[11px] text-[#E85D48] font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#F45D48]" />
                  <span>Module Synchronized</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
