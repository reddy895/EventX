import React from 'react';
import { Sparkles, TrendingUp, Cpu } from 'lucide-react';

export const EngagementHeatmap = ({ topSkills = [] }) => {
  const defaultSkills = [
    { name: 'React / Next.js', count: 86, pct: 92 },
    { name: 'PyTorch / AI Agents', count: 74, pct: 82 },
    { name: 'TypeScript', count: 68, pct: 75 },
    { name: 'Solidity / Web3', count: 52, pct: 60 },
    { name: 'UI/UX & Figma', count: 48, pct: 54 },
    { name: 'FastAPI / Python', count: 42, pct: 48 },
    { name: 'Docker / DevOps', count: 35, pct: 40 },
    { name: 'Rust & Systems', count: 28, pct: 32 },
  ];

  const displayList = topSkills.length > 0
    ? topSkills.map((s, idx) => ({
        name: s.name,
        count: s.count,
        pct: Math.min(95, Math.max(25, Math.round(s.count * 15))),
      }))
    : defaultSkills;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-sm text-slate-900">Developer Skill Density Heatmap</h3>
          <p className="text-xs text-slate-500">Real-time talent inventory & stack distribution across teams</p>
        </div>
        <div className="flex items-center gap-1 text-xs text-teal-700 font-semibold bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
          <Cpu className="w-3.5 h-3.5" />
          <span>Talent Radar</span>
        </div>
      </div>

      <div className="space-y-3">
        {displayList.map((skill, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-800">{skill.name}</span>
              <span className="font-semibold text-slate-500">{skill.count} builders ({skill.pct}%)</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  idx % 3 === 0
                    ? 'bg-blue-600'
                    : idx % 3 === 1
                    ? 'bg-indigo-600'
                    : 'bg-teal-600'
                }`}
                style={{ width: `${skill.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
