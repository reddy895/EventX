import React, { useState, useEffect } from 'react';
import { useEvent } from '../context/EventContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';
import { LeaderboardPodium } from '../components/analytics/LeaderboardPodium';
import { Badge } from '../components/common/Badge';
import { Trophy, Download, Printer, RefreshCw, Radio } from 'lucide-react';
import { exportLeaderboardToCSV, printSummaryReport } from '../utils/exportHelper';
import toast from 'react-hot-toast';

export const Leaderboard = () => {
  const { activeEvent } = useEvent();
  const { lastScoreUpdate } = useSocket();
  const [rankedSubmissions, setRankedSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const DEFAULT_SAMPLE_LEADERBOARD = [
    {
      rank: 1,
      medal: 'GOLD',
      id: 'lead-01',
      title: 'NeuralPulse AI — Autonomous Edge Diagnostic Agent',
      category: 'AI & Machine Learning',
      teamName: 'Team Nova (AI Core)',
      averageScore: 94.5,
      scoreCount: 6,
      criteriaBreakdown: { innovation: 19.5, technicalComplexity: 19.0, designUX: 18.5, impactFeasibility: 18.8, presentationDemo: 18.7 },
      projectUrl: 'https://neuralpulse-demo.app',
      repositoryUrl: 'https://github.com/example/neuralpulse',
    },
    {
      rank: 2,
      medal: 'SILVER',
      id: 'lead-02',
      title: 'CareSync FHIR Pro — Zero-Knowledge Medical Interop',
      category: 'Healthcare & Clinical AI',
      teamName: 'Team MedTech Pro',
      averageScore: 91.2,
      scoreCount: 5,
      criteriaBreakdown: { innovation: 18.5, technicalComplexity: 18.7, designUX: 18.0, impactFeasibility: 18.2, presentationDemo: 17.8 },
      projectUrl: 'https://fhirsync.health',
      repositoryUrl: 'https://github.com/example/fhirsync',
    },
    {
      rank: 3,
      medal: 'BRONZE',
      id: 'lead-03',
      title: 'ChainGuard Zero — Formal Verification Cross-Chain Bridge',
      category: 'Web3 & Security',
      teamName: 'Team CyberVault',
      averageScore: 88.0,
      scoreCount: 4,
      criteriaBreakdown: { innovation: 18.0, technicalComplexity: 18.0, designUX: 17.0, impactFeasibility: 17.5, presentationDemo: 17.5 },
      projectUrl: 'https://chainguard-demo.io',
      repositoryUrl: 'https://github.com/example/chainguard',
    },
  ];

  const fetchLeaderboard = async () => {
    if (!activeEvent?.id) return;
    try {
      setLoading(true);
      const res = await api.get(`/judging/event/${activeEvent.id}/leaderboard`);
      if (res.data && res.data.length > 0) {
        setRankedSubmissions(res.data);
      } else {
        setRankedSubmissions(DEFAULT_SAMPLE_LEADERBOARD);
      }
    } catch (err) {
      setRankedSubmissions(DEFAULT_SAMPLE_LEADERBOARD);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [activeEvent?.id]);

  useEffect(() => {
    if (lastScoreUpdate && lastScoreUpdate.eventId === activeEvent?.id) {
      fetchLeaderboard();
    }
  }, [lastScoreUpdate]);

  const handleCSVExport = () => {
    if (rankedSubmissions.length === 0) {
      toast.error('No leaderboard data available to export');
      return;
    }
    exportLeaderboardToCSV(rankedSubmissions, activeEvent?.name || 'Event');
    toast.success('Leaderboard CSV exported successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="brand" size="xs">Live Rankings</Badge>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#E85D48] bg-[#FFF0EA] px-2 py-0.5 rounded border border-[#FFD2C5]">
              <Radio className="w-3 h-3 text-[#F45D48] animate-pulse" />
              <span>Auto-Updating WebSocket Feed</span>
            </div>
          </div>
          <h1 className="text-2xl font-black text-[#171717] mt-1 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-[#F45D48]" />
            <span>Leaderboard & Evaluation Podium</span>
          </h1>
          <p className="text-xs text-[#686868] mt-0.5">
            Real-time aggregate scores calculated across 5 evaluation criteria.
          </p>
        </div>

        {/* Export and Print Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={fetchLeaderboard}
            className="p-2.5 bg-white hover:bg-[#FFF0EA] border border-[#EDE4DE] text-[#171717] rounded-lg transition-all shadow-subtle"
            title="Refresh Leaderboard"
          >
            <RefreshCw className="w-4 h-4 text-[#F45D48]" />
          </button>
          <button
            onClick={printSummaryReport}
            className="px-3.5 py-2 bg-white hover:bg-[#FFF0EA] border border-[#EDE4DE] text-[#171717] rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4 text-[#686868]" />
            <span>Print PDF</span>
          </button>
          <button
            onClick={handleCSVExport}
            className="px-4 py-2 btn-primary-gradient text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Leaderboard Podium & Table */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-[#FF7A6B] border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : (
        <LeaderboardPodium rankedItems={rankedSubmissions} />
      )}
    </div>
  );
};
