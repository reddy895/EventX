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

  const fetchLeaderboard = async () => {
    if (!activeEvent?.id) return;
    try {
      setLoading(true);
      const res = await api.get(`/judging/event/${activeEvent.id}/leaderboard`);
      setRankedSubmissions(res.data);
    } catch (err) {
      console.error('Failed to load leaderboard', err);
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
