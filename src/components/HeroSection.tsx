import React, { useState, useEffect } from 'react';
import { Building2, Activity, CheckCircle2, Zap, ArrowRight, Clock, ShieldCheck } from 'lucide-react';

interface HeroSectionProps {
  onScrollToSimulator: () => void;
  onOpenPartnerModal: () => void;
  onTriggerSOS: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onScrollToSimulator,
  onOpenPartnerModal,
  onTriggerSOS
}) => {
  const [tickerIndex, setTickerIndex] = useState(0);
  const liveLogs = [
    { time: '12s ago', event: 'Patient #PT-90481 AI Triage score RED -> Dispatched ALS Ambulance #409', status: 'DISPATCHED' },
    { time: '34s ago', event: 'Level-1 Trauma Center ICU Bed #03 Auto-Locked for incoming patient', status: 'BED LOCKED' },
    { time: '1m ago', event: 'Dr. Aniruddh digitally signed E-Prescription -> Transmitted to Express Hub #14', status: 'RX TRANSMITTED' },
    { time: '2m ago', event: 'Hyperlocal Rider #82 en route with cold-chain insulin container (ETA 9m)', status: 'EN ROUTE' }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % liveLogs.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="ecosystem" className="relative pt-10 pb-16 bg-[#F8FAFC] overflow-hidden text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Left Column: Clinical Value Proposition */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left flex flex-col justify-center items-center lg:items-start">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0284C7]">
              <ShieldCheck className="w-4 h-4 text-[#0D9488]" />
              <span>ISO 27001 · ABDM Interoperable · Doctor-in-the-Loop AI</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-[#0F172A] leading-[1.1] tracking-tight">
              End-to-End <span className="text-[#0284C7]">Emergency</span> &amp; Clinical AI Care Network
            </h1>

            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Connecting patients, on-call doctors, Level-1 trauma hospitals, and cold-chain pharmacies through a unified real-time clinical workspace designed to cut emergency dispatch time by 40%.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-1">
              <button
                onClick={onScrollToSimulator}
                className="bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold px-7 py-3.5 rounded-xl text-sm shadow-lg shadow-[#0284C7]/20 transition-all flex items-center gap-2 group whitespace-nowrap shrink-0"
              >
                <Activity className="w-4 h-4 text-teal-200" />
                Open Interactive Simulator
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onOpenPartnerModal}
                className="bg-white border border-[#E2E8F0] text-slate-700 hover:border-slate-300 hover:bg-slate-50 font-bold px-7 py-3.5 rounded-xl text-sm transition-all flex items-center gap-2 shadow-sm whitespace-nowrap shrink-0"
              >
                <Building2 className="w-4 h-4 text-[#0284C7]" />
                Partner With Us
              </button>
            </div>

            {/* 3 Core Clinical Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 w-full">
              <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-[#0284C7] shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-900">ABHA Health ID Sync</p>
                  <p className="text-[11px] text-slate-500">Instant QR admissions</p>
                </div>
              </div>

              <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#0D9488] shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-900">AI Triage Safety</p>
                  <p className="text-[11px] text-slate-500">Physician sign-off required</p>
                </div>
              </div>

              <div className="p-3.5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-[#0284C7] shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-900">15-Min Express</p>
                  <p className="text-[11px] text-slate-500">Cold-chain pharma dispatch</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Clinical Dispatch Showcase Card */}
          <div className="lg:col-span-5 flex">
            <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-xl overflow-hidden flex flex-col justify-between w-full">
              
              {/* Deep Medical Slate Header */}
              <div className="bg-[#0F172A] text-white p-5 flex justify-between items-center gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-teal-400 tracking-wide block">
                    Live Dispatch Feed
                  </span>
                  <h3 className="font-bold text-white text-sm flex items-center gap-2 mt-0.5 tabular-nums">
                    <Activity className="w-4 h-4 text-[#0D9488]" /> Unit AMB-409 · Active
                  </h3>
                </div>
                <button
                  onClick={onTriggerSOS}
                  className="bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" /> SOS Demo
                </button>
              </div>

              {/* Event Telemetry Body */}
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] space-y-2.5">
                  <div className="flex justify-between items-center text-[11px] text-slate-500 tabular-nums">
                    <span className="font-mono text-[#0284C7] font-bold">EVENT #{10094 + tickerIndex}</span>
                    <span className="text-[#0D9488] font-bold">{liveLogs[tickerIndex].time}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 leading-snug">
                    {liveLogs[tickerIndex].event}
                  </p>
                  <div className="pt-2 flex justify-between items-center border-t border-[#E2E8F0] text-[11px] tabular-nums">
                    <span className="font-bold text-[#0284C7]">{liveLogs[tickerIndex].status}</span>
                    <span className="text-slate-500 font-mono">Gateway: Nominal</span>
                  </div>
                </div>

                {/* Ecosystem 4-Node Flow Summary */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0] text-left">
                    <span className="text-[11px] text-slate-500 block font-medium">1. Patient AI Triage</span>
                    <span className="text-slate-900 font-bold text-xs">Severity Scoring</span>
                  </div>
                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0] text-left">
                    <span className="text-[11px] text-slate-500 block font-medium">2. Doctor Queue</span>
                    <span className="text-[#0284C7] font-bold text-xs">Digital Rx Sign-off</span>
                  </div>
                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0] text-left">
                    <span className="text-[11px] text-slate-500 block font-medium">3. Hospital ER</span>
                    <span className="text-[#0D9488] font-bold text-xs">ICU Bed Lock &amp; QR</span>
                  </div>
                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0] text-left">
                    <span className="text-[11px] text-slate-500 block font-medium">4. Express Pharmacy</span>
                    <span className="text-[#0D9488] font-bold text-xs tabular-nums">15-Min Cold Chain</span>
                  </div>
                </div>

                <button
                  onClick={onScrollToSimulator}
                  className="w-full py-2.5 bg-sky-50 hover:bg-sky-100 text-[#0284C7] border border-sky-200 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  Launch 4-Role Switcher Terminal <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </div>

        </div>

        {/* Full-Width Clinical Network Stats Strip */}
        <div className="mt-10 bg-white border border-[#E2E8F0] rounded-2xl py-5 px-6 sm:px-8 shadow-sm flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-8 sm:gap-12 tabular-nums">
            <div>
              <p className="text-2xl font-extrabold text-[#0F172A]">14,000+</p>
              <p className="text-xs text-slate-500 font-medium">Active Clinicians</p>
            </div>
            <div className="w-px h-8 bg-[#E2E8F0] hidden sm:block"></div>
            <div>
              <p className="text-2xl font-extrabold text-[#0F172A]">820</p>
              <p className="text-xs text-slate-500 font-medium">Network Hospitals</p>
            </div>
            <div className="w-px h-8 bg-[#E2E8F0] hidden sm:block"></div>
            <div>
              <p className="text-2xl font-extrabold text-[#0F172A]">&lt; 174s</p>
              <p className="text-xs text-slate-500 font-medium">Avg SOS Dispatch</p>
            </div>
            <div className="w-px h-8 bg-[#E2E8F0] hidden sm:block"></div>
            <div>
              <p className="text-2xl font-extrabold text-[#0F172A]">99.8%</p>
              <p className="text-xs text-slate-500 font-medium">Triage Protocol Adherence</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600 font-semibold border-t sm:border-t-0 border-[#E2E8F0] pt-3 sm:pt-0 w-full sm:w-auto">
            <span>NABH Clinical Protocols</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>ABHA HealthVault</span>
          </div>
        </div>

      </div>
    </section>
  );
};
