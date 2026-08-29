import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useEvent } from '../../context/EventContext';
import api from '../../utils/api';
import { Users, Tag, Plus, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export const CreateTeamModal = ({ isOpen, onClose, onTeamCreated }) => {
  const { activeEvent } = useEvent();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    maxMembers: 4,
    openRoles: 'Frontend Developer, ML Engineer',
    tags: 'PyTorch, React, FastAPI',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Team name is required');
      return;
    }

    if (!activeEvent?.id) {
      toast.error('No active event selected');
      return;
    }

    setLoading(true);
    try {
      const openRoles = formData.openRoles
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean);
      const tags = formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await api.post('/teams', {
        name: formData.name,
        description: formData.description,
        eventId: activeEvent.id,
        maxMembers: Number(formData.maxMembers) || 4,
        openRoles,
        tags,
      });

      toast.success(`Team "${res.data.name}" created! You are the Team Leader.`);
      onTeamCreated && onTeamCreated(res.data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create team');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create a New Innovation Team" maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-[#171717] mb-1">Team Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Quantum Leap Agents"
            className="w-full px-3 py-2 text-xs bg-[#FFF9F6] border border-[#F1E3DD] rounded-xl text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB199] transition-all"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#171717] mb-1">Project Idea & Goal</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            placeholder="Briefly describe what your team will build..."
            className="w-full px-3 py-2 text-xs bg-[#FFF9F6] border border-[#F1E3DD] rounded-xl text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB199] transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#171717] mb-1">Max Team Size</label>
          <select
            value={formData.maxMembers}
            onChange={(e) => setFormData({ ...formData, maxMembers: e.target.value })}
            className="w-full px-3 py-2 text-xs bg-[#FFF9F6] border border-[#F1E3DD] rounded-xl text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB199] transition-all"
          >
            <option value="2">2 Members</option>
            <option value="3">3 Members</option>
            <option value="4">4 Members (Standard)</option>
            <option value="5">5 Members</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#171717] mb-1">
            Seeking Roles (comma separated)
          </label>
          <input
            type="text"
            value={formData.openRoles}
            onChange={(e) => setFormData({ ...formData, openRoles: e.target.value })}
            placeholder="UI/UX Designer, Backend Go Engineer"
            className="w-full px-3 py-2 text-xs bg-[#FFF9F6] border border-[#F1E3DD] rounded-xl text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB199] transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#171717] mb-1">
            Tech Stack Tags (comma separated)
          </label>
          <input
            type="text"
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            placeholder="Next.js, Solidity, PyTorch"
            className="w-full px-3 py-2 text-xs bg-[#FFF9F6] border border-[#F1E3DD] rounded-xl text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB199] transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 btn-primary-gradient text-white rounded-xl text-xs font-bold shadow-card hover:shadow-peach-glow transition-all flex items-center justify-center gap-2 mt-3"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Create Team</span>
            </>
          )}
        </button>
      </form>
    </Modal>
  );
};
