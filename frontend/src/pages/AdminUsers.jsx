import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Badge } from '../components/common/Badge';
import { ShieldCheck, Search, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    try {
      await api.put(`/auth/users/${userId}/role`, { role: newRole });
      toast.success(`User role updated to ${newRole}!`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user role');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role.toUpperCase() === roleFilter;
    return matchesSearch && matchesRole;
  });

  const adminCount = users.filter((u) => u.role === 'ADMIN').length;
  const organizerCount = users.filter((u) => u.role === 'ORGANIZER').length;
  const judgeCount = users.filter((u) => u.role === 'JUDGE').length;
  const participantCount = users.filter((u) => u.role === 'PARTICIPANT').length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="brand" size="xs">SYSTEM ADMINISTRATION</Badge>
            <span className="text-xs text-[#686868]">Enterprise Access Control</span>
          </div>
          <h1 className="text-2xl font-black text-[#171717] mt-1 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#F45D48]" />
            <span>Users & Role-Based Permissions</span>
          </h1>
          <p className="text-xs text-[#686868] mt-0.5">
            Manage authenticated user credentials, assign event organizer privileges, and assign judges.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="p-2 bg-white hover:bg-[#FFF0EA] border border-[#EDE4DE] text-[#171717] rounded-lg shadow-subtle self-start sm:self-auto transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#F45D48]" />
        </button>
      </div>

      {/* Role Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="app-card p-4 bg-white border-[#EDE4DE] shadow-subtle">
          <span className="text-[10px] font-bold text-[#999999] uppercase block">Platform Admins</span>
          <span className="text-2xl font-black text-[#E85D48] font-mono">{adminCount}</span>
        </div>
        <div className="app-card p-4 bg-white border-[#EDE4DE] shadow-subtle">
          <span className="text-[10px] font-bold text-[#999999] uppercase block">Event Organizers</span>
          <span className="text-2xl font-black text-[#F45D48] font-mono">{organizerCount}</span>
        </div>
        <div className="app-card p-4 bg-white border-[#EDE4DE] shadow-subtle">
          <span className="text-[10px] font-bold text-[#999999] uppercase block">Official Judges</span>
          <span className="text-2xl font-black text-[#171717] font-mono">{judgeCount}</span>
        </div>
        <div className="app-card p-4 bg-white border-[#EDE4DE] shadow-subtle">
          <span className="text-[10px] font-bold text-[#999999] uppercase block">Participants</span>
          <span className="text-2xl font-black text-[#171717] font-mono">{participantCount}</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="app-card p-4 bg-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-subtle">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="w-3.5 h-3.5 text-[#999999] absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search users by name or email address..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 text-xs font-semibold bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A]"
        >
          <option value="ALL">All Roles ({users.length})</option>
          <option value="ADMIN">Platform Admins</option>
          <option value="ORGANIZER">Event Organizers</option>
          <option value="JUDGE">Official Judges</option>
          <option value="PARTICIPANT">Participants</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="app-card overflow-hidden bg-white shadow-card">
        <div className="px-5 py-3.5 border-b border-[#EDE4DE] flex items-center justify-between bg-[#FFF9F5]">
          <span className="font-black text-xs uppercase tracking-wider text-[#171717]">
            Authenticated Accounts Directory ({filtered.length})
          </span>
          <Badge variant="brand" size="xs">Admin Enforced</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFF9F5] text-[#999999] font-bold uppercase tracking-wider border-b border-[#EDE4DE] text-[10px]">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Current Role</th>
                <th className="px-5 py-3">Registrations</th>
                <th className="px-5 py-3">Joined Date</th>
                <th className="px-5 py-3 text-right">Assign Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE4DE]">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-[#FFF7F2] transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-[#FFF1E8] border border-[#FFD1B8] text-[#F45D48] font-bold text-xs flex items-center justify-center">
                        {u.name?.[0] || 'U'}
                      </div>
                      <div>
                        <p className="font-bold text-[#171717] text-xs">{u.name}</p>
                        <p className="text-[11px] text-[#686868]">{u.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-3.5">
                    <Badge
                      variant={
                        u.role === 'ADMIN'
                          ? 'brand'
                          : u.role === 'ORGANIZER'
                          ? 'peach'
                          : u.role === 'JUDGE'
                          ? 'warning'
                          : 'default'
                      }
                      size="xs"
                    >
                      {u.role}
                    </Badge>
                  </td>

                  <td className="px-5 py-3.5 font-mono text-[#686868]">
                    {u.registrations?.length || 0} event(s)
                  </td>

                  <td className="px-5 py-3.5 font-mono text-[11px] text-[#999999]">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <select
                      value={u.role}
                      disabled={updatingId === u.id}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="px-2.5 py-1 text-xs font-bold bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-[#171717] focus:outline-none focus:border-[#FFB09A] cursor-pointer"
                    >
                      <option value="PARTICIPANT">Set Participant</option>
                      <option value="JUDGE">Set Judge</option>
                      <option value="ORGANIZER">Set Organizer</option>
                      <option value="ADMIN">Set Admin</option>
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
