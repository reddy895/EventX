import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { ShieldAlert, Home, Lock } from 'lucide-react';

export const AccessDenied = ({ requiredRole, requiredPermission }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="app-card max-w-md w-full p-8 text-center bg-white border-[#EDE4DE] space-y-6 shadow-elevated">
        <div className="w-16 h-16 rounded-2xl bg-[#FFF1EF] border border-[#FECDD3] text-[#E45757] flex items-center justify-center mx-auto shadow-subtle">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFF1EF] text-[#E45757] rounded-full text-xs font-bold uppercase tracking-wider border border-[#FECDD3]">
            <Lock className="w-3.5 h-3.5" />
            <span>403 &bull; Access Denied</span>
          </div>

          <h2 className="text-2xl font-black text-[#171717]">Restricted Section</h2>
          <p className="text-xs text-[#686868] leading-relaxed">
            You do not have the required permissions to view or perform operations in this section.
          </p>
        </div>

        {/* Diagnostic Box */}
        <div className="p-4 bg-[#FFF9F5] rounded-xl border border-[#EDE4DE] space-y-2.5 text-xs text-left">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#686868] text-[11px]">Your Role:</span>
            <Badge variant="brand" size="xs">{user?.role || 'GUEST / UNAUTHENTICATED'}</Badge>
          </div>

          {requiredRole && (
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#686868] text-[11px]">Required Role:</span>
              <span className="font-mono font-bold text-[#E45757] text-[11px]">
                {Array.isArray(requiredRole) ? requiredRole.join(' / ') : requiredRole}
              </span>
            </div>
          )}

          {requiredPermission && (
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#686868] text-[11px]">Required Permission:</span>
              <span className="font-mono text-[#171717] text-[11px]">{requiredPermission}</span>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <Link
            to="/dashboard"
            className="w-full py-2.5 px-4 btn-primary-gradient text-white rounded-lg text-xs font-bold transition-all shadow-subtle flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>Return to My Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
