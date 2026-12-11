import React, { useState, useEffect } from 'react';
import { Sparkles, Building2, ShieldAlert, Activity, CheckCircle2, Zap, ArrowRight, Clock, ShieldCheck, HeartPulse, Shield } from 'lucide-react';
import { mockStatistics } from '../data/mockEcosystemData';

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
  // Live ticker animation simulation
  const [tickerIndex, setTickerIndex] = useState(0);
  const liveLogs = [
    { time: '12s ago', event: 'Patient #PT-90481 AI Triage score RED → Dispatched ALS Ambulance #409', status: 'DISPATCHED' },
    { time: '34s ago', event: 'Level-1 Trauma Center ICU Bed #03 Auto-Locked for incoming patient', status: 'BED LOCKED' },
    { time: '1m ago', event: 'Dr. Aniruddh digitally signed E-Prescription → Transmitted to Express Hub #14', status: 'RX TRANSMITTED' },
    { time: '2m ago', event: 'Hyperlocal Rider #82 en route with cold-chain insulin container (ETA 9m)', status: 'EN ROUTE' }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % liveLogs.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="ecosystem" className="relative pt-10 pb-16 bg-slate-50 overflow-hidden text-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Value Prop */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left flex flex-col items-center lg:items-start">
            
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 bg-blue-50 text-[#0052CC] border border-blue-200/60 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
              <ShieldCheck className="w-4 h-4 text-[#0052CC]" />
              ISO 27001 & ABDM HIPAA Compliant AI
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.1] tracking-tight">
              End-to-End <span className="text-[#0052CC]">Emergency</span> & AI Healthcare Ecosystem
            </h1>

            {/* Sub-headline */}
            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Connecting patients, doctors, Level-1 trauma hospitals, and express logistics through a unified real-time health intelligence network. Reduced emergency response times by 40%.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onScrollToSimulator}
                className="bg-[#0052CC] hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-xl text-sm shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 group hover:scale-[1.02] active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4 text-cyan-200" />
                Try Interactive Demo
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onOpenPartnerModal}
                className="bg-white border-2 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 font-bold px-8 py-4 rounded-xl text-sm transition-all flex items-center gap-2 shadow-sm"
              >
                <Building2 className="w-4 h-4 text-[#0052CC]" />
                Partner With Us
              </button>
            </div>

            {/* 3 Quick Badge Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 w-full">
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-cyan-50 flex items-center justify-center text-[#00B8D9] shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-900">ABHA Health ID Sync</p>
                  <p className="text-[10px] text-slate-500">Instant QR admissions</p>
                </div>
              </div>

              <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-[#0052CC] shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-900">AI Triage Safety</p>
                  <p className="text-[10px] text-slate-500">Doctor-in-the-loop</p>
                </div>
              </div>

              <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-900">15-Min Express</p>
                  <p className="text-[10px] text-slate-500">Cold-chain pharma delivery</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Visual Showcase Card */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden relative">
              
              {/* Card Header Bar */}
              <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-[#00B8D9] tracking-wider block">ECOSYSTEM LIVE TELEMETRY</span>
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" /> Dispatch Unit #AMB-409
                  </h3>
                </div>
                <button
                  onClick={onTriggerSOS}
                  className="bg-[#FF5630] hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-md transition-all uppercase tracking-wide"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" /> SOS Demo
                </button>
              </div>

              {/* Animated Live Event Log */}
              <div className="p-5 space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center text-[11px] text-slate-500">
                    <span className="font-mono text-[#0052CC] font-bold">EVENT ID #{10094 + tickerIndex}</span>
                    <span className="text-emerald-600 font-bold">{liveLogs[tickerIndex].time}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 leading-snug">
                    {liveLogs[tickerIndex].event}
                  </p>
                  <div className="pt-2 flex justify-between items-center border-t border-slate-200/80">
                    <span className="text-[10px] bg-blue-100 text-[#0052CC] font-black px-2 py-0.5 rounded uppercase">
                      STATUS: {liveLogs[tickerIndex].status}
                    </span>
                    <span className="text-[10px] text-slate-400">Latency: 18ms</span>
                  </div>
                </div>

                {/* Ecosystem 4-Node Flow Summary */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left">
                    <span className="text-[10px] text-slate-500 block font-semibold">1. Patient AI Triage</span>
                    <span className="text-slate-900 font-bold text-xs">Acute Symptom Score</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left">
                    <span className="text-[10px] text-slate-500 block font-semibold">2. Doctor Priority Queue</span>
                    <span className="text-[#0052CC] font-bold text-xs">Sign-off in 24s</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left">
                    <span className="text-[10px] text-slate-500 block font-semibold">3. Hospital Admission</span>
                    <span className="text-[#00B8D9] font-bold text-xs">ICU Bed Lock & QR Scan</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left">
                    <span className="text-[10px] text-slate-500 block font-semibold">4. Express Pharmacy</span>
                    <span className="text-emerald-600 font-bold text-xs">15-Min Cold Chain</span>
                  </div>
                </div>

                <div className="pt-2 text-center">
                  <button
                    onClick={onScrollToSimulator}
                    className="w-full py-2.5 bg-[#0052CC]/10 hover:bg-[#0052CC]/20 text-[#0052CC] font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    Open 4-Role Switcher Terminal <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Bottom Stats & Social Proof Bar */}
        <div className="mt-12 bg-white border border-slate-200 rounded-2xl py-5 px-8 shadow-sm flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-8 sm:gap-12">
            <div>
              <p className="text-2xl font-black text-slate-900">14k+</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Active Doctors</p>
            </div>
            <div className="w-px h-8 bg-slate-200 hidden sm:block"></div>
            <div>
              <p className="text-2xl font-black text-slate-900">820</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Network Hospitals</p>
            </div>
            <div className="w-px h-8 bg-slate-200 hidden sm:block"></div>
            <div>
              <p className="text-2xl font-black text-slate-900">2.4M</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Lives Secured</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500 font-semibold border-t sm:border-t-0 pt-3 sm:pt-0 w-full sm:w-auto justify-between sm:justify-start">
            <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-md font-mono text-[11px] font-bold">MED-CERTIFIED</span>
            <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-md font-mono text-[11px] font-bold">HEALTHSYNC</span>
          </div>
        </div>

      </div>
    </section>
  );
};
