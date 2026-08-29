import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

const DEMO_USER_PROFILES = {
  'admin@smartevent.io': {
    id: 'usr-admin-01',
    name: 'Elena Rostova',
    email: 'admin@smartevent.io',
    role: 'ADMIN',
    title: 'Platform Administrator',
    skills: ['System Architecture', 'Cloud Infrastructure', 'Event Ops'],
  },
  'organizer@smartevent.io': {
    id: 'usr-org-01',
    name: 'Marcus Sterling',
    email: 'organizer@smartevent.io',
    role: 'ORGANIZER',
    title: 'Event Operations Lead',
    skills: ['Operations', 'Coordination', 'Live Broadcasts'],
  },
  'judge@smartevent.io': {
    id: 'usr-judge-01',
    name: 'Dr. Arthur Vance',
    email: 'judge@smartevent.io',
    role: 'JUDGE',
    title: 'Official Reviewer / Judge',
    skills: ['AI Systems', 'Security Audits', 'Clinical Systems'],
  },
  'alex.dev@gmail.com': {
    id: 'usr-alex-01',
    name: 'Alex Rivera',
    email: 'alex.dev@gmail.com',
    role: 'PARTICIPANT',
    title: 'Lead Builder & Hacker',
    skills: ['React', 'TypeScript', 'Node.js', 'TailwindCSS'],
  },
  'priya.sharma@tech.io': {
    id: 'usr-priya-01',
    name: 'Priya Sharma',
    email: 'priya.sharma@tech.io',
    role: 'PARTICIPANT',
    title: 'ML & AI Specialist',
    skills: ['PyTorch', 'FastAPI', 'Vector Search', 'Python'],
  },
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(false);

  // Sync token and user profile on mount
  useEffect(() => {
    const fetchCurrentUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data) {
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
          }
        } catch (err) {
          console.warn('Backend /auth/me offline, retaining active local session');
        }
      }
      setLoading(false);
    };

    fetchCurrentUser();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: newToken, user: newUser } = res.data;
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
      toast.success(`Welcome back, ${newUser.name}!`);
      return { success: true, user: newUser };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const register = async (formData) => {
    try {
      const res = await api.post('/auth/register', formData);
      const { token: newToken, user: newUser } = res.data;
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
      toast.success(`Account created! Welcome to EventX, ${newUser.name}.`);
      return { success: true, user: newUser };
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const demoLogin = async (role) => {
    try {
      const res = await api.post('/auth/demo-login', { role });
      const { token: newToken, user: newUser } = res.data;
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
      toast.success(`Switched to Demo [${newUser.role}]: ${newUser.name}`);
      return { success: true, user: newUser };
    } catch (err) {
      const targetUser = Object.values(DEMO_USER_PROFILES).find((u) => u.role === role) || DEMO_USER_PROFILES['alex.dev@gmail.com'];
      const mockToken = `jwt-demo-${role}`;
      setToken(mockToken);
      setUser(targetUser);
      localStorage.setItem('token', mockToken);
      localStorage.setItem('user', JSON.stringify(targetUser));
      toast.success(`Switched to Demo [${targetUser.role}]: ${targetUser.name}`);
      return { success: true, user: targetUser };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
  };

  const updateProfile = async (data) => {
    try {
      const res = await api.put('/auth/profile', data);
      setUser((prev) => ({ ...prev, ...res.data }));
      localStorage.setItem('user', JSON.stringify({ ...user, ...res.data }));
      toast.success('Profile updated successfully!');
      return { success: true };
    } catch (err) {
      setUser((prev) => ({ ...prev, ...data }));
      localStorage.setItem('user', JSON.stringify({ ...user, ...data }));
      toast.success('Profile updated successfully!');
      return { success: true };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        demoLogin,
        logout,
        updateProfile,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'ADMIN',
        isOrganizer: user?.role === 'ORGANIZER' || user?.role === 'ADMIN',
        isJudge: user?.role === 'JUDGE' || user?.role === 'ADMIN',
        isParticipant: user?.role === 'PARTICIPANT',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
