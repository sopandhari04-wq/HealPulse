import React, { useState } from 'react';
import { User, Stethoscope, Building2, Truck, ArrowRight } from 'lucide-react';
import { UserRole } from '../../types';
import { PatientRoleView } from './PatientRoleView';
import { DoctorRoleView } from './DoctorRoleView';
import { HospitalRoleView } from './HospitalRoleView';
import { PharmacyRoleView } from './PharmacyRoleView';
import { HealthNewsWidget } from './HealthNewsWidget';
import { QuickTourTooltip } from './QuickTourTooltip';

interface RoleSwitcherSectionProps {
  onTriggerSOS: () => void;
}

export const RoleSwitcherSection: React.FC<RoleSwitcherSectionProps> = ({ onTriggerSOS }) => {
  const [activeRole, setActiveRole] = useState<UserRole>('patient');

  const roles = [
    {
      id: 'patient' as const,
      title: 'Patient Terminal',
      subtitle: 'AI Triage · ABHA QR Pass',
      icon: User,
      color: 'bg-[#0284C7]',
      activeBorder: 'border-[#0284C7]',
      activeText: 'text-[#0284C7]',
      desc: 'Symptom triage, ABHA QR medical pass, pill reminders, and 15-minute express pharmacy.'
    },
    {
      id: 'doctor' as const,
      title: 'Doctor Workstation',
      subtitle: '24/7 Tele-Triage · E-Rx',
      icon: Stethoscope,
      color: 'bg-[#0D9488]',
      activeBorder: 'border-[#0D9488]',
      activeText: 'text-[#0D9488]',
      desc: 'Priority triage queue, SOAP clinical summary, and signed digital prescriptions.'
    },
    {
      id: 'hospital' as const,
      title: 'Hospital Command',
      subtitle: 'SOS Radar · Bed & QR Desk',
      icon: Building2,
      color: 'bg-[#0369A1]',
      activeBorder: 'border-[#0369A1]',
      activeText: 'text-[#0369A1]',
      desc: 'Optical QR admission check-in, live ICU/ER bed tracker, and cashless TPA pre-authorization.'
    },
    {
      id: 'pharmacy' as const,
      title: 'Pharmacy Hub',
      subtitle: '15-Min Cold-Chain Dispatch',
      icon: Truck,
      color: 'bg-[#0F766E]',
      activeBorder: 'border-[#0F766E]',
      activeText: 'text-[#0F766E]',
      desc: 'Automated digital e-prescription verification and temperature-monitored express dispatch.'
    },
  ];

  return (
    <section id="interactive-switcher" className="py-16 bg-slate-100/80 border-y border-[#E2E8F0] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <p className="text-xs font-bold text-[#0284C7] uppercase tracking-wider">
            Interactive Ecosystem Simulator
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Experience HealPulse Across <span className="text-[#0284C7]">4 Connected Terminals</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Switch between Patient, Doctor, Hospital, and Pharmacy terminals below to test live AI triage, QR check-ins, e-prescriptions, and cloud-synced order dispatch.
          </p>
        </div>

        {/* 4 Role Selector Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {roles.map((role) => {
            const Icon = role.icon;
            const isActive = activeRole === role.id;

            return (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.id)}
                className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                  isActive
                    ? `bg-white ${role.activeBorder} border-2 shadow-lg`
                    : 'bg-white border-[#E2E8F0] hover:border-slate-300 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-xl ${role.color} flex items-center justify-center text-white shadow-sm shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-sm text-[#0F172A] truncate">{role.title}</h3>
                      <p className="text-[11px] font-semibold text-slate-500 truncate">{role.subtitle}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{role.desc}</p>
                </div>

                {isActive && (
                  <div className={`mt-3 pt-2 border-t border-[#E2E8F0] flex items-center gap-1 text-xs ${role.activeText} font-bold`}>
                    <span>Active Terminal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Role Content Container */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-2 sm:p-6 shadow-xl">
          <QuickTourTooltip role={activeRole} />
          {activeRole === 'patient' && <PatientRoleView onTriggerSOS={onTriggerSOS} />}
          {activeRole === 'doctor' && <DoctorRoleView onTriggerSOS={onTriggerSOS} />}
          {activeRole === 'hospital' && <HospitalRoleView />}
          {activeRole === 'pharmacy' && <PharmacyRoleView />}
        </div>
        <HealthNewsWidget />
      </div>
    </section>
  );
};
