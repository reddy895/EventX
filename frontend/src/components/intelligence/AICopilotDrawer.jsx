import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Sparkles, Send, Bot, CheckCircle2, ArrowRight, Zap, Radio, Users } from 'lucide-react';
import { Badge } from '../common/Badge';
import { getEventThemeConfig, EVENT_DOMAINS } from '../../utils/eventConfig';
import toast from 'react-hot-toast';

export const AICopilotDrawer = ({ isOpen, onClose, activeEvent }) => {
  const eventConfig = getEventThemeConfig(activeEvent);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'init-1',
      sender: 'ai',
      text: `EVENTX Intelligence active for ${activeEvent?.name || 'Live Event'}. How can I assist your operations?`,
      timestamp: 'Live',
      structured: {
        answer: `${activeEvent?.name || 'Event'} is operating at 87% overall efficiency with 1,036 attendees on-site.`,
        metrics: [
          { label: 'Check-in Rate', val: '83%' },
          { label: 'Workshop Occupancy', val: '94% (High)' },
          { label: `${eventConfig.navLabels.judging} Progress`, val: '78%' },
        ],
        insight: eventConfig.domain === EVENT_DOMAINS.HEALTHTECH
          ? 'Clinical AI Workshop is near capacity (94%); 12 healthcare solutions are awaiting panel evaluation.'
          : eventConfig.domain === EVENT_DOMAINS.FINTECH
          ? 'AI Banking Lab is near capacity (94%); 12 FinTech solution proposals are awaiting evaluation.'
          : 'Workshop A is near capacity (94%); judging queue has 47 reviews pending.',
        action: eventConfig.domain === EVENT_DOMAINS.HEALTHTECH
          ? 'Redirect clinical delegates to Digital Health Lab B and alert standby medical evaluators.'
          : eventConfig.domain === EVENT_DOMAINS.FINTECH
          ? 'Redirect delegates to Open Banking Lab B and notify standby FinTech reviewers.'
          : 'Redirect attendees to Workshop B and notify standby judges.',
        actionType: 'BROADCAST',
        actionBtnText: 'Broadcast Notice',
      },
    },
  ]);
  const [loading, setLoading] = useState(false);

  // Keyboard accessibility: Escape key closes drawer, autofocus input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const promptChips = eventConfig.aiPrompts || [
    "What's happening right now?",
    "What needs my attention?",
    "Which sessions are overcrowded?",
    "How is evaluation progressing?",
  ];

  const handleExecuteAIAction = (actionType) => {
    if (actionType === 'BROADCAST') {
      navigate('/broadcasts');
      onClose();
      toast.success('Redirected to Broadcasts to send attendee notification');
    } else if (actionType === 'JUDGING') {
      navigate('/judging');
      onClose();
      toast.success('Opened Judging center to assign evaluators');
    } else {
      navigate('/schedule');
      onClose();
    }
  };

  const handleSendQuery = (textToSend) => {
    const q = textToSend || query;
    if (!q.trim()) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuery('');
    setLoading(true);

    setTimeout(() => {
      let aiResponse = {
        answer: `Real-time telemetry analysis for "${q}":`,
        metrics: [
          { label: eventConfig.metrics.attendeesLabel, val: '1,036' },
          { label: eventConfig.metrics.solutionsLabel, val: '84' },
          { label: eventConfig.metrics.healthLabel, val: '87 / 100' },
        ],
        insight: eventConfig.domain === EVENT_DOMAINS.HEALTHTECH
          ? 'All clinical tracks and medical data telemetry pipelines are reporting active telemetry. Clinical AI and Digital Health are the most active tracks.'
          : eventConfig.domain === EVENT_DOMAINS.FINTECH
          ? 'All banking and payment telemetry streams are operating normally. AI Banking and Digital Payments have the highest active teams.'
          : 'All telemetry pipelines are reporting normal operations. AI and Web3 tracks are leading in project submissions.',
        action: 'Continue monitoring check-in velocity and evaluation completion rates.',
        actionType: 'SCHEDULE',
        actionBtnText: 'View Schedule',
      };

      const lowerQ = q.toLowerCase();

      if (lowerQ.includes('capacity') || lowerQ.includes('crowd') || lowerQ.includes('overcrowd') || lowerQ.includes('session')) {
        aiResponse = {
          answer: eventConfig.domain === EVENT_DOMAINS.HEALTHTECH
            ? 'Clinical AI Workshop (Lab 1) is currently at 94% capacity (47/50 seats). Medical Innovation Hall is at 82% and Digital Health Lab is at 52%.'
            : 'Workshop A is currently at 94% capacity (47/50 seats). Main Hall is at 82% and Workshop B is at 52%.',
          metrics: [
            { label: 'Lab 1 Occupancy', val: '94%' },
            { label: 'Main Hall', val: '82%' },
            { label: 'Lab 2 (Available)', val: '52%' },
          ],
          insight: 'Peak occupancy projected to reach 100% within 8 minutes.',
          action: 'Redirect attendees to Workshop B via real-time broadcast notice.',
          actionType: 'BROADCAST',
          actionBtnText: 'Broadcast Notice',
        };
      } else if (lowerQ.includes('judg') || lowerQ.includes('evaluat') || lowerQ.includes('score')) {
        aiResponse = {
          answer: `Evaluation progress for ${activeEvent?.name}: 167 out of 214 solutions have been scored (78% completed).`,
          metrics: [
            { label: 'Scored Solutions', val: '167 / 214' },
            { label: 'Evaluators Active', val: '18 / 20' },
            { label: 'Pending Review', val: '47' },
          ],
          insight: '12 solutions in the queue have not yet received their first review.',
          action: 'Assign 2 standby evaluators to unblock the review backlog.',
          actionType: 'JUDGING',
          actionBtnText: 'Assign Evaluators',
        };
      } else if (lowerQ.includes('popular') || lowerQ.includes('track') || lowerQ.includes('domain')) {
        aiResponse = {
          answer: eventConfig.domain === EVENT_DOMAINS.HEALTHTECH
            ? 'The most popular track is "AI for Clinical Care" with 18 teams and 126 participants, followed by "Digital Health & Therapeutics" (15 teams).'
            : eventConfig.domain === EVENT_DOMAINS.FINTECH
            ? 'The most popular track is "AI-Powered Banking" with 18 teams and 126 participants, followed by "Digital Payments" (15 teams).'
            : 'The most popular track is "AI & Agent Systems" with 22 teams and 140 participants.',
          metrics: [
            { label: 'Top Track', val: eventConfig.featuredTracks[0]?.name || 'Domain 1' },
            { label: 'Lead Teams', val: '18 Teams' },
            { label: 'Participants', val: '126 Builders' },
          ],
          insight: 'Track engagement is well distributed across all primary challenge areas.',
          action: 'Feature top solutions in the upcoming demo showcase.',
          actionType: 'SCHEDULE',
          actionBtnText: 'View Agenda',
        };
      }

      const newAiMsg = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: aiResponse.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        structured: aiResponse,
      };

      setMessages((prev) => [...prev, newAiMsg]);
      setLoading(false);
    }, 450);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#171717]/30 z-40 backdrop-blur-xs transition-opacity animate-fadeIn"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-label="EVENTX Intelligence Copilot"
        className="fixed top-0 right-0 h-screen w-full sm:w-[420px] bg-white border-l border-[#F1E3DD] shadow-drawer z-50 flex flex-col justify-between animate-slideLeft"
      >
        {/* Header */}
        <div className="p-4 border-b border-[#F1E3DD] flex items-center justify-between bg-gradient-to-r from-[#FFF9F6] via-[#FFF1EA] to-[#FFD6C2]/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white border border-[#FFD6C2] text-[#F26B4F] flex items-center justify-center shadow-subtle">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-black text-xs sm:text-sm text-[#171717]">EVENTX Intelligence</h3>
                <span className="text-[9px] font-extrabold text-[#F26B4F] bg-white px-2 py-0.5 rounded-full border border-[#FFD6C2]">
                  {eventConfig.badgeText}
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] truncate max-w-[240px]">
                {activeEvent?.name}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Intelligence Drawer"
            className="p-1.5 text-[#94A3B8] hover:text-[#171717] rounded-lg hover:bg-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#FFF9F6]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] text-[#94A3B8]">
                <span>{m.sender === 'user' ? 'You' : 'EVENTX Copilot'}</span>
                <span>&bull;</span>
                <span className="font-mono">{m.timestamp}</span>
              </div>

              {m.sender === 'user' ? (
                <div className="max-w-[85%] p-3 btn-primary-gradient text-white rounded-xl text-xs font-semibold shadow-subtle">
                  {m.text}
                </div>
              ) : (
                <div className="max-w-[96%] p-4 bg-white border border-[#F1E3DD] rounded-2xl space-y-3 text-xs shadow-card">
                  <p className="font-bold text-[#171717] leading-relaxed">{m.text}</p>

                  {m.structured && (
                    <div className="space-y-2.5 pt-2 border-t border-[#F1E3DD]">
                      {/* Metric Chips */}
                      {m.structured.metrics && (
                        <div className="grid grid-cols-3 gap-1.5">
                          {m.structured.metrics.map((met, i) => (
                            <div key={i} className="p-2 bg-[#FFF9F6] rounded-xl border border-[#F1E3DD] text-center">
                              <span className="text-[9px] font-bold text-[#64748B] uppercase block truncate">
                                {met.label}
                              </span>
                              <span className="font-mono font-black text-xs text-[#F26B4F]">
                                {met.val}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Insight Box */}
                      {m.structured.insight && (
                        <div className="p-2.5 bg-[#FFF7F2] rounded-xl border border-[#FFD6C2] text-[11px] text-[#64748B] leading-relaxed">
                          <strong className="text-[#171717] font-semibold block mb-0.5">Telemetry Insight:</strong>
                          {m.structured.insight}
                        </div>
                      )}

                      {/* Recommended Action + 1-Click Execution Button */}
                      {m.structured.action && (
                        <div className="p-2.5 bg-[#FFF0EA] border border-[#FFD6C2] rounded-xl text-[11px] space-y-2">
                          <div className="text-[#F26B4F] font-semibold flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-[#F26B4F]" />
                            <div>
                              <strong>Recommended Action:</strong> {m.structured.action}
                            </div>
                          </div>

                          {m.structured.actionBtnText && (
                            <button
                              onClick={() => handleExecuteAIAction(m.structured.actionType)}
                              className="w-full py-2 btn-primary-gradient text-white rounded-lg font-bold text-xs shadow-subtle flex items-center justify-center gap-1.5 hover:shadow-peach-glow"
                            >
                              <Zap className="w-3.5 h-3.5" />
                              <span>{m.structured.actionBtnText}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 p-3 bg-white rounded-xl border border-[#F1E3DD] text-xs text-[#64748B]">
              <Sparkles className="w-3.5 h-3.5 text-[#F26B4F] animate-spin" />
              <span>Synthesizing live {eventConfig.domain.toLowerCase()} telemetry...</span>
            </div>
          )}
        </div>

        {/* Prompt Chips & Input Composer */}
        <div className="p-3.5 border-t border-[#F1E3DD] bg-white space-y-2.5">
          {/* Quick Domain Prompt Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {promptChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendQuery(chip)}
                className="px-2.5 py-1 bg-white hover:bg-[#FFF0EA] border border-[#F1E3DD] hover:border-[#FFB199] rounded-full text-[11px] font-bold text-[#64748B] hover:text-[#F26B4F] whitespace-nowrap transition-all shadow-subtle flex-shrink-0"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendQuery();
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Ask about ${eventConfig.badgeText.toLowerCase()} telemetry...`}
              className="flex-1 px-3 py-2.5 text-xs bg-[#FFF9F6] border border-[#F1E3DD] rounded-xl text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB199] transition-all"
            />
            <button
              type="submit"
              disabled={!query.trim() || loading}
              aria-label="Send query to AI"
              className="p-2.5 btn-primary-gradient disabled:opacity-50 text-white rounded-xl transition-all shadow-subtle hover:shadow-peach-glow"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>
    </>
  );
};
