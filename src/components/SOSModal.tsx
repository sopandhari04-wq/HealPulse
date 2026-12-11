import React, { useState, useEffect } from 'react';
import { X, PhoneCall, Activity, BedDouble, MapPin, Clock, Volume2, EyeOff, Eye, Sparkles } from 'lucide-react';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, clampStr } from '../firebase';
import { useAuth } from '../context/AuthContext';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SOSModal: React.FC<SOSModalProps> = ({ isOpen, onClose }) => {
  const { user, authReady } = useAuth();
  const [secondsLeft, setSecondsLeft] = useState(165); // 2m 45s
  const [vitals, setVitals] = useState({ hr: 112, spo2: 91, bp: '158/98' });
  const [visualsMuted, setVisualsMuted] = useState(false);
  const [sosDetails, setSosDetails] = useState<any>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Trigger mock backend dispatch
    fetch('/api/mock/sos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emergencyNote: 'Critical ALS dispatch request' })
    })
      .then(res => res.json())
      .then(async (data) => {
        if (data.success) {
          setSosDetails(data);
          if (authReady && user?.id) {
            const sosRef = doc(collection(db, 'users', user.id, 'sosEvents'));
            const sosPath = `users/${user.id}/sosEvents/${sosRef.id}`;
            try {
              await setDoc(sosRef, {
                userId: user.id,
                hospitalName: clampStr(data.hospital?.name, 150, 'Metro Health Super Specialty Hospital'),
                ambulanceNumber: clampStr(data.ambulanceNumber, 40, 'KA-01-EQ-9110'),
                status: 'dispatched',
                etaMins: typeof data.ambulanceEtaMins === 'number' ? data.ambulanceEtaMins : 8,
                createdAt: serverTimestamp(),
              });
            } catch (error) {
              handleFirestoreError(error, OperationType.CREATE, sosPath);
            }
          }
        }
      })
      .catch(err => console.error('SOS mock dispatch error:', err));

    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 165));
      setVitals({
        hr: Math.floor(108 + Math.random() * 8),
        spo2: Math.min(96, Math.floor(90 + Math.random() * 4)),
        bp: '156/96'
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, authReady, user?.id]);

  if (!isOpen) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className={`bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-2 ${visualsMuted ? 'border-slate-800' : 'border-[#E11D48]/60'} rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl text-white space-y-6 ${visualsMuted ? '' : 'animate-fadeIn'}`}>
        
        {/* Controls */}
        <div className="absolute top-5 right-5 flex items-center gap-2">
          <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded font-extrabold uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Demo Data
          </span>
          <button
            onClick={() => setVisualsMuted(!visualsMuted)}
            className="text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full flex items-center gap-1.5 px-3"
            title={visualsMuted ? "Unmute Visual Alerts" : "Mute Visual Alerts"}
          >
            {visualsMuted ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span className="text-[10px] font-bold uppercase tracking-wider">{visualsMuted ? 'Muted' : 'Visuals'}</span>
          </button>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SOS Header Banner */}
        <div className={`${visualsMuted ? 'bg-slate-900 border-slate-700' : 'bg-[#E11D48]/10 border-[#E11D48]/40'} border p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 mt-4`}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className={`w-4 h-4 bg-[#E11D48] rounded-full ${visualsMuted ? '' : 'animate-ping'}`}></div>
              <div className="w-3 h-3 bg-[#E11D48] rounded-full absolute top-0.5 left-0.5"></div>
            </div>
            <div>
              <span className="text-[10px] uppercase font-black text-[#E11D48] tracking-widest block">ADVANCED LIFE SUPPORT (ALS)</span>
              <h3 className="font-extrabold text-lg text-white">
                {sosDetails ? `Ambulance ${sosDetails.ambulanceNumber} Dispatched` : 'Emergency Dispatch Unit #AMB-409 Active'}
              </h3>
            </div>
          </div>

          <div className={`${visualsMuted ? 'bg-slate-800' : 'bg-[#E11D48] shadow-[#E11D48]/40'} text-white font-black text-sm px-3.5 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5`}>
            <Clock className="w-4 h-4" /> ETA: {mins}m {secs < 10 ? `0${secs}` : secs}s
          </div>
        </div>

        {/* Grid layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Live Telemetry & Radar */}
          <div className="bg-[#0F172A] p-4 rounded-2xl border border-slate-800 space-y-3 relative overflow-hidden">
            {/* Radar Animation Background */}
            <div className="absolute -top-10 -right-10 w-40 h-40 opacity-20 pointer-events-none">
              <div className="absolute inset-0 border-2 border-emerald-500 rounded-full animate-ping"></div>
              <div className="absolute inset-4 border border-emerald-500 rounded-full"></div>
              <div className="absolute inset-8 border border-emerald-500 rounded-full"></div>
              <div className="absolute top-1/2 left-1/2 w-1/2 h-0.5 bg-gradient-to-r from-emerald-500/0 to-emerald-500 origin-left animate-radar"></div>
            </div>

            <span className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wider block flex items-center gap-1 relative z-10">
              <Activity className="w-3.5 h-3.5" /> Vehicle Telemetry Streaming
            </span>

            <div className="grid grid-cols-3 gap-2 text-center relative z-10">
              <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[9px] text-slate-400 block">Heart Rate</span>
                <span className="text-base font-black text-[#E11D48]">{vitals.hr} bpm</span>
              </div>
              <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[9px] text-slate-400 block">SpO2 Level</span>
                <span className="text-base font-black text-amber-400">{vitals.spo2}%</span>
              </div>
              <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[9px] text-slate-400 block">Blood Press.</span>
                <span className="text-base font-black text-white">{vitals.bp}</span>
              </div>
            </div>

            <div className={`${visualsMuted ? 'bg-slate-900 border-slate-700' : 'bg-[#0D9488]/10 border-[#0D9488]/30'} border p-2.5 rounded-xl flex items-center gap-2 text-[11px] text-[#0D9488]`}>
              <Volume2 className={`w-4 h-4 text-[#0D9488] shrink-0 ${visualsMuted ? '' : 'animate-pulse'}`} />
              <span>Doctor Tele-Audio Link Active (Dr. Aniruddh K. connected)</span>
            </div>
            
            <div className="bg-amber-500/10 border border-amber-500/30 p-2.5 rounded-xl flex flex-col gap-1 text-[10px] text-amber-300">
              <div className="flex items-center gap-1.5 font-bold">
                 <MapPin className="w-3 h-3" /> Offline Emergency Fallback Active
              </div>
              <span>GPS coords auto-pushed via SMS payload if data drops. Local QR summary unlocked on lock-screen.</span>
            </div>
          </div>

          {/* Hospital Bed Lock */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wider block flex items-center gap-1 mb-2">
                <BedDouble className="w-3.5 h-3.5" /> Destination Hospital Lock
              </span>
              <h4 className="font-bold text-white text-sm">
                {sosDetails?.hospital?.name || 'Metro Health Super Specialty Hospital'}
              </h4>
              <p className="text-slate-400 text-[11px] mt-1">ICU Bed #03 Auto-Locked & Prepped with Cardiac Monitors</p>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1 text-[11px]">
              <div className="flex justify-between text-slate-300">
                <span>Driver:</span>
                <strong className="text-white">{sosDetails?.driverName || 'Ramesh Singh (ALS-Certified)'}</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Paramedic Lead:</span>
                <strong className="text-[#0284C7]">Dr. Priya S. (ALS Certified)</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-400">Emergency Protocol #EMG-902-ACTIVE</span>
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-5 py-2 rounded-xl"
          >
            Close Emergency Monitor
          </button>
        </div>

      </div>
    </div>
  );
};
