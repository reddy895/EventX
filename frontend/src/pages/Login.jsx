import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import {
  Mail,
  Lock,
  LogIn,
  ShieldCheck,
  Users,
  Award,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle2,
  Zap
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Login = () => {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('alex.dev@gmail.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('PARTICIPANT');

  // Simple 4 Demo Roles
  const roles = [
    {
      id: 'ADMIN',
      title: 'Admin',
      name: 'Elena Rostova',
      email: 'admin@smartevent.io',
      password: 'password123',
      icon: ShieldCheck,
      desc: 'Full platform & user control',
      iconBg: 'bg-[#FF8F7A]',
    },
    {
      id: 'ORGANIZER',
      title: 'Organizer',
      name: 'Marcus Sterling',
      email: 'organizer@smartevent.io',
      password: 'password123',
      icon: Users,
      desc: 'Event creation & operations',
      iconBg: 'bg-[#FFB199]',
    },
    {
      id: 'JUDGE',
      title: 'Judge',
      name: 'Dr. Arthur Vance',
      email: 'judge@smartevent.io',
      password: 'password123',
      icon: Award,
      desc: 'Scoring & evaluation queues',
      iconBg: 'bg-[#F26B4F]',
    },
    {
      id: 'PARTICIPANT',
      title: 'Participant',
      name: 'Alex Rivera',
      email: 'alex.dev@gmail.com',
      password: 'password123',
      icon: Sparkles,
      desc: 'Digital badge, teams & agenda',
      iconBg: 'bg-[#FFD6C2]',
    },
  ];

  // 1-Click Role selection
  const handleSelectRole = (roleItem) => {
    setSelectedRole(roleItem.id);
    setEmail(roleItem.email);
    setPassword(roleItem.password);
    toast.success(`Autofilled for ${roleItem.title} (${roleItem.name})`, {
      icon: '⚡',
      style: {
        background: '#FFF0EA',
        color: '#F26B4F',
        border: '1px solid #FFD6C2',
      },
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please provide email and password');
      return;
    }

    setLoading(true);
    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      toast.success(`Welcome to EVENTX, ${res.user?.name || 'User'}!`);
      navigate('/dashboard');
    } else {
      toast.error(res.message || 'Invalid credentials. Please check your password.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F6] flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between pb-6">
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src="/eventx-logo.png"
            alt="EVENTX"
            className="h-10 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-[#F26B4F] bg-[#FFF0EA] px-3 py-1 rounded-full border border-[#FFD6C2]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#F26B4F] animate-pulse" />
          <span>PORTAL GATEWAY</span>
        </span>
      </div>

      {/* Main Two-Column Gateway Card */}
      <div className="max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch my-auto">
        {/* Left Column: Clean 4-Role Grid */}
        <div className="md:col-span-6 app-card p-6 bg-white border-[#F1E3DD] rounded-2xl flex flex-col justify-between shadow-card">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#F26B4F]" />
                <h2 className="font-extrabold text-sm uppercase tracking-wider text-[#171717]">
                  Select Role to Sign In
                </h2>
              </div>
              <Badge variant="brand" size="xs">1-Click</Badge>
            </div>
            <p className="text-xs text-[#64748B] mb-4">
              Choose an authorized role to instantly autofill test credentials.
            </p>

            {/* Clean 4-Role Grid */}
            <div className="grid grid-cols-2 gap-3">
              {roles.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedRole === r.id;

                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRole(r)}
                    className={`p-3.5 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#FFF0EA] border-[#F26B4F] shadow-subtle ring-1.5 ring-[#F26B4F]'
                        : 'bg-white border-[#F1E3DD] hover:border-[#FFD6C2] hover:bg-[#FFF9F6]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`w-8 h-8 rounded-lg ${r.iconBg} text-white flex items-center justify-center shadow-xs`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-[#F26B4F]" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-black text-xs text-[#171717]">{r.title}</h3>
                      <p className="text-[10px] text-[#64748B] mt-0.5 line-clamp-1">{r.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3 bg-[#FFF9F6] rounded-xl border border-[#F1E3DD] flex items-center justify-between text-[11px] text-[#64748B] mt-4">
            <span>Password: <strong className="font-mono text-[#171717]">password123</strong></span>
            <span className="font-bold text-[#F26B4F]">Ready</span>
          </div>
        </div>

        {/* Right Column: Sign In Form */}
        <div className="md:col-span-6 app-card p-6 bg-white border-[#F1E3DD] rounded-2xl flex flex-col justify-between shadow-card">
          <div>
            <div className="space-y-1 mb-5">
              <Badge variant="brand" size="xs">AUTHENTICATION</Badge>
              <h1 className="text-xl font-black text-[#171717]">
                Sign In
              </h1>
              <p className="text-xs text-[#64748B]">
                Selected role: <strong className="text-[#F26B4F]">{selectedRole}</strong>
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              {/* Username / Email Field */}
              <div className="space-y-1 text-xs">
                <label className="font-bold text-[#171717] block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@domain.com"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#FFF9F6] border border-[#F1E3DD] rounded-xl font-semibold text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB199] transition-all"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1 text-xs">
                <label className="font-bold text-[#171717] block">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2 text-xs bg-[#FFF9F6] border border-[#F1E3DD] rounded-xl font-mono text-[#171717] focus:bg-white focus:outline-none focus:border-[#FFB199] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[#94A3B8] hover:text-[#171717]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 btn-primary-gradient text-white rounded-xl font-bold text-xs shadow-card transition-all flex items-center justify-center gap-2 hover:shadow-peach-glow mt-3"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'Signing in...' : `Continue as ${selectedRole}`}</span>
              </button>
            </form>
          </div>

          <div className="pt-3 border-t border-[#F1E3DD] text-center text-[11px] text-[#64748B]">
            Enterprise Role-Based Access Control
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto w-full pt-6 text-center text-xs text-[#64748B] flex items-center justify-between">
        <div className="flex items-center gap-2 font-medium">
          <span className="font-black text-[#171717]">EVENTX</span>
          <span>&bull;</span>
          <span>One Platform. Zero Chaos.</span>
        </div>
        <span className="text-[11px] text-[#94A3B8]">
          RBAC Security Active
        </span>
      </footer>
    </div>
  );
};
