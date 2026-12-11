import React, { useState } from 'react';
import { Truck, ShoppingBag, Clock, CheckCircle2, ShieldCheck, MapPin, Phone, RefreshCw } from 'lucide-react';
import { mockDeliveryOrders } from '../../data/mockEcosystemData';
import { DeliveryOrder } from '../../types';

export const PharmacyRoleView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'dispatch'>('dispatch');
  const [orders, setOrders] = useState<DeliveryOrder[]>(mockDeliveryOrders);

  const handleAdvanceOrderStatus = (orderId: string) => {
    setOrders(prev => prev.map(ord => {
      if (ord.id === orderId) {
        const nextStatus = ord.status === 'Received' ? 'Packed' :
                           ord.status === 'Packed' ? 'Out for Express Dispatch' : 'Delivered';
        return { ...ord, status: nextStatus };
      }
      return ord;
    }));
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-700/60 overflow-hidden shadow-2xl text-slate-100">
      {/* Header Bar */}
      <div className="bg-slate-800/80 px-6 py-4 border-b border-slate-700/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-400 font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-white flex items-center gap-2">
              Hyperlocal Dispatch Terminal: HealPulse Express Hub #14
              <span className="bg-cyan-500/20 text-cyan-300 text-xs px-2.5 py-0.5 rounded-full font-medium border border-cyan-500/30">
                Cold-Chain Certified
              </span>
            </h3>
            <p className="text-xs text-slate-400">Target ETA: &lt; 15 Mins • Cold-Chain Storage (-4°C to 8°C Monitored)</p>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveSubTab('dispatch')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 ${
              activeSubTab === 'dispatch'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Truck className="w-3.5 h-3.5" /> 15-Min Live GPS Dispatch
          </button>
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 ${
              activeSubTab === 'orders'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Incoming Orders ({orders.length})
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* SUBTAB 1: HYPERLOCAL DISPATCH TRACKER */}
        {activeSubTab === 'dispatch' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Live Map Simulator Card */}
            <div className="lg:col-span-7 bg-slate-950/80 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between relative overflow-hidden">
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-cyan-400 tracking-wider">LIVE GPS HYPERLOCAL ROUTE</span>
                    <h4 className="font-bold text-white text-base">Active Rider: Vikram Singh (Rider #82)</h4>
                  </div>
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded font-bold flex items-center gap-1">
                    <Clock className="w-3 h-3" /> ETA: 11 Mins
                  </span>
                </div>

                {/* Simulated Interactive Route Canvas/Map */}
                <div className="h-56 bg-slate-900/90 rounded-xl border border-slate-800 relative p-4 flex flex-col justify-between overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(#00b8d9_1px,transparent_1px)] [background-size:16px_16px] opacity-20"></div>

                  {/* Route path graphic */}
                  <div className="relative z-10 flex justify-between items-center h-full px-6">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-cyan-600/30 border border-cyan-400 text-cyan-300 flex items-center justify-center font-bold text-xs shadow-lg">
                        HUB
                      </div>
                      <span className="text-[10px] text-slate-300 font-semibold mt-1">Pharmacy Hub #14</span>
                    </div>

                    <div className="flex-1 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500 mx-4 relative">
                      <div className="w-4 h-4 bg-cyan-400 rounded-full border-2 border-white shadow-lg absolute -top-1.5 left-1/2 animate-ping"></div>
                      <div className="w-4 h-4 bg-cyan-400 rounded-full border-2 border-white shadow-lg absolute -top-1.5 left-1/2"></div>
                    </div>

                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-emerald-600/30 border border-emerald-400 text-emerald-300 flex items-center justify-center font-bold text-xs shadow-lg">
                        <MapPin className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-[10px] text-slate-300 font-semibold mt-1">Patient Home</span>
                    </div>
                  </div>

                  <div className="relative z-10 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 text-[11px] flex justify-between items-center">
                    <span className="text-slate-300">Container Temp: <strong className="text-cyan-400">4.2°C (Cold-Chain Safe)</strong></span>
                    <span className="text-slate-300">Distance: <strong className="text-white">2.4 km remaining</strong></span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="w-4 h-4 text-cyan-400" />
                  <span>Call Rider: +91 98111 22334</span>
                </div>
                <span className="text-emerald-400 font-semibold">Rx Verified Digitally</span>
              </div>
            </div>

            {/* Active Dispatch List */}
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Hyperlocal Dispatch Queue
              </span>

              {orders.map(ord => (
                <div key={ord.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-white">{ord.id} • {ord.patientName}</span>
                      <p className="text-[11px] text-slate-400">{ord.deliveryAddress}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      ord.status === 'Delivered' ? 'bg-emerald-500 text-slate-950' : 'bg-cyan-500 text-slate-950'
                    }`}>
                      {ord.status}
                    </span>
                  </div>

                  <div className="text-xs bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">
                    <strong>Items:</strong> {ord.items.join(', ')}
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-xs">
                    <span className="text-slate-400 font-medium">ETA: {ord.etaMinutes} mins</span>
                    <button
                      onClick={() => handleAdvanceOrderStatus(ord.id)}
                      className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold px-3 py-1 rounded text-xs"
                    >
                      Advance Status
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 2: INCOMING ORDERS */}
        {activeSubTab === 'orders' && (
          <div className="space-y-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Verified Digital E-Prescription Orders Received
            </span>

            {orders.map(ord => (
              <div key={ord.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-white text-sm">{ord.id} - {ord.patientName}</h4>
                  <p className="text-slate-400">{ord.deliveryAddress}</p>
                  <p className="text-cyan-400 font-medium mt-1">Prescription Signature: <ShieldCheck className="w-3.5 h-3.5 inline text-emerald-400" /> Verified</p>
                </div>

                <button
                  onClick={() => handleAdvanceOrderStatus(ord.id)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold shadow-md shadow-emerald-600/30"
                >
                  Mark Packed & Assign Express Rider
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
