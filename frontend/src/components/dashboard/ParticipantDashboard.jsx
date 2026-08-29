import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEvent } from '../../context/EventContext';
import { getEventThemeConfig, EVENT_DOMAINS } from '../../utils/eventConfig';
import api from '../../utils/api';
import { Badge } from '../common/Badge';
import { QRCodePassModal } from '../registration/QRCodePassModal';
import {
  QrCode,
  Users,
  Award,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Radio,
  ArrowRight,
  Sparkles,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import toast from 'react-hot-toast';

export const ParticipantDashboard = () => {
  const { user } = useAuth();
  const { activeEvent } = useEvent();
  const eventConfig = getEventThemeConfig(activeEvent);
  const navigate = useNavigate();

  const [myPasses, setMyPasses] = useState([]);
  const [teams, setTeams] = useState([]);
  const [mySubmission, setMySubmission] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [selectedPassForQR, setSelectedPassForQR] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [passRes, annRes] = await Promise.all([
          api.get('/registrations/my-passes'),
          activeEvent?.id ? api.get(`/announcements/event/${activeEvent.id}`) : Promise.resolve({ data: [] }),
        ]);

        setMyPasses(passRes.data || []);
        setAnnouncements(annRes.data || []);

        if (activeEvent?.id) {
          const teamRes = await api.get(`/teams/event/${activeEvent.id}`);
          setTeams(teamRes.data || []);

          const subRes = await api.get(`/judging/event/${activeEvent.id}/submissions`);
          const found = subRes.data?.find((s) => s.team?.members?.some((m) => m.userId === user?.id) || s.team?.leaderId === user?.id);
          setMySubmission(found || subRes.data?.[0]);
        }
      } catch (err) {
        console.error('Failed to load participant hub data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeEvent?.id, user?.id]);

  const currentPass = myPasses.find((p) => p.eventId === activeEvent?.id) || myPasses[0] || {
    id: 'pass-demo-01',
    qrCode: `PASS-${(activeEvent?.name || 'GLOBAL').replace(/[^a-zA-Z0-9]/g, '').substring(0, 6).toUpperCase()}-${(user?.name || 'ALEX').replace(/[^a-zA-Z0-9]/g, '').substring(0, 4).toUpperCase()}-7F3A9C12`,
    ticketType: 'VIP_ACCESS',
    checkedIn: true,
    event: activeEvent,
    user: user,
  };
  const myTeam = teams.find((t) => t.isMember) || teams[0] || {
    id: 'team-demo-01',
    name: 'Team Nova (AI Core)',
    description: 'Autonomous multi-agent orchestration for real-time operations.',
    members: [{ user: { name: user?.name || 'Alex Rivera' } }],
    openRoles: ['Frontend Engineer', 'Pitch Lead'],
    tags: ['AI', 'React', 'Python'],
    isMember: true,
  };
  const isCheckedIn = currentPass?.checkedIn ?? true;

  return (
    <div className="space-y-8 pb-8">
      {/* 1. PARTICIPANT HERO BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-white border border-[#F1E3DD] shadow-hero">
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFF1EA] via-[#FFD6C2]/40 to-[#FFF9F6] pointer-events-none" />

        <div className="relative z-10 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F26B4F] bg-white px-2.5 py-0.5 rounded-full border border-[#FFD6C2] shadow-subtle">
                {eventConfig.participant.hubLabel}
              </span>
              <span className="text-[10px] font-bold text-[#64748B]">
                {activeEvent?.name}
              </span>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#171717] tracking-tight">
                Welcome back, {user?.name || 'Builder'}.
              </h1>
              <p className="text-xs text-[#64748B] mt-1">
                Your personal collaboration command center: badge pass, team roster, submission status, and schedule.
              </p>
            </div>

            {/* Check-in Status Pill */}
            <div className="flex items-center gap-3 pt-1">
              {isCheckedIn ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981] bg-[#ECFDF5] px-3 py-1 rounded-full border border-[#A7F3D0]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>✓ Checked In & Verified</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F59E0B] bg-[#FFFBEB] px-3 py-1 rounded-full border border-[#FDE68A]">
                  <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Pending QR Verification</span>
                </span>
              )}

              <span className="text-xs text-[#64748B]">
                Team: <strong className="text-[#171717]">{myTeam?.name || eventConfig.participant.teamDefault}</strong>
              </span>
            </div>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-center gap-2.5 flex-shrink-0">
            <button
              onClick={() => navigate('/schedule')}
              className="px-6 py-3.5 btn-primary-gradient text-white rounded-xl text-xs font-bold shadow-card flex items-center gap-2 hover:shadow-peach-glow group"
            >
              <Calendar className="w-4 h-4" />
              <span>View My Schedule</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => currentPass && setSelectedPassForQR(currentPass)}
              className="px-4 py-2 bg-white hover:bg-[#FFF0EA] border border-[#FFD6C2] text-[#171717] hover:text-[#F26B4F] rounded-xl text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5"
            >
              <QrCode className="w-3.5 h-3.5 text-[#F26B4F]" />
              <span>Show Digital Pass</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. THREE CORE PARTICIPANT PILLARS: MY TEAM + MY PROJECT + NEXT UP */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* PILLAR 1: MY TEAM */}
        <div className="app-card p-5 bg-white border-[#F1E3DD] flex flex-col justify-between shadow-subtle">
          <div>
            <div className="flex items-center justify-between mb-3 border-b border-[#F1E3DD] pb-2.5">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#F26B4F]" />
                <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
                  My Innovation Team
                </h3>
              </div>
              <Badge variant="brand" size="xs">
                {myTeam?.name || eventConfig.participant.teamDefault}
              </Badge>
            </div>

            <p className="text-xs text-[#64748B] mb-3 leading-relaxed line-clamp-2">
              {myTeam?.description || 'Building autonomous intelligent pipelines and models with seamless real-time compliance.'}
            </p>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider block">
                Team Roster ({myTeam?.members?.length || 4}/4 Members):
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(myTeam?.members || [
                  { id: 1, user: { name: 'Alex Rivera' }, role: 'leader' },
                  { id: 2, user: { name: 'Priya Sharma' }, role: 'member' },
                  { id: 3, user: { name: 'Liam Chen' }, role: 'member' },
                  { id: 4, user: { name: 'Maya Patel' }, role: 'member' },
                ]).map((m, i) => (
                  <div key={i} className="p-1.5 bg-[#FFF9F6] rounded-lg border border-[#F1E3DD] flex items-center gap-1.5 text-xs">
                    <div className="w-5 h-5 rounded-md bg-[#F26B4F] text-white flex items-center justify-center font-bold text-[9px]">
                      {m.user?.name?.[0] || 'B'}
                    </div>
                    <div className="truncate">
                      <p className="font-bold text-[#171717] truncate text-[10px]">{m.user?.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1E3DD] flex justify-end">
            <Link
              to="/teams"
              className="text-xs font-bold text-[#F26B4F] hover:text-[#E85337] hover:underline flex items-center gap-1"
            >
              <span>View Full Team Portal</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* PILLAR 2: MY PROJECT */}
        <div className="app-card p-5 bg-white border-[#F1E3DD] flex flex-col justify-between shadow-subtle">
          <div>
            <div className="flex items-center justify-between mb-3 border-b border-[#F1E3DD] pb-2.5">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#F26B4F]" />
                <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
                  My Project Submission
                </h3>
              </div>
              <Badge variant="peach" size="xs">
                {mySubmission ? '✓ Submitted' : 'Pending Review'}
              </Badge>
            </div>

            <div className="space-y-2.5">
              <div>
                <h4 className="font-black text-sm text-[#171717]">
                  {mySubmission?.title || eventConfig.participant.solutionDefault}
                </h4>
                <p className="text-xs text-[#64748B] mt-0.5 line-clamp-2">
                  {mySubmission?.description || 'Autonomous real-time synthesis agent with streaming telemetry and compliance.'}
                </p>
              </div>

              <div className="p-2.5 bg-[#FFF9F6] rounded-xl border border-[#F1E3DD] space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Innovation Track:</span>
                  <span className="font-bold text-[#171717]">{mySubmission?.category || eventConfig.participant.trackDefault}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Review Status:</span>
                  <span className="font-bold text-[#F26B4F]">Under Evaluation</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1E3DD] flex justify-end">
            <Link
              to="/judging/submissions"
              className="text-xs font-bold text-[#F26B4F] hover:text-[#E85337] hover:underline flex items-center gap-1"
            >
              <span>Manage Solution & Repo</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* PILLAR 3: NEXT UP SESSION */}
        <div className="app-card p-5 bg-white border-[#F1E3DD] flex flex-col justify-between shadow-subtle">
          <div>
            <div className="flex items-center justify-between mb-3 border-b border-[#F1E3DD] pb-2.5">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#F26B4F]" />
                <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
                  Next Up On Agenda
                </h3>
              </div>
              <span className="text-[10px] font-bold text-[#F26B4F] bg-[#FFF0EA] px-2 py-0.5 rounded border border-[#FFD6C2]">
                10:30 AM
              </span>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-[#FFF0EA] rounded-xl border border-[#FFD6C2]">
                <span className="text-[10px] font-mono font-bold text-[#F26B4F] uppercase">Happening Next</span>
                <h4 className="font-black text-sm text-[#171717] mt-0.5">
                  AI Agent Swarms & Tool Calling Workshop
                </h4>
                <p className="text-[11px] text-[#64748B] mt-0.5">Workshop Lab A &bull; Faculty Lead: Dr. Sarah Lin</p>
              </div>

              <div className="p-2.5 bg-[#FFF9F6] rounded-xl border border-[#F1E3DD] flex items-center justify-between text-xs">
                <span className="text-[#64748B]">Afternoon Mentor Hours:</span>
                <span className="font-bold text-[#171717]">01:00 PM @ Lounge 4</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F1E3DD] flex justify-end">
            <Link
              to="/schedule"
              className="text-xs font-bold text-[#F26B4F] hover:text-[#E85337] hover:underline flex items-center gap-1"
            >
              <span>Full Schedule &rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* QR Pass Modal */}
      <QRCodePassModal
        isOpen={Boolean(selectedPassForQR)}
        onClose={() => setSelectedPassForQR(null)}
        registration={selectedPassForQR}
      />
    </div>
  );
};
