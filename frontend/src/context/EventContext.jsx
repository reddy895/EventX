import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { useSocket } from './SocketContext';

const EventContext = createContext(null);

export const EventProvider = ({ children }) => {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventIdState] = useState(() => {
    return localStorage.getItem('eventx_active_event_id') || null;
  });
  const [loading, setLoading] = useState(true);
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
      setLoading(true);
      const res = await api.get('/events');
      setEvents(res.data || []);

      if (res.data && res.data.length > 0) {
        const savedId = localStorage.getItem('eventx_active_event_id');
        const exists = res.data.some((e) => e.id === savedId);

        if (savedId && exists) {
          setSelectedEventIdState(savedId);
        } else {
          // Default to ongoing event or first event in database
          const ongoing = res.data.find((e) => e.status === 'ONGOING' || e.status === 'LIVE') || res.data[0];
          setSelectedEventId(ongoing.id);
        }
      }
    } catch (err) {
      console.error('Failed to load database events', err);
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

  const activeEvent = events.find((e) => e.id === selectedEventId) || events[0] || null;

  const createEvent = async (eventData) => {
    const res = await api.post('/events', eventData);
    await fetchEvents();
    if (res.data?.id) {
      setSelectedEventId(res.data.id);
    }
    return res.data;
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
