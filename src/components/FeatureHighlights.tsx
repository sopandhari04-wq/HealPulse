import React from 'react';
import { QrCode, ShieldCheck, Database, Truck, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

interface FeatureHighlightsProps {
  onScrollToSimulator: () => void;
}

export const FeatureHighlights: React.FC<FeatureHighlightsProps> = ({ onScrollToSimulator }) => {
  const highlights = [
    {
      id: 'abha',
      title: 'ABHA Health ID Sync',
      subtitle: 'Universal National Health Stack',
      badge: '100% Interoperable',
      icon: Database,
      color: 'bg-[#0052CC]',
      description: 'Full compliance with Ayushman Bharat Digital Mission (ABDM). Universal tokenized health record access for instant lab reports and vaccination histories across connected care networks.',
      points: [
        '14-digit universal ABHA identifier integration',
        'Tokenized ISO 27001 medical data encryption',
        'Zero-latency historic lab and prescription fetch'
      ]
    },
    {
      id: 'ai-triage',
      title: 'AI Triage Safety',
      subtitle: 'Doctor-in-the-Loop Validation',
      badge: '99.8% Safety Accuracy',
      icon: ShieldCheck,
      color: 'bg-[#00B8D9]',
      description: 'AI symptom assessment operates under strict clinical protocol boundaries. Emergency flags automatically escalate to lead emergency physicians for 24/7 validation.',
      points: [
        'Explainable severity score classification (Red/Yellow/Green)',
        'Automatic cardiac & stroke alert triggers',
        'Doctor-in-the-loop clinical approval safeguard'
      ]
    },
    {
      id: 'qr-admission',
      title: 'Instant QR Admission',
      subtitle: 'Paperless Gold-Hour Check-In',
      badge: '< 0.2s Check-In',
      icon: QrCode,
      color: 'bg-blue-700',
      description: 'Eliminate registration queue delays during critical emergency windows. Scanning the physical or mobile QR badge instantly fills trauma records and locks assigned beds.',
      points: [
        '0.18-second optical QR badge scan speed',
        'Automated trauma bed reservation sync',
        'Paperless emergency registration'
      ]
    },
    {
      id: 'hyperlocal',
      title: '15-Min Express Dispatch',
      subtitle: 'Cold-Chain Pharmacy Logistics',
      badge: 'Cold-Chain Certified',
      icon: Truck,
      color: 'bg-teal-600',
      description: 'Hyperlocal dark pharmacy hubs stock critical life-saving drugs. Real-time temperature sensor monitoring guarantees cold-chain safety for insulins and vaccines.',
      points: [
        'Sub-15 minute doorstep emergency dispatch',
        'Real-time rider GPS and temperature tracking',
        'Automated E-prescription digital signature verification'
      ]
    }
  ];

  return (
    <section id="highlights" className="py-16 bg-white relative overflow-hidden text-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="bg-blue-50 text-[#0052CC] border border-blue-200 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 mb-3 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#00B8D9]" /> Core Ecosystem Pillars
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
            Architected for <span className="text-[#0052CC]">Zero-Delay Emergency Response</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Every layer of HealPulse is built with safety redundancies, clinical verification, and ABDM interoperability standards.
          </p>
        </div>

        {/* 4 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {highlights.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.id}
                className="bg-slate-50 p-7 sm:p-8 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all shadow-md flex flex-col justify-between group hover:shadow-lg"
              >
                <div>
                  <div className="flex justify-between items-start mb-5">
                    <div className={`w-11 h-11 rounded-xl ${feat.color} flex items-center justify-center text-white shadow-md`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="bg-blue-100/80 text-[#0052CC] text-xs font-bold px-3 py-1 rounded-full border border-blue-200">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-1">{feat.title}</h3>
                  <span className="text-xs text-[#00B8D9] font-bold block mb-3">{feat.subtitle}</span>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">{feat.description}</p>

                  <ul className="space-y-2 mb-6">
                    {feat.points.map((point, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0052CC] shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200 flex justify-between items-center">
                  <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Verified Clinical Standard</span>
                  <button
                    onClick={onScrollToSimulator}
                    className="text-xs font-bold text-[#0052CC] hover:text-blue-700 flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                  >
                    Test in Live Switcher <ArrowRight className="w-3.5 h-3.5" />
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
