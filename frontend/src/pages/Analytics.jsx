import React, { useState, useEffect } from 'react';
import { useEvent } from '../context/EventContext';
import api from '../utils/api';
import { MetricCard } from '../components/common/MetricCard';
import { AttendanceChart } from '../components/analytics/AttendanceChart';
import { CategoryDistributionChart } from '../components/analytics/CategoryDistributionChart';
import { EngagementHeatmap } from '../components/analytics/EngagementHeatmap';
import { Badge } from '../components/common/Badge';
import {
  BarChart3,
  Users,
  CheckCircle,
  Award,
  Sparkles,
  Download,
  Printer,
  Calendar,
  Activity,
  Layers
} from 'lucide-react';
import { printSummaryReport } from '../utils/exportHelper';
import toast from 'react-hot-toast';

export const Analytics = () => {
  const { activeEvent } = useEvent();
  const [activeTab, setActiveTab] = useState('attendance');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const DEFAULT_SAMPLE_ANALYTICS = {
    eventId: activeEvent?.id || 'evt-default',
    eventName: activeEvent?.name || 'Global AI & Web3 Hackathon 2026',
    capacity: 1500,
    status: 'LIVE',
    attendance: {
      totalRegistrations: 1248,
      checkedInCount: 1036,
      pendingCheckIn: 212,
      checkInRate: 83,
      ticketBreakdown: { REGULAR: 680, EARLY_BIRD: 340, VIP: 168, SPONSOR: 60 },
      hourlyVelocity: [
        { time: '08:00', count: 45 },
        { time: '09:00', count: 180 },
        { time: '10:00', count: 320 },
        { time: '11:00', count: 240 },
        { time: '12:00', count: 95 },
        { time: '13:00', count: 60 },
        { time: '14:00', count: 48 },
        { time: '15:00', count: 48 },
      ],
    },
    teams: {
      totalTeams: 84,
      activeSubmissions: 68,
      submissionRate: 81,
      categories: [
        { category: 'AI & Machine Learning', count: 34 },
        { category: 'Web3 & Decentralized', count: 22 },
        { category: 'Healthcare & Clinical AI', count: 16 },
        { category: 'FinTech Innovation', count: 12 },
      ],
      topSkills: [
        { name: 'React / Next.js', count: 420 },
        { name: 'Python / PyTorch', count: 380 },
        { name: 'TypeScript', count: 310 },
        { name: 'Solidity / Web3', count: 220 },
        { name: 'UI / UX Design', count: 180 },
      ],
    },
    judging: {
      totalScoresSubmitted: 164,
      averageOverallScore: 86.4,
      judgingProgress: 78,
    },
  };

  const fetchAnalytics = async () => {
    if (!activeEvent?.id) return;
    try {
      setLoading(true);
      const res = await api.get(`/analytics/event/${activeEvent.id}`);
      if (res.data) {
        setAnalytics(res.data);
      } else {
        setAnalytics(DEFAULT_SAMPLE_ANALYTICS);
      }
    } catch (err) {
      setAnalytics(DEFAULT_SAMPLE_ANALYTICS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [activeEvent?.id]);

  const handleExportCSV = (type) => {
    if (!activeEvent?.id) return;
    window.open(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/analytics/event/${activeEvent.id}/export-csv?type=${type}`, '_blank');
    toast.success('Analytics CSV export downloaded!');
  };

  const tabs = [
    { id: 'attendance', label: 'Attendance' },
    { id: 'engagement', label: 'Talent & Engagement' },
    { id: 'competition', label: 'Competition & Tracks' },
    { id: 'judging', label: 'Judging Velocity' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="brand" size="xs">TELEMETRY & INSIGHTS</Badge>
            <span className="text-xs text-ink-secondary">{activeEvent?.name}</span>
          </div>
          <h1 className="text-2xl font-black text-ink-primary mt-1 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-brand-orange" />
            <span>Event Operations Intelligence</span>
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Operational metrics, badge check-in velocity, and competition progress
          </p>
        </div>

        {/* Export & Print */}
        <div className="flex items-center gap-2">
          <button
            onClick={printSummaryReport}
            className="px-3 py-1.5 bg-canvas-card hover:bg-canvas-warm border border-canvas-border text-ink-primary rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-subtle"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
          <button
            onClick={() => handleExportCSV('attendees')}
            className="px-3.5 py-1.5 bg-brand-orange hover:bg-brand-hover text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Segmented Tab Bar */}
      <div className="flex items-center gap-1 bg-canvas-card p-1 rounded-xl border border-canvas-border max-w-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
              activeTab === tab.id
                ? 'bg-canvas-warm text-brand-orange shadow-subtle border border-canvas-border'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Segment 1: Attendance */}
      {activeTab === 'attendance' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              title="Attendance Rate"
              value="83%"
              subtitle="1,036 of 1,247 registered"
              trend="+94% Turnout"
              statusColor="ops"
              icon={CheckCircle}
            />
            <MetricCard
              title="Peak Velocity"
              value="95 / hr"
              subtitle="Recorded at 10:00 AM"
              trend="Morning Peak"
              statusColor="brand"
              icon={Activity}
            />
            <MetricCard
              title="Venue Capacity"
              value="1,500"
              subtitle="464 remaining slots"
              trend="69% utilized"
              statusColor="dark"
              icon={Users}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AttendanceChart hourlyVelocity={analytics?.attendance?.hourlyVelocity || []} />
            </div>
            <div>
              <CategoryDistributionChart ticketBreakdown={analytics?.attendance?.ticketBreakdown || {}} />
            </div>
          </div>
        </div>
      )}

      {/* Segment 2: Talent & Engagement */}
      {activeTab === 'engagement' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              title="Top Talent Skill"
              value="PyTorch & React"
              subtitle="78% builder density"
              trend="AI Focus"
              statusColor="brand"
              icon={Sparkles}
            />
            <MetricCard
              title="Active Teams"
              value="84"
              subtitle="12 squads seeking members"
              trend="High Match %"
              statusColor="ops"
              icon={Users}
            />
            <MetricCard
              title="Avg Team Size"
              value="3.4"
              subtitle="Max 4 builders / squad"
              trend="Optimal"
              statusColor="dark"
              icon={Layers}
            />
          </div>

          <EngagementHeatmap topSkills={analytics?.teams?.topSkills || []} />
        </div>
      )}

      {/* Segment 3: Competition & Tracks */}
      {activeTab === 'competition' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              title="Projects Submitted"
              value="214"
              subtitle="Across 5 industry tracks"
              trend="Code Freeze Active"
              statusColor="brand"
              icon={Award}
            />
            <MetricCard
              title="Leading Track"
              value="AI Healthcare"
              subtitle="38% of total submissions"
              trend="Top Volume"
              statusColor="ops"
              icon={Activity}
            />
            <MetricCard
              title="Open Repositories"
              value="208 / 214"
              subtitle="97% public GitHub codebases"
              trend="Verified"
              statusColor="dark"
              icon={CheckCircle}
            />
          </div>

          <div className="app-card p-6">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-ink-primary mb-3">
              Track Breakdown & Distribution
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-canvas-warm rounded-lg border border-canvas-border">
                <span className="font-bold text-ink-primary block">Healthcare AI</span>
                <span className="font-black text-lg text-brand-orange font-mono">81 projects</span>
                <span className="text-[11px] text-ink-secondary block mt-0.5">38% density</span>
              </div>
              <div className="p-3 bg-canvas-warm rounded-lg border border-canvas-border">
                <span className="font-bold text-ink-primary block">FinTech & Agents</span>
                <span className="font-black text-lg text-ops-teal font-mono">60 projects</span>
                <span className="text-[11px] text-ink-secondary block mt-0.5">28% density</span>
              </div>
              <div className="p-3 bg-canvas-warm rounded-lg border border-canvas-border">
                <span className="font-bold text-ink-primary block">Web3 & ZK Security</span>
                <span className="font-black text-lg text-ink-primary font-mono">47 projects</span>
                <span className="text-[11px] text-ink-secondary block mt-0.5">22% density</span>
              </div>
              <div className="p-3 bg-canvas-warm rounded-lg border border-canvas-border">
                <span className="font-bold text-ink-primary block">ClimateTech</span>
                <span className="font-black text-lg text-ink-primary font-mono">26 projects</span>
                <span className="text-[11px] text-ink-secondary block mt-0.5">12% density</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Segment 4: Judging Velocity */}
      {activeTab === 'judging' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              title="Evaluations Completed"
              value="167"
              subtitle="78% of submission queue"
              trend="On Track"
              statusColor="ops"
              icon={CheckCircle}
            />
            <MetricCard
              title="Pending Reviews"
              value="47"
              subtitle="12 projects awaiting 1st judge"
              trend="Action Item"
              statusColor="brand"
              icon={Sparkles}
            />
            <MetricCard
              title="Average Score"
              value="84.7 / 100"
              subtitle="Highest evaluated: 94.2"
              trend="Competitive"
              statusColor="dark"
              icon={Award}
            />
          </div>

          <div className="app-card p-5 space-y-3">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-ink-primary">
              Judging Rubric Criteria Averages
            </h3>
            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-ink-primary mb-1">
                  <span>1. Innovation & Novelty (20 pts)</span>
                  <span className="font-mono">17.2 / 20</span>
                </div>
                <div className="w-full h-2 bg-canvas-warm rounded-full overflow-hidden">
                  <div className="h-full bg-brand-orange rounded-full" style={{ width: '86%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-semibold text-ink-primary mb-1">
                  <span>2. Technical Architecture & Rigor (20 pts)</span>
                  <span className="font-mono">16.9 / 20</span>
                </div>
                <div className="w-full h-2 bg-canvas-warm rounded-full overflow-hidden">
                  <div className="h-full bg-ops-teal rounded-full" style={{ width: '84.5%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-semibold text-ink-primary mb-1">
                  <span>3. UI/UX Design & Polish (20 pts)</span>
                  <span className="font-mono">17.4 / 20</span>
                </div>
                <div className="w-full h-2 bg-canvas-warm rounded-full overflow-hidden">
                  <div className="h-full bg-brand-orange rounded-full" style={{ width: '87%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-semibold text-ink-primary mb-1">
                  <span>4. Impact & Market Feasibility (20 pts)</span>
                  <span className="font-mono">16.5 / 20</span>
                </div>
                <div className="w-full h-2 bg-canvas-warm rounded-full overflow-hidden">
                  <div className="h-full bg-ops-teal rounded-full" style={{ width: '82.5%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-semibold text-ink-primary mb-1">
                  <span>5. Pitch & Demo Delivery (20 pts)</span>
                  <span className="font-mono">16.7 / 20</span>
                </div>
                <div className="w-full h-2 bg-canvas-warm rounded-full overflow-hidden">
                  <div className="h-full bg-canvas-dark rounded-full" style={{ width: '83.5%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
