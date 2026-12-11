import React, { useState } from 'react';
import { WifiOff, Smartphone, MapPin, ShieldAlert, Download, MessageSquare } from 'lucide-react';

export const OfflineEmergencyRoleView: React.FC = () => {
  const [testMode, setTestMode] = useState<boolean>(false);

  return (
    <div className="bg-slate-900 rounded-xl p-4 sm:p-6 min-h-[500px] text-white animate-fadeIn border-2 border-red-500/20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
            <WifiOff className="w-6 h-6 text-red-400" />
            Offline Emergency Dashboard
          </h2>
          <p className="text-sm font-semibold text-slate-400 mt-1">
            Zero-connectivity SOS fallback & Local QR Wallet
          </p>
        </div>
        <button
          onClick={() => setTestMode(!testMode)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            testMode ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-300 border border-slate-700'
          }`}
        >
          {testMode ? 'Simulating: No Data Signal' : 'Test Offline Mode'}
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* SMS Fallback Protocol */}
        <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl shadow-lg space-y-4 relative overflow-hidden">
          {testMode && <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl pointer-events-none"></div>}
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${testMode ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-slate-400'}`}>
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
            <div className="bg-slate-950 p-2 rounded border border-slate-800 text-emerald-400 overflow-hidden break-words">
              {`[SOS] ID:ABHA-909\nLOC:28.6139,77.2090\nHR:112|SPO2:91\nALRGY:PNC`}
            </div>
          </div>
          <button
            onClick={() => alert('Offline SMS payload triggered successfully.')}
            className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              testMode ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/20' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            {testMode ? 'Trigger Offline SMS SOS' : 'Enable Test Mode to Trigger'}
          </button>
        </div>

        {/* Local Device QR Storage */}
        <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl shadow-lg space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-blue-500/20 text-[#00B8D9]">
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
                  {/* Mock QR Pattern */}
                  <div className="w-6 h-6 bg-slate-900 rounded-sm"></div>
                  <div className="w-4 h-6 bg-slate-900 rounded-sm"></div>
                  <div className="w-8 h-4 bg-slate-900 rounded-sm"></div>
                  <div className="w-6 h-6 bg-slate-900 rounded-sm"></div>
               </div>
            </div>
            <p className="text-xs text-slate-400">Stores ABHA ID, Blood Group, and Allergies locally in an encrypted format.</p>
          </div>

          <button
            onClick={() => alert('Medical QR successfully added to Apple Wallet & Google Wallet.')}
            className="w-full bg-[#0052CC] hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" /> Add to Device Wallet
          </button>
        </div>

      </div>
    </div>
  );
};
