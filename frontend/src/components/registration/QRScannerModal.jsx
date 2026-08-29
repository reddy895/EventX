import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import api from '../../utils/api';
import { Camera, CheckCircle2, XCircle, QrCode, ArrowRight, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export const QRScannerModal = ({ isOpen, onClose }) => {
  const [manualCode, setManualCode] = useState('');
  const [scannedResult, setScannedResult] = useState(null);
  const [errorResult, setErrorResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const quickTestPasses = [
    { name: 'Alex Rivera', tier: 'VIP', code: 'PASS-AIHACK-ALEX-7821' },
    { name: 'Priya Sharma', tier: 'Regular', code: 'PASS-AIHACK-PRIYA-9012' },
    { name: 'Liam Chen', tier: 'Early Bird', code: 'PASS-AIHACK-LIAM-4432' },
  ];

  const handleVerify = async (codeToVerify) => {
    const code = codeToVerify || manualCode;
    if (!code.trim()) return;

    setLoading(true);
    setErrorResult(null);
    setScannedResult(null);

    try {
      const res = await api.post('/registrations/check-in', { qrCode: code.trim() });
      const reg = res.data.registration;

      setScannedResult({
        name: reg?.user?.name || 'Verified Attendee',
        ticketType: reg?.ticketType || 'Pass',
        qrCode: reg?.qrCode || code,
        checkedInAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        alreadyCheckedIn: res.data.alreadyCheckedIn,
      });
      setManualCode('');
      toast.success(`Check-in verified for ${reg?.user?.name || 'Attendee'}!`);
    } catch (err) {
      setErrorResult({
        message: err.response?.data?.message || 'Invalid or unauthenticated pass token.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setScannedResult(null);
    setErrorResult(null);
    setManualCode('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="QR Check-in Verification Station" maxWidth="max-w-lg">
      <div className="space-y-4">
        {scannedResult ? (
          <div className="p-5 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] space-y-3 shadow-subtle animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
              <h4 className="font-black text-sm text-[#065F46]">
                {scannedResult.alreadyCheckedIn ? 'Attendee Already Checked In' : 'Check-in Verified & Broadcast'}
              </h4>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-[#D1FAE5] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-black text-[#171717] text-sm">{scannedResult.name}</p>
                <Badge variant="brand" size="xs">{scannedResult.ticketType}</Badge>
              </div>
              <p className="font-mono text-[11px] text-[#64748B]">Token: {scannedResult.qrCode}</p>
              <p className="text-[10px] font-bold text-[#10B981]">Verified at {scannedResult.checkedInAt}</p>
            </div>

            <button
              onClick={handleReset}
              className="w-full py-2.5 bg-[#047857] hover:bg-[#065F46] text-white rounded-xl text-xs font-bold transition-all shadow-subtle"
            >
              Scan Next Attendee Pass
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Camera Viewfinder Simulation */}
            <div className="relative w-full aspect-[4/3] bg-[#171717] rounded-2xl overflow-hidden border border-[#2D2D2D] flex items-center justify-center text-white shadow-inner">
              <div className="w-44 h-44 border-2 border-dashed border-[#FFD6C2]/60 rounded-xl flex items-center justify-center">
                <Camera className="w-8 h-8 text-[#FFD6C2] animate-pulse" />
              </div>
              <div className="absolute bottom-3 px-3 py-1 bg-black/70 rounded-full text-[10px] font-bold text-[#10B981] flex items-center gap-1.5 border border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                <span>CAMERA SCANNER ACTIVE</span>
              </div>
            </div>

            {/* Manual Pass Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Enter pass token (e.g. PASS-AIHACK-ALEX-7821)..."
                className="flex-1 px-3.5 py-2.5 text-xs bg-[#FFF9F6] border border-[#F1E3DD] rounded-xl font-mono focus:bg-white focus:outline-none focus:border-[#FFB199] transition-all"
              />
              <button
                onClick={() => handleVerify()}
                disabled={loading || !manualCode.trim()}
                className="px-5 py-2.5 btn-primary-gradient disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-card hover:shadow-peach-glow"
              >
                {loading ? 'Verifying...' : 'Verify'}
              </button>
            </div>

            {/* Quick Test Chips */}
            <div>
              <span className="text-[10px] font-bold uppercase text-[#94A3B8] block mb-1.5">
                Quick Test Verified Pass Tokens:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quickTestPasses.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleVerify(p.code)}
                    className="text-[11px] px-2.5 py-1 bg-[#FFF9F6] hover:bg-[#FFF0EA] text-[#171717] hover:text-[#F26B4F] font-semibold rounded-lg border border-[#F1E3DD] hover:border-[#FFD6C2] transition-all shadow-subtle"
                  >
                    {p.name} ({p.tier})
                  </button>
                ))}
              </div>
            </div>

            {errorResult && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#EF4444] text-xs rounded-xl flex items-center gap-2 animate-fadeIn">
                <XCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorResult.message}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
