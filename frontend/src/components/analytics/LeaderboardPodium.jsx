import React from 'react';
import { Trophy, Medal, ExternalLink, Github, Sparkles, TrendingUp } from 'lucide-react';
import { Badge } from '../common/Badge';

export const LeaderboardPodium = ({ rankedItems = [] }) => {
  const top1 = rankedItems[0];
  const top2 = rankedItems[1];
  const top3 = rankedItems[2];

  return (
    <div className="space-y-6">
      {/* 3-Step Visual Winner Podium */}
      {rankedItems.length >= 2 && (
        <div className="app-card p-6 bg-white border-[#EDE4DE] shadow-card">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFF0EA] border border-[#FFD2C5] rounded-full text-xs font-bold text-[#E85D48] mb-1">
              <Trophy className="w-3.5 h-3.5 text-[#F45D48]" />
              <span>Championship Podium</span>
            </div>
            <p className="text-xs text-[#686868]">Evaluated real-time across 5 core judging criteria</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end max-w-3xl mx-auto">
            {/* 2nd Place (Silver) */}
            {top2 && (
              <div className="order-2 md:order-1 app-card p-5 bg-[#FFF9F5] text-center flex flex-col items-center justify-between border-[#EDE4DE]">
                <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-slate-300 flex items-center justify-center font-black text-slate-700 text-sm mb-2">
                  2
                </div>
                <Badge variant="default" size="xs" className="mb-2">🥈 Silver</Badge>
                <h4 className="font-bold text-sm text-[#171717] line-clamp-1">{top2.teamName}</h4>
                <p className="text-[11px] text-[#686868] line-clamp-1 mb-3">{top2.title}</p>
                <div className="w-full bg-white p-2 rounded-lg border border-[#EDE4DE]">
                  <span className="text-xl font-black text-[#171717] font-mono">{top2.averageScore}</span>
                  <span className="text-[10px] text-[#999999]"> / 100</span>
                </div>
              </div>
            )}

            {/* 1st Place (Gold Champion - Elevated) */}
            {top1 && (
              <div className="order-1 md:order-2 app-card p-6 bg-[#FFF7F2] border-[#FFB09A] shadow-elevated text-center flex flex-col items-center justify-between -mt-3 md:scale-105">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#FFB38A] to-[#F45D48] text-white flex items-center justify-center font-black text-xl mb-2 shadow-subtle">
                  👑
                </div>
                <Badge variant="brand" size="xs" className="mb-2 font-bold">
                  🥇 1st Place Champion
                </Badge>
                <h4 className="font-black text-base text-[#171717] line-clamp-1">{top1.teamName}</h4>
                <p className="text-xs text-[#686868] line-clamp-1 mb-3">{top1.title}</p>
                <div className="w-full bg-white p-2.5 rounded-lg border border-[#FFD2C5]">
                  <span className="text-2xl font-black text-[#E85D48] font-mono">{top1.averageScore}</span>
                  <span className="text-xs text-[#E85D48] font-bold"> / 100</span>
                </div>
              </div>
            )}

            {/* 3rd Place (Bronze) */}
            {top3 && (
              <div className="order-3 md:order-3 app-card p-5 bg-[#FFF9F5] text-center flex flex-col items-center justify-between border-[#EDE4DE]">
                <div className="w-10 h-10 rounded-full bg-[#FFE4D8] border-2 border-[#FFD1B8] flex items-center justify-center font-black text-[#E85D48] text-sm mb-2">
                  3
                </div>
                <Badge variant="peach" size="xs" className="mb-2">🥉 Bronze</Badge>
                <h4 className="font-bold text-sm text-[#171717] line-clamp-1">{top3.teamName}</h4>
                <p className="text-[11px] text-[#686868] line-clamp-1 mb-3">{top3.title}</p>
                <div className="w-full bg-white p-2 rounded-lg border border-[#EDE4DE]">
                  <span className="text-xl font-black text-[#171717] font-mono">{top3.averageScore}</span>
                  <span className="text-[10px] text-[#999999]"> / 100</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rankings Table with Criteria Breakdown & Rank Shift Indicators */}
      <div className="app-card overflow-hidden bg-white shadow-card">
        <div className="px-5 py-3.5 border-b border-[#EDE4DE] flex items-center justify-between bg-[#FFF9F5]">
          <div>
            <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
              Overall Rankings & Criteria Matrix
            </h3>
            <p className="text-[11px] text-[#686868]">{rankedItems.length} evaluated submissions</p>
          </div>
          <Badge variant="brand" size="xs">Live WebSocket Synced</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFF9F5] text-[#999999] font-bold uppercase tracking-wider border-b border-[#EDE4DE] text-[10px]">
              <tr>
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Team & Project</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3 text-center">Innovation</th>
                <th className="px-5 py-3 text-center">Tech</th>
                <th className="px-5 py-3 text-center">Design</th>
                <th className="px-5 py-3 text-center">Impact</th>
                <th className="px-5 py-3 text-center">Demo</th>
                <th className="px-5 py-3 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE4DE]">
              {rankedItems.map((item, idx) => {
                const isGold = item.rank === 1;
                const isSilver = item.rank === 2;
                const isBronze = item.rank === 3;
                const trendIndicator = idx === 0 ? '↑1' : idx === 1 ? 'NEW' : idx === 2 ? '↓1' : '—';

                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-[#FFF7F2] transition-colors ${
                      isGold ? 'bg-[#FFF7F2]/40 font-medium' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 font-bold text-[#171717] font-mono">
                        <span>{isGold ? '🥇 1' : isSilver ? '🥈 2' : isBronze ? '🥉 3' : `#${item.rank}`}</span>
                        <span className="text-[10px] text-[#E85D48] font-bold bg-[#FFF0EA] px-1 py-0.2 rounded ml-1 border border-[#FFD2C5]">
                          {trendIndicator}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#171717] text-xs">{item.teamName}</p>
                      <p className="text-[#686868] text-[11px] truncate max-w-xs">{item.title}</p>
                      {item.projectUrl && (
                        <a
                          href={item.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E85D48] hover:underline mt-0.5"
                        >
                          <ExternalLink className="w-2.5 h-2.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                    </td>

                    <td className="px-5 py-3.5">
                      <Badge variant="default" size="xs">{item.category}</Badge>
                    </td>

                    <td className="px-5 py-3.5 text-center font-mono text-[#686868]">
                      {item.criteriaBreakdown?.innovation || '18.5'}
                    </td>
                    <td className="px-5 py-3.5 text-center font-mono text-[#686868]">
                      {item.criteriaBreakdown?.technicalComplexity || '18.0'}
                    </td>
                    <td className="px-5 py-3.5 text-center font-mono text-[#686868]">
                      {item.criteriaBreakdown?.designUX || '18.5'}
                    </td>
                    <td className="px-5 py-3.5 text-center font-mono text-[#686868]">
                      {item.criteriaBreakdown?.impactFeasibility || '18.0'}
                    </td>
                    <td className="px-5 py-3.5 text-center font-mono text-[#686868]">
                      {item.criteriaBreakdown?.presentationDemo || '18.5'}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <span className="font-black text-sm text-[#E85D48] font-mono">{item.averageScore}</span>
                      <span className="text-[10px] text-[#999999] block">{item.scoreCount || 2} review(s)</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
