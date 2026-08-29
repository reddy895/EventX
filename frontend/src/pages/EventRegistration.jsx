import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import api from '../utils/api';
import { TicketTierSelector } from '../components/registration/TicketTierSelector';
import { QRCodePassModal } from '../components/registration/QRCodePassModal';
import { Badge } from '../components/common/Badge';
import { Calendar, MapPin, Users, CheckCircle, ArrowLeft, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';

export const EventRegistration = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { events } = useEvent();
  const [event, setEvent] = useState(null);
  const [selectedTier, setSelectedTier] = useState('REGULAR');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [issuedPass, setIssuedPass] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/events/${id}`);
        setEvent(res.data);
      } catch (err) {
        console.error('Failed to load event', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchEvent();
  }, [id]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in or use a demo account to claim your pass');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/registrations', {
        eventId: id,
        ticketType: selectedTier,
      });

      toast.success(res.data.message || 'Pass registered successfully!');
      setIssuedPass(res.data.registration);
    } catch (err) {
      if (err.response?.data?.registration) {
        setIssuedPass(err.response.data.registration);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Events</span>
      </button>

      {/* Event Header Banner */}
      {event && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle flex flex-col md:flex-row gap-6">
          {event.bannerUrl && (
            <img
              src={event.bannerUrl}
              alt={event.name}
              className="w-full md:w-64 h-44 rounded-2xl object-cover shadow-sm flex-shrink-0"
            />
          )}

          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="teal" size="sm">{event.status}</Badge>
                <Badge variant="indigo" size="sm">{event.category}</Badge>
              </div>
              <h1 className="text-2xl font-black text-slate-900 leading-tight">{event.name}</h1>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{event.description}</p>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>{new Date(event.startDate).toLocaleDateString()} &ndash; {new Date(event.endDate).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-teal-600" />
                <span>{event.venue}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Tier Selection */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Select Admission Tier</h2>
          <p className="text-xs text-slate-500">Choose your ticket level to unlock specific hackathon perks</p>
        </div>

        <TicketTierSelector selectedTier={selectedTier} onSelectTier={setSelectedTier} />
      </div>

      {/* Registration Action Box */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-bold text-sm text-slate-900">
            Selected Tier: <span className="text-blue-600 font-extrabold">{selectedTier}</span>
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Registered Attendee: <span className="font-semibold text-slate-700">{user?.name || 'Guest (Sign in required)'}</span>
          </p>
        </div>

        <button
          onClick={handleRegister}
          disabled={submitting}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
        >
          {submitting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <QrCode className="w-4 h-4" />
              <span>Confirm & Generate QR Pass</span>
            </>
          )}
        </button>
      </div>

      {/* Issued Pass Modal */}
      <QRCodePassModal
        isOpen={Boolean(issuedPass)}
        onClose={() => {
          setIssuedPass(null);
          navigate('/dashboard');
        }}
        registration={issuedPass}
      />
    </div>
  );
};
