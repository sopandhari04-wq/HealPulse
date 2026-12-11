import React from 'react';
import { QrCode, ShieldCheck, Database, Truck, CheckCircle2, ArrowRight } from 'lucide-react';

interface FeatureHighlightsProps {
  onScrollToSimulator: () => void;
}

export const FeatureHighlights: React.FC<FeatureHighlightsProps> = ({ onScrollToSimulator }) => {
  const highlights = [
    {
      id: 'abha',
      title: 'ABHA Health ID Sync',
      subtitle: 'Universal National Health Stack',
      standard: '100% Interoperable',
      icon: Database,
      color: 'bg-[#0284C7]',
      description: 'Full alignment with Ayushman Bharat Digital Mission (ABDM) workflows. Universal tokenized health record access for instant lab reports and vaccination histories across connected care networks.',
      points: [
        '14-digit universal ABHA identifier integration',
        'Tokenized ISO 27001 medical data protection',
        'Zero-latency historic lab and prescription lookup'
      ]
    },
    {
      id: 'ai-triage',
      title: 'AI Triage Safety',
      subtitle: 'Doctor-in-the-Loop Validation',
      standard: '99.8% Protocol Match',
      icon: ShieldCheck,
      color: 'bg-[#0D9488]',
      description: 'AI symptom assessment operates under strict clinical protocol boundaries. Emergency red-flag symptoms automatically escalate to attending emergency physicians for 24/7 sign-off.',
      points: [
        'Explainable severity scoring (Red / Yellow / Green)',
        'Automatic cardiac and stroke alert escalation',
        'Mandatory physician approval before prescription issue'
      ]
    },
    {
      id: 'qr-admission',
      title: 'Instant QR Admission',
      subtitle: 'Paperless Gold-Hour Check-In',
      standard: '< 0.2s Check-In',
      icon: QrCode,
      color: 'bg-[#0369A1]',
      description: 'Eliminate registration queue delays during critical emergency windows. Scanning a patient QR pass instantly pre-populates trauma intake records and reserves assigned beds.',
      points: [
        '0.18-second optical QR badge scan simulation',
        'Automated trauma & ICU bed reservation sync',
        'Cashless TPA insurance pre-authorization lookup'
      ]
    },
    {
      id: 'hyperlocal',
      title: '15-Min Express Dispatch',
      subtitle: 'Cold-Chain Pharmacy Logistics',
      standard: 'Cold-Chain Monitored',
      icon: Truck,
      color: 'bg-[#0F766E]',
      description: 'Hyperlocal dark pharmacy hubs stock critical life-saving drugs. Continuous temperature-controlled containers maintain cold-chain integrity for insulin, biologics, and emergency kits.',
      points: [
        'Sub-15 minute doorstep emergency dispatch',
        'Real-time rider GPS and container telemetry',
        'Automated digital e-prescription verification'
      ]
    }
  ];

  return (
    <section id="highlights" className="py-16 bg-white relative overflow-hidden text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <p className="text-xs font-bold text-[#0284C7] uppercase tracking-wider">
            Core Clinical Architecture
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
            Architected for <span className="text-[#0284C7]">Zero-Delay Emergency Response</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Every layer of HealPulse pairs clinical safety boundaries with Cloud Firestore state persistence and ABDM interoperability standards.
          </p>
        </div>

        {/* 4 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {highlights.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.id}
                className="bg-[#F8FAFC] p-7 rounded-2xl border border-[#E2E8F0] hover:border-slate-300 transition-colors flex flex-col justify-between group"
              >
                <div>
                  <div className="flex justify-between items-center mb-5 gap-3">
                    <div className={`w-11 h-11 rounded-xl ${feat.color} flex items-center justify-center text-white shadow-sm shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      {feat.standard}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#0F172A] mb-1">{feat.title}</h3>
                  <p className="text-xs text-[#0D9488] font-bold mb-3">{feat.subtitle}</p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">{feat.description}</p>

                  <ul className="space-y-2 mb-6">
                    {feat.points.map((point, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0284C7] shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex justify-between items-center gap-3">
                  <span className="text-xs text-slate-500 font-medium">Verified Clinical Standard</span>
                  <button
                    onClick={onScrollToSimulator}
                    className="text-xs font-bold text-[#0284C7] hover:text-[#0369A1] flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    Test in Simulator <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
