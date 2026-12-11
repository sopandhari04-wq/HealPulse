import React, { useState } from 'react';
import { WifiOff, Smartphone, ShieldAlert, Download, MessageSquare, CheckCircle2 } from 'lucide-react';

export const OfflineEmergencyRoleView: React.FC = () => {
  const [testMode, setTestMode] = useState<boolean>(false);
  const [smsSent, setSmsSent] = useState<boolean>(false);
  const [walletSaved, setWalletSaved] = useState<boolean>(false);

  return (
    <div className="bg-[#0F172A] rounded-2xl p-4 sm:p-6 min-h-[500px] text-white animate-fadeIn border border-rose-500/30">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
            <WifiOff className="w-6 h-6 text-[#E11D48]" />
            Offline Emergency Dashboard
          </h2>
          <p className="text-sm font-semibold text-slate-400 mt-1">
            Zero-connectivity SOS fallback &amp; Local QR Wallet
          </p>
        </div>
        <button
          onClick={() => { setTestMode(!testMode); setSmsSent(false); }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            testMode ? 'bg-[#E11D48] text-white' : 'bg-slate-800 text-slate-300 border border-slate-700'
          }`}
        >
          {testMode ? 'Simulating: No Data Signal' : 'Test Offline Mode'}
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* SMS Fallback Protocol */}
        <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl shadow-lg space-y-4 relative overflow-hidden">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${testMode ? 'bg-rose-500/20 text-[#E11D48]' : 'bg-slate-800 text-slate-400'}`}>
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-white">SMS-Based Fallback SOS</h3>
              <p className="text-xs text-slate-400">Structured payload via carrier network</p>
            </div>
          </div>
          <div className="bg-slate-900 rounded-xl p-3 border border-slate-800 font-mono text-[10px] text-slate-300 space-y-1">
            <div className="flex justify-between"><span>To:</span> <strong className="text-white">EMERGENCY_DISPATCH (112)</strong></div>
            <div className="flex justify-between"><span>Payload:</span></div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800 text-teal-400 overflow-hidden break-words">
              {`[SOS] ID:ABHA-909\nLOC:28.6139,77.2090\nHR:112|SPO2:91\nALRGY:PNC`}
            </div>
          </div>
          <button
            disabled={!testMode}
            onClick={() => setSmsSent(true)}
            className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              testMode ? 'bg-[#E11D48] hover:bg-[#BE123C] text-white shadow-lg shadow-[#E11D48]/20' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            {testMode ? 'Trigger Offline SMS SOS' : 'Enable Test Mode to Trigger'}
          </button>
          {smsSent && (
            <div className="bg-teal-500/15 border border-teal-500/30 rounded-xl p-2.5 text-xs text-teal-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Encrypted SMS SOS packet queued for carrier dispatch.</span>
            </div>
          )}
        </div>

        {/* Local Device QR Storage */}
        <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl shadow-lg space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-sky-500/20 text-sky-400">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-white">Local QR Storage</h3>
              <p className="text-xs text-slate-400">Lock-screen accessible medical ID</p>
            </div>
          </div>
          
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 text-center space-y-3">
            <div className="w-24 h-24 mx-auto bg-white p-2 rounded-xl flex items-center justify-center">
               <div className="w-full h-full border-2 border-dashed border-slate-400 rounded flex flex-wrap p-1 gap-1">
                  <div className="w-6 h-6 bg-slate-900 rounded-sm"></div>
                  <div className="w-4 h-6 bg-slate-900 rounded-sm"></div>
                  <div className="w-8 h-4 bg-slate-900 rounded-sm"></div>
                  <div className="w-6 h-6 bg-slate-900 rounded-sm"></div>
               </div>
            </div>
            <p className="text-xs text-slate-400">Stores ABHA ID, Blood Group, and Allergies locally in an encrypted format.</p>
          </div>

          <button
            onClick={() => setWalletSaved(true)}
            className="w-full bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" /> Add to Device Wallet
          </button>
          {walletSaved && (
            <div className="bg-sky-500/15 border border-sky-500/30 rounded-xl p-2.5 text-xs text-sky-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Offline Medical QR saved for lock-screen access.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
