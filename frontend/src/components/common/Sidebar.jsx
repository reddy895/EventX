import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEvent } from '../../context/EventContext';
import { getEventThemeConfig } from '../../utils/eventConfig';
import {
  LayoutDashboard,
  Users,
  Users2,
  FolderGit2,
  Award,
  Calendar,
  QrCode,
  Radio,
  BarChart3,
  Sparkles,
  ShieldCheck,
  LogOut,
  Activity,
  Trophy,
  User,
  Home,
  Plus
} from 'lucide-react';
import { Badge } from './Badge';

export const Sidebar = ({ onOpenLogin }) => {
  const location = useLocation();
  const { user, logout, isAuthenticated, isAdmin, isOrganizer } = useAuth();
  const { events, selectedEventId, setSelectedEventId, activeEvent } = useEvent();
  const eventConfig = getEventThemeConfig(activeEvent);

  const canCreateEvent = isAdmin || isOrganizer;

  // Role-Specific Navigation Architecture
  const getNavItemsForRole = () => {
    const role = user?.role?.toUpperCase();

    if (role === 'ADMIN') {
      return [
        { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Events Hub', path: '/events', icon: Calendar },
        { label: 'Attendees', path: '/attendees', icon: Users },
        { label: eventConfig.navLabels?.teams || 'Innovation Hub', path: '/teams', icon: Users2 },
        { label: eventConfig.navLabels?.projects || 'Solutions', path: '/projects', icon: FolderGit2 },
        { label: eventConfig.navLabels?.judging || 'Evaluation', path: '/judging', icon: Award },
        { label: 'Schedule', path: '/schedule', icon: Calendar },
        { label: 'Check-in Station', path: '/check-in', icon: QrCode },
        { label: 'Broadcasts', path: '/broadcasts', icon: Radio },
        { label: 'Analytics', path: '/analytics', icon: BarChart3 },
        { label: 'Users & Roles', path: '/admin/users', icon: ShieldCheck, badge: 'ADMIN' },
      ];
    }

    if (role === 'ORGANIZER') {
      return [
        { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Events Hub', path: '/events', icon: Calendar },
        { label: 'Attendees', path: '/attendees', icon: Users },
        { label: eventConfig.navLabels?.teams || 'Innovation Hub', path: '/teams', icon: Users2 },
        { label: eventConfig.navLabels?.projects || 'Solutions', path: '/projects', icon: FolderGit2 },
        { label: eventConfig.navLabels?.judging || 'Evaluation Queue', path: '/judging', icon: Award },
        { label: 'Schedule', path: '/schedule', icon: Calendar },
        { label: 'Check-in Station', path: '/check-in', icon: QrCode },
        { label: 'Broadcasts', path: '/broadcasts', icon: Radio },
        { label: 'Analytics', path: '/analytics', icon: BarChart3 },
      ];
    }

    if (role === 'JUDGE') {
      return [
        { label: eventConfig.navLabels?.judging ? `My ${eventConfig.navLabels.judging}` : 'My Judging', path: '/judging', icon: Award },
        { label: eventConfig.navLabels?.projects ? `Assigned ${eventConfig.navLabels.projects}` : 'Assigned Projects', path: '/projects', icon: FolderGit2 },
        { label: 'Leaderboard', path: '/leaderboard', icon: Trophy },
        { label: 'Schedule', path: '/schedule', icon: Calendar },
        { label: 'Profile', path: '/profile', icon: User },
      ];
    }

    // Default Participant Navigation
    return [
      { label: 'Home Hub', path: '/dashboard', icon: Home },
      { label: eventConfig.navLabels?.teams || 'My Team', path: '/teams', icon: Users2 },
      { label: eventConfig.navLabels?.projects || 'My Solution', path: '/projects', icon: FolderGit2 },
      { label: 'Schedule', path: '/schedule', icon: Calendar },
      { label: 'Announcements', path: '/broadcasts', icon: Radio },
      { label: 'Profile', path: '/profile', icon: User },
    ];
  };

  const navItems = getNavItemsForRole();

  return (
    <aside className="w-64 bg-white border-r border-[#F1E3DD] flex flex-col justify-between h-screen sticky top-0 z-30 select-none flex-shrink-0">
      {/* Top Brand Logo & Status */}
      <div>
        <div className="h-16 px-5 border-b border-[#F1E3DD] flex items-center justify-between bg-white">
          <Link to="/dashboard" className="flex items-center gap-2 group overflow-hidden">
            <img
              src="/eventx-logo.png"
              alt="EVENTX"
              className="h-8 w-auto max-w-[130px] object-contain transition-transform group-hover:scale-105"
            />
          </Link>
          <span className="flex items-center gap-1 text-[10px] font-extrabold text-[#F26B4F] bg-[#FFF0EA] px-2 py-0.5 rounded-full border border-[#FFD6C2]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F26B4F] animate-pulse" />
            <span>ONLINE</span>
          </span>
        </div>

        {/* Dynamic Database Event Selector */}
        <div className="p-3.5 border-b border-[#F1E3DD] bg-[#FFF9F6] space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
              Active Event
            </label>
            <span className="text-[9px] font-bold text-[#F26B4F] bg-[#FFF0EA] px-1.5 py-0.2 rounded border border-[#FFD6C2]">
              {eventConfig.badgeText}
            </span>
          </div>

          <select
            value={selectedEventId || ''}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full bg-white border border-[#F1E3DD] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#171717] focus:outline-none focus:border-[#FFB199] truncate cursor-pointer shadow-subtle"
          >
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.name}
              </option>
            ))}
          </select>

          {/* "+ Create New Event" — Only for ADMIN and ORGANIZER */}
          {canCreateEvent && (
            <Link
              to="/events/new"
              className="w-full py-1.5 px-2 bg-white hover:bg-[#FFF0EA] border border-[#FFD6C2] rounded-lg text-[11px] font-bold text-[#F26B4F] flex items-center justify-center gap-1 transition-all shadow-subtle"
            >
              <Plus className="w-3.5 h-3.5 text-[#F26B4F]" />
              <span>+ Create New Event</span>
            </Link>
          )}
        </div>

        {/* Dynamic Navigation List */}
        <nav className="p-3.5 space-y-1 overflow-y-auto max-h-[calc(100vh-250px)]">
          <div className="px-2 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#94A3B8] flex items-center justify-between">
            <span>{user?.role || 'Guest'} Navigation</span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path === '/dashboard' && location.pathname === '/');

            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-nav-active text-[#F26B4F] font-bold border border-[#FFD6C2] shadow-subtle'
                    : 'text-[#64748B] hover:text-[#171717] hover:bg-[#FFF1EA]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#F26B4F]' : 'text-[#64748B]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[9px] font-bold text-[#F26B4F] bg-[#FFF0EA] px-1.5 py-0.5 rounded border border-[#FFD6C2]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile Footer */}
      <div className="p-3.5 border-t border-[#F1E3DD] bg-[#FFF9F6]">
        {isAuthenticated ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-[#F1E3DD]"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#171717] text-white flex items-center justify-center font-bold text-xs">
                  {user?.name?.[0] || 'U'}
                </div>
              )}
              <div className="overflow-hidden leading-tight">
                <p className="font-bold text-xs text-[#171717] truncate max-w-[110px]">
                  {user?.name}
                </p>
                <span className="text-[10px] font-bold text-[#F26B4F]">
                  {user?.role} &bull; Online
                </span>
              </div>
            </div>

            <button
              onClick={logout}
              className="text-[#94A3B8] hover:text-[#EF4444] p-1.5 rounded-lg hover:bg-white transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenLogin}
            className="w-full py-2 btn-primary-gradient text-white rounded-xl text-xs font-bold transition-all shadow-subtle text-center"
          >
            Sign In to Account
          </button>
        )}
      </div>
    </aside>
  );
};
