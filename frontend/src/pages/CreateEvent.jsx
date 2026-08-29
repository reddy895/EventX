import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { Badge } from '../components/common/Badge';
import {
  Calendar,
  Layers,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';

export const CreateEvent = () => {
  const { user } = useAuth();
  const { createEvent } = useEvent();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
    organizerName: user?.name || '',
    contactEmail: user?.email || '',
    website: '',
    type: 'CHALLENGE',
    domain: 'HEALTHTECH',
    customDomain: '',
    venue: '',
    city: '',
    country: 'United States',
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '18:00',
    capacity: 500,
    registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    features: {
      registration: true,
      attendees: true,
      teams: true,
      projects: true,
      judging: true,
      schedule: true,
      checkin: true,
      broadcasts: true,
      intelligence: true,
      networking: true,
      leaderboard: true,
      workshops: true,
    },
    invitedMembers: [
      { name: 'Dr. Arthur Vance', email: 'judge@smartevent.io', role: 'JUDGE' },
    ],
  });

  const [newInvite, setNewInvite] = useState({ name: '', email: '', role: 'JUDGE' });

  const eventTypes = [
    { id: 'HACKATHON', label: 'Hackathon', desc: 'Teams, rapid prototypes, code submissions, and rubric judging.' },
    { id: 'CHALLENGE', label: 'Challenge', desc: 'Domain problem statements, solution proposals, and panel evaluation.' },
    { id: 'SUMMIT', label: 'Summit', desc: 'Industry tracks, executive sessions, networking, and partner showcases.' },
    { id: 'CONFERENCE', label: 'Conference', desc: 'Keynotes, speaker lineups, multi-track agendas, and attendee passes.' },
    { id: 'TECH_FEST', label: 'Tech Fest', desc: 'Competitions, workshops, campus activities, and public leaderboards.' },
    { id: 'DEMO_DAY', label: 'Demo Day', desc: 'Founder pitches, venture capital judging, and investor meetings.' },
  ];

  const eventDomains = [
    { id: 'HEALTHTECH', label: 'HealthTech & Connected Care', icon: '🏥' },
    { id: 'FINTECH', label: 'FinTech & Autonomous Banking', icon: '💳' },
    { id: 'GENERAL_TECH', label: 'General Technology & AI', icon: '⚡' },
    { id: 'CYBERSECURITY', label: 'Cybersecurity & Defense', icon: '🔒' },
    { id: 'WEB3', label: 'Web3 & Decentralized Systems', icon: '🔗' },
    { id: 'CLIMATETECH', label: 'ClimateTech & Sustainability', icon: '🌱' },
    { id: 'EDTECH', label: 'EdTech & Future of Learning', icon: '🎓' },
    { id: 'OTHER', label: 'Custom Domain', icon: '✨' },
  ];

  const featureList = [
    { id: 'registration', label: 'Public Registration & Ticketing', desc: 'Self-serve ticket tiers and RSVP links' },
    { id: 'attendees', label: 'Attendee Directory & Badges', desc: 'Searchable guest list and badge passes' },
    { id: 'teams', label: 'Teams & Innovation Hub', desc: 'Roster discovery, matchmaking, and vacancies' },
    { id: 'projects', label: 'Project & Solution Submissions', desc: 'Demo links, pitch decks, and repositories' },
    { id: 'judging', label: '5-Criteria Rubric Judging', desc: 'Scoring matrix, blind review, and evaluator queue' },
    { id: 'schedule', label: 'Master Agenda & Timelines', desc: 'Live session schedule and room assignments' },
    { id: 'checkin', label: 'Camera QR Check-in Station', desc: 'Instant badge scanning with offline telemetry' },
    { id: 'broadcasts', label: 'WebSocket Live Broadcasts', desc: 'Instant synchronized attendee announcements' },
    { id: 'intelligence', label: 'EVENTX AI Copilot', desc: 'Natural language occupancy and backlog analysis' },
    { id: 'leaderboard', label: 'Live Podium & Rank Shift', desc: 'Real-time leaderboard telemetry' },
    { id: 'networking', label: 'Investor & 1:1 Matchmaking', desc: 'Private meeting scheduling and lounges' },
    { id: 'workshops', label: 'Interactive Hands-on Labs', desc: 'Capacity monitoring and breakout rooms' },
  ];

  const handleAddInvite = (e) => {
    e.preventDefault();
    if (!newInvite.name || !newInvite.email) {
      toast.error('Please enter name and email for the invitation');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      invitedMembers: [...prev.invitedMembers, { ...newInvite }],
    }));
    setNewInvite({ name: '', email: '', role: 'JUDGE' });
    toast.success(`Invitation staged for ${newInvite.name}`);
  };

  const handleRemoveInvite = (idx) => {
    setFormData((prev) => ({
      ...prev,
      invitedMembers: prev.invitedMembers.filter((_, i) => i !== idx),
    }));
  };

  const handlePublish = async (status = 'UPCOMING') => {
    if (!formData.name.trim()) {
      toast.error('Event Name is required');
      setStep(1);
      return;
    }
    if (!formData.venue.trim()) {
      toast.error('Venue is required');
      setStep(4);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        startDate: new Date(`${formData.startDate}T${formData.startTime}:00`),
        endDate: new Date(`${formData.endDate}T${formData.endTime}:00`),
        venue: `${formData.venue}${formData.city ? `, ${formData.city}` : ''}`,
        capacity: Number(formData.capacity) || 500,
        category: formData.domain === 'OTHER' ? (formData.customDomain || 'Custom Event') : formData.domain,
        bannerUrl: formData.bannerUrl,
        status: status,
      };

      const created = await createEvent(payload);
      toast.success(`Event "${created.name}" published successfully!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* 1. Header & Progress Stepper */}
      <div className="app-card p-6 bg-white border-[#EDE4DE] space-y-4 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="brand" size="xs">EVENT BUILDER WIZARD</Badge>
              <span className="text-xs text-[#686868]">7-Step Configurator</span>
            </div>
            <h1 className="text-2xl font-black text-[#171717]">
              Create New Event
            </h1>
            <p className="text-xs text-[#686868] mt-0.5">
              Set up your event's domain context, tracks, feature modules, and authorized team roles.
            </p>
          </div>

          <Link
            to="/events"
            className="px-3.5 py-1.5 bg-[#FFF9F5] hover:bg-[#FFF0EA] border border-[#EDE4DE] hover:border-[#FFD2C5] text-[#171717] rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#F45D48]" />
            <span>Back to Events</span>
          </Link>
        </div>

        {/* 7-Step Stepper */}
        <div className="pt-2 border-t border-[#EDE4DE]">
          <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold uppercase tracking-wider">
            {[
              { num: 1, label: '01 Info' },
              { num: 2, label: '02 Type' },
              { num: 3, label: '03 Domain' },
              { num: 4, label: '04 Venue' },
              { num: 5, label: '05 Features' },
              { num: 6, label: '06 Team' },
              { num: 7, label: '07 Publish' },
            ].map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`py-2 px-1 rounded-lg border transition-all truncate ${
                  step === s.num
                    ? 'btn-primary-gradient text-white border-transparent shadow-subtle'
                    : step > s.num
                    ? 'bg-[#FFF0EA] text-[#E85D48] border-[#FFD2C5]'
                    : 'bg-[#FFF9F5] text-[#999999] border-[#EDE4DE]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* STEP 1: Basic Information */}
      {step === 1 && (
        <div className="app-card p-6 bg-white space-y-5 border-[#EDE4DE] shadow-card">
          <div>
            <h2 className="text-base font-black text-[#171717]">Step 1 — Basic Information</h2>
            <p className="text-xs text-[#686868]">Provide the core brand identity and contact information for your event.</p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-[#171717]">Event Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Global AI Healthcare Innovation Challenge 2027"
                className="w-full px-3 py-2.5 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#171717]">Short Description *</label>
              <textarea
                rows={3}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the objective, target audience, and primary outcome of this event..."
                className="w-full p-3 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-[#171717]">Organizer Entity / Lead</label>
                <input
                  type="text"
                  value={formData.organizerName}
                  onChange={(e) => setFormData({ ...formData, organizerName: e.target.value })}
                  placeholder="e.g. Global HealthTech Foundation"
                  className="w-full px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#171717]">Contact Email</label>
                <input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  placeholder="organizer@smartevent.io"
                  className="w-full px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-[#171717]">Official Website</label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://summit.healthtech.io"
                  className="w-full px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#171717]">Banner Image URL</label>
                <input
                  type="url"
                  value={formData.bannerUrl}
                  onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Event Type */}
      {step === 2 && (
        <div className="app-card p-6 bg-white space-y-5 border-[#EDE4DE] shadow-card">
          <div>
            <h2 className="text-base font-black text-[#171717]">Step 2 — Event Type</h2>
            <p className="text-xs text-[#686868]">The selected type determines default workflows and evaluation rubrics.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {eventTypes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFormData({ ...formData, type: t.id })}
                className={`p-4 rounded-xl border text-left transition-all ${
                  formData.type === t.id
                    ? 'bg-[#FFF0EA] border-[#FFB09A] shadow-subtle'
                    : 'bg-[#FFF9F5] border-[#EDE4DE] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-black text-sm text-[#171717]">{t.label}</h3>
                  {formData.type === t.id && (
                    <span className="w-2 h-2 rounded-full bg-[#F45D48]" />
                  )}
                </div>
                <p className="text-xs text-[#686868] leading-relaxed">{t.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3: Event Domain */}
      {step === 3 && (
        <div className="app-card p-6 bg-white space-y-5 border-[#EDE4DE] shadow-card">
          <div>
            <h2 className="text-base font-black text-[#171717]">Step 3 — Event Domain</h2>
            <p className="text-xs text-[#686868]">The domain controls the dynamic terminology engine (HealthTech, FinTech, Cybersecurity, etc.).</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {eventDomains.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setFormData({ ...formData, domain: d.id })}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  formData.domain === d.id
                    ? 'bg-[#FFF0EA] border-[#FFB09A] shadow-subtle'
                    : 'bg-[#FFF9F5] border-[#EDE4DE] hover:bg-white'
                }`}
              >
                <span className="text-xl block mb-1">{d.icon}</span>
                <p className="font-black text-xs text-[#171717]">{d.label}</p>
              </button>
            ))}
          </div>

          {formData.domain === 'OTHER' && (
            <div className="space-y-1 text-xs pt-2">
              <label className="font-bold text-[#171717]">Custom Domain Name</label>
              <input
                type="text"
                value={formData.customDomain}
                onChange={(e) => setFormData({ ...formData, customDomain: e.target.value })}
                placeholder="e.g. Quantum Computing & Photonics"
                className="w-full px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
              />
            </div>
          )}
        </div>
      )}

      {/* STEP 4: Venue & Schedule */}
      {step === 4 && (
        <div className="app-card p-6 bg-white space-y-5 border-[#EDE4DE] shadow-card">
          <div>
            <h2 className="text-base font-black text-[#171717]">Step 4 — Venue & Schedule</h2>
            <p className="text-xs text-[#686868]">Define dates, physical/virtual location, and attendee capacity limits.</p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#171717]">Venue Name *</label>
                <input
                  type="text"
                  required
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  placeholder="e.g. Boston Innovation Science Hub"
                  className="w-full px-3 py-2.5 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#171717]">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Boston"
                  className="w-full px-3 py-2.5 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-[#171717]">Start Date & Time</label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="flex-1 px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
                  />
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-24 px-2 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#171717]">End Date & Time</label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="flex-1 px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
                  />
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-24 px-2 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-[#171717]">Maximum Capacity</label>
                <input
                  type="number"
                  min="10"
                  max="10000"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#171717]">Registration Deadline</label>
                <input
                  type="date"
                  value={formData.registrationDeadline}
                  onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: Features */}
      {step === 5 && (
        <div className="app-card p-6 bg-white space-y-5 border-[#EDE4DE] shadow-card">
          <div>
            <h2 className="text-base font-black text-[#171717]">Step 5 — Feature Modules</h2>
            <p className="text-xs text-[#686868]">Select which operational modules are active in your event workspace.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {featureList.map((feat) => {
              const isChecked = formData.features[feat.id];
              return (
                <label
                  key={feat.id}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-[#FFF0EA] border-[#FFB09A] shadow-subtle'
                      : 'bg-[#FFF9F5] border-[#EDE4DE] hover:bg-white'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        features: { ...formData.features, [feat.id]: e.target.checked },
                      })
                    }
                    className="w-4 h-4 rounded mt-0.5 cursor-pointer accent-[#FF7A6B]"
                  />
                  <div>
                    <h4 className="font-bold text-xs text-[#171717]">{feat.label}</h4>
                    <p className="text-[11px] text-[#686868]">{feat.desc}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 6: Team */}
      {step === 6 && (
        <div className="app-card p-6 bg-white space-y-5 border-[#EDE4DE] shadow-card">
          <div>
            <h2 className="text-base font-black text-[#171717]">Step 6 — Event Roles & Invitations</h2>
            <p className="text-xs text-[#686868]">Invite judges, co-organizers, mentors, and operational staff.</p>
          </div>

          <form onSubmit={handleAddInvite} className="p-4 bg-[#FFF9F5] rounded-xl border border-[#EDE4DE] space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-[#171717]">
              Send Role Invitation
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <input
                type="text"
                placeholder="Full Name"
                value={newInvite.name}
                onChange={(e) => setNewInvite({ ...newInvite, name: e.target.value })}
                className="px-3 py-2 bg-white border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
              />

              <input
                type="email"
                placeholder="email@organization.com"
                value={newInvite.email}
                onChange={(e) => setNewInvite({ ...newInvite, email: e.target.value })}
                className="px-3 py-2 bg-white border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
              />

              <div className="flex gap-2">
                <select
                  value={newInvite.role}
                  onChange={(e) => setNewInvite({ ...newInvite, role: e.target.value })}
                  className="flex-1 px-2.5 py-2 bg-white border border-[#EDE4DE] rounded-lg text-xs font-semibold text-[#171717] focus:outline-none focus:border-[#FFB09A]"
                >
                  <option value="JUDGE">Official Judge</option>
                  <option value="ORGANIZER">Co-Organizer</option>
                  <option value="MENTOR">Mentor</option>
                  <option value="STAFF">Staff</option>
                </select>

                <button
                  type="submit"
                  className="px-3 py-2 btn-primary-gradient text-white rounded-lg font-bold text-xs transition-all shadow-subtle flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </form>

          {/* Staged Members Roster */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-[#999999] uppercase tracking-wider block">
              Staged Team Invitations ({formData.invitedMembers.length}):
            </span>

            <div className="space-y-2">
              {formData.invitedMembers.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-white rounded-lg border border-[#EDE4DE] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-md bg-[#FFF9F5] border border-[#EDE4DE] flex items-center justify-center font-bold text-[#171717] text-xs">
                      {m.name?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="font-bold text-[#171717]">{m.name}</p>
                      <p className="text-[11px] text-[#686868]">{m.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge variant="brand" size="xs">
                      {m.role}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => handleRemoveInvite(idx)}
                      className="text-[#999999] hover:text-[#E45757] p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 7: Review & Publish */}
      {step === 7 && (
        <div className="app-card p-6 bg-white space-y-6 border-[#EDE4DE] shadow-card">
          <div>
            <h2 className="text-base font-black text-[#171717]">Step 7 — Review & Publish</h2>
            <p className="text-xs text-[#686868]">Review all configured parameters before publishing to the live EventX platform.</p>
          </div>

          <div className="p-5 bg-[#FFF9F5] rounded-xl border border-[#EDE4DE] space-y-4 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#EDE4DE] gap-2">
              <div>
                <Badge variant="brand" size="xs">{formData.domain}</Badge>
                <h3 className="text-xl font-black text-[#171717] mt-1">{formData.name || 'Untitled Event'}</h3>
                <p className="text-xs text-[#686868] mt-0.5">{formData.description || 'No description provided.'}</p>
              </div>
              <span className="font-mono text-xs font-bold text-[#E85D48] bg-[#FFF0EA] px-2 py-1 rounded border border-[#FFD2C5]">
                {formData.type}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold text-[#999999] uppercase block">Venue</span>
                <p className="font-bold text-[#171717] mt-0.5">{formData.venue || 'TBD'}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#999999] uppercase block">Dates</span>
                <p className="font-bold text-[#171717] mt-0.5">{formData.startDate} to {formData.endDate}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#999999] uppercase block">Capacity</span>
                <p className="font-bold text-[#171717] mt-0.5 font-mono">{formData.capacity} attendees</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#999999] uppercase block">Team</span>
                <p className="font-bold text-[#171717] mt-0.5 font-mono">{formData.invitedMembers.length} staff</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#EDE4DE]">
            <button
              type="button"
              disabled={loading}
              onClick={() => handlePublish('DRAFT')}
              className="px-4 py-2.5 bg-[#FFF9F5] hover:bg-white border border-[#EDE4DE] text-[#171717] rounded-lg text-xs font-bold transition-all shadow-subtle"
            >
              Save as Draft
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handlePublish('UPCOMING')}
              className="px-6 py-2.5 btn-primary-gradient text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Publishing...' : 'Publish Event Live'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Stepper Controls */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className="px-4 py-2 bg-white hover:bg-[#FFF9F5] disabled:opacity-40 border border-[#EDE4DE] text-[#171717] rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#F45D48]" />
          <span>Previous</span>
        </button>

        {step < 7 && (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(7, s + 1))}
            className="px-5 py-2 btn-primary-gradient text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1"
          >
            <span>Continue &rarr;</span>
          </button>
        )}
      </div>
    </div>
  );
};
