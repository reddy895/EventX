import React, { useState, useEffect } from 'react';
import { useEvent } from '../../context/EventContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../utils/api';
import { StatCard } from '../common/StatCard';
import { Badge } from '../common/Badge';
import { AnnouncementComposer } from '../announcements/AnnouncementComposer';
import { AnnouncementFeed } from '../announcements/AnnouncementFeed';
import { AttendanceChart } from '../analytics/AttendanceChart';
import { CategoryDistributionChart } from '../analytics/CategoryDistributionChart';
import { OfflineSyncBadge } from '../registration/OfflineSyncBadge';
import {
  Users,
  CheckCircle,
  QrCode,
  Download,
  Calendar,
  Send,
  Radio,
  FileSpreadsheet,
  Plus
} from 'lucide-react';
import toast from 'react-hot-toast';

export const OrganizerDashboard = ({ onOpenQRScanner }) => {
  const { activeEvent } = useEvent();
  const { lastCheckIn, liveAnnouncement } = useSocket();
  const [registrationsData, setRegistrationsData] = useState({
    total: 0,
    checkedInCount: 0,
    checkInRate: 0,
    registrations: [],
  });
  const [announcements, setAnnouncements] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    if (!activeEvent?.id) return;
    try {
      setLoading(true);
      const [regRes, annRes, analRes] = await Promise.all([
        api.get(`/registrations/event/${activeEvent.id}`),
        api.get(`/announcements/event/${activeEvent.id}`),
        api.get(`/analytics/event/${activeEvent.id}`),
      ]);

      setRegistrationsData(regRes.data);
      setAnnouncements(annRes.data);
      setAnalytics(analRes.data);
    } catch (err) {
      console.error('Failed to load organizer data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [activeEvent?.id]);

  // Reactive updates on WebSocket check-in
  useEffect(() => {
    if (lastCheckIn && lastCheckIn.registration?.eventId === activeEvent?.id) {
      fetchDashboardData();
    }
  }, [lastCheckIn]);

  // Reactive updates on WebSocket announcement
  useEffect(() => {
    if (liveAnnouncement && liveAnnouncement.eventId === activeEvent?.id) {
      setAnnouncements((prev) => [liveAnnouncement, ...prev]);
    }
  }, [liveAnnouncement]);

  const handleExportCSV = async (type) => {
    if (!activeEvent?.id) return;
    try {
      window.open(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/analytics/event/${activeEvent.id}/export-csv?type=${type}`, '_blank');
      toast.success('Attendee report download initiated!');
    } catch (e) {
      toast.error('Failed to export CSV');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Check-in Launcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="blue" size="sm">Active Event Operations</Badge>
            <OfflineSyncBadge />
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">{activeEvent?.name}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Venue: <span className="font-semibold text-slate-700">{activeEvent?.venue}</span> &bull; Capacity: <span className="font-semibold text-slate-700">{activeEvent?.capacity} Attendees</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleExportCSV('attendees')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onOpenQRScanner}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow flex items-center gap-2"
          >
            <QrCode className="w-4 h-4" />
            <span>Launch QR Check-in Station</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Registrations"
          value={registrationsData.total || '0'}
          subtitle={`Capacity: ${activeEvent?.capacity || 200}`}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Checked-In Attendees"
          value={registrationsData.checkedInCount || '0'}
          subtitle={`Attendance Rate: ${registrationsData.checkInRate || 0}%`}
          icon={CheckCircle}
          color="teal"
          trend={`${registrationsData.checkInRate}% Checked-in`}
        />
        <StatCard
          title="Active Broadcasts"
          value={announcements.length || '0'}
          subtitle="Real-time WebSocket Push"
          icon={Radio}
          color="indigo"
        />
        <StatCard
          title="Hackathon Teams"
          value={analytics?.teams?.totalTeams || '3'}
          subtitle={`${analytics?.teams?.activeSubmissions || 2} Submissions Ready`}
          icon={Calendar}
          color="slate"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AttendanceChart hourlyVelocity={analytics?.attendance?.hourlyVelocity || []} />
        </div>
        <div>
          <CategoryDistributionChart ticketBreakdown={analytics?.attendance?.ticketBreakdown || {}} />
        </div>
      </div>

      {/* Broadcast Center & Announcement Stream */}
      <div>
        <AnnouncementComposer
          onBroadcastCreated={(newBroadcast) => setAnnouncements((prev) => [newBroadcast, ...prev])}
        />
        <AnnouncementFeed announcements={announcements} />
      </div>

      {/* Registrations List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Attendee Check-In Roster</h3>
            <p className="text-xs text-slate-500">Live attendance verification feed</p>
          </div>
          <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
            {registrationsData.checkedInCount} / {registrationsData.total} Present
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200 text-[10px]">
              <tr>
                <th className="px-6 py-3">Attendee</th>
                <th className="px-6 py-3">Ticket Pass</th>
                <th className="px-6 py-3">QR Pass Token</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Check-in Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {registrationsData.registrations.map((reg) => (
                <tr key={reg.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-3.5">
                    <p className="font-bold text-slate-900">{reg.user?.name}</p>
                    <p className="text-[11px] text-slate-500">{reg.user?.email}</p>
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge variant="blue" size="sm">{reg.ticketType}</Badge>
                  </td>
                  <td className="px-6 py-3.5 font-mono text-[11px] text-slate-600">
                    {reg.qrCode}
                  </td>
                  <td className="px-6 py-3.5">
                    {reg.checkedIn ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-xs bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Checked In</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 font-medium text-xs bg-slate-100 px-2 py-0.5 rounded">
                        Not Arrived
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-right text-slate-500 text-xs">
                    {reg.checkedInAt ? new Date(reg.checkedInAt).toLocaleTimeString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
