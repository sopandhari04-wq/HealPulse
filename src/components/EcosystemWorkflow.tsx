import React, { useState } from 'react';
import { User, Stethoscope, Building2, Truck, ArrowRight, CheckCircle2 } from 'lucide-react';

interface EcosystemWorkflowProps {
  onScrollToSimulator: () => void;
}

export const EcosystemWorkflow: React.FC<EcosystemWorkflowProps> = ({ onScrollToSimulator }) => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      stepNumber: '01',
      title: 'Patient Triage & SOS Trigger',
      timeframe: '0 - 15 Seconds',
      role: 'Patient Terminal',
      icon: User,
      color: 'bg-[#0284C7]',
      description: 'Patient reports acute symptoms or triggers 1-click SOS. HealPulse AI evaluates clinical urgency (RED/YELLOW/GREEN), syncs the patient ABHA health pass, and dispatches the nearest ALS ambulance unit.',
      metric: '< 15s Triage Latency'
    },
    {
      stepNumber: '02',
      title: 'Doctor Validation & E-Rx',
      timeframe: '15 - 60 Seconds',
      role: 'Doctor Workstation',
      icon: Stethoscope,
      color: 'bg-[#0D9488]',
      description: 'On-duty Emergency Physician reviews the SOAP triage summary and vitals queue. The doctor confirms safety flags, signs a digital E-Prescription, and routes medications straight to Express Pharmacy.',
      metric: 'Doctor-in-the-Loop Signed'
    },
    {
      stepNumber: '03',
      title: 'Hospital QR Scan & Bed Lock',
      timeframe: '60 - 90 Seconds',
      role: 'Hospital Console',
      icon: Building2,
      color: 'bg-[#0369A1]',
      description: 'Hospital ER reception tracks incoming ambulance telemetry. An ICU or trauma bed is locked with cashless TPA pre-authorization, and QR check-in completes paperless admission upon arrival.',
      metric: 'ICU Bed Reserved'
    },
    {
      stepNumber: '04',
      title: 'Express Cold-Chain Dispatch',
      timeframe: '90 - 180 Seconds',
      role: 'Pharmacy Terminal',
      icon: Truck,
      color: 'bg-[#0F766E]',
      description: 'Hyperlocal pharmacy hub receives the verified E-Prescription order automatically, packs temperature-controlled medicines, and dispatches an express medical courier with live status updates.',
      metric: '11 - 15 Min Delivery ETA'
    }
  ];

  return (
    <section id="workflow" className="py-16 bg-[#F8FAFC] relative overflow-hidden text-slate-900 border-t border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <p className="text-xs font-bold text-[#0D9488] uppercase tracking-wider">
            End-to-End Emergency Lifecycle
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
            How HealPulse Coordinates Care in <span className="text-[#0284C7]">Under 180 Seconds</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Select any stage below to inspect how clinical records, triage scores, bed locks, and e-prescriptions move seamlessly across all four terminals.
          </p>
        </div>

        {/* 4 Interactive Flow Nodes */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            const isSelected = activeStep === idx;

            return (
              <button
                key={s.stepNumber}
                onClick={() => setActiveStep(idx)}
                className={`p-5 rounded-2xl border text-left transition-all relative ${
                  isSelected
                    ? 'bg-white border-[#0284C7] border-2 shadow-md'
                    : 'bg-white border-[#E2E8F0] hover:border-slate-300 shadow-sm'
                }`}
              >
                <div className="flex justify-between items-center mb-3 text-xs tabular-nums">
                  <span className="font-mono font-bold text-[#0284C7]">Step {s.stepNumber}</span>
                  <span className="text-slate-500 font-medium">{s.timeframe}</span>
                </div>

                <div className="flex items-center gap-2.5 mb-2">
                  <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center text-white shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-[#0F172A] text-sm line-clamp-1">{s.title}</h3>
                </div>

                <p className="text-xs text-slate-500 font-medium">{s.role}</p>

                {isSelected && (
                  <div className="mt-3 text-xs font-bold text-[#0284C7] flex items-center gap-1">
                    <span>Selected Stage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Step Expanded Details Card */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 tabular-nums">
              <span className="text-[#0284C7] font-bold">{steps[activeStep].timeframe}</span>
              <span aria-hidden="true">·</span>
              <span>{steps[activeStep].role}</span>
            </div>

            <h3 className="text-2xl font-bold text-[#0F172A]">{steps[activeStep].title}</h3>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{steps[activeStep].description}</p>

            <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] inline-flex items-center gap-3 text-xs">
              <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0" />
              <div>
                <span className="font-bold text-[#0F172A] block">Target Outcome</span>
                <span className="text-[#0284C7] font-bold tabular-nums">{steps[activeStep].metric}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center justify-center bg-[#F8FAFC] p-6 rounded-2xl border border-[#E2E8F0] text-center space-y-3">
            <h4 className="font-bold text-[#0F172A] text-sm">Test This Stage Live</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Launch the interactive 4-role switcher above to experience real-time persistence between roles.
            </p>
            <button
              onClick={onScrollToSimulator}
              className="bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-sm transition-colors whitespace-nowrap"
            >
              Open Interactive Simulator
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
