import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState(null);
  const [lastCheckIn, setLastCheckIn] = useState(null);
  const [lastScoreUpdate, setLastScoreUpdate] = useState(null);

  useEffect(() => {
    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:5000';
    const newSocket = io(wsUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    newSocket.on('connect', () => {
      console.log('⚡ Connected to Socket.IO server:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 Disconnected from Socket.IO server');
      setIsConnected(false);
    });

    // Real-time Announcements
    newSocket.on('new-announcement', (data) => {
      setLiveAnnouncement(data);
      const isUrgent = data.priority === 'URGENT' || data.priority === 'HIGH';
      toast(
        (t) => (
          <div className="flex items-start gap-3">
            <span className="text-xl">{isUrgent ? '🚨' : '📢'}</span>
            <div>
              <p className="font-semibold text-sm text-slate-900">{data.title || 'Live Broadcast'}</p>
              <p className="text-xs text-slate-600 line-clamp-2">{data.message}</p>
            </div>
          </div>
        ),
        {
          duration: isUrgent ? 8000 : 4000,
          position: 'top-right',
          style: {
            border: isUrgent ? '1px solid #EF4444' : '1px solid #2563EB',
            background: '#FFFFFF',
          },
        }
      );
    });

    // Real-time Check-ins
    newSocket.on('attendance-update', (data) => {
      setLastCheckIn(data);
      if (data.registration?.user?.name) {
        toast.success(`Check-in: ${data.registration.user.name}`, { id: `checkin-${data.registration.id}` });
      }
    });

    // Real-time Score & Leaderboard update
    newSocket.on('leaderboard-update', (data) => {
      setLastScoreUpdate(data);
      toast.custom(
        (t) => (
          <div className="bg-white border border-teal-200 text-slate-900 px-4 py-2.5 rounded-lg shadow-elevated flex items-center gap-3">
            <span className="text-teal-600 font-bold">🏆 Score Update</span>
            <span className="text-xs text-slate-600">New evaluation posted for {data.teamName || 'a team'}</span>
          </div>
        ),
        { duration: 3000 }
      );
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const joinEventRoom = (eventId) => {
    if (socket && eventId) {
      socket.emit('join-event', eventId);
    }
  };

  const leaveEventRoom = (eventId) => {
    if (socket && eventId) {
      socket.emit('leave-event', eventId);
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        liveAnnouncement,
        lastCheckIn,
        lastScoreUpdate,
        joinEventRoom,
        leaveEventRoom,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
