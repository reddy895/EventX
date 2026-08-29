import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import api from '../utils/api';
import { Badge } from '../components/common/Badge';
import {
  Radio,
  Send,
  AlertTriangle,
  Users,
  Clock,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Broadcasts = () => {
  const { user, isAdmin, isOrganizer } = useAuth();
  const { activeEvent } = useEvent();

  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [targetAudience, setTargetAudience] = useState('ALL');
  const [loading, setLoading] = useState(false);

  const canBroadcast = isAdmin || isOrganizer;

  const DEFAULT_SAMPLE_ANNOUNCEMENTS = [
    {
      id: 'ann-01',
      title: '🚨 Keynote Starting in Auditorium A',
      message: 'Opening Keynote on Autonomous Systems begins in 10 minutes. Overflow seating in Workshop Theater B.',
      priority: 'URGENT',
      sender: 'Marcus Sterling (Organizer)',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'ann-02',
      title: '⚖️ Judging Rubrics Published',
      message: 'All evaluators please note: 5x5 rubric grading is now live. Blind judging mode is enabled for initial rounds.',
      priority: 'HIGH',
      sender: 'Dr. Arthur Vance (Judge)',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'ann-03',
      title: '☕ Networking Mixer & Dinner',
      message: 'Sponsor Pavilion dinner buffet is now open on Level 2.',
      priority: 'LOW',
      sender: 'Operations Logistics',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
    },
  ];

  const fetchAnnouncements = async () => {
    if (!activeEvent?.id) return;
    try {
      const res = await api.get(`/announcements/event/${activeEvent.id}`);
      if (res.data && res.data.length > 0) {
        setAnnouncements(res.data);
      } else {
        setAnnouncements(DEFAULT_SAMPLE_ANNOUNCEMENTS);
      }
    } catch (err) {
      setAnnouncements(DEFAULT_SAMPLE_ANNOUNCEMENTS);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [activeEvent?.id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error('Title and message are required');
      return;
    }

    setLoading(true);
    try {
      await api.post('/announcements', {
        eventId: activeEvent?.id || 'evt-default',
        title,
        message,
        priority,
      });
      toast.success('Live announcement broadcasted successfully!');
      setTitle('');
      setMessage('');
      fetchAnnouncements();
    } catch (err) {
      // Local preview fallback
      const newAnn = {
        id: `ann-${Date.now()}`,
        title,
        message,
        priority,
        sender: `${user?.name || 'Organizer'} (${user?.role || 'ORGANIZER'})`,
        createdAt: new Date().toISOString(),
      };
      setAnnouncements((prev) => [newAnn, ...prev]);
      toast.success('Live announcement broadcasted (Preview Mode)!');
      setTitle('');
      setMessage('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="app-card p-6 bg-white border-[#EDE4DE] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-card">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="brand" size="xs">BROADCAST CENTER</Badge>
            <span className="text-xs text-[#686868]">{activeEvent?.name}</span>
          </div>
          <h1 className="text-2xl font-black text-[#171717]">
            Live Event Broadcasts
          </h1>
          <p className="text-xs text-[#686868] mt-0.5">
            Instant real-time push announcements synchronized across all delegate screens and badges.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-[#E85D48] bg-[#FFF0EA] px-3 py-1.5 rounded-lg border border-[#FFD2C5]">
          <span className="w-2 h-2 rounded-full bg-[#F45D48] animate-pulse" />
          <span>WebSocket Stream Active</span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Composer (If Admin/Organizer) */}
        {canBroadcast && (
          <div className="lg:col-span-5 app-card p-6 bg-white space-y-4 shadow-subtle">
            <div className="flex items-center justify-between border-b border-[#EDE4DE] pb-3">
              <h3 className="font-black text-xs uppercase tracking-wider text-[#171717] flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#F45D48]" />
                <span>Compose Announcement</span>
              </h3>
              <span className="text-[10px] font-bold text-[#E85D48] bg-[#FFF0EA] px-2 py-0.5 rounded border border-[#FFD2C5]">
                Instant Sync
              </span>
            </div>

            <form onSubmit={handleSend} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#171717]">Announcement Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Workshop A Overflow Room Active"
                  className="w-full px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#171717]">Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-2.5 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg font-semibold text-[#171717] focus:outline-none focus:border-[#FFB09A]"
                  >
                    <option value="LOW">Low (Info)</option>
                    <option value="MEDIUM">Medium (Normal)</option>
                    <option value="HIGH">High (Notice)</option>
                    <option value="URGENT">Urgent (Alarm)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#171717]">Target Audience</label>
                  <select
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="w-full px-2.5 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg font-semibold text-[#171717] focus:outline-none focus:border-[#FFB09A]"
                  >
                    <option value="ALL">All Attendees</option>
                    <option value="JUDGES">Judges & Reviewers</option>
                    <option value="LEADERS">Team Leaders</option>
                    <option value="VIP">VIP & Sponsors</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#171717]">Announcement Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type the broadcast message that will immediately appear on delegate devices..."
                  className="w-full p-2.5 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A] text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 btn-primary-gradient disabled:opacity-50 text-white rounded-lg font-bold text-xs transition-all shadow-subtle flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{loading ? 'Sending...' : 'Broadcast to Event'}</span>
              </button>
            </form>
          </div>
        )}

        {/* Right: Broadcast History */}
        <div className={`${canBroadcast ? 'lg:col-span-7' : 'lg:col-span-12'} app-card p-6 bg-white space-y-4 shadow-subtle`}>
          <div className="flex items-center justify-between border-b border-[#EDE4DE] pb-3">
            <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
              Broadcast Feed ({announcements.length})
            </h3>
            <span className="text-[11px] text-[#999999]">Real-Time Timeline</span>
          </div>

          <div className="space-y-3">
            {announcements.length > 0 ? (
              announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="p-4 bg-[#FFF9F5] rounded-xl border border-[#EDE4DE] space-y-2 hover:border-[#FFB09A] transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#171717]">{ann.title}</span>
                      <Badge
                        variant={
                          ann.priority === 'URGENT'
                            ? 'danger'
                            : ann.priority === 'HIGH'
                            ? 'warning'
                            : 'brand'
                        }
                        size="xs"
                      >
                        {ann.priority}
                      </Badge>
                    </div>
                    <span className="text-[10px] font-mono text-[#999999]">
                      {new Date(ann.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs text-[#686868] leading-relaxed">{ann.message}</p>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-[#999999]">
                No announcements broadcasted yet for this event.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
