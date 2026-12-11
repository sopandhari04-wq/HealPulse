import React, { useState } from 'react';
import { User, Stethoscope, Building2, Truck, ArrowRight, CheckCircle2, Activity, Sparkles } from 'lucide-react';

interface EcosystemWorkflowProps {
  onScrollToSimulator: () => void;
}

export const EcosystemWorkflow: React.FC<EcosystemWorkflowProps> = ({ onScrollToSimulator }) => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      stepNumber: '01',
      title: 'Patient Triage / SOS Trigger',
      timeframe: '0 - 15 Seconds',
      role: 'Patient View',
      icon: User,
      color: 'bg-[#0052CC]',
      description: 'Patient reports acute chest pain or triggers 1-click SOS. HealPulse AI analyzes symptoms, calculates RED severity score, pulls ABHA health pass, and pings nearest ALS ambulance unit.',
      metric: '< 15s Triage Latency'
    },
    {
      stepNumber: '02',
      title: 'Doctor Clinical Validation & Rx',
      timeframe: '15 - 60 Seconds',
      role: 'Doctor View',
      icon: Stethoscope,
      color: 'bg-[#00B8D9]',
      description: 'On-duty Emergency Physician receives high-priority notification with AI summary and vitals. Doctor validates cardiac alert, approves ER pre-arrival protocol, and emits digitally signed E-prescription.',
      metric: 'Doctor-in-the-Loop Approved'
    },
    {
      stepNumber: '03',
      title: 'Hospital QR Scanner & Bed Lock',
      timeframe: '60 - 90 Seconds',
      role: 'Hospital View',
      icon: Building2,
      color: 'bg-blue-700',
      description: 'Hospital ER reception receives pre-alert signal. ICU Bed #03 is automatically reserved and prepped with cardiac monitors. Patient scans QR pass upon arrival for 0.2s zero-paperwork admission.',
      metric: 'ICU Bed Reserved'
    },
    {
      stepNumber: '04',
      title: 'Express Pharmacy Cold-Chain Dispatch',
      timeframe: '90 - 180 Seconds',
      role: 'Pharmacy View',
      icon: Truck,
      color: 'bg-teal-600',
      description: 'Hyperlocal dark pharmacy hub automatically validates E-prescription digital signature, packs temperature-sensitive emergency drugs into a cold-chain box, and dispatches rider #82.',
      metric: 'Rider En Route (11m ETA)'
    }
  ];

  return (
    <section id="workflow" className="py-16 bg-slate-50 relative overflow-hidden text-slate-800 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="bg-blue-50 text-[#0052CC] border border-blue-200 text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 mb-3 shadow-sm">
            <Activity className="w-3.5 h-3.5 text-[#00B8D9]" /> End-to-End Emergency Lifecycle
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
            How HealPulse Resolves Emergencies in <span className="text-[#0052CC]">Under 180 Seconds</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Click any step in the interactive timeline below to see how data flows seamlessly between Patient, Doctor, Hospital, and Express Logistics terminals.
          </p>
        </div>

        {/* 4 Interactive Flow Nodes */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            const isSelected = activeStep === idx;

            return (
              <button
                key={idx}
                onClick={() => setActiveStep(idx)}
                className={`p-5 rounded-xl border text-left transition-all relative overflow-hidden ${
                  isSelected
                    ? 'bg-white border-[#0052CC] border-2 shadow-lg ring-2 ring-blue-500/10'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-100/50 shadow-sm'
                }`}
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="font-mono text-xs font-bold text-[#0052CC]">STEP {s.stepNumber}</span>
                  <span className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded font-semibold">{s.timeframe}</span>
                </div>

                <div className="flex items-center gap-2.5 mb-2">
                  <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center text-white shrink-0 shadow-sm`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{s.title}</h3>
                </div>

                <p className="text-xs text-slate-500 font-medium">{s.role}</p>

                {isSelected && (
                  <div className="mt-3 text-[11px] font-bold text-[#0052CC] flex items-center gap-1">
                    <span>Active Step Review</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Step Expanded Details Card */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-3">
              <span className="bg-blue-100 text-[#0052CC] font-bold text-xs px-3 py-1 rounded-full border border-blue-200">
                {steps[activeStep].timeframe}
              </span>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{steps[activeStep].role}</span>
            </div>

            <h3 className="text-2xl font-bold text-slate-900">{steps[activeStep].title}</h3>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{steps[activeStep].description}</p>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 inline-flex items-center gap-3 text-xs shadow-sm">
              <CheckCircle2 className="w-5 h-5 text-[#0052CC] shrink-0" />
              <div>
                <span className="font-bold text-slate-900 block">Ecosystem Metric Target:</span>
                <span className="text-[#0052CC] font-bold">{steps[activeStep].metric}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center justify-center bg-slate-50 p-6 rounded-xl border border-slate-200 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-[#00B8D9]" />
            <h4 className="font-bold text-slate-900 text-sm">Test This Step Live</h4>
            <p className="text-xs text-slate-500">Launch the 4-role interactive switcher to simulate this step in real-time.</p>
            <button
              onClick={onScrollToSimulator}
              className="bg-[#0052CC] hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-lg text-xs shadow-md shadow-blue-500/20 transition-all"
            >
              Open Interactive Demo
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
