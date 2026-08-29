import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import api from '../utils/api';
import { Badge } from '../components/common/Badge';
import { Award, Github, ExternalLink, Video, CheckCircle2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export const Submissions = () => {
  const { user } = useAuth();
  const { activeEvent } = useEvent();
  const [teams, setTeams] = useState([]);
  const [myTeam, setMyTeam] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'AI & Healthcare',
    projectUrl: '',
    repositoryUrl: '',
    demoVideoUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [existingSubmission, setExistingSubmission] = useState(null);

  useEffect(() => {
    const fetchTeamAndSubmission = async () => {
      if (!activeEvent?.id) return;
      try {
        setLoading(true);
        const teamRes = await api.get(`/teams/event/${activeEvent.id}`);
        const userTeam = teamRes.data.find((t) => t.isMember);
        setMyTeam(userTeam);

        if (userTeam && userTeam.submissions && userTeam.submissions.length > 0) {
          const sub = userTeam.submissions[0];
          setExistingSubmission(sub);
          setFormData({
            title: sub.title || '',
            description: sub.description || '',
            category: sub.category || 'AI & Healthcare',
            projectUrl: sub.projectUrl || '',
            repositoryUrl: sub.repositoryUrl || '',
            demoVideoUrl: sub.demoVideoUrl || '',
          });
        }
      } catch (err) {
        console.error('Failed to load submission info', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTeamAndSubmission();
  }, [activeEvent?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!myTeam) {
      toast.error('You must join or create a team before submitting a project');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/judging/submissions', {
        teamId: myTeam.id,
        eventId: activeEvent.id,
        ...formData,
      });

      toast.success('Project submission published to Judges Evaluation Queue!');
      setExistingSubmission(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div>
        <div className="flex items-center gap-2">
          <Badge variant="blue" size="sm">Judging Portal</Badge>
          <span className="text-xs text-slate-500 font-medium">{activeEvent?.name}</span>
        </div>
        <h1 className="text-2xl font-black text-slate-900 mt-1">Project Submission Portal</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Submit your codebase and pitch video for evaluation by venture judges & technical reviewers
        </p>
      </div>

      {!myTeam ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-subtle">
          <Award className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-base text-slate-800">No Team Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You need to be part of a team in this hackathon before publishing a project submission.
          </p>
          <a
            href="/teams"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-sm"
          >
            <span>Browse or Create Teams</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle space-y-4">
          <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-500 font-semibold">Submitting for Team: </span>
              <span className="font-bold text-slate-900">{myTeam.name}</span>
            </div>
            {existingSubmission && (
              <Badge variant="teal" size="sm" className="font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Submitted & Active
              </Badge>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Project Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. NeuralPulse - Clinical Emergency AI"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category / Track</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="AI & Healthcare">Healthcare & Clinical AI</option>
                <option value="Web3 & Security">Web3 & Cryptography</option>
                <option value="FinTech & Autonomous Agents">FinTech & Autonomous Agents</option>
                <option value="ClimateTech & Data">ClimateTech & Sustainability</option>
                <option value="General Open Track">General Open Track</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Live Application URL</label>
              <input
                type="url"
                value={formData.projectUrl}
                onChange={(e) => setFormData({ ...formData, projectUrl: e.target.value })}
                placeholder="https://my-demo.promptx.io"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub / Code Repository</label>
            <input
              type="url"
              value={formData.repositoryUrl}
              onChange={(e) => setFormData({ ...formData, repositoryUrl: e.target.value })}
              placeholder="https://github.com/my-org/my-project"
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">3-Minute Video Pitch URL</label>
            <input
              type="url"
              value={formData.demoVideoUrl}
              onChange={(e) => setFormData({ ...formData, demoVideoUrl: e.target.value })}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Project Description & Architectural Highlights
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              placeholder="Explain the problem, technical stack choices, key algorithms used, and real-world impact..."
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              required
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
            >
              {submitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Award className="w-4 h-4" />
              )}
              <span>{existingSubmission ? 'Update Submission' : 'Submit Project'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
