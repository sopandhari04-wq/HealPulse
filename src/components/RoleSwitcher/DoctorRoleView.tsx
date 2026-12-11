import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, ShieldAlert, FileText, CheckCircle2, AlertTriangle, Plus, Trash2, 
  Send, Sparkles, Activity, PhoneCall, Building2, Truck, Check, Heart, Shield, RefreshCw, Cloud
} from 'lucide-react';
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
  writeBatch,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, clampStr, clampStrList } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { mockDoctorQueue } from '../../data/mockEcosystemData';
import { DoctorQueueItem } from '../../types';

interface DoctorRoleViewProps {
  onTriggerSOS?: () => void;
}

interface SavedPrescriptionSummary {
  id: string;
  patientName: string;
  abhaId: string;
  medicinesSummary: string[];
  routeToPharmacy: boolean;
  signatureHash: string;
  createdAtLabel: string;
}

export const DoctorRoleView: React.FC<DoctorRoleViewProps> = ({ onTriggerSOS }) => {
  const { user, authReady, openAuthModal } = useAuth();
  const uid = user?.id;
  const [persistedQueueIds, setPersistedQueueIds] = useState<Set<string>>(new Set());
  const [savedPrescriptions, setSavedPrescriptions] = useState<SavedPrescriptionSummary[]>([]);
  const [isIssuingRx, setIsIssuingRx] = useState(false);
  // Queue state with status
  const [queue, setQueue] = useState<DoctorQueueItem[]>(
    mockDoctorQueue.map(item => ({ ...item, status: item.status || 'Upcoming' }))
  );

  // Selected Patient from Queue
  const [selectedPatient, setSelectedPatient] = useState<DoctorQueueItem>(queue[0]);
  
  const [queueFilter, setQueueFilter] = useState<'All' | 'Upcoming' | 'In Progress' | 'Completed'>('All');

  // Subscribe to persisted doctorQueue, patient triageReports, and signed prescriptions when signed in
  useEffect(() => {
    if (!authReady || !uid) {
      setPersistedQueueIds(new Set());
      setSavedPrescriptions([]);
      return;
    }

    const queuePath = `users/${uid}/doctorQueue`;
    const queueQuery = query(
      collection(db, 'users', uid, 'doctorQueue'),
      where('userId', '==', uid),
      limit(30)
    );
    const unsubQueue = onSnapshot(
      queueQuery,
      (snapshot) => {
        const persistedMap = new Map<string, DoctorQueueItem>();
        const idSet = new Set<string>();
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          idSet.add(docSnap.id);
          const sev = d.severity === 'RED' || d.severity === 'YELLOW' || d.severity === 'GREEN' ? d.severity : 'GREEN';
          const st = d.status === 'Upcoming' || d.status === 'In Progress' || d.status === 'Completed' ? d.status : 'Upcoming';
          persistedMap.set(docSnap.id, {
            id: docSnap.id,
            patientName: String(d.patientName || 'Patient'),
            age: typeof d.age === 'number' ? d.age : 30,
            gender: String(d.gender || 'Male'),
            abhaId: String(d.abhaId || ''),
            symptoms: Array.isArray(d.symptoms) ? d.symptoms.map(String) : [],
            severity: sev,
            timeInQueue: 'Cloud Synced',
            vitals: { spO2: sev === 'RED' ? 92 : 98, bp: sev === 'RED' ? '152/96' : '120/80', heartRate: sev === 'RED' ? 108 : 76, temp: '98.6°F' },
            aiFlag: String(d.aiFlag || ''),
            status: st,
          });
        });
        setPersistedQueueIds(idSet);
        setQueue((prev) => {
          const baseIds = new Set(mockDoctorQueue.map((m) => m.id));
          const updatedBase = prev
            .filter((item) => baseIds.has(item.id) || persistedMap.has(item.id) || item.id.startsWith('TR-'))
            .map((item) => (persistedMap.has(item.id) ? { ...item, status: persistedMap.get(item.id)!.status } : item));
          persistedMap.forEach((pItem, pId) => {
            if (!updatedBase.some((u) => u.id === pId)) {
              updatedBase.unshift(pItem);
            }
          });
          return updatedBase;
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, queuePath);
      }
    );

    const triagePath = `users/${uid}/triageReports`;
    const triageQuery = query(
      collection(db, 'users', uid, 'triageReports'),
      where('userId', '==', uid),
      limit(15)
    );
    const unsubTriage = onSnapshot(
      triageQuery,
      (snapshot) => {
        const triageEntries: DoctorQueueItem[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const sev = d.severity === 'RED' || d.severity === 'YELLOW' || d.severity === 'GREEN' ? d.severity : 'YELLOW';
          triageEntries.push({
            id: `TR-${docSnap.id}`,
            patientName: user?.full_name || 'Patient Triage',
            age: user?.age ?? 29,
            gender: user?.gender || 'Male',
            abhaId: user?.abha_id || '91-4832-1092-4810',
            symptoms: Array.isArray(d.symptoms) && d.symptoms.length > 0 ? d.symptoms.map(String) : ['AI Triage Intake'],
            severity: sev,
            timeInQueue: 'AI Triage Live',
            vitals: { spO2: sev === 'RED' ? 91 : 97, bp: sev === 'RED' ? '156/94' : '122/80', heartRate: sev === 'RED' ? 110 : 80, temp: '99.1°F' },
            aiFlag: String(d.summary || 'Synced from Patient AI Triage'),
            status: 'Upcoming',
          });
        });
        if (triageEntries.length > 0) {
          setQueue((prev) => {
            const withoutOldTriage = prev.filter((item) => !item.id.startsWith('TR-'));
            const merged = [...triageEntries, ...withoutOldTriage];
            return merged;
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, triagePath);
      }
    );

    const rxPath = `users/${uid}/prescriptions`;
    const rxQuery = query(
      collection(db, 'users', uid, 'prescriptions'),
      where('userId', '==', uid),
      limit(15)
    );
    const unsubRx = onSnapshot(
      rxQuery,
      (snapshot) => {
        const list: { item: SavedPrescriptionSummary; ms: number }[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const ts = d.createdAt && typeof d.createdAt.toMillis === 'function' ? d.createdAt.toMillis() : 0;
          const dateLabel = d.createdAt && typeof d.createdAt.toDate === 'function'
            ? d.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : 'Synced';
          list.push({
            ms: ts,
            item: {
              id: docSnap.id,
              patientName: String(d.patientName || ''),
              abhaId: String(d.abhaId || ''),
              medicinesSummary: Array.isArray(d.medicinesSummary) ? d.medicinesSummary.map(String) : [],
              routeToPharmacy: Boolean(d.routeToPharmacy),
              signatureHash: String(d.signatureHash || 'DS-88401-SIG'),
              createdAtLabel: dateLabel,
            },
          });
        });
        list.sort((a, b) => b.ms - a.ms);
        setSavedPrescriptions(list.map((entry) => entry.item));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, rxPath);
      }
    );

    return () => {
      unsubQueue();
      unsubTriage();
      unsubRx();
    };
  }, [authReady, uid, user?.full_name, user?.age, user?.gender, user?.abha_id]);

  // Handle status update
  const handleUpdateStatus = async (id: string, newStatus: 'Upcoming' | 'In Progress' | 'Completed') => {
    const targetItem = queue.find((item) => item.id === id);
    setQueue(prevQueue => prevQueue.map(item => item.id === id ? { ...item, status: newStatus } : item));
    if (selectedPatient.id === id) {
      setSelectedPatient(prev => ({ ...prev, status: newStatus }));
    }

    if (authReady && uid && targetItem) {
      const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || 'DQ-ITEM';
      const entryPath = `users/${uid}/doctorQueue/${safeId}`;
      const entryRef = doc(db, 'users', uid, 'doctorQueue', safeId);
      try {
        if (persistedQueueIds.has(safeId)) {
          await updateDoc(entryRef, {
            status: newStatus,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(entryRef, {
            userId: uid,
            patientName: clampStr(targetItem.patientName, 100, 'Patient'),
            age: Number.isFinite(targetItem.age) ? Math.max(0, Math.min(150, Math.round(targetItem.age))) : 30,
            gender: clampStr(targetItem.gender, 32, 'Male'),
            abhaId: clampStr(targetItem.abhaId, 40),
            symptoms: clampStrList(targetItem.symptoms, 20, 80),
            severity: targetItem.severity,
            status: newStatus,
            aiFlag: clampStr(targetItem.aiFlag, 300),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          persistedQueueIds.has(safeId) ? OperationType.UPDATE : OperationType.CREATE,
          entryPath
        );
      }
    }
  };

  // Selected Decision Option in Matrix: 'prescription' or 'escalate'
  const [decisionMode, setDecisionMode] = useState<'prescription' | 'escalate'>('prescription');

  // Pharmacy Routing Toggle (Auto-checked by default)
  const [routeToPharmacy, setRouteToPharmacy] = useState<boolean>(true);

  // Prescription Form State
  const [prescribedDrugs, setPrescribedDrugs] = useState<Array<{ name: string; dosage: string; duration: string; frequency: string }>>([
    { name: 'Aspirin 300mg (Chewable)', dosage: '300mg', duration: '1 day', frequency: 'Immediate STAT dose' },
    { name: 'Atorvastatin 20mg', dosage: '20mg', duration: '7 days', frequency: 'Once daily at bedtime' }
  ]);
  const [newDrugName, setNewDrugName] = useState('');
  const [newDosage, setNewDosage] = useState('500mg');
  const [newDuration, setNewDuration] = useState('5 days');
  const [newFrequency, setNewFrequency] = useState('Twice daily');

  // Submission Status Banners
  const [prescriptionSuccess, setPrescriptionSuccess] = useState(false);
  const [escalationSuccess, setEscalationSuccess] = useState(false);

  // Add drug handler
  const handleAddDrug = () => {
    if (!newDrugName.trim()) return;
    setPrescribedDrugs((prev) => [
      ...prev,
      { name: newDrugName.trim(), dosage: newDosage, duration: newDuration, frequency: newFrequency }
    ]);
    setNewDrugName('');
  };

  // Remove drug handler
  const handleRemoveDrug = (index: number) => {
    setPrescribedDrugs((prev) => prev.filter((_, i) => i !== index));
  };

  // Handle Digital Prescription Sign & Issue
  const handleIssuePrescription = async () => {
    if (prescribedDrugs.length === 0 || isIssuingRx) return;
    setIsIssuingRx(true);
    try {
      if (authReady && uid) {
        const medicinesSummary = clampStrList(
          prescribedDrugs.map((d) => `${d.name} (${d.dosage} • ${d.frequency} • ${d.duration})`),
          20,
          120
        );
        const batch = writeBatch(db);
        const rxRef = doc(collection(db, 'users', uid, 'prescriptions'));
        batch.set(rxRef, {
          userId: uid,
          patientName: clampStr(selectedPatient.patientName, 100, 'Patient'),
          abhaId: clampStr(selectedPatient.abhaId, 40),
          doctorName: 'Dr. Aniruddh K.',
          doctorRegNo: 'MC-88401',
          signatureHash: 'DS-88401-SIG',
          medicinesSummary,
          routeToPharmacy,
          createdAt: serverTimestamp(),
        });

        if (routeToPharmacy) {
          const orderRef = doc(collection(db, 'users', uid, 'pharmacyOrders'));
          batch.set(orderRef, {
            userId: uid,
            orderCode: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
            patientName: clampStr(selectedPatient.patientName, 100, 'Patient'),
            deliveryAddress: 'ABHA Verified Address • Express Medical Corridor',
            items: medicinesSummary,
            status: 'Received',
            etaMinutes: 14,
            riderName: 'Apollo Dark Hub Rider #14',
            riderPhone: '+91 98111 22334',
            temperatureControlled: true,
            sourceRole: 'doctor',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
      }
      setPrescriptionSuccess(true);
      setTimeout(() => {
        setPrescriptionSuccess(false);
      }, 5000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/prescriptions`);
    } finally {
      setIsIssuingRx(false);
    }
  };

  // Handle Emergency Escalation Referral
  const handleEscalateReferral = () => {
    setEscalationSuccess(true);
    if (onTriggerSOS) {
      onTriggerSOS();
    }
    setTimeout(() => {
      setEscalationSuccess(false);
    }, 6000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xl text-slate-900">
      
      {/* 1. TOP HEADER & DOCTOR CREDENTIALS */}
      <div className="bg-[#0F172A] px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#0284C7] flex items-center justify-center text-white shadow-md shrink-0">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-base sm:text-lg text-white">
                Doctor Admin Portal: Dr. Aniruddh K.
              </h3>
              <span className="bg-[#0284C7]/20 text-[#0284C7] border border-[#0284C7]/40 text-xs px-2.5 py-0.5 rounded-full font-bold">
                Chief Emergency Physician • Reg #MC-88401
              </span>
            </div>
            <p className="text-xs text-slate-300 flex items-center gap-2 mt-0.5">
              <span>24/7 Teleconsultation Sync</span>
              <span>•</span>
              <span className="text-[#0D9488] font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#0D9488] animate-pulse"></span>
                Doctor-in-the-Loop Active
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="bg-slate-800 border border-slate-700 text-slate-300 text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#0D9488]" /> {queue.length} Patients in Queue
          </span>
          {authReady && uid ? (
            <span className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5" /> Cloud Synced
            </span>
          ) : (
            <button
              onClick={openAuthModal}
              className="bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-colors"
            >
              <Cloud className="w-3.5 h-3.5" /> Sign In to Sync
            </button>
          )}
        </div>
      </div>

      {/* 2. MAIN PORTAL BODY GRID */}
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SIDEBAR: ACTIVE CONSULTATION QUEUE (4 Cols) */}
        <div className="lg:col-span-4 bg-slate-50/80 p-4 rounded-2xl border border-slate-200 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <h4 className="font-extrabold text-xs text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#0D9488]" /> Active Consultation Queue
            </h4>
            <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono">
              Live Triage
            </span>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
            {['All', 'Upcoming', 'In Progress', 'Completed'].map(f => (
              <button
                key={f}
                onClick={() => setQueueFilter(f as any)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-colors ${
                  queueFilter === f 
                    ? 'bg-slate-200 text-slate-900' 
                    : 'bg-white text-slate-500 hover:bg-slate-100'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Queue Patient Cards List */}
          <div className="flex-1 space-y-2.5 overflow-y-auto pr-2 pb-2 custom-scrollbar">
            {queue.filter(item => queueFilter === 'All' || item.status === queueFilter).length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-xs font-medium">No patients found.</div>
            ) : (
              queue.filter(item => queueFilter === 'All' || item.status === queueFilter).map((item) => {
                const isSelected = selectedPatient.id === item.id;
                const isRed = item.severity === 'RED';

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedPatient(item)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? 'bg-white border-[#0D9488] border-2 shadow-lg ring-1 ring-cyan-500/20'
                      : item.status === 'Completed'
                        ? 'bg-white/40 border-slate-200 hover:border-slate-200 opacity-70 hover:opacity-100 hover:bg-white/60'
                        : 'bg-white/60 border-slate-200 hover:border-slate-200 hover:bg-white/80'
                  }`}
                >
                  {/* Urgency Badge Header */}
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[11px] font-black px-2.5 py-0.5 rounded-md uppercase tracking-wide flex items-center gap-1 ${
                        isRed
                          ? 'bg-[#FF5630] text-slate-900 shadow-sm animate-pulse'
                          : 'bg-emerald-600 text-slate-900 font-bold'
                      }`}
                    >
                      {isRed ? '[URGENT - RED]' : '[NORMAL - GREEN]'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono font-semibold">
                      {item.timeInQueue}
                    </span>
                  </div>

                  {/* Patient Name & Demographics */}
                  <div className="font-bold text-sm text-slate-900 mb-1 flex items-center justify-between">
                    <span>{item.patientName} ({item.age}y/{item.gender[0]})</span>
                  </div>

                  {/* Symptoms Tags */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {item.symptoms.map((sym, idx) => (
                      <span
                        key={idx}
                        className="bg-slate-50 border border-slate-200 text-slate-600 text-[10px] px-2 py-0.5 rounded font-medium"
                      >
                        {sym}
                      </span>
                    ))}
                  </div>

                  {/* Quick Vitals Snapshot */}
                  <div className="text-[10px] text-slate-500 flex items-center gap-3 pt-1 border-t border-slate-200/80 mb-2">
                    <span>SpO2: <strong className={item.vitals.spO2 < 93 ? 'text-[#FF5630]' : 'text-[#0D9488]'}>{item.vitals.spO2}%</strong></span>
                    <span>BP: <strong className="text-slate-200">{item.vitals.bp}</strong></span>
                    <span>HR: <strong className="text-amber-600">{item.vitals.heartRate} bpm</strong></span>
                  </div>

                  {/* Status Toggle Quick Actions */}
                  <div className="flex items-center gap-1 mt-3 bg-slate-50/50 p-1 rounded-lg border border-slate-200/60">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleUpdateStatus(item.id, 'Upcoming'); }}
                      className={`flex-1 py-1 px-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${item.status === 'Upcoming' ? 'bg-slate-200 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-600 hover:bg-white'}`}
                    >
                      Upcoming
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleUpdateStatus(item.id, 'In Progress'); }}
                      className={`flex-1 py-1 px-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${item.status === 'In Progress' ? 'bg-[#0D9488] text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-600 hover:bg-white'}`}
                    >
                      Active
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleUpdateStatus(item.id, 'Completed'); }}
                      className={`flex-1 py-1 px-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${item.status === 'Completed' ? 'bg-emerald-600 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-600 hover:bg-white'}`}
                    >
                      Done
                    </button>
                  </div>
                </div>
              );
            })
            )}
          </div>
        </div>

        {/* MAIN INSPECTION PANEL & DECISION MATRIX (8 Cols) */}
        <div className="lg:col-span-8 space-y-5">
          
          {/* DISCLAIMER BANNER */}
          <div className="bg-amber-500/10 border-2 border-amber-500/40 p-3.5 rounded-2xl flex items-center justify-between gap-3 text-amber-200 text-xs shadow-sm">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 animate-bounce" />
              <div>
                <span className="font-extrabold uppercase tracking-wider block text-amber-700 text-[11px]">
                  AI TRIAGE ASSISTANT SUMMARY - DOCTOR SIGN-OFF REQUIRED
                </span>
                <p className="text-[11px] text-amber-100/90 leading-tight">
                  Clinical AI recommendations are diagnostic aids. The attending physician must independently review vitals and issue formal authorization.
                </p>
              </div>
            </div>
            <span className="bg-amber-500/20 text-amber-700 border border-amber-500/30 text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0">
              Protocol #NABH-2026
            </span>
          </div>

          {/* MAIN INSPECTION PANEL: AI-GENERATED CLINICAL SUMMARY */}
          <div className="bg-slate-50/90 p-5 rounded-2xl border border-slate-200 space-y-4">
            
            {/* Patient Header Details */}
            <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-200 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-extrabold text-slate-900">
                    {selectedPatient.patientName}
                  </h3>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded ${
                    selectedPatient.severity === 'RED' ? 'bg-[#FF5630] text-slate-900' : 'bg-emerald-600 text-slate-900'
                  }`}>
                    {selectedPatient.severity === 'RED' ? 'RED CRITICAL' : 'GREEN ROUTINE'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Age: <strong className="text-slate-900">{selectedPatient.age} yrs</strong> • Gender: <strong className="text-slate-900">{selectedPatient.gender}</strong> • ABHA ID: <strong className="font-mono text-[#0D9488]">{selectedPatient.abhaId}</strong>
                </p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-right text-xs">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Triage Status</span>
                <span className={`font-bold flex items-center justify-end gap-1 ${
                  selectedPatient.status === 'Completed' ? 'text-[#0D9488]' :
                  selectedPatient.status === 'In Progress' ? 'text-[#0D9488]' : 'text-slate-600'
                }`}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> {selectedPatient.status || 'Upcoming'}
                </span>
              </div>
            </div>

            {/* Structured Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              {/* Card 1: Primary Complaint & Duration */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 shadow-sm">
                <span className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wider block">
                  S - Subjective
                </span>
                <p className="font-bold text-slate-900 text-sm">
                  {selectedPatient.symptoms.join(' • ')}
                </p>
                <div className="text-slate-600 text-[11px] pt-1 border-t border-slate-200">
                  <span>Duration: </span>
                  <strong className="text-slate-900">
                    {selectedPatient.severity === 'RED' ? 'Acute Onset (< 15 mins)' : 'Presenting 2 days'}
                  </strong>
                </div>
              </div>

              {/* Card 2: Allergic History & Safety Flag */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 shadow-sm">
                <span className="text-[10px] font-bold text-[#0284C7] uppercase tracking-wider block">
                  A - Assessment & EHR Flags
                </span>
                <p className="font-bold text-amber-600 text-xs">
                  {selectedPatient.patientName === 'Rahul Sharma' ? '⚠️ Penicillin Allergy Flagged in ABHA Vault' : 'No Known Drug Allergies (NKDA)'}
                </p>
                <div className="text-slate-600 text-[11px] pt-1 border-t border-slate-200">
                  <span>AI Safety Assessment: </span>
                  <strong className="text-slate-700">{selectedPatient.aiFlag || 'Routine Intake Approved'}</strong>
                </div>
              </div>

            </div>

            {/* Vitals Baseline Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 shadow-sm">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                O - Objective (Continuous Wearable Sync)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">SpO2 Level</span>
                  <strong className={`text-base font-black ${selectedPatient.vitals.spO2 < 93 ? 'text-[#E11D48] animate-pulse' : 'text-[#0D9488]'}`}>
                    {selectedPatient.vitals.spO2}%
                  </strong>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Blood Pressure</span>
                  <strong className="text-base font-black text-slate-900">{selectedPatient.vitals.bp}</strong>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Heart Rate</span>
                  <strong className="text-base font-black text-amber-600">{selectedPatient.vitals.heartRate} BPM</strong>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Body Temp</span>
                  <strong className="text-base font-black text-[#0284C7]">{selectedPatient.vitals.temp}</strong>
                </div>
              </div>
            </div>

          </div>

          {/* ONE-CLICK DECISION MATRIX */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 shadow-sm">
            
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h4 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0D9488]" /> P - Plan (Decision Matrix)
              </h4>
              <span className="text-xs text-slate-500 font-medium">Select Clinical Pathway:</span>
            </div>

            {/* Option Matrix Toggle Tabs */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setDecisionMode('prescription')}
                className={`p-3.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  decisionMode === 'prescription'
                    ? 'bg-[#0052CC] border-blue-400 text-slate-900 shadow-lg ring-2 ring-blue-500/20'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                }`}
              >
                <FileText className="w-4 h-4" /> Option A: Sign-Off & Prescribe
              </button>

              <button
                onClick={() => setDecisionMode('escalate')}
                className={`p-3.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  decisionMode === 'escalate'
                    ? 'bg-[#FF5630] border-red-400 text-slate-900 shadow-lg ring-2 ring-red-500/20 animate-pulse'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                }`}
              >
                <ShieldAlert className="w-4 h-4" /> Option B: Escalate to Emergency Referral
              </button>
            </div>

            {/* OPTION A: DIGITAL PRESCRIPTION FORM */}
            {decisionMode === 'prescription' && (
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-4 text-xs">
                
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900 text-xs">Prescription Medications:</span>
                  <span className="text-[10px] text-[#0D9488] font-mono font-semibold">Patient: {selectedPatient.patientName}</span>
                </div>

                {/* Drug Items List */}
                <div className="space-y-2">
                  {prescribedDrugs.map((drug, index) => (
                    <div key={index} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-900">{drug.name}</span>
                        <span className="text-slate-500 ml-2">({drug.dosage} • {drug.frequency} • {drug.duration})</span>
                      </div>
                      <button onClick={() => handleRemoveDrug(index)} className="text-[#FF5630] hover:text-red-400 p-1">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Drug Line Input */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200">
                  <input
                    type="text"
                    placeholder="Medicine Name (e.g. Paracetamol)..."
                    value={newDrugName}
                    onChange={(e) => setNewDrugName(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0052CC]"
                  />
                  <input
                    type="text"
                    placeholder="Dosage (500mg)"
                    value={newDosage}
                    onChange={(e) => setNewDosage(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0052CC]"
                  />
                  <input
                    type="text"
                    placeholder="Duration (5 days)"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0052CC]"
                  />
                  <button
                    onClick={handleAddDrug}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Drug
                  </button>
                </div>

                {/* PHARMACY ROUTING TOGGLE (Requirement #4) */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={routeToPharmacy}
                      onChange={(e) => setRouteToPharmacy(e.target.checked)}
                      className="w-4 h-4 accent-[#0052CC] rounded border-slate-200 focus:ring-0 cursor-pointer"
                    />
                    <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-[#0D9488]" />
                      Route prescription to nearest local partner pharmacy for 15-min delivery
                    </span>
                  </label>
                  <span className="text-[10px] text-[#0D9488] font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 shrink-0">
                    Apollo Dark Hub (1.2 km)
                  </span>
                </div>

                {/* Digital Signature & Submission Button */}
                <div className="pt-2 flex flex-wrap justify-between items-center gap-3">
                  <div className="text-[11px] text-slate-500">
                    <span>Digital Signature: </span>
                    <strong className="text-slate-200 font-mono">Dr. Aniruddh K. (#MC-88401 • Hash DS-88401-SIG)</strong>
                  </div>

                  <button
                    onClick={handleIssuePrescription}
                    disabled={isIssuingRx || prescribedDrugs.length === 0}
                    className="bg-gradient-to-r from-[#0052CC] to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-extrabold px-5 py-3 rounded-xl text-xs flex items-center gap-2 shadow-xl shadow-blue-500/20 transform hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" /> {isIssuingRx ? 'Signing & Syncing...' : 'Sign-Off & Prescribe'}
                  </button>
                </div>

                {/* Success Banner */}
                {prescriptionSuccess && (
                  <div className="bg-emerald-500/15 border border-emerald-500/40 p-3 rounded-xl text-emerald-800 font-bold text-xs flex items-center gap-2 animate-fadeIn">
                    <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
                    <span>
                      Signed-Off{authReady && uid ? ' & Saved to Cloud Firestore' : ''}!{' '}
                      {routeToPharmacy
                        ? `Routed to Pharmacy Dispatch for 15-min delivery to ${selectedPatient.patientName}.`
                        : `Saved for ${selectedPatient.patientName}.`}
                    </span>
                  </div>
                )}

                {/* Persisted Cloud E-Prescriptions */}
                {savedPrescriptions.length > 0 && (
                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Cloud className="w-3.5 h-3.5 text-[#0284C7]" /> Signed E-Prescriptions (Cloud Vault)
                    </span>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {savedPrescriptions.slice(0, 5).map((rx) => (
                        <div key={rx.id} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div>
                            <strong className="text-slate-900">{rx.patientName}</strong>
                            <span className="text-slate-500 ml-1.5">({rx.medicinesSummary.length} meds • {rx.createdAtLabel})</span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-[#0D9488] border border-emerald-500/30">
                            {rx.routeToPharmacy ? 'Routed to Pharmacy' : 'Signed'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* OPTION B: EMERGENCY REFERRAL & SOS */}
            {decisionMode === 'escalate' && (
              <div className="bg-white p-4 rounded-xl border border-red-500/30 space-y-4 text-xs">
                
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[#FF5630] text-xs flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" /> Emergency Referral & Immediate Bed Reservation
                  </span>
                  <span className="text-[10px] bg-red-500/20 text-red-300 px-2 py-0.5 rounded font-bold">
                    Gold-Hour Protocol
                  </span>
                </div>

                {/* Nearby Available ER Beds Table/List */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">
                    Nearby Partner Hospitals & Live Bed Slots:
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-50 p-3 rounded-lg border border-emerald-500/30 space-y-1">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>AIIMS Hospital ER</span>
                        <span className="text-[10px] text-[#0D9488] font-bold">1.8 km</span>
                      </div>
                      <p className="text-[11px] text-slate-500">Bed #03 (ICU Trauma Bay) • Reserved</p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>Max Care Super Specialty</span>
                        <span className="text-[10px] text-slate-500 font-bold">2.4 km</span>
                      </div>
                      <p className="text-[11px] text-slate-500">Cardiac ICU Bed #02 • Available</p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                      <div className="font-bold text-slate-900 flex items-center justify-between">
                        <span>Fortis Emergency Care</span>
                        <span className="text-[10px] text-slate-500 font-bold">3.1 km</span>
                      </div>
                      <p className="text-[11px] text-slate-500">ER Trauma Bay 01 • Available</p>
                    </div>
                  </div>
                </div>

                {/* Action Trigger Button */}
                <div className="pt-2 flex justify-between items-center">
                  <span className="text-[11px] text-slate-500">
                    Auto-alerts National Emergency Ambulance Dispatcher (108)
                  </span>

                  <button
                    onClick={handleEscalateReferral}
                    className="bg-[#FF5630] hover:bg-red-600 text-slate-900 font-extrabold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-red-600/30 uppercase tracking-wide animate-pulse"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Escalate to Emergency Referral
                  </button>
                </div>

                {/* Success Banner */}
                {escalationSuccess && (
                  <div className="bg-[#FF5630]/20 border border-[#FF5630] p-3.5 rounded-xl text-slate-900 font-bold text-xs space-y-1 animate-fadeIn">
                    <div className="flex items-center gap-2 text-red-200">
                      <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
                      <span>SOS Emergency Referral Triggered for {selectedPatient.patientName}!</span>
                    </div>
                    <p className="text-[11px] font-normal text-slate-200">
                      ALS Ambulance dispatch alert sent, ER Bed #03 at AIIMS Hospital pre-reserved, and hospital ER reception notified for zero-paperwork arrival.
                    </p>
                  </div>
                )}

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
