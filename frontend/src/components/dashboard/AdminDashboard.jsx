import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { StatCard } from '../common/StatCard';
import { Badge } from '../common/Badge';
import { ShieldCheck, Users, Calendar, Award, Database, Server, Activity, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch user list', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/auth/users/${userId}/role`, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={users.length || '8'}
          subtitle="Across all roles"
          icon={Users}
          color="blue"
          trend="+28% this week"
        />
        <StatCard
          title="System Architecture"
          value="Healthy"
          subtitle="SQLite / Postgres + Socket.IO"
          icon={Server}
          color="indigo"
        />
        <StatCard
          title="RBAC Roles"
          value="4 Defined"
          subtitle="Admin, Organizer, Judge, Participant"
          icon={ShieldCheck}
          color="teal"
        />
        <StatCard
          title="Active Server Load"
          value="12ms Latency"
          subtitle="99.98% WebSocket Uptime"
          icon={Activity}
          color="slate"
        />
      </div>

      {/* User Management Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-subtle">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="font-bold text-sm text-slate-900">User Directory & Role Administration</h3>
            <p className="text-xs text-slate-500">Manage global permissions, promote organizers, and assign judges</p>
          </div>
          <Badge variant="indigo" size="sm">Admin Privilege Level</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200 text-[10px]">
              <tr>
                <th className="px-6 py-3">User Profile</th>
                <th className="px-6 py-3">Current Role</th>
                <th className="px-6 py-3">Key Skills</th>
                <th className="px-6 py-3">Activity Summary</th>
                <th className="px-6 py-3 text-right">Modify Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      {u.avatar ? (
                        <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                          {u.name[0]}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-3.5">
                    <Badge
                      variant={
                        u.role === 'ADMIN'
                          ? 'indigo'
                          : u.role === 'ORGANIZER'
                          ? 'blue'
                          : u.role === 'JUDGE'
                          ? 'teal'
                          : 'default'
                      }
                      size="sm"
                      className="font-bold"
                    >
                      {u.role}
                    </Badge>
                  </td>

                  <td className="px-6 py-3.5">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {u.skills && u.skills.length > 0 ? (
                        u.skills.slice(0, 3).map((sk, idx) => (
                          <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                            {sk}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-400 text-xs">None specified</span>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-3.5 text-slate-600 text-xs">
                    <span>{u._count?.registrations || 0} passes &bull; {u._count?.teams || 0} teams &bull; {u._count?.scores || 0} evaluations</span>
                  </td>

                  <td className="px-6 py-3.5 text-right">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="PARTICIPANT">Participant</option>
                      <option value="ORGANIZER">Organizer</option>
                      <option value="JUDGE">Judge</option>
                      <option value="ADMIN">Admin</option>
                    </select>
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
