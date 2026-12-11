import React from 'react';
import { ShieldAlert, Zap, Phone } from 'lucide-react';

interface EmergencyAlertBarProps {
  onTriggerSOS: () => void;
}

export const EmergencyAlertBar: React.FC<EmergencyAlertBarProps> = ({ onTriggerSOS }) => {
  return (
    <div className="bg-red-600 text-white py-2 px-4 text-xs font-bold tracking-wide uppercase shadow-sm relative z-50">
      <div className="max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-2">
        {/* Left Side: Live SOS Network Status */}
        <div className="flex items-center gap-2.5">
          <span className="animate-pulse w-2.5 h-2.5 bg-white rounded-full shrink-0"></span>
          <div className="flex items-center gap-2">
            <span className="font-black text-white flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-white" /> LIVE SOS DISPATCH NETWORK ACTIVE:
            </span>
            <span className="hidden sm:inline opacity-95 text-white/90 normal-case font-semibold">
              1,422 Advanced Life Support Ambulances On Standby <span className="opacity-60">|</span> Avg Response: <strong className="text-white underline">2m 54s</strong>
            </span>
          </div>
        </div>

        {/* Right Side: Direct Line & Action */}
        <div className="flex items-center gap-3">
          <a
            href="tel:108"
            className="hidden md:flex items-center gap-1.5 text-white bg-black/20 hover:bg-black/30 px-3 py-1 rounded-lg border border-white/20 transition-all font-semibold normal-case"
          >
            <Phone className="w-3.5 h-3.5" /> Direct Helpline: <strong className="font-black">108 / 911</strong>
          </a>

          <button
            onClick={onTriggerSOS}
            className="bg-white text-red-600 hover:bg-slate-100 font-black px-3.5 py-1 rounded-lg text-xs shadow-md uppercase tracking-wider flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95"
          >
            <Zap className="w-3.5 h-3.5 fill-current" /> Trigger SOS Demo
          </button>
        </div>
      </div>
    </div>
  );
};
