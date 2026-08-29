import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { CheckCircle2, Clock, Download, Share2, Calendar, MapPin } from 'lucide-react';

export const QRCodePassModal = ({ isOpen, onClose, registration }) => {
  if (!registration) return null;

  const { qrCode, checkedIn, checkedInAt, ticketType, event, user } = registration;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Digital Event Pass" maxWidth="max-w-md">
      <div className="flex flex-col items-center text-center">
        {/* Ticket Header */}
        <div className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-5 rounded-2xl shadow-md mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 w-24 h-24 bg-white/10 rounded-full blur-xl" />
          <Badge variant="teal" size="sm" className="mb-2 bg-teal-500/20 text-teal-100 border-teal-400/30">
            {ticketType || 'REGULAR'} PASS
          </Badge>
          <h3 className="font-extrabold text-lg text-white leading-tight">{event?.name}</h3>
          <div className="mt-3 flex items-center justify-center gap-4 text-xs text-blue-100">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{event?.startDate ? new Date(event.startDate).toLocaleDateString() : 'Live'}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span className="truncate max-w-[140px]">{event?.venue || 'Tech Pavilion'}</span>
            </div>
          </div>
        </div>

        {/* QR Code Container with High Contrast */}
        <div className="p-4 bg-white border-2 border-slate-200 rounded-2xl shadow-card inline-block mb-4">
          <QRCodeSVG
            value={qrCode || 'PASS-DEMO-SAMPLE'}
            size={180}
            level="H"
            includeMargin={true}
            fgColor="#0F172A"
          />
        </div>

        <p className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-md border border-slate-200 mb-4">
          {qrCode}
        </p>

        {/* Check-in Status Banner */}
        <div className="w-full">
          {checkedIn ? (
            <div className="flex items-center justify-center gap-2 p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Checked In at Venue {checkedInAt ? `on ${new Date(checkedInAt).toLocaleTimeString()}` : ''}</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 p-3 bg-blue-50 text-blue-800 rounded-xl border border-blue-200 text-xs font-semibold">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Ready for Venue Check-In (Present at reception)</span>
            </div>
          )}
        </div>

        <p className="text-[11px] text-slate-400 mt-4">
          Keep this QR code ready on your phone or Apple/Google Wallet for instant contactless badge printing.
        </p>
      </div>
    </Modal>
  );
};
