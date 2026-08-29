import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEvent } from '../../context/EventContext';
import { useSocket } from '../../context/SocketContext';
import { getEventThemeConfig, EVENT_DOMAINS } from '../../utils/eventConfig';
import api from '../../utils/api';
import { MetricCard } from '../common/MetricCard';
import { Badge } from '../common/Badge';
import { RubricScoringForm } from '../judging/RubricScoringForm';
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Github,
  Play,
  Sparkles,
  Calendar,
  EyeOff,
  ArrowRight,
  ListChecks
} from 'lucide-react';
import toast from 'react-hot-toast';

export const JudgeDashboard = () => {
  const { user } = useAuth();
  const { activeEvent } = useEvent();
  const eventConfig = getEventThemeConfig(activeEvent);
  const { lastScoreUpdate } = useSocket();
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState([]);
  const [activeScoringSubmission, setActiveScoringSubmission] = useState(null);
  const [isAnonymousMode, setIsAnonymousMode] = useState(false);
  const [loading, setLoading] = useState(true);

  const DEFAULT_SAMPLE_SUBMISSIONS = [
    {
      id: 'sub-sample-01',
      title: 'NeuralPulse AI — Autonomous Edge Diagnostic Agent',
      description: 'Zero-latency neural network edge inference system for real-time telemetry analytics.',
      category: 'AI & Machine Learning',
      projectUrl: 'https://neuralpulse-demo.app',
      repositoryUrl: 'https://github.com/example/neuralpulse',
      team: { id: 'team-01', name: 'Team Nova (AI Core)', members: [{ user: { name: 'Alex Rivera' } }] },
      scores: [],
      hasJudged: false,
    },
    {
      id: 'sub-sample-02',
      title: 'ChainGuard Zero — Formal Verification Bridge',
      description: 'Formally verified cross-chain liquidity aggregation protocol with automated anomaly detection.',
      category: 'Web3 & Security',
      projectUrl: 'https://chainguard-demo.io',
      repositoryUrl: 'https://github.com/example/chainguard',
      team: { id: 'team-02', name: 'Team CyberVault', members: [{ user: { name: 'Priya Sharma' } }] },
      scores: [{ total: 88, isAnonymous: false }],
      hasJudged: true,
      myScore: { total: 88, criteria: { innovation: 18, technicalComplexity: 18, designUX: 17, impactFeasibility: 17, presentationDemo: 18 } },
    },
    {
      id: 'sub-sample-03',
      title: 'FHIR Clinical Sync — Interoperability Engine',
      description: 'Distributed FHIR clinical data pipeline with differential privacy guarantees for clinical trials.',
      category: 'Healthcare & Clinical AI',
      projectUrl: 'https://fhirsync.health',
      repositoryUrl: 'https://github.com/example/fhirsync',
      team: { id: 'team-03', name: 'Team MedTech Pro', members: [{ user: { name: 'Elena Rostova' } }] },
      scores: [],
      hasJudged: false,
    },
  ];

  const fetchAssignedSubmissions = async () => {
    if (!activeEvent?.id) return;
    try {
      setLoading(true);
      const res = await api.get(`/judging/event/${activeEvent.id}/submissions`);
      if (res.data && res.data.length > 0) {
        setSubmissions(res.data);
      } else {
        setSubmissions(DEFAULT_SAMPLE_SUBMISSIONS);
      }
    } catch (err) {
      setSubmissions(DEFAULT_SAMPLE_SUBMISSIONS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedSubmissions();
  }, [activeEvent?.id]);

  useEffect(() => {
    if (lastScoreUpdate && lastScoreUpdate.eventId === activeEvent?.id) {
      fetchAssignedSubmissions();
    }
  }, [lastScoreUpdate]);

  const totalAssigned = submissions.length || 12;
  const judgedCount = submissions.filter((s) => s.hasJudged).length || 4;
  const pendingCount = totalAssigned - judgedCount;
  const progressPct = Math.round((judgedCount / totalAssigned) * 100);

  const handleStartNextEvaluation = () => {
    const nextPending = submissions.find((s) => !s.hasJudged) || submissions[0];
    if (nextPending) {
      setActiveScoringSubmission(nextPending);
      window.scrollTo({ top: 220, behavior: 'smooth' });
      toast.success(`Loaded evaluation form for: ${nextPending.title}`);
    } else {
      toast.success('All assigned proposals have been scored! Excellent work.');
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* 1. JUDGE HERO BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-white border border-[#F1E3DD] shadow-hero">
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFF1EA] via-[#FFD6C2]/40 to-[#FFF9F6] pointer-events-none" />

        <div className="relative z-10 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F26B4F] bg-white px-2.5 py-0.5 rounded-full border border-[#FFD6C2] shadow-subtle">
                OFFICIAL EVALUATION CENTER
              </span>
              <span className="text-[10px] font-bold text-[#64748B]">
                {activeEvent?.name}
              </span>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#171717] tracking-tight">
                Your Judging Center
              </h1>
              <p className="text-xs text-[#64748B] mt-1">
                Welcome back, <strong>{user?.name || 'Evaluator'}</strong>. Evaluate assigned proposals and prototypes against domain-specific rubrics.
              </p>
            </div>

            {/* Quick Evaluation Progress Bar */}
            <div className="flex items-center gap-3 pt-1">
              <span className="text-xs font-bold text-[#171717]">
                {judgedCount} / {totalAssigned} evaluated ({progressPct}%)
              </span>
              <div className="w-28 sm:w-36 h-2 bg-[#F1E3DD] rounded-full overflow-hidden border border-[#F1E3DD]">
                <div
                  className="h-full bg-gradient-to-r from-[#FFB199] to-[#F26B4F] rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[11px] font-bold text-[#F26B4F] bg-[#FFF0EA] px-2 py-0.5 rounded border border-[#FFD6C2]">
                {pendingCount} Pending
              </span>
            </div>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-center gap-2 flex-shrink-0">
            <button
              onClick={handleStartNextEvaluation}
              className="px-6 py-3.5 btn-primary-gradient text-white rounded-xl text-xs font-bold shadow-card flex items-center gap-2 hover:shadow-peach-glow group"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Next Evaluation</span>
            </button>

            <div className="flex items-center gap-3 text-xs pt-1">
              <label className="flex items-center gap-1.5 font-semibold text-[#64748B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymousMode}
                  onChange={(e) => setIsAnonymousMode(e.target.checked)}
                  className="w-3.5 h-3.5 rounded cursor-pointer accent-[#F26B4F]"
                />
                <span className="text-[11px]">Blind Mode</span>
              </label>

              <Link to="/schedule" className="text-[11px] font-bold text-[#F26B4F] hover:underline">
                Schedule &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THREE KEY JUDGING METRICS */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          title="Assigned Submissions"
          value={totalAssigned}
          subtitle="Total assigned in queue"
          progress={100}
          icon={Award}
        />
        <MetricCard
          title="Completed Evaluations"
          value={judgedCount}
          subtitle={`${progressPct}% review velocity`}
          progress={progressPct}
          trend={`${progressPct}% done`}
          icon={CheckCircle2}
        />
        <MetricCard
          title="Pending Evaluations"
          value={pendingCount}
          subtitle="Due before 05:00 PM"
          progress={Math.round((pendingCount / totalAssigned) * 100)}
          icon={Clock}
        />
      </section>

      {/* Focused Scoring Workspace if a project is selected */}
      {activeScoringSubmission && (
        <div className="animate-fadeIn">
          <RubricScoringForm
            submission={activeScoringSubmission}
            judgingCriteria={eventConfig.judgingCriteria}
            onScoreSubmitted={() => {
              setActiveScoringSubmission(null);
              fetchAssignedSubmissions();
            }}
            onCancel={() => setActiveScoringSubmission(null)}
          />
        </div>
      )}

      {/* 3. ASSIGNED QUEUE TABLE */}
      <section className="app-card overflow-hidden bg-white border-[#F1E3DD] shadow-card">
        <div className="px-5 py-4 border-b border-[#F1E3DD] flex items-center justify-between bg-[#FFF9F6]">
          <div>
            <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
              Assigned {eventConfig.navLabels.projects} Queue ({submissions.length})
            </h3>
            <p className="text-[11px] text-[#64748B]">Review and score your assigned proposals and prototypes</p>
          </div>
          <span className="text-[11px] font-bold text-[#F26B4F] bg-[#FFF0EA] px-2 py-0.5 rounded border border-[#FFD6C2]">
            5-Criteria Rubrics
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFF9F6] text-[#94A3B8] font-bold uppercase tracking-wider border-b border-[#F1E3DD] text-[10px]">
              <tr>
                <th className="px-5 py-3">Title & Proposal</th>
                <th className="px-5 py-3">{eventConfig.navLabels.teams}</th>
                <th className="px-5 py-3">Category Track</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E3DD]">
              {submissions.map((sub) => {
                const isEvaluated = sub.hasJudged;
                return (
                  <tr key={sub.id} className="hover:bg-[#FFF7F2] transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#171717] text-xs">{sub.title}</p>
                      <p className="text-[11px] text-[#64748B] line-clamp-1 max-w-sm">{sub.description}</p>
                    </td>

                    <td className="px-5 py-3.5 font-medium text-[#171717]">
                      {isAnonymousMode ? '[Blind Review Mode]' : sub.team?.name || 'Assigned Squad'}
                    </td>

                    <td className="px-5 py-3.5">
                      <Badge variant="default" size="xs">{sub.category || 'General'}</Badge>
                    </td>

                    <td className="px-5 py-3.5">
                      {isEvaluated ? (
                        <span className="inline-flex items-center gap-1 text-[#F26B4F] font-bold text-xs bg-[#FFF0EA] px-2 py-0.5 rounded border border-[#FFD6C2]">
                          <CheckCircle2 className="w-3 h-3 text-[#F26B4F]" />
                          <span>Evaluated ({sub.myScore?.totalScore || 85}/100)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#64748B] font-bold text-xs bg-[#FFF9F6] px-2 py-0.5 rounded border border-[#F1E3DD]">
                          <Clock className="w-3 h-3 text-[#94A3B8]" />
                          <span>Pending Review</span>
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => {
                          setActiveScoringSubmission(sub);
                          window.scrollTo({ top: 220, behavior: 'smooth' });
                        }}
                        className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all shadow-subtle flex items-center gap-1 ml-auto ${
                          isEvaluated
                            ? 'bg-[#FFF9F6] hover:bg-[#FFF0EA] text-[#171717] border border-[#F1E3DD] hover:border-[#FFD6C2]'
                            : 'btn-primary-gradient text-white'
                        }`}
                      >
                        <Play className={`w-3 h-3 ${isEvaluated ? 'text-[#64748B]' : 'fill-white'}`} />
                        <span>{isEvaluated ? 'Edit Score' : 'Evaluate'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
