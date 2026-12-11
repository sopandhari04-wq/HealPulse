import React from 'react';
import { Activity, ShieldCheck, HeartPulse, Lock, Stethoscope, ShieldAlert } from 'lucide-react';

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
    <footer className="bg-[#0F172A] text-slate-400 border-t border-slate-800 text-xs pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          
          {/* Col 1: Brand & Bio */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0284C7] flex items-center justify-center text-white shadow-md shadow-[#0284C7]/25">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-2xl tracking-tight text-white">
                  Heal<span className="text-[#0D9488]">Pulse</span>
                </span>
                <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase block -mt-0.5">
                  Clinical Healthcare Ecosystem
                </span>
              </div>
            </div>

            <p className="text-slate-400 text-xs max-w-sm leading-relaxed">
              Unified emergency response and clinical AI healthcare platform connecting Patients, On-Duty Doctors, Level-1 Trauma Hospitals, and Express Cold-Chain Pharmacies.
            </p>
          </div>

          {/* Col 2: Interactive Role Terminals */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm">Role Terminals</h4>
            <ul className="space-y-2 text-slate-300">
              <li><button onClick={onScrollToSimulator} className="hover:text-[#0D9488] transition-colors">Patient AI Triage Portal</button></li>
              <li><button onClick={onScrollToSimulator} className="hover:text-[#0D9488] transition-colors">Doctor Priority Workstation</button></li>
              <li><button onClick={onScrollToSimulator} className="hover:text-[#0D9488] transition-colors">Hospital Bed &amp; QR Console</button></li>
              <li><button onClick={onScrollToSimulator} className="hover:text-[#0D9488] transition-colors">15-Min Express Pharmacy</button></li>
            </ul>
          </div>

          {/* Col 3: Standards & Compliance */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm">Standards &amp; Security</h4>
            <ul className="space-y-2 text-slate-300">
              <li className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-[#0284C7]" /> ABHA ABDM Interoperable</li>
              <li className="flex items-center gap-2"><Lock className="w-3.5 h-3.5 text-[#0D9488]" /> Owner-Isolated Cloud Vault</li>
              <li className="flex items-center gap-2"><HeartPulse className="w-3.5 h-3.5 text-[#E11D48]" /> NABH Trauma Protocols</li>
              <li className="flex items-center gap-2"><Stethoscope className="w-3.5 h-3.5 text-[#0284C7]" /> Doctor-in-the-Loop AI</li>
            </ul>
          </div>

          {/* Col 4: Emergency Hotlines & Partnership */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm">Emergency &amp; Network</h4>
            <div className="space-y-2">
              <a href="tel:108" className="block bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-slate-200 hover:border-[#E11D48]/50 transition-colors tabular-nums">
                <span className="text-[10px] text-rose-400 font-bold block uppercase">National Ambulance</span>
                <strong className="text-sm text-white">108 / 112 / 911</strong>
              </a>
              <button
                onClick={onTriggerSOS}
                className="w-full bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold py-2.5 rounded-xl text-xs shadow-md flex items-center justify-center gap-1.5 transition-colors"
              >
                <ShieldAlert className="w-3.5 h-3.5" /> Trigger SOS Demo
              </button>
              <button
                onClick={onOpenPartnerModal}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2 rounded-xl text-xs transition-colors"
              >
                Partner Onboarding
              </button>
            </div>
          </div>

        </div>

        {/* Bottom copyright & legal */}
        <div className="pt-8 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© 2026 HealPulse Clinical Technologies. Preliminary triage only — consult a licensed clinician.</p>
          <div className="flex gap-5">
            <a href="#ecosystem" className="hover:text-slate-300 transition-colors">Overview</a>
            <a href="#highlights" className="hover:text-slate-300 transition-colors">Capabilities</a>
            <a href="#workflow" className="hover:text-slate-300 transition-colors">Workflow</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
