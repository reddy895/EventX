import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { useSocket } from './SocketContext';

const EventContext = createContext(null);

export const DEFAULT_EVENTS = [
  {
    id: 'evt-hackathon-2026',
    name: 'Global AI & Web3 Innovators Hackathon 2026',
    category: 'AI & Web3 Hackathon',
    description: 'Premier hackathon uniting 1,200+ engineers building autonomous agents and decentralized systems.',
    venue: 'San Francisco Tech Pavilion & Virtual Stream',
    startDate: '2026-03-15T09:00:00.000Z',
    endDate: '2026-03-17T18:00:00.000Z',
    capacity: 1500,
    status: 'LIVE',
  },
  {
    id: 'evt-fintech-2026',
    name: 'NextGen FinTech & Autonomous Banking Summit',
    category: 'FinTech Innovation',
    description: 'Executive summit on real-time financial systems, autonomous banking, and fraud mitigation.',
    venue: 'Grand Hyatt Financial Center, New York',
    startDate: '2026-04-10T09:00:00.000Z',
    endDate: '2026-04-12T17:00:00.000Z',
    capacity: 1200,
    status: 'UPCOMING',
  },
  {
    id: 'evt-healthtech-2025',
    name: 'HealthTech CleanCode Challenge 2025',
    category: 'Healthcare & Clinical AI',
    description: 'Clinical challenge focused on diagnostic precision, FHIR interoperability, and patient privacy.',
    venue: 'Boston Biomedical Innovation Center',
    startDate: '2026-05-01T09:00:00.000Z',
    endDate: '2026-05-03T18:00:00.000Z',
    capacity: 1000,
    status: 'UPCOMING',
  },
];

export const EventProvider = ({ children }) => {
  const [events, setEvents] = useState(DEFAULT_EVENTS);
  const [selectedEventId, setSelectedEventIdState] = useState(() => {
    return localStorage.getItem('eventx_active_event_id') || DEFAULT_EVENTS[0].id;
  });
  const [loading, setLoading] = useState(false);
  const socketCtx = useSocket();
  const joinEventRoom = socketCtx?.joinEventRoom || (() => {});
  const leaveEventRoom = socketCtx?.leaveEventRoom || (() => {});

  const setSelectedEventId = (id) => {
    setSelectedEventIdState(id);
    if (id) {
      localStorage.setItem('eventx_active_event_id', id);
    } else {
      localStorage.removeItem('eventx_active_event_id');
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      if (res.data && res.data.length > 0) {
        setEvents(res.data);
        const savedId = localStorage.getItem('eventx_active_event_id');
        const exists = res.data.some((e) => e.id === savedId);

        if (savedId && exists) {
          setSelectedEventIdState(savedId);
        } else {
          const ongoing = res.data.find((e) => e.status === 'ONGOING' || e.status === 'LIVE') || res.data[0];
          setSelectedEventId(ongoing.id);
        }
      }
    } catch (err) {
      console.warn('Backend events API offline, using resilient default events', err.message);
      setEvents(DEFAULT_EVENTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Sync WebSocket room when selected event changes
  useEffect(() => {
    if (selectedEventId) {
      joinEventRoom(selectedEventId);
      return () => {
        leaveEventRoom(selectedEventId);
      };
    }
  }, [selectedEventId]);

  const activeEvent = events.find((e) => e.id === selectedEventId) || events[0] || DEFAULT_EVENTS[0];

  const createEvent = async (eventData) => {
    try {
      const res = await api.post('/events', eventData);
      await fetchEvents();
      if (res.data?.id) {
        setSelectedEventId(res.data.id);
      }
      return res.data;
    } catch (err) {
      // Local fallback for offline / standalone preview
      const newEvt = {
        id: `evt-${Date.now()}`,
        name: eventData.name,
        category: eventData.category || 'General',
        description: eventData.description || '',
        venue: eventData.venue || 'Virtual Pavilion',
        capacity: Number(eventData.capacity) || 500,
        status: 'UPCOMING',
      };
      setEvents((prev) => [newEvt, ...prev]);
      setSelectedEventId(newEvt.id);
      return newEvt;
    }
  };

  return (
    <EventContext.Provider
      value={{
        events,
        selectedEventId,
        setSelectedEventId,
        activeEvent,
        loading,
        createEvent,
        refreshEvents: fetchEvents,
      }}
    >
      {children}
    </EventContext.Provider>
  );
};

export const useEvent = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvent must be used within an EventProvider');
  }
  return context;
};
