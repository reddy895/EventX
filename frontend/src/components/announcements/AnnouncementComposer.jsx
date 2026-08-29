import React, { useState } from 'react';
import { useEvent } from '../../context/EventContext';
import api from '../../utils/api';
import { Send, Radio, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export const AnnouncementComposer = ({ onBroadcastCreated }) => {
  const { activeEvent } = useEvent();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('HIGH');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message || !title) {
      toast.error('Title and message are required');
      return;
    }
    if (!activeEvent?.id) {
      toast.error('No active event selected');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/announcements', {
        eventId: activeEvent.id,
        title,
        message,
        priority,
      });

      toast.success('Broadcast sent via WebSocket to all connected attendees!');
      setTitle('');
      setMessage('');
      onBroadcastCreated && onBroadcastCreated(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to broadcast announcement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-subtle mb-6">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
          <Radio className="w-4 h-4 animate-pulse" />
        </div>
        <div>
          <h4 className="font-bold text-sm text-slate-900">Broadcast Center</h4>
          <p className="text-[11px] text-slate-500">
            Send real-time alerts to all attendees for {activeEvent?.name}
          </p>
        </div>
      </div>

      <form onSubmit={handleSend} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Broadcast Headline e.g. ⚡ 30-Minute Warning: Dinner Served"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              required
            />
          </div>

          <div>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            >
              <option value="URGENT">🚨 URGENT (Critical Alarm)</option>
              <option value="HIGH">⚠️ HIGH (Important)</option>
              <option value="MEDIUM">📢 MEDIUM (General Update)</option>
              <option value="LOW">☕ LOW (Informational)</option>
            </select>
          </div>
        </div>

        <div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={2}
            placeholder="Write announcement details, room locations, or instructions..."
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            required
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
          >
            {loading ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>Send Live Broadcast</span>
          </button>
        </div>
      </form>
    </div>
  );
};
