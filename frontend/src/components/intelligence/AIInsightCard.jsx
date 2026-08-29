import React from 'react';
import { Sparkles, ArrowRight, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Badge } from '../common/Badge';

export const AIInsightCard = ({ onOpenCopilot }) => {
  const insights = [
    { text: 'Attendance is 12% higher than expected at this hour.', status: 'positive' },
    { text: 'Workshop A may reach capacity within 8 minutes.', status: 'warning' },
    { text: 'Judging backlog increased by 14% in the last hour.', status: 'action' },
  ];

  return (
    <div className="app-card p-5 bg-gradient-to-br from-white via-white to-[#FDF2EE]/30 border-canvas-border flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-brand-light flex items-center justify-center text-brand-orange">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-ink-primary">
              EVENTX Intelligence
            </h3>
          </div>
          <Badge variant="brand" size="xs">Live Model</Badge>
        </div>

        <p className="text-xs text-ink-secondary mb-3">AI-generated operational insights</p>

        <ul className="space-y-2.5">
          {insights.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-ink-primary leading-snug">
              <span
                className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                  item.status === 'positive'
                    ? 'bg-ops-teal'
                    : item.status === 'warning'
                    ? 'bg-state-warning'
                    : 'bg-brand-orange'
                }`}
              />
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 pt-3 border-t border-canvas-border flex justify-between items-center">
        <span className="text-[11px] text-ink-subtle">Refreshed 2m ago</span>
        <button
          onClick={onOpenCopilot}
          className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange hover:text-brand-hover hover:underline"
        >
          <span>ASK EVENTX</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
