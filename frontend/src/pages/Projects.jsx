import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { getEventThemeConfig, EVENT_DOMAINS } from '../utils/eventConfig';
import api from '../utils/api';
import { Badge } from '../components/common/Badge';
import {
  FolderGit2,
  Search,
  Plus,
  ExternalLink,
  Github,
  Award,
  CheckCircle2,
  Clock,
  Users
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Projects = () => {
  const { user } = useAuth();
  const { activeEvent } = useEvent();
  const eventConfig = getEventThemeConfig(activeEvent);

  const [submissions, setSubmissions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const fetchSubmissions = async () => {
    if (!activeEvent?.id) return;
    try {
      setLoading(true);
      const res = await api.get(`/judging/event/${activeEvent.id}/submissions`);
      setSubmissions(res.data);
    } catch (err) {
      console.error('Failed to load submissions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [activeEvent?.id]);

  const filtered = submissions.filter((s) => {
    const matchesSearch =
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.category?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCat = categoryFilter === 'ALL' || s.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header with Dynamic Domain Title */}
      <section className="app-card p-6 bg-white border-[#EDE4DE] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-card">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="brand" size="xs">
              {eventConfig.badgeText}
            </Badge>
            <span className="text-xs text-[#686868]">{activeEvent?.name}</span>
          </div>
          <h1 className="text-2xl font-black text-[#171717] mt-0.5">
            {eventConfig.solutionsTitle}
          </h1>
          <p className="text-xs text-[#686868] mt-0.5 max-w-2xl leading-relaxed">
            {eventConfig.solutionsSubtitle}
          </p>
        </div>

        <button
          onClick={() => toast.success('Submission portal open until 05:00 PM')}
          className="px-4 py-2.5 btn-primary-gradient text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Submit New Proposal</span>
        </button>
      </section>

      {/* 2. Filter Toolbar */}
      <section className="app-card p-4 bg-white space-y-3 shadow-subtle">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full sm:max-w-md">
            <Search className="w-3.5 h-3.5 text-[#999999] absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${eventConfig.navLabels.projects.toLowerCase()} by title, category, or stack...`}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs font-semibold bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
          >
            <option value="ALL">All Categories ({submissions.length})</option>
            {eventConfig.categories.map((cat, i) => (
              <option key={i} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </section>

      {/* 3. Submissions Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
            Active {eventConfig.navLabels.projects} Catalog ({filtered.length})
          </h3>
          <span className="text-[11px] text-[#999999]">
            {filtered.filter((s) => s.hasJudged).length} evaluated
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="app-card p-5 bg-white flex flex-col justify-between hover:border-[#FFB09A] hover:shadow-card transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="default" size="xs">{item.category || 'General'}</Badge>
                    {item.hasJudged ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E85D48] bg-[#FFF0EA] px-2 py-0.5 rounded border border-[#FFD2C5]">
                        <CheckCircle2 className="w-3 h-3 text-[#F45D48]" />
                        <span>Score: {item.myScore?.totalScore || 86}/100</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#686868] bg-[#FFF9F5] px-2 py-0.5 rounded border border-[#EDE4DE]">
                        <Clock className="w-3 h-3 text-[#999999]" />
                        <span>Under Review</span>
                      </span>
                    )}
                  </div>

                  <h4 className="font-black text-sm text-[#171717] mb-1.5">{item.title}</h4>
                  <p className="text-xs text-[#686868] line-clamp-3 leading-relaxed mb-4">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EDE4DE] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-[#999999] text-[11px]">
                    <Users className="w-3.5 h-3.5 text-[#F45D48]" />
                    <span className="text-[#686868]">{item.team?.name || 'Innovation Group'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.demoUrl && (
                      <a
                        href={item.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#686868] hover:text-[#E85D48] p-1 rounded"
                        title="Live Demo"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {item.repoUrl && (
                      <a
                        href={item.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#686868] hover:text-[#E85D48] p-1 rounded"
                        title="Repository"
                      >
                        <Github className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="app-card p-10 text-center space-y-3 max-w-md mx-auto bg-white shadow-card">
            <h4 className="font-black text-sm text-[#171717]">No solutions found</h4>
            <p className="text-xs text-[#686868]">Try searching with a different keyword or category.</p>
          </div>
        )}
      </div>
    </div>
  );
};
