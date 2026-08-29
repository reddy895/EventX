import React, { useState, useEffect } from 'react';
import { Radio, Clock, UserCheck, Award, Upload, AlertCircle } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';

export const LiveActivityFeed = () => {
  const { lastCheckIn, lastScoreUpdate, liveAnnouncement } = useSocket();

  const [activities, setActivities] = useState([
    { id: 1, time: '10:42', text: 'Participant #1042 (Alex Rivera) checked in', icon: UserCheck, color: 'text-ops-teal' },
    { id: 2, time: '10:41', text: 'Team Nova submitted project "NeuralPulse AI"', icon: Upload, color: 'text-brand-orange' },
    { id: 3, time: '10:40', text: 'Judge 07 completed evaluation for ChainGuard', icon: Award, color: 'text-ops-teal' },
    { id: 4, time: '10:39', text: 'Workshop A reached 94% capacity limit', icon: AlertCircle, color: 'text-state-warning' },
    { id: 5, time: '10:35', text: 'Team Orbit formed: Liam Chen joined roster', icon: UserCheck, color: 'text-ink-secondary' },
  ]);

  // Reactive updates on real socket events
  useEffect(() => {
    if (lastCheckIn?.registration?.user?.name) {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setActivities((prev) => [
        {
          id: Date.now(),
          time: now,
          text: `Participant ${lastCheckIn.registration.user.name} checked in`,
          icon: UserCheck,
          color: 'text-ops-teal',
        },
        ...prev.slice(0, 5),
      ]);
    }
  }, [lastCheckIn]);

  useEffect(() => {
    if (lastScoreUpdate?.teamName) {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setActivities((prev) => [
        {
          id: Date.now(),
          time: now,
          text: `Score evaluation submitted for ${lastScoreUpdate.teamName}`,
          icon: Award,
          color: 'text-brand-orange',
        },
        ...prev.slice(0, 5),
      ]);
    }
  }, [lastScoreUpdate]);

  return (
    <div className="app-card p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-ink-primary">
            Live Activity
          </h3>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ops-teal">
            <span className="w-2 h-2 rounded-full bg-ops-teal animate-ping" />
            <span>LIVE</span>
          </div>
        </div>

        <p className="text-xs text-ink-secondary mb-3">Updating in real time</p>

        <div className="space-y-2.5">
          {activities.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="flex items-start gap-2.5 text-xs text-ink-primary leading-tight">
                <span className="font-mono text-[11px] text-ink-subtle flex-shrink-0 mt-0.5">{item.time}</span>
                <span className="text-ink-secondary flex-shrink-0">&bull;</span>
                <span className="truncate">{item.text}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-canvas-border flex justify-between items-center text-[11px] text-ink-subtle">
        <span>Connected to Event Hub</span>
        <span className="font-medium text-ops-teal">0s sync lag</span>
      </div>
    </div>
  );
};
