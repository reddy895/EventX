import React from 'react';
import { useOutletContext, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { getEventThemeConfig, EVENT_DOMAINS } from '../utils/eventConfig';
import { EventHero } from '../components/common/EventHero';
import { TodayScheduleTimeline } from '../components/common/TodayScheduleTimeline';
import { SessionAvailability } from '../components/common/SessionAvailability';
import { MetricCard } from '../components/common/MetricCard';
import { AttentionCard } from '../components/common/AttentionCard';
import { Badge } from '../components/common/Badge';
import { JudgeDashboard } from '../components/dashboard/JudgeDashboard';
import { ParticipantDashboard } from '../components/dashboard/ParticipantDashboard';
import { Login } from './Login';
import {
  Activity,
  Users,
  CheckCircle,
  Award,
  Sparkles,
  ArrowRight,
  Radio,
  ExternalLink,
  MapPin,
  Clock,
  Zap,
  Calendar,
  ShieldCheck,
  Building2,
  HeartPulse,
  Landmark
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Dashboard = () => {
  const { user, isAuthenticated, isJudge, isParticipant, isAdmin, isOrganizer } = useAuth();
  const { activeEvent } = useEvent();
  const eventConfig = getEventThemeConfig(activeEvent);
  const navigate = useNavigate();
  const outletCtx = useOutletContext() || {};
  const { onOpenCopilot } = outletCtx;

  // Unauthenticated visitors immediately see the Login & Demo Candidate Autofill gateway
  if (!isAuthenticated || !user) {
    return <Login />;
  }

  // 1. JUDGE EXPERIENCE: Purpose-built Judge Review Workspace
  if (isJudge && !isAdmin) {
    return <JudgeDashboard />;
  }

  // 2. PARTICIPANT EXPERIENCE: Purpose-built Builder Hub
  if (isParticipant && !isAdmin && !isOrganizer) {
    return <ParticipantDashboard />;
  }

  // 3. ORGANIZER & ADMIN COMMAND CENTER WITH PRECISE GRID ALIGNMENTS
  const isSummitOrConf = eventConfig.domain === EVENT_DOMAINS.FINTECH || eventConfig.domain === EVENT_DOMAINS.TECH_CONFERENCE;

  const venueOccupancy = (eventConfig.venues || [
    { name: 'Main Hall', current: 82, max: 100, pct: 82, status: 'Healthy' },
    { name: 'Workshop A', current: 47, max: 50, pct: 94, status: 'WARNING' },
    { name: 'Workshop B', current: 31, max: 60, pct: 52, status: 'Healthy' },
  ]).map((v) => ({
    ...v,
    color: v.status === 'WARNING' ? 'bg-[#F59E0B]' : v.status === 'CRITICAL' ? 'bg-[#EF4444]' : 'bg-gradient-to-r from-[#FFB199] to-[#F26B4F]',
  }));

  const recentActivity = eventConfig.domain === EVENT_DOMAINS.HEALTHTECH ? [
    { time: '10:42', text: 'Dr. Sarah Lin (Clinical Director) verified badge check-in', category: 'Check-in' },
    { time: '10:41', text: 'Team CareSync submitted "CareSync AI & Clinical Agent"', category: 'Solution' },
    { time: '10:40', text: 'Evaluator 04 scored "FHIR Interoperability Bridge"', category: 'Evaluation' },
    { time: '10:39', text: 'Clinical AI Workshop reached 94% capacity limit', category: 'Alert' },
    { time: '10:35', text: 'Elena Rostova joined Digital Health & Diagnostics squad', category: 'Collaboration' },
  ] : [
    { time: '10:42', text: 'Alex Rivera (VIP Attendee) verified badge check-in', category: 'Check-in' },
    { time: '10:41', text: 'Team Nova submitted "NeuralPulse AI Pipeline"', category: 'Solution' },
    { time: '10:40', text: 'Judge 07 completed evaluation for ChainGuard Zero', category: 'Evaluation' },
    { time: '10:39', text: 'Workshop A reached 94% capacity limit', category: 'Alert' },
    { time: '10:35', text: 'Liam Chen joined Autonomous Finance innovation team', category: 'Collaboration' },
  ];

  return (
    <div className="w-full space-y-6 sm:space-y-8 pb-10">
      {/* 1. REAL EVENT HERO BANNER */}
      <div className="w-full">
        <EventHero event={activeEvent} eventConfig={eventConfig} />
      </div>

      {/* 2. KEY METRICS WITH VISUAL PROGRESS INDICATORS */}
      <section className="w-full space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-black text-xs uppercase tracking-wider text-[#171717]">
              Key Event Telemetry
            </h2>
            <Badge variant="brand" size="xs">Live Sync</Badge>
          </div>
          <span className="text-[11px] text-[#64748B]">Updated real-time</span>
        </div>

        {/* 5-Column Equal Height Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
          <div className="h-full">
            <MetricCard
              title={eventConfig.metrics.attendeesLabel}
              value={eventConfig.metrics.attendeesValue}
              subtitle={eventConfig.metrics.attendeesSub}
              trend="+12% today"
              progress={83}
              icon={Users}
              onClick={() => navigate('/attendees')}
            />
          </div>
          <div className="h-full">
            <MetricCard
              title={eventConfig.metrics.participantsLabel}
              value={eventConfig.metrics.participantsValue}
              subtitle={eventConfig.metrics.participantsSub}
              trend="83% Verified"
              progress={eventConfig.metrics.participantsPct || 83}
              icon={CheckCircle}
              onClick={() => navigate('/check-in')}
            />
          </div>
          <div className="h-full">
            <MetricCard
              title={eventConfig.metrics.solutionsLabel}
              value={eventConfig.metrics.solutionsValue}
              subtitle={eventConfig.metrics.solutionsSub}
              trend="Active"
              progress={eventConfig.metrics.solutionsPct || 70}
              icon={Users}
              onClick={() => navigate('/teams')}
            />
          </div>
          <div className="h-full">
            <MetricCard
              title={eventConfig.metrics.sessionsLabel}
              value={eventConfig.metrics.sessionsValue}
              subtitle={eventConfig.metrics.sessionsSub}
              trend="78% Evaluated"
              progress={78}
              icon={Award}
              onClick={() => navigate('/projects')}
            />
          </div>
          <div className="h-full col-span-2 sm:col-span-1">
            <MetricCard
              title={eventConfig.metrics.healthLabel}
              value={eventConfig.metrics.healthValue}
              subtitle={eventConfig.metrics.healthSub}
              trend="Healthy"
              progress={87}
              icon={Activity}
            />
          </div>
        </div>
      </section>

      {/* 3. TODAY AT EVENTX (Compact Master Timeline) */}
      <div className="w-full">
        <TodayScheduleTimeline schedule={eventConfig.todaySchedule} />
      </div>

      {/* 4. WHAT NEEDS ATTENTION (3 Triage Cards with Equal Height Alignment) */}
      <section className="w-full space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-black text-xs uppercase tracking-wider text-[#171717]">
              What Needs Attention
            </h2>
            <Badge variant="warning" size="xs">3 Priority Items</Badge>
          </div>
          <span className="text-xs text-[#64748B] hidden sm:inline">Priority triage for active organizers</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {eventConfig.attentionItems.map((item, idx) => (
            <div key={idx} className="h-full">
              <AttentionCard
                type={item.type}
                title={item.title}
                problem={item.problem}
                recommendation={item.recommendation}
                actionLabel={item.actionLabel}
                onAction={() => {
                  if (idx === 0) navigate('/broadcasts');
                  if (idx === 1) navigate('/judging');
                  if (idx === 2) navigate('/schedule');
                  toast.success(`Action initiated: ${item.actionLabel}`);
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* 5. SESSION AVAILABILITY & NETWORKING (For Conferences & Summits) */}
      {isSummitOrConf && (
        <div className="w-full">
          <SessionAvailability
            sessions={eventConfig.sessionAvailability}
            networking={eventConfig.networkingOpportunities}
            isSummit={true}
          />
        </div>
      )}

      {/* 6. OPERATIONAL SNAPSHOT & BROADCAST STATUS */}
      <section className="w-full grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {/* Venue Occupancy Snapshot */}
        <div className="app-card p-5 bg-white border-[#F1E3DD] flex flex-col justify-between shadow-subtle h-full">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
                Live Operations Monitor
              </h3>
              <Badge variant="peach" size="xs">Telemetry Active</Badge>
            </div>
            <p className="text-xs text-[#64748B] mb-4">Venue zone occupancy & crowd density</p>

            <div className="space-y-3.5">
              {venueOccupancy.map((v, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#171717]">{v.name}</span>
                    <span className="font-mono text-[#64748B] text-[11px]">
                      {v.current} / {v.max} ({v.pct}%) {v.status === 'WARNING' && <span className="text-[#F59E0B] font-bold font-sans ml-1">&bull; WARNING</span>}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#F1E3DD] rounded-full overflow-hidden border border-[#F1E3DD]">
                    <div className={`h-full rounded-full ${v.color}`} style={{ width: `${v.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1E3DD] flex justify-between items-center text-xs">
            <span className="text-[11px] text-[#94A3B8]">Updated 10s ago</span>
            <button
              onClick={onOpenCopilot}
              className="text-xs font-bold text-[#F26B4F] hover:text-[#E85337] hover:underline flex items-center gap-1"
            >
              <span>Ask AI Insights</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Judging / Evaluation Summary */}
        <div className="app-card p-5 bg-white border-[#F1E3DD] flex flex-col justify-between shadow-subtle h-full">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
                {eventConfig.judgingTitle}
              </h3>
              <Badge variant="brand" size="xs">78% Complete</Badge>
            </div>
            <p className="text-xs text-[#64748B] mb-3">167 / 214 submissions evaluated</p>

            <div className="space-y-2.5 text-xs bg-[#FFF9F6] p-3 rounded-xl border border-[#F1E3DD] mb-3">
              <div className="flex justify-between">
                <span className="text-[#64748B] font-medium">Awaiting First Review:</span>
                <span className="font-black text-[#F26B4F] font-mono">12 proposals</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B] font-medium">Average Evaluation:</span>
                <span className="font-black text-[#171717] font-mono">84.6 / 100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B] font-medium">Evaluators Active:</span>
                <span className="font-bold text-[#F26B4F] font-mono">18 / 20</span>
              </div>
            </div>

            {/* Broadcast Status Widget */}
            <div className="p-2.5 bg-white rounded-xl border border-[#F1E3DD] text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#F26B4F] animate-pulse" />
                <span className="font-bold text-[#171717]">Broadcasts Live</span>
              </div>
              <span className="text-[11px] text-[#94A3B8]">Last: 2 min ago</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1E3DD] flex justify-between items-center">
            <Link
              to="/broadcasts"
              className="text-xs font-bold text-[#64748B] hover:text-[#171717]"
            >
              Manage Broadcasts
            </Link>
            <Link
              to="/judging"
              className="text-xs font-bold text-[#F26B4F] hover:text-[#E85337] hover:underline flex items-center gap-1"
            >
              <span>Open Evaluation</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Live Activity Stream */}
        <div className="app-card p-5 bg-white border-[#F1E3DD] flex flex-col justify-between shadow-subtle h-full">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
                Live Activity
              </h3>
              <div className="flex items-center gap-1 text-[11px] font-bold text-[#F26B4F]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F26B4F]" />
                <span>STREAM ACTIVE</span>
              </div>
            </div>
            <p className="text-xs text-[#64748B] mb-3">5 latest timestamped updates</p>

            <div className="space-y-2.5">
              {recentActivity.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs leading-tight">
                  <span className="font-mono text-[11px] text-[#94A3B8] flex-shrink-0 mt-0.5">{item.time}</span>
                  <span className="text-[#64748B] flex-shrink-0">&bull;</span>
                  <span className="text-[#171717] truncate">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1E3DD] flex justify-between items-center text-[11px] text-[#94A3B8]">
            <span>WebSocket Live Engine</span>
            <Link to="/attendees" className="text-xs font-bold text-[#F26B4F] hover:text-[#E85337] hover:underline">
              View All Attendees &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
