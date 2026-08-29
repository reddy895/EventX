import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { AICopilotDrawer } from '../intelligence/AICopilotDrawer';
import { LoginModal } from '../auth/LoginModal';
import { RegisterModal } from '../auth/RegisterModal';
import { QRScannerModal } from '../registration/QRScannerModal';
import { useEvent } from '../../context/EventContext';
import { useAuth } from '../../context/AuthContext';
import { Login } from '../../pages/Login';

export const Layout = () => {
  const { activeEvent } = useEvent();
  const { isAuthenticated } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);

  // When unauthenticated, first render the dedicated Login page with demo candidate autofill
  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen flex bg-[#FFF9F6] text-[#171717]">
      {/* Left Sidebar - Fixed Sticky 240px */}
      <Sidebar onOpenLogin={() => setLoginOpen(true)} />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TopBar matching padding */}
        <TopBar
          onOpenLogin={() => setLoginOpen(true)}
          onOpenRegister={() => setRegisterOpen(true)}
          onOpenCopilot={() => setCopilotOpen(true)}
        />

        {/* Main Content Viewport with Uniform Responsive Spacing */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          <Outlet
            context={{
              onOpenCopilot: () => setCopilotOpen(true),
              onOpenQRScanner: () => setScannerOpen(true),
            }}
          />
        </main>

        {/* Footer Aligned with Main */}
        <footer className="border-t border-[#F1E3DD] bg-white py-4 px-4 sm:px-6 lg:px-8 text-xs text-[#64748B] shadow-subtle">
          <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-medium">
              <span className="font-black text-[#171717] tracking-tight">EVENTX</span>
              <span>&bull;</span>
              <span>One Event. One Platform. Zero Chaos.</span>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="text-[#F26B4F] font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F26B4F] animate-pulse" />
                <span>Real-time Telemetry Active</span>
              </span>
              <span className="text-[#94A3B8] hidden sm:inline">&bull;</span>
              <span className="text-[#64748B] hidden sm:inline">Role-Based Access Control</span>
            </div>
          </div>
        </footer>
      </div>

      {/* Non-overlapping Right-Side Copilot Drawer */}
      <AICopilotDrawer
        isOpen={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        activeEvent={activeEvent}
      />

      {/* Global Modals */}
      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSwitchToRegister={() => {
          setLoginOpen(false);
          setRegisterOpen(true);
        }}
      />
      <RegisterModal
        isOpen={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onSwitchToLogin={() => {
          setRegisterOpen(false);
          setLoginOpen(true);
        }}
      />
      <QRScannerModal isOpen={scannerOpen} onClose={() => setScannerOpen(false)} />
    </div>
  );
};
