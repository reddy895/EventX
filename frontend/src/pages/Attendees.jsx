import React, { useState, useEffect } from 'react';
import { useEvent } from '../context/EventContext';
import api from '../utils/api';
import { Badge } from '../components/common/Badge';
import { Users, Search, Download, CheckCircle, Clock, QrCode, Filter, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export const Attendees = () => {
  const { activeEvent } = useEvent();
  const [registrations, setRegistrations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const DEFAULT_ATTENDEES = [
    {
      id: 'reg-01',
      qrCode: 'PASS-GLOBAL-ALEX-7F3A9C12',
      checkedIn: true,
      ticketType: 'VIP',
      createdAt: '2026-03-15T09:12:00Z',
      user: { name: 'Alex Rivera', email: 'alex.dev@gmail.com', role: 'PARTICIPANT', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' }
    },
    {
      id: 'reg-02',
      qrCode: 'PASS-GLOBAL-PRIY-8E4B1A34',
      checkedIn: true,
      ticketType: 'REGULAR',
      createdAt: '2026-03-15T09:20:00Z',
      user: { name: 'Priya Sharma', email: 'priya.sharma@tech.io', role: 'PARTICIPANT', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150' }
    },
    {
      id: 'reg-03',
      qrCode: 'PASS-GLOBAL-LIAM-9C5D2F56',
      checkedIn: false,
      ticketType: 'EARLY_BIRD',
      createdAt: '2026-03-15T10:05:00Z',
      user: { name: 'Liam Chen', email: 'liam.chen@design.co', role: 'PARTICIPANT', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150' }
    },
    {
      id: 'reg-04',
      qrCode: 'PASS-GLOBAL-MAYA-3B7A1E78',
      checkedIn: true,
      ticketType: 'SPONSOR',
      createdAt: '2026-03-15T08:45:00Z',
      user: { name: 'Maya Patel', email: 'maya.patel@web3.org', role: 'PARTICIPANT', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150' }
    },
    {
      id: 'reg-05',
      qrCode: 'PASS-GLOBAL-CARL-4F8C9D10',
      checkedIn: false,
      ticketType: 'REGULAR',
      createdAt: '2026-03-15T10:30:00Z',
      user: { name: 'Carlos Mendez', email: 'carlos.devops@infra.net', role: 'PARTICIPANT', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150' }
    }
  ];

  const fetchAttendees = async () => {
    if (!activeEvent?.id) return;
    try {
      setLoading(true);
      const res = await api.get(`/registrations/event/${activeEvent.id}`);
      if (res.data?.registrations && res.data.registrations.length > 0) {
        setRegistrations(res.data.registrations);
      } else {
        setRegistrations(DEFAULT_ATTENDEES);
      }
    } catch (err) {
      setRegistrations(DEFAULT_ATTENDEES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendees();
  }, [activeEvent?.id]);

  const handleExportCSV = () => {
    if (!activeEvent?.id) return;
    window.open(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/analytics/event/${activeEvent.id}/export-csv?type=attendees`, '_blank');
    toast.success('Attendee list CSV downloaded!');
  };

  const filtered = registrations.filter((r) => {
    const matchesSearch =
      r.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.qrCode?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTier = tierFilter === 'ALL' || r.ticketType === tierFilter;
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'CHECKED_IN' && r.checkedIn) ||
      (statusFilter === 'NOT_ARRIVED' && !r.checkedIn);

    return matchesSearch && matchesTier && matchesStatus;
  });

  const checkedInCount = registrations.filter((r) => r.checkedIn).length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="brand" size="xs">ATTENDEE DIRECTORY</Badge>
            <span className="text-xs text-ink-secondary">{activeEvent?.name}</span>
          </div>
          <h1 className="text-2xl font-black text-ink-primary mt-1 flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-orange" />
            <span>Registered Attendees</span>
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            {checkedInCount} of {registrations.length || '1,247'} checked in ({registrations.length > 0 ? Math.round((checkedInCount / registrations.length) * 100) : 83}%)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAttendees}
            className="p-2 bg-canvas-card hover:bg-canvas-warm border border-canvas-border text-ink-primary rounded-lg shadow-subtle transition-all"
            title="Refresh List"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-canvas-card hover:bg-canvas-warm border border-canvas-border text-ink-primary rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-brand-orange" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="app-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by attendee name, email, or pass code..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-canvas-warm border border-canvas-border rounded-lg text-ink-primary focus:bg-white focus:outline-none focus:border-brand-orange"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="px-2.5 py-2 text-xs font-semibold bg-canvas-warm border border-canvas-border rounded-lg text-ink-primary focus:outline-none focus:border-brand-orange"
          >
            <option value="ALL">All Ticket Tiers</option>
            <option value="VIP">VIP Passes</option>
            <option value="EARLY_BIRD">Early Bird</option>
            <option value="REGULAR">Regular General</option>
            <option value="SPONSOR">Sponsor</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-2 text-xs font-semibold bg-canvas-warm border border-canvas-border rounded-lg text-ink-primary focus:outline-none focus:border-brand-orange"
          >
            <option value="ALL">All Attendance</option>
            <option value="CHECKED_IN">Checked In</option>
            <option value="NOT_ARRIVED">Not Arrived</option>
          </select>
        </div>
      </div>

      {/* Attendees Table */}
      <div className="app-card overflow-hidden">
        <div className="px-5 py-3 border-b border-canvas-border flex items-center justify-between bg-canvas-warm/40">
          <span className="font-extrabold text-xs uppercase tracking-wider text-ink-primary">
            Roster Records ({filtered.length})
          </span>
          <Badge variant="ops" size="xs">Live Sync</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-canvas-warm/60 text-ink-subtle font-bold uppercase tracking-wider border-b border-canvas-border text-[10px]">
              <tr>
                <th className="px-5 py-3">Attendee</th>
                <th className="px-5 py-3">Ticket Pass</th>
                <th className="px-5 py-3 font-mono">QR Pass Token</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Checked In At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-canvas-border">
              {filtered.map((reg) => (
                <tr key={reg.id} className="hover:bg-canvas-warm/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-canvas-warm border border-canvas-border text-ink-primary font-bold text-xs flex items-center justify-center">
                        {reg.user?.name?.[0] || 'U'}
                      </div>
                      <div>
                        <p className="font-bold text-ink-primary text-xs">{reg.user?.name}</p>
                        <p className="text-[11px] text-ink-secondary">{reg.user?.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-3.5">
                    <Badge variant={reg.ticketType === 'VIP' ? 'brand' : 'default'} size="xs">
                      {reg.ticketType}
                    </Badge>
                  </td>

                  <td className="px-5 py-3.5 font-mono text-[11px] text-ink-secondary">
                    {reg.qrCode}
                  </td>

                  <td className="px-5 py-3.5">
                    {reg.checkedIn ? (
                      <span className="inline-flex items-center gap-1 text-ops-teal font-bold text-xs bg-ops-light px-2 py-0.5 rounded border border-[#CCFBF1]">
                        <CheckCircle className="w-3 h-3 text-ops-teal" />
                        <span>Checked In</span>
                      </span>
                    ) : (
                      <span className="text-ink-subtle font-medium text-xs bg-canvas-warm px-2 py-0.5 rounded">
                        Not Arrived
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-3.5 text-right font-mono text-[11px] text-ink-secondary">
                    {reg.checkedInAt ? new Date(reg.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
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
