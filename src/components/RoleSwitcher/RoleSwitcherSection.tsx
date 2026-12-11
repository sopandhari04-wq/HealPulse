import React, { useState } from 'react';
import { User, Stethoscope, Building2, Truck, Sparkles, ArrowRight, } from 'lucide-react';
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
  const [activeRole, setActiveRole] = useState<UserRole | 'offline'>('patient');

  const roles = [
    {
      id: 'patient' as const,
      title: 'Patient View',
      subtitle: 'AI Triage & QR Health Pass',
      icon: User,
      badge: 'Interactive AI Triage',
      color: 'bg-[#0052CC]',
      activeBorder: 'border-[#0052CC]',
      desc: 'Smart symptom triage, universal ABHA QR ID generator, and 15-minute emergency pharmacy.'
    },
    {
      id: 'doctor' as const,
      title: 'Doctor View',
      subtitle: '24/7 Tele-Triage & Rx',
      icon: Stethoscope,
      badge: 'Doctor-in-the-Loop',
      color: 'bg-[#00B8D9]',
      activeBorder: 'border-[#00B8D9]',
      desc: 'AI clinical summary, 24/7 priority triage queue, and smart E-prescription with drug safety checks.'
    },
    {
      id: 'hospital' as const,
      title: 'Hospital View',
      subtitle: 'Bed Tracker & QR Scan',
      icon: Building2,
      badge: '< 0.2s QR Check-In',
      color: 'bg-blue-700',
      activeBorder: 'border-blue-700',
      desc: 'Zero-paperwork QR admission scanner, real-time ICU bed tracker, and ABHA EHR vault sync.'
    },
    {
      id: 'pharmacy' as const,
      title: 'Pharmacy View',
      subtitle: 'Hyperlocal 15-Min Dispatch',
      icon: Truck,
      badge: '15-Min Cold Chain',
      color: 'bg-teal-600',
      activeBorder: 'border-teal-600',
      desc: 'Automated digital signature verification and live GPS temperature-monitored rider tracking.'
    },
    ];

  return (
    <section id="interactive-switcher" className="py-16 bg-slate-100/70 border-y border-slate-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="bg-blue-50 text-[#0052CC] border border-blue-200 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 mb-3 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#00B8D9]" /> Interactive Ecosystem Simulator
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
            Experience HealPulse Across <span className="text-[#0052CC]">4 Connected Scenarios</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Switch between Patient, Doctor, Hospital, and Pharmacy terminals below to test live AI triage, QR admissions, and real-time management.
          </p>
        </div>

        {/* 6 Role Selector Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {roles.map(role => {
            const Icon = role.icon;
            const isActive = activeRole === role.id;

            return (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.id as any)}
                className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden group ${
                  isActive
                    ? `bg-white ${role.activeBorder} border-2 shadow-lg ring-2 ring-blue-500/10`
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className={`w-10 h-10 rounded-lg ${role.color} flex items-center justify-center text-white shadow-md`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                    isActive ? 'bg-blue-100 text-[#0052CC]' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {role.badge}
                  </span>
                </div>

                <h3 className="font-extrabold text-sm text-slate-900 mb-0.5">{role.title}</h3>
                <p className="text-[11px] font-semibold text-slate-500 mb-2">{role.subtitle}</p>
                <p className="text-[10px] text-slate-600 line-clamp-2 leading-tight">{role.desc}</p>

                {isActive && (
                  <div className="mt-3 flex items-center gap-1 text-[11px] text-[#0052CC] font-bold">
                    <span>Active Terminal View</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Role Content Container */}
        <div className="bg-white border border-slate-200 rounded-2xl p-2 sm:p-6 shadow-xl">
          <QuickTourTooltip role={activeRole} />
          {activeRole === 'patient' && <PatientRoleView onTriggerSOS={onTriggerSOS} />}
          {activeRole === 'doctor' && <DoctorRoleView />}
          {activeRole === 'hospital' && <HospitalRoleView />}
          {activeRole === 'pharmacy' && <PharmacyRoleView />}
          
                </div>
        <HealthNewsWidget />
      </div>
    </section>
  );
};
