import React from 'react';
import { Badge } from '../common/Badge';
import { MapPin, Activity } from 'lucide-react';

export const LiveEventMonitor = () => {
  const venues = [
    { name: 'MAIN HALL (KEYNOTE & HACKATHON)', current: 82, max: 100, pct: 82, status: 'Healthy', color: 'bg-ops-teal' },
    { name: 'WORKSHOP A (AI AGENTS LAB)', current: 47, max: 50, pct: 94, status: 'Warning (94%)', color: 'bg-state-warning' },
    { name: 'WORKSHOP B (WEB3 & SYSTEM LAB)', current: 31, max: 60, pct: 52, status: 'Healthy', color: 'bg-ops-teal' },
  ];

  return (
    <div className="app-card p-5">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-ops-light flex items-center justify-center text-ops-teal">
            <Activity className="w-3.5 h-3.5" />
          </div>
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-ink-primary">
            Live Event Monitor
          </h3>
        </div>
        <Badge variant="ops" size="xs">Telemetry Active</Badge>
      </div>

      <p className="text-xs text-ink-secondary mb-4">Venue zone occupancy & crowd density metrics</p>

      <div className="space-y-4">
        {venues.map((v, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-ink-primary">{v.name}</span>
              <div className="flex items-center gap-2 font-mono">
                <span className="font-bold text-ink-primary">{v.current} / {v.max}</span>
                <span className="text-[11px] text-ink-secondary">({v.pct}%)</span>
              </div>
            </div>

            <div className="w-full h-2.5 bg-canvas-warm rounded-full overflow-hidden border border-canvas-border">
              <div
                className={`h-full rounded-full transition-all duration-700 ${v.color}`}
                style={{ width: `${v.pct}%` }}
              />
            </div>

            <div className="flex justify-between items-center text-[10px] text-ink-subtle">
              <span>Status: <span className={v.pct >= 90 ? 'text-state-warning font-bold' : 'text-ops-teal font-bold'}>{v.status}</span></span>
              <span>Sensors live</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
