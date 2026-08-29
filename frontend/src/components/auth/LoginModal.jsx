import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';
import { Mail, Lock, LogIn, ShieldCheck, Users, Award, Sparkles, Eye, EyeOff, Bot, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

export const LoginModal = ({ isOpen, onClose, onSwitchToRegister }) => {
  const { login, demoLogin } = useAuth();
  const [email, setEmail] = useState('alex.dev@gmail.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState('alex');

  const demoCandidates = [
    {
      id: 'admin',
      role: 'ADMIN',
      name: 'Elena Rostova',
      title: 'Platform Admin',
      email: 'admin@smartevent.io',
      password: 'password123',
      icon: ShieldCheck,
      badge: 'Full RBAC',
    },
    {
      id: 'organizer',
      role: 'ORGANIZER',
      name: 'Marcus Sterling',
      title: 'Event Operations',
      email: 'organizer@smartevent.io',
      password: 'password123',
      icon: Users,
      badge: 'Operations',
    },
    {
      id: 'judge',
      role: 'JUDGE',
      name: 'Dr. Arthur Vance',
      title: 'Official Judge',
      email: 'judge@smartevent.io',
      password: 'password123',
      icon: Award,
      badge: 'Rubrics',
    },
    {
      id: 'alex',
      role: 'PARTICIPANT',
      name: 'Alex Rivera',
      title: 'Hacker / Dev',
      email: 'alex.dev@gmail.com',
      password: 'password123',
      icon: Sparkles,
      badge: 'Builder',
    },
  ];

  const handleSelectCandidate = (cand) => {
    setSelectedCandidate(cand.id);
    setEmail(cand.email);
    setPassword(cand.password);
    toast.success(`Autofilled credentials for ${cand.name}!`, { icon: '⚡' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.success) {
      toast.success(`Welcome back, ${res.user?.name}!`);
      onClose();
    } else {
      toast.error(res.message || 'Invalid email or password');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Sign In to EVENTX" maxWidth="max-w-md">
      <div className="space-y-5">
        {/* Quick Demo Candidates 1-Click Autofill */}
        <div className="p-3.5 bg-[#FFF9F5] rounded-xl border border-[#EDE4DE] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#999999]">
              <Zap className="w-3.5 h-3.5 text-[#F45D48]" />
              <span>Click Candidate to Autofill:</span>
            </div>
            <span className="text-[10px] font-bold text-[#E85D48] bg-[#FFF0EA] px-1.5 py-0.5 rounded border border-[#FFD2C5]">
              1-Click
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {demoCandidates.map((cand) => {
              const Icon = cand.icon;
              const isSelected = selectedCandidate === cand.id;
              return (
                <button
                  key={cand.id}
                  type="button"
                  onClick={() => handleSelectCandidate(cand)}
                  className={`p-2.5 rounded-lg text-left transition-all shadow-subtle group ${
                    isSelected
                      ? 'bg-[#FFF7F2] border border-[#FFB09A] ring-1 ring-[#FFB09A]'
                      : 'bg-white hover:bg-[#FFF0EA] border border-[#EDE4DE] hover:border-[#FFD2C5]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Icon className="w-3.5 h-3.5 text-[#F45D48]" />
                    <span className="text-[9px] font-semibold text-[#999999]">{cand.badge}</span>
                  </div>
                  <p className="font-bold text-xs text-[#171717] group-hover:text-[#E85D48] truncate">{cand.name}</p>
                  <p className="text-[10px] text-[#999999] truncate font-mono">{cand.email}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Standard Email & Password Login */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1 text-xs">
            <label className="font-bold text-[#171717]">Username / Email Address</label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-[#999999] absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full pl-9 pr-3 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-xs text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
              />
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex justify-between items-center">
              <label className="font-bold text-[#171717]">Password</label>
              <span className="text-[10px] font-mono text-[#E85D48]">Default: password123</span>
            </div>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-[#999999] absolute left-3 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-9 py-2 bg-[#FFF9F5] border border-[#EDE4DE] rounded-lg text-xs font-mono text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB09A]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-[#999999] hover:text-[#171717]"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 btn-primary-gradient disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center justify-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{loading ? 'Authenticating...' : 'Sign In to EVENTX'}</span>
          </button>
        </form>

        <div className="text-center text-xs text-[#686868] pt-2 border-t border-[#EDE4DE]">
          Don't have an account yet?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-bold text-[#E85D48] hover:underline"
          >
            Create an Account
          </button>
        </div>
      </div>
    </Modal>
  );
};
