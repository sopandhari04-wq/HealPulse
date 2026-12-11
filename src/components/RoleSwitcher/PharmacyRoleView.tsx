import React, { useState, useEffect, useMemo } from 'react';
import { Truck, ShoppingBag, Clock, ShieldCheck, MapPin, Phone, Cloud, CheckCircle2 } from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, clampStr, clampStrList } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { mockDeliveryOrders } from '../../data/mockEcosystemData';
import { DeliveryOrder } from '../../types';

interface PharmacyOrderItem extends DeliveryOrder {
  orderCode: string;
  isPersisted?: boolean;
  sourceRole?: string;
}

export const PharmacyRoleView: React.FC = () => {
  const { user, authReady, openAuthModal } = useAuth();
  const uid = user?.id;

  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'dispatch'>('dispatch');
  const [localOrders, setLocalOrders] = useState<PharmacyOrderItem[]>(
    mockDeliveryOrders.map((ord) => ({ ...ord, orderCode: ord.id, isPersisted: false }))
  );
  const [cloudOrders, setCloudOrders] = useState<PharmacyOrderItem[]>([]);
  const [persistedOrderIds, setPersistedOrderIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authReady || !uid) {
      setCloudOrders([]);
      setPersistedOrderIds(new Set());
      return;
    }
    const ordersPath = `users/${uid}/pharmacyOrders`;
    const q = query(
      collection(db, 'users', uid, 'pharmacyOrders'),
      where('userId', '==', uid),
      limit(30)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: { item: PharmacyOrderItem; ms: number }[] = [];
        const idSet = new Set<string>();
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          idSet.add(docSnap.id);
          const status =
            d.status === 'Received' ||
            d.status === 'Packed' ||
            d.status === 'Out for Express Dispatch' ||
            d.status === 'Delivered'
              ? d.status
              : 'Received';
          const ms = d.createdAt && typeof d.createdAt.toMillis === 'function' ? d.createdAt.toMillis() : 0;
          list.push({
            ms,
            item: {
              id: docSnap.id,
              orderCode: String(d.orderCode || docSnap.id),
              patientName: String(d.patientName || 'Patient'),
              deliveryAddress: String(d.deliveryAddress || ''),
              items: Array.isArray(d.items) ? d.items.map(String) : [],
              status,
              etaMinutes: typeof d.etaMinutes === 'number' ? d.etaMinutes : 14,
              riderName: String(d.riderName || 'Express Rider'),
              riderPhone: String(d.riderPhone || '+91 98111 22334'),
              temperatureControlled: Boolean(d.temperatureControlled),
              sourceRole: String(d.sourceRole || 'pharmacy'),
              isPersisted: true,
            },
          });
        });
        list.sort((a, b) => b.ms - a.ms);
        setPersistedOrderIds(idSet);
        setCloudOrders(list.map((entry) => entry.item));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  const orders = useMemo(() => {
    if (!authReady || !uid) return localOrders;
    const unpersistedDefaults = localOrders.filter((ord) => !persistedOrderIds.has(ord.id));
    return [...cloudOrders, ...unpersistedDefaults];
  }, [authReady, uid, localOrders, cloudOrders, persistedOrderIds]);

  const activeRiderOrder = orders.find((o) => o.status !== 'Delivered') || orders[0];

  const handleAdvanceOrderStatus = async (orderId: string) => {
    const target = orders.find((ord) => ord.id === orderId);
    if (!target || target.status === 'Delivered') return;

    const nextStatus: DeliveryOrder['status'] =
      target.status === 'Received'
        ? 'Packed'
        : target.status === 'Packed'
        ? 'Out for Express Dispatch'
        : 'Delivered';

    if (authReady && uid) {
      const safeId = orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || `ORD-${Date.now()}`;
      const orderPath = `users/${uid}/pharmacyOrders/${safeId}`;
      const orderRef = doc(db, 'users', uid, 'pharmacyOrders', safeId);
      try {
        if (persistedOrderIds.has(safeId)) {
          await updateDoc(orderRef, {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(orderRef, {
            userId: uid,
            orderCode: clampStr(target.orderCode || target.id, 40, 'ORD-0001'),
            patientName: clampStr(target.patientName, 100, 'Patient'),
            deliveryAddress: clampStr(target.deliveryAddress, 250, 'Primary Address'),
            items: clampStrList(target.items, 20, 120),
            status: nextStatus,
            etaMinutes: Number.isFinite(target.etaMinutes) ? Math.max(0, Math.min(240, target.etaMinutes)) : 12,
            riderName: clampStr(target.riderName, 100, 'Express Rider'),
            riderPhone: clampStr(target.riderPhone, 30, '+91 98111 22334'),
            temperatureControlled: Boolean(target.temperatureControlled),
            sourceRole: 'pharmacy',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          persistedOrderIds.has(safeId) ? OperationType.UPDATE : OperationType.CREATE,
          orderPath
        );
      }
    } else {
      setLocalOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status: nextStatus } : ord))
      );
    }
  };

  return (
    <div className="bg-[#0F172A] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl text-slate-100">
      {/* Header Bar */}
      <div className="bg-slate-900 px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0D9488]/20 border border-[#0D9488]/40 flex items-center justify-center text-teal-400 font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-white flex items-center gap-2 flex-wrap">
              Hyperlocal Dispatch Terminal: HealPulse Express Hub #14
              <span className="bg-teal-500/15 text-teal-300 text-xs px-2.5 py-0.5 rounded-full font-medium border border-teal-500/30">
                Cold-Chain Certified
              </span>
              {authReady && uid ? (
                <span className="bg-emerald-500/15 text-emerald-300 text-[11px] px-2.5 py-0.5 rounded-full font-semibold border border-emerald-500/30 inline-flex items-center gap-1">
                  <Cloud className="w-3 h-3" /> Live Firestore Queue
                </span>
              ) : (
                <button
                  onClick={openAuthModal}
                  className="bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 text-[11px] px-2.5 py-0.5 rounded-full font-semibold border border-sky-400/30 inline-flex items-center gap-1 transition-colors"
                >
                  <Cloud className="w-3 h-3" /> Sign In to Sync Orders
                </button>
              )}
            </h3>
            <p className="text-xs text-slate-400">Target ETA: &lt; 15 Mins · Cold-Chain Storage (-4°C to 8°C Monitored)</p>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex bg-slate-950/70 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveSubTab('dispatch')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 ${
              activeSubTab === 'dispatch'
                ? 'bg-[#0284C7] text-white shadow-lg shadow-[#0284C7]/25 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Truck className="w-3.5 h-3.5" /> 15-Min Live GPS Dispatch
          </button>
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 ${
              activeSubTab === 'orders'
                ? 'bg-[#0D9488] text-white shadow-lg shadow-[#0D9488]/25 font-semibold'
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
                    <h4 className="font-bold text-white text-base">
                      Active Rider: {activeRiderOrder?.riderName || 'Vikram Singh (Rider #82)'}
                    </h4>
                  </div>
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded font-bold flex items-center gap-1">
                    <Clock className="w-3 h-3" /> ETA: {activeRiderOrder?.etaMinutes ?? 11} Mins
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
                      <span className="text-[10px] text-slate-300 font-semibold mt-1">
                        {activeRiderOrder?.patientName || 'Patient Home'}
                      </span>
                    </div>
                  </div>

                  <div className="relative z-10 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 text-[11px] flex justify-between items-center">
                    <span className="text-slate-300">
                      Container Temp: <strong className="text-cyan-400">4.2°C (Cold-Chain Safe)</strong>
                    </span>
                    <span className="text-slate-300">
                      Order: <strong className="text-white">{activeRiderOrder?.orderCode || 'ORD-9921'}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="w-4 h-4 text-cyan-400" />
                  <span>Call Rider: {activeRiderOrder?.riderPhone || '+91 98111 22334'}</span>
                </div>
                <span className="text-emerald-400 font-semibold">Rx Verified Digitally</span>
              </div>
            </div>

            {/* Active Dispatch List */}
            <div className="lg:col-span-5 space-y-3 max-h-[420px] overflow-y-auto pr-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Hyperlocal Dispatch Queue
              </span>

              {orders.map((ord) => (
                <div key={ord.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                        <span>{ord.orderCode} • {ord.patientName}</span>
                        {ord.isPersisted && (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded font-bold uppercase">
                            Cloud
                          </span>
                        )}
                      </span>
                      <p className="text-[11px] text-slate-400">{ord.deliveryAddress}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                      ord.status === 'Delivered' ? 'bg-emerald-500 text-slate-950' : 'bg-cyan-500 text-slate-950'
                    }`}>
                      {ord.status}
                    </span>
                  </div>

                  <div className="text-xs bg-slate-900 p-2 rounded border border-slate-800 text-slate-300">
                    <strong>Items:</strong> {ord.items.join(', ')}
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-xs tabular-nums">
                    <span className="text-slate-400 font-medium">ETA: {ord.etaMinutes} mins</span>
                    {ord.status === 'Delivered' ? (
                      <span className="inline-flex items-center gap-1 text-teal-400 font-bold text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                      </span>
                    ) : (
                      <button
                        onClick={() => handleAdvanceOrderStatus(ord.id)}
                        className="bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold px-3 py-1 rounded text-xs transition-colors"
                      >
                        Advance Status
                      </button>
                    )}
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

            {orders.map((ord) => (
              <div key={ord.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex flex-wrap justify-between items-center gap-3 text-xs">
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center gap-2">
                    <span>{ord.orderCode} - {ord.patientName}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                      {ord.status}
                    </span>
                  </h4>
                  <p className="text-slate-400">{ord.deliveryAddress}</p>
                  <p className="text-slate-300 mt-1">Items: {ord.items.join(', ')}</p>
                  <p className="text-cyan-400 font-medium mt-1">
                    Prescription Signature: <ShieldCheck className="w-3.5 h-3.5 inline text-emerald-400" /> Verified
                  </p>
                </div>

                {ord.status === 'Delivered' ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold px-3 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                    <CheckCircle2 className="w-4 h-4" /> Delivered
                  </span>
                ) : (
                  <button
                    onClick={() => handleAdvanceOrderStatus(ord.id)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold shadow-md shadow-emerald-600/30"
                  >
                    {ord.status === 'Received'
                      ? 'Mark Packed & Assign Express Rider'
                      : ord.status === 'Packed'
                      ? 'Dispatch Cold-Chain Rider'
                      : 'Confirm Patient Delivery'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
