import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { getEventThemeConfig, EVENT_DOMAINS } from '../utils/eventConfig';
import { Badge } from '../components/common/Badge';
import {
  Calendar,
  Plus,
  Search,
  MapPin,
  Users,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Events = () => {
  const { user, isAdmin, isOrganizer } = useAuth();
  const { events, selectedEventId, setSelectedEventId } = useEvent();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const canCreate = isAdmin || isOrganizer;

  const filtered = events.filter((e) => {
    const matchesSearch =
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.category?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'LIVE' && (e.status === 'ONGOING' || e.status === 'LIVE')) ||
      e.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleSelectEvent = (event) => {
    setSelectedEventId(event.id);
    toast.success(`Switched active event to "${event.name}"`);
    navigate('/dashboard');
  };

  return (
    <div className="space-y-6">
      {/* 1. Header with "+ Create New Event" */}
      <section className="app-card p-6 bg-white border-[#EDE4DE] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-card">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="brand" size="xs">EVENT DIRECTORY</Badge>
            <span className="text-xs text-[#686868]">{events.length} Database Events</span>
          </div>
          <h1 className="text-2xl font-black text-[#171717]">
            Event Command & Operations
          </h1>
          <p className="text-xs text-[#686868] mt-0.5">
            Switch between authorized summits, challenges, and hackathons or launch a new event.
          </p>
        </div>

        {canCreate && (
          <Link
            to="/events/new"
            className="px-4 py-2.5 btn-primary-gradient text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ Create New Event</span>
          </Link>
        )}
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
              placeholder="Search events by name, location, or domain..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none">
            {['ALL', 'LIVE', 'UPCOMING', 'COMPLETED', 'DRAFT'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`text-xs px-3 py-1 rounded-lg font-bold border transition-all whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#171717] text-white border-[#171717] shadow-subtle'
                    : 'bg-[#FFF9F5] text-[#686868] border-[#EDE4DE] hover:text-[#171717]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Event Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-xs uppercase tracking-wider text-[#171717]">
            Authorized Events Directory ({filtered.length})
          </h2>
          <span className="text-[11px] text-[#999999]">
            Database Synchronized
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((evt) => {
              const evtConfig = getEventThemeConfig(evt);
              const isSelected = evt.id === selectedEventId;

              return (
                <div
                  key={evt.id}
                  className={`app-card p-5 bg-white flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'border-[#FFB09A] shadow-card ring-1 ring-[#FFB09A]'
                      : 'hover:border-[#FFB09A]/70'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <Badge
                        variant={
                          evt.status === 'ONGOING' || evt.status === 'LIVE'
                            ? 'ops'
                            : evt.status === 'UPCOMING'
                            ? 'brand'
                            : 'default'
                        }
                        size="xs"
                      >
                        {evt.status}
                      </Badge>
                      <span className="text-[10px] font-bold text-[#999999] uppercase">
                        {evtConfig.badgeText}
                      </span>
                    </div>

                    <h3 className="font-black text-sm text-[#171717] mb-1.5">{evt.name}</h3>
                    <p className="text-xs text-[#686868] line-clamp-2 leading-relaxed mb-3">
                      {evt.description}
                    </p>

                    <div className="p-2.5 bg-[#FFF9F5] rounded-lg border border-[#EDE4DE] space-y-1.5 text-[11px] mb-3">
                      <div className="flex items-center gap-1.5 text-[#686868] truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#F45D48] flex-shrink-0" />
                        <span className="truncate">{evt.venue}</span>
                      </div>
                      <div className="flex items-center justify-between text-[#999999]">
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(evt.startDate).toLocaleDateString()}</span>
                        </span>
                        <span className="font-mono font-bold text-[#171717]">
                          {evt._count?.registrations || evt.capacity || 200} capacity
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EDE4DE] flex items-center justify-between">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#E85D48]">
                        <CheckCircle2 className="w-4 h-4 text-[#F45D48]" />
                        <span>Active Context</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSelectEvent(evt)}
                        className="text-xs font-bold text-[#686868] hover:text-[#E85D48] transition-colors"
                      >
                        Switch to Event
                      </button>
                    )}

                    <button
                      onClick={() => handleSelectEvent(evt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1 ${
                        isSelected
                          ? 'btn-primary-gradient text-white'
                          : 'bg-[#FFF9F5] hover:bg-[#FFF0EA] text-[#171717] border border-[#EDE4DE] hover:border-[#FFD2C5]'
                      }`}
                    >
                      <span>Open Workspace</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="app-card p-10 text-center space-y-4 max-w-md mx-auto bg-white shadow-card">
            <div className="w-12 h-12 rounded-xl bg-[#FFF9F5] border border-[#EDE4DE] flex items-center justify-center mx-auto text-[#686868]">
              <Calendar className="w-6 h-6 text-[#F45D48]" />
            </div>
            <div className="space-y-1">
              <h4 className="font-black text-sm text-[#171717]">No Events Found</h4>
              <p className="text-xs text-[#686868]">No events match the selected filter criteria.</p>
            </div>
            {canCreate && (
              <Link
                to="/events/new"
                className="inline-flex items-center gap-1 px-4 py-2 btn-primary-gradient text-white rounded-lg text-xs font-bold shadow-subtle"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create New Event</span>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
