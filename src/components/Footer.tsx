import React from 'react';
import { Activity, ShieldCheck, HeartPulse, Lock, Sparkles } from 'lucide-react';

interface FooterProps {
  onScrollToSimulator: () => void;
  onOpenPartnerModal: () => void;
  onTriggerSOS: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onScrollToSimulator,
  onOpenPartnerModal,
  onTriggerSOS
}) => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Col 1: Brand & Bio */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0052CC] flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-2xl tracking-tight text-white">
                  Heal<span className="text-[#00B8D9]">Pulse</span>
                </span>
                <span className="text-[10px] text-slate-400 font-extrabold tracking-wider uppercase block -mt-1">
                  EMERGENCY & AI HEALTHCARE
                </span>
              </div>
            </div>

            <p className="text-slate-400 text-xs max-w-sm leading-relaxed">
              The unified emergency response and AI healthcare platform connecting Patients, On-Duty Doctors, Level-1 Trauma Hospitals, and Express Pharmacy Logistics.
            </p>

            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Ecosystem Core Gateway: 99.99% Operational
            </div>
          </div>

          {/* Col 2: Interactive Role Terminals */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm">Role Terminals</h4>
            <ul className="space-y-2 text-slate-300">
              <li><button onClick={onScrollToSimulator} className="hover:text-[#00B8D9] transition-colors">Patient AI Triage Portal</button></li>
              <li><button onClick={onScrollToSimulator} className="hover:text-[#00B8D9] transition-colors">Doctor 24/7 Priority Queue</button></li>
              <li><button onClick={onScrollToSimulator} className="hover:text-[#00B8D9] transition-colors">Hospital Bed & QR Tracker</button></li>
              <li><button onClick={onScrollToSimulator} className="hover:text-[#00B8D9] transition-colors">15-Min Express Dispatch</button></li>
            </ul>
          </div>

          {/* Col 3: Standards & Compliance */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm">Standards & Vault</h4>
            <ul className="space-y-2 text-slate-300">
              <li className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-[#00B8D9]" /> ABHA ABDM Interoperable</li>
              <li className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-emerald-400" /> ISO 27001 Encrypted</li>
              <li className="flex items-center gap-1.5"><HeartPulse className="w-3.5 h-3.5 text-[#FF5630]" /> NABH Hospital Network</li>
              <li className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-[#0052CC]" /> Doctor-in-Loop AI</li>
            </ul>
          </div>

          {/* Col 4: Emergency Hotlines */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm">Emergency Hotlines</h4>
            <div className="space-y-2">
              <a href="tel:108" className="block bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 hover:border-[#FF5630]/50 transition-colors">
                <span className="text-[10px] text-[#FF5630] font-bold block uppercase">National Ambulance</span>
                <strong className="text-sm text-white">108 / 911</strong>
              </a>
              <button
                onClick={onTriggerSOS}
                className="w-full bg-[#FF5630] hover:bg-red-600 text-white font-bold py-2 rounded-xl text-xs shadow-md uppercase tracking-wider"
              >
                Trigger SOS Demo
              </button>
            </div>
          </div>

        </div>

        {/* Bottom copyright & legal */}
        <div className="pt-8 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© 2026 HealPulse Emergency Healthcare Technologies. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#privacy" className="hover:text-slate-400">Privacy Policy</a>
            <a href="#terms" className="hover:text-slate-400">Ecosystem Terms</a>
            <a href="#hipaa" className="hover:text-slate-400">HIPAA & ABDM Compliance</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
