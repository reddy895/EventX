import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { getEventThemeConfig } from '../utils/eventConfig';
import api from '../utils/api';
import { TeamDiscoveryCard } from '../components/team-formation/TeamDiscoveryCard';
import { SkillMatcher } from '../components/team-formation/SkillMatcher';
import { CreateTeamModal } from '../components/team-formation/CreateTeamModal';
import { Badge } from '../components/common/Badge';
import {
  Users,
  Plus,
  Search,
  Building2,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Teams = () => {
  const { user } = useAuth();
  const { activeEvent } = useEvent();
  const eventConfig = getEventThemeConfig(activeEvent);

  const [teams, setTeams] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [filterVacancyOnly, setFilterVacancyOnly] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTeams = async () => {
    if (!activeEvent?.id) return;
    try {
      setLoading(true);
      const res = await api.get(`/teams/event/${activeEvent.id}`);
      setTeams(res.data);
    } catch (err) {
      console.error('Failed to load teams', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, [activeEvent?.id]);

  const handleJoinSuccess = () => {
    fetchTeams();
  };

  const filtered = teams.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.skillsNeeded?.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesVacancy = filterVacancyOnly ? t.members?.length < t.maxMembers : true;
    const matchesCat = selectedCategory === 'ALL' || t.description.toLowerCase().includes(selectedCategory.toLowerCase());

    return matchesSearch && matchesVacancy && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header with Dynamic Breadcrumb & Identity */}
      <section className="app-card p-6 bg-white border-[#EDE4DE] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-card">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="brand" size="xs">{eventConfig.badgeText}</Badge>
            <span className="text-xs text-[#686868]">{activeEvent?.name}</span>
          </div>
          <h1 className="text-2xl font-black text-[#171717] mt-0.5">
            {eventConfig.hubTitle}
          </h1>
          <p className="text-xs text-[#686868] mt-0.5 max-w-2xl leading-relaxed">
            {eventConfig.hubSubtitle}
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="px-4 py-2.5 btn-primary-gradient text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{eventConfig.hubCreateAction}</span>
        </button>
      </section>

      {/* 2. Featured Innovation Tracks */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-black text-xs uppercase tracking-wider text-[#171717]">
              Featured Innovation Tracks
            </h2>
            <Badge variant="peach" size="xs">Active Ecosystem</Badge>
          </div>
          <span className="text-xs text-[#999999] hidden sm:inline">6 core domains</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {eventConfig.featuredTracks.map((track, idx) => (
            <div
              key={idx}
              onClick={() => {
                setSearchTerm(track.name.split(' ')[0]);
                toast.success(`Filtered for ${track.name}`);
              }}
              className="app-card p-4 bg-white hover:border-[#FFB09A] hover:shadow-card cursor-pointer transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="font-black text-xs text-[#171717] uppercase tracking-tight">{track.name}</h3>
                  <span className="font-mono text-xs font-bold text-[#E85D48] bg-[#FFF0EA] px-1.5 py-0.5 rounded border border-[#FFD2C5]">
                    {track.teamsCount} teams
                  </span>
                </div>
                <p className="text-xs text-[#686868] line-clamp-2 leading-relaxed mb-3">
                  {track.desc}
                </p>
              </div>

              <div className="pt-2 border-t border-[#EDE4DE] flex items-center justify-between text-[11px] text-[#999999]">
                <span>{track.participantsCount} participants &bull; {track.projectsCount} solutions</span>
                <span className="font-bold text-[#E85D48] flex items-center gap-0.5">
                  Explore &rarr;
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Search & Category Filters */}
      <section className="app-card p-4 bg-white space-y-3 shadow-subtle">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full sm:max-w-md">
            <Search className="w-3.5 h-3.5 text-[#999999] absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={eventConfig.hubSearchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Open to Collaboration Toggle */}
            <label className="flex items-center gap-2 text-xs font-semibold text-[#171717] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filterVacancyOnly}
                onChange={(e) => setFilterVacancyOnly(e.target.checked)}
                className="w-3.5 h-3.5 rounded cursor-pointer accent-[#FF7A6B]"
              />
              <span>{eventConfig.hubOpenFilter}</span>
            </label>
          </div>
        </div>

        {/* Category Chips Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => {
              setSelectedCategory('ALL');
              setSearchTerm('');
            }}
            className={`text-xs px-2.5 py-1 rounded-full font-semibold border transition-all whitespace-nowrap ${
              selectedCategory === 'ALL' && !searchTerm
                ? 'bg-[#171717] text-white border-[#171717] shadow-subtle'
                : 'bg-[#FFF9F5] text-[#686868] border-[#EDE4DE] hover:text-[#171717]'
            }`}
          >
            All Innovation Areas
          </button>
          {eventConfig.categories.map((cat, i) => (
            <button
              key={i}
              onClick={() => {
                setSearchTerm(cat);
                setSelectedCategory(cat);
              }}
              className={`text-xs px-2.5 py-1 rounded-full font-semibold border transition-all whitespace-nowrap ${
                searchTerm === cat
                  ? 'bg-gradient-btn text-white border-transparent shadow-subtle'
                  : 'bg-[#FFF9F5] text-[#686868] border-[#EDE4DE] hover:text-[#E85D48] hover:bg-[#FFF0EA]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* 4. AI Matchmaker Widget if User Has Skills */}
      {user && (
        <SkillMatcher
          userSkills={user.skills || ['AI Banking', 'Risk Analysis', 'Payments', 'TypeScript']}
          teams={teams}
          onSelectTeam={() => {}}
        />
      )}

      {/* 5. Teams Discovery Roster */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-black text-xs uppercase tracking-wider text-[#171717]">
            Active Innovation Teams ({filtered.length})
          </h3>
          <span className="text-[11px] text-[#999999]">
            Showing {filtered.length} of {teams.length} teams
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((team) => (
              <TeamDiscoveryCard
                key={team.id}
                team={team}
                userSkills={user?.skills || []}
                onJoinSuccess={handleJoinSuccess}
              />
            ))}
          </div>
        ) : (
          /* Redesigned Empty State */
          <div className="app-card p-10 text-center space-y-4 max-w-lg mx-auto bg-white shadow-card">
            <div className="w-12 h-12 rounded-xl bg-[#FFF1E8] border border-[#FFD1B8] flex items-center justify-center mx-auto text-[#F45D48] shadow-subtle">
              <Building2 className="w-6 h-6 text-[#F45D48]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-black text-base text-[#171717]">
                {eventConfig.hubEmptyTitle}
              </h4>
              <p className="text-xs text-[#686868] leading-relaxed">
                {eventConfig.hubEmptyDesc}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('ALL');
                  setFilterVacancyOnly(false);
                }}
                className="px-3.5 py-2 bg-[#FFF9F5] hover:bg-white border border-[#EDE4DE] text-[#171717] rounded-lg text-xs font-bold transition-all shadow-subtle"
              >
                Explore All Areas
              </button>
              <button
                onClick={() => setCreateModalOpen(true)}
                className="px-4 py-2 btn-primary-gradient text-white rounded-lg text-xs font-bold transition-all shadow-subtle"
              >
                {eventConfig.hubCreateAction}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Team Modal */}
      <CreateTeamModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onTeamCreated={() => {
          setCreateModalOpen(false);
          fetchTeams();
        }}
      />
    </div>
  );
};
