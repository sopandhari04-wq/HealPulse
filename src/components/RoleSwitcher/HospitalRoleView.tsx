import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, QrCode, BedDouble, Database, CheckCircle2, ShieldAlert, 
  RefreshCw, Activity, Filter, Lock, MapPin, Truck, PhoneCall, CreditCard, 
  Sparkles, Clock, HeartPulse, AlertTriangle, FileText, Shield, UserCheck, 
  Camera, Zap, ArrowRight, ChevronRight, Eye, Radio, Check, Cloud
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
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, clampStr } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { mockHospitalBeds, mockInitialPatient } from '../../data/mockEcosystemData';
import { HospitalBed } from '../../types';

interface CloudAdmissionRecord {
  docId: string;
  bookingId: string;
  bedId: string;
  bedNumber: string;
  department: HospitalBed['department'];
  patientName: string;
  insurancePolicy: string;
  preAuthAmount: string;
  status: 'reserved' | 'occupied' | 'discharged';
}

export const HospitalRoleView: React.FC = () => {
  const { user, authReady, openAuthModal } = useAuth();
  const uid = user?.id;

  // Main module view switcher: 'sos_radar' | 'qr_scanner' | 'bed_admission'
  const [activeModule, setActiveModule] = useState<'sos_radar' | 'qr_scanner' | 'bed_admission'>('sos_radar');

  // Module 1: QR Scanner State
  const [isScanning, setIsScanning] = useState(false);
  const [qrScanned, setQrScanned] = useState(true); // Default to scanned so user sees EHR profile immediately or can re-scan

  // Module 2: SOS Radar State
  const [etaMinutes] = useState(6);

  // Module 3: Bed & Admission State
  const [totalBeds] = useState(50);
  const [admissionDepartmentFilter, setAdmissionDepartmentFilter] = useState<'All' | 'ICU' | 'Emergency ER' | 'General Ward'>('All');
  const [cloudAdmissions, setCloudAdmissions] = useState<CloudAdmissionRecord[]>([]);
  const [localAdmittedBeds, setLocalAdmittedBeds] = useState<Record<string, { status: 'reserved' | 'occupied'; patientName: string }>>({});
  const [isAdmitting, setIsAdmitting] = useState(false);

  // Instant Admission Modal / Success State
  const [admissionSuccess, setAdmissionSuccess] = useState<null | {
    bookingId: string;
    bedNumber: string;
    patientName: string;
    insurancePolicy: string;
    preAuthAmount: string;
    timestamp: string;
  }>(null);

  useEffect(() => {
    if (!authReady || !uid) {
      setCloudAdmissions([]);
      return;
    }
    const admissionsPath = `users/${uid}/hospitalAdmissions`;
    const q = query(
      collection(db, 'users', uid, 'hospitalAdmissions'),
      where('userId', '==', uid),
      limit(30)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: { item: CloudAdmissionRecord; ms: number }[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const st = d.status === 'reserved' || d.status === 'occupied' || d.status === 'discharged' ? d.status : 'occupied';
          const dept =
            d.department === 'ICU' ||
            d.department === 'Ventilator' ||
            d.department === 'Emergency ER' ||
            d.department === 'General Ward' ||
            d.department === 'Pediatric ICU'
              ? d.department
              : 'ICU';
          const ms = d.createdAt && typeof d.createdAt.toMillis === 'function' ? d.createdAt.toMillis() : 0;
          list.push({
            ms,
            item: {
              docId: docSnap.id,
              bookingId: String(d.bookingId || ''),
              bedId: String(d.bedId || ''),
              bedNumber: String(d.bedNumber || ''),
              department: dept,
              patientName: String(d.patientName || ''),
              insurancePolicy: String(d.insurancePolicy || ''),
              preAuthAmount: String(d.preAuthAmount || ''),
              status: st,
            },
          });
        });
        list.sort((a, b) => b.ms - a.ms);
        setCloudAdmissions(list.map((entry) => entry.item));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, admissionsPath);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  const activeAdmissionsByBedId = useMemo(() => {
    const map = new Map<string, CloudAdmissionRecord>();
    cloudAdmissions.forEach((adm) => {
      if (adm.status !== 'discharged' && !map.has(adm.bedId)) {
        map.set(adm.bedId, adm);
      }
    });
    return map;
  }, [cloudAdmissions]);

  const beds = useMemo(() => {
    return mockHospitalBeds.map((bed) => {
      const cloudAdm = activeAdmissionsByBedId.get(bed.id);
      if (cloudAdm) {
        return {
          ...bed,
          status: cloudAdm.status,
          assignedPatient: `${cloudAdm.patientName} (${cloudAdm.bookingId})`,
          cloudDocId: cloudAdm.docId,
        };
      }
      const localAdm = localAdmittedBeds[bed.id];
      if (localAdm) {
        return {
          ...bed,
          status: localAdm.status,
          assignedPatient: localAdm.patientName,
          cloudDocId: undefined,
        };
      }
      return { ...bed, cloudDocId: undefined };
    });
  }, [activeAdmissionsByBedId, localAdmittedBeds]);

  const icuOccupiedAdditions = beds.filter(
    (b) => b.department === 'ICU' && b.status !== 'available' && mockHospitalBeds.find((m) => m.id === b.id)?.status === 'available'
  ).length;
  const generalOccupiedAdditions = beds.filter(
    (b) => b.department === 'General Ward' && b.status !== 'available' && mockHospitalBeds.find((m) => m.id === b.id)?.status === 'available'
  ).length;
  const icuAvailable = Math.max(0, 4 - icuOccupiedAdditions);
  const generalAvailable = Math.max(0, 12 - generalOccupiedAdditions);

  // Simulate QR Scan Handler
  const handleSimulateQRScan = () => {
    setIsScanning(true);
    setQrScanned(false);
    setTimeout(() => {
      setIsScanning(false);
      setQrScanned(true);
    }, 1200);
  };

  // One-Click Instant Admission Handler
  const handleInstantAdmission = async (bedNumber?: string, dept?: string) => {
    if (isAdmitting) return;
    setIsAdmitting(true);
    const selectedBed = bedNumber || 'ICU Bed 04';
    const matchedBed = mockHospitalBeds.find((b) => b.bedNumber === selectedBed);
    const bedId = matchedBed?.id || 'B-ICU-04';
    const resolvedDept: HospitalBed['department'] =
      matchedBed?.department ||
      (dept === 'General Ward' || dept === 'Emergency ER' || dept === 'Ventilator' || dept === 'Pediatric ICU'
        ? dept
        : 'ICU');
    const bookingId = `BED-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const activePatientName = user?.full_name
      ? `${user.full_name} (ABHA #${user.abha_id || '91-4832-1092-4810'})`
      : 'Rahul Sharma (ABHA #91-4832-1092-4810)';
    const insurancePolicy = 'Star Health Premier #SH-88301-A';
    const preAuthAmount = '$10,000 (Auto Pre-Authorized)';
    const nextStatus: 'reserved' | 'occupied' = selectedBed === 'ICU Bed 03' ? 'reserved' : 'occupied';

    try {
      if (authReady && uid) {
        const admRef = doc(collection(db, 'users', uid, 'hospitalAdmissions'));
        const admPath = `users/${uid}/hospitalAdmissions/${admRef.id}`;
        await setDoc(admRef, {
          userId: uid,
          bookingId: clampStr(bookingId, 40),
          bedId: clampStr(bedId, 40),
          bedNumber: clampStr(selectedBed, 80),
          department: resolvedDept,
          patientName: clampStr(activePatientName, 120),
          insurancePolicy: clampStr(insurancePolicy, 120),
          preAuthAmount: clampStr(preAuthAmount, 80),
          status: nextStatus,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, admPath));
      } else {
        setLocalAdmittedBeds((prev) => ({
          ...prev,
          [bedId]: { status: nextStatus, patientName: activePatientName },
        }));
      }

      setAdmissionSuccess({
        bookingId,
        bedNumber: selectedBed,
        patientName: activePatientName,
        insurancePolicy,
        preAuthAmount,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      });
    } finally {
      setIsAdmitting(false);
    }
  };

  const handleReleaseCloudBed = async (docId: string) => {
    if (!authReady || !uid || !docId) return;
    const admPath = `users/${uid}/hospitalAdmissions/${docId}`;
    try {
      await updateDoc(doc(db, 'users', uid, 'hospitalAdmissions', docId), {
        status: 'discharged',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, admPath);
    }
  };

  return (
    <div className="bg-[#0F172A] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl text-slate-100">
      
      {/* PORTAL TOP HEADER BAR */}
      <div className="bg-slate-900 px-4 sm:px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#0284C7] flex items-center justify-center text-white shadow-md shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-base sm:text-lg text-white">
                Hospital Emergency Desk & QR Scan Portal
              </h3>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                City Level-1 Trauma Center • Live Sync
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-2 flex-wrap">
              <span>HealPulse 24/7 Command Console • ABHA EHR Interoperable Gateway</span>
              {authReady && uid ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <Cloud className="w-3 h-3" /> Cloud Beds Synced
                </span>
              ) : (
                <button
                  onClick={openAuthModal}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-300 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 px-2 py-0.5 rounded-full transition-colors"
                >
                  <Cloud className="w-3 h-3" /> Sign In to Persist Beds
                </button>
              )}
            </p>
          </div>
        </div>

        {/* MODULE NAVIGATION TABS */}
        <div className="flex bg-slate-950/80 p-1 rounded-xl border border-slate-800 flex-wrap gap-1">
          <button
            onClick={() => setActiveModule('sos_radar')}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all flex items-center gap-2 ${
              activeModule === 'sos_radar'
                ? 'bg-[#E11D48] text-white shadow-lg shadow-[#E11D48]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="w-4 h-4 text-white" /> Live SOS Radar Panel
          </button>

          <button
            onClick={() => setActiveModule('qr_scanner')}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all flex items-center gap-2 ${
              activeModule === 'qr_scanner'
                ? 'bg-[#0D9488] text-white shadow-lg shadow-[#0D9488]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <QrCode className="w-4 h-4" /> QR Code Scanner &amp; EHR
          </button>

          <button
            onClick={() => setActiveModule('bed_admission')}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all flex items-center gap-2 ${
              activeModule === 'bed_admission'
                ? 'bg-[#0284C7] text-white shadow-lg shadow-[#0284C7]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BedDouble className="w-4 h-4" /> Bed Tracker &amp; Admission
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-6">

        {/* =========================================================
            MODULE 1: LIVE EMERGENCY SOS RADAR PANEL
           ========================================================= */}
        {activeModule === 'sos_radar' && (
          <div className="space-y-6">
            
            {/* Live ETA Banner Header */}
            <div className="bg-slate-950 p-4 rounded-2xl border-2 border-[#E11D48]/60 flex flex-wrap items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E11D48] flex items-center justify-center text-white shadow-lg shadow-red-500/40 animate-pulse">
                  <Truck className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black text-[#E11D48] uppercase tracking-wider block">
                    LIVE DISPATCH RADAR TELEMETRY
                  </span>
                  <h4 className="text-lg font-black text-white flex items-center gap-2">
                    Ambulance #KA-01-E-1234 arriving in {etaMinutes} Minutes
                  </h4>
                  <p className="text-xs text-slate-400">
                    Driver: Ramesh Kumar • ALS Critical Care Van #04 • Destination: Emergency ER Bay 01
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Live Speed</span>
                  <span className="text-base font-black text-emerald-400">68 km/h</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Distance</span>
                  <span className="text-base font-black text-amber-400">2.4 km away</span>
                </div>
              </div>
            </div>

            {/* Split View: Radar Map Simulation (Left) & Pre-Arrival Vitals (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Live Radar Map Canvas Simulation */}
              <div className="lg:col-span-7 bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 relative overflow-hidden">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                  <span className="font-extrabold text-xs text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#0D9488]" /> Live GPS Map Simulation
                  </span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                    Green Corridor Active
                  </span>
                </div>

                {/* Simulated Radar Visual Canvas */}
                <div className="h-64 sm:h-72 bg-slate-900 rounded-xl border border-slate-800 relative overflow-hidden flex items-center justify-center">
                  {/* Grid Lines */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-40"></div>

                  {/* Concentric Radar Rings */}
                  <div className="absolute w-60 h-60 rounded-full border border-cyan-500/20"></div>
                  <div className="absolute w-40 h-40 rounded-full border border-cyan-500/30"></div>
                  <div className="absolute w-20 h-20 rounded-full border border-cyan-500/40"></div>

                  {/* Rotating Radar Sweep Line */}
                  <div className="absolute w-32 h-32 origin-bottom-right top-1/2 left-1/2 -translate-x-full -translate-y-full bg-gradient-to-br from-cyan-500/20 to-transparent rounded-tl-full animate-spin [animation-duration:4s]"></div>

                  {/* Hospital Target Marker (Center) */}
                  <div className="absolute z-10 flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/50">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <span className="bg-slate-950 border border-slate-800 text-[10px] text-slate-200 font-extrabold px-2 py-0.5 rounded mt-1 shadow-md">
                      Level-1 Trauma Center
                    </span>
                  </div>

                  {/* Moving Ambulance Marker */}
                  <div className="absolute top-1/4 left-1/4 z-10 flex flex-col items-center animate-bounce">
                    <div className="w-8 h-8 rounded-full bg-[#E11D48] border-2 border-white flex items-center justify-center text-white shadow-lg shadow-red-500/80">
                      <Truck className="w-4 h-4" />
                    </div>
                    <span className="bg-[#E11D48] text-white font-black text-[9px] px-2 py-0.5 rounded mt-1 shadow-md">
                      #KA-01-E-1234 (6m)
                    </span>
                  </div>

                  {/* Route Connecting Line */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    <line x1="28%" y1="28%" x2="50%" y2="50%" stroke="#E11D48" strokeWidth="3" strokeDasharray="6 4" />
                  </svg>
                </div>

                <div className="flex justify-between items-center text-xs text-slate-400 pt-1">
                  <span>Traffic Signal Priority: <strong className="text-emerald-400">Auto Override Active</strong></span>
                  <span>Ambulance Paramedic: <strong className="text-white">Rajesh V. (EMT-I)</strong></span>
                </div>
              </div>

              {/* Right Column: Pre-Arrival AI Triage & Live Vitals */}
              <div className="lg:col-span-5 bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                
                <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                  <span className="font-extrabold text-xs text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <HeartPulse className="w-4 h-4 text-[#E11D48]" /> Live In-Transit Telemetry
                  </span>
                  <span className="text-[10px] bg-red-500/20 text-red-300 border border-red-500/30 px-2 py-0.5 rounded font-bold">
                    CRITICAL ACS
                  </span>
                </div>

                {/* AI Triage Summary Box */}
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-[10px] text-[#0D9488] font-bold uppercase tracking-wider block">
                    AI Triage Pre-Arrival Summary
                  </span>
                  <h5 className="font-extrabold text-sm text-white">
                    High Risk Chest Pain - Probable Acute Coronary Syndrome
                  </h5>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Patient presents with crushing substernal chest pain radiating to left arm. High-flow O2 therapy initiated by EMT. Aspirin 300mg administered in-transit.
                  </p>
                </div>

                {/* Streamed Vitals Cards */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Live Streamed Vitals Baseline
                  </span>

                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">SpO2 Level</span>
                      <strong className="text-lg font-black text-[#E11D48] animate-pulse">91%</strong>
                      <span className="text-[9px] text-slate-400 block mt-0.5">(O2 Therapy On)</span>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Heart Rate</span>
                      <strong className="text-lg font-black text-amber-400">112 BPM</strong>
                      <span className="text-[9px] text-slate-400 block mt-0.5">(Tachycardia)</span>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Blood Pressure</span>
                      <strong className="text-lg font-black text-white">158/98</strong>
                      <span className="text-[9px] text-slate-400 block mt-0.5">(Elevated)</span>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">ECG Baseline</span>
                      <strong className="text-xs font-bold text-red-300 block truncate mt-1">ST Elevation V2-V4</strong>
                    </div>
                  </div>
                </div>

                {/* One-Click ER Pre-Reserve Shortcut */}
                <button
                  onClick={() => handleInstantAdmission('ICU Bed 03', 'ICU')}
                  className="w-full bg-[#E11D48] hover:bg-red-600 text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 uppercase tracking-wide"
                >
                  <ShieldAlert className="w-4 h-4" /> Pre-Reserve ICU Trauma Bed #03 Now
                </button>

              </div>

            </div>

          </div>
        )}


        {/* =========================================================
            MODULE 2: QR CODE SCANNER & PATIENT EHR PROFILE
           ========================================================= */}
        {activeModule === 'qr_scanner' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Camera Viewport Simulation */}
            <div className="lg:col-span-5 bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-3">
                  <span className="font-extrabold text-xs text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Camera className="w-4 h-4 text-[#0D9488]" /> Camera Viewport Scanner
                  </span>
                  <span className="text-[10px] bg-[#0D9488]/20 text-teal-300 border border-[#0D9488]/30 px-2 py-0.5 rounded font-bold">
                    1080p Optical Sensor
                  </span>
                </div>

                {/* Simulated Camera Viewport Frame */}
                <div className="h-64 bg-slate-900 rounded-xl border-2 border-slate-700 relative overflow-hidden flex flex-col items-center justify-center p-4">
                  {/* Viewfinder Target Frame */}
                  <div className="w-44 h-44 border-2 border-[#0D9488] rounded-2xl relative flex items-center justify-center shadow-2xl">
                    <div className="absolute -top-2 -left-2 w-5 h-5 border-t-4 border-l-4 border-[#0D9488]"></div>
                    <div className="absolute -top-2 -right-2 w-5 h-5 border-t-4 border-r-4 border-[#0D9488]"></div>
                    <div className="absolute -bottom-2 -left-2 w-5 h-5 border-b-4 border-l-4 border-[#0D9488]"></div>
                    <div className="absolute -bottom-2 -right-2 w-5 h-5 border-b-4 border-r-4 border-[#0D9488]"></div>

                    {/* Animated Scanning Laser Line */}
                    <div className={`absolute left-0 right-0 h-1 bg-[#0D9488] shadow-[0_0_15px_#0D9488] ${isScanning ? 'animate-bounce' : 'animate-pulse'}`}></div>

                    <QrCode className="w-20 h-20 text-[#0D9488]/50" />
                  </div>

                  <p className="text-[11px] text-slate-400 mt-3 font-mono">
                    {isScanning ? 'Reading Optical ABHA Barcode Matrix...' : 'Align Patient QR Code within lens frame'}
                  </p>
                </div>
              </div>

              {/* Simulate Patient QR Scan Test Button */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleSimulateQRScan}
                  disabled={isScanning}
                  className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#0D9488]/25 transition-all disabled:opacity-50 whitespace-nowrap"
                >
                  {isScanning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" /> Decrypting Patient EHR Matrix...
                    </>
                  ) : (
                    <>
                      <QrCode className="w-4 h-4" /> Simulate Patient QR Scan
                    </>
                  )}
                </button>
                <p className="text-[10px] text-slate-400 text-center">
                  Instantly verifies ABHA Token #91-4832-1092-4810 & fetches interoperable health record vault.
                </p>
              </div>
            </div>

            {/* Right Column: Instant Patient EHR Profile */}
            <div className="lg:col-span-7 bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
              
              <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                <span className="font-extrabold text-xs text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-400" /> Patient EHR Profile (ABHA Vault)
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold">
                  Verified Decrypted
                </span>
              </div>

              {qrScanned ? (
                <div className="space-y-4 text-xs">
                  
                  {/* Patient Primary Header */}
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-wrap justify-between items-start gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-lg font-black text-white">Rahul Sharma</h4>
                        <span className="bg-blue-600/30 text-blue-300 text-[10px] px-2 py-0.5 rounded font-bold border border-blue-500/40">
                          29 yrs / Male
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        ABHA Health ID: <strong className="text-[#0D9488] font-mono">91-4832-1092-4810</strong>
                      </p>
                      
                      {/* Insurance Policy Display */}
                      <div className="mt-3 flex items-center gap-2 bg-emerald-950/40 border border-emerald-500/30 p-2 rounded-lg">
                        <Shield className="w-4 h-4 text-emerald-400" />
                        <div>
                          <p className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">Active Insurance Sync</p>
                          <p className="text-xs text-white">Ayushman Bharat (PM-JAY) • <span className="font-mono text-slate-300">AB-1234-5678</span></p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-right">
                      <span className="text-[10px] text-slate-400 block">Blood Group</span>
                      <strong className="text-base font-black text-red-400">O Positive (O+)</strong>
                    </div>
                  </div>

                  {/* Emergency Contacts & Allergy Warnings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    
                    {/* Emergency Contacts */}
                    <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2">
                      <span className="text-[10px] text-[#0D9488] font-bold uppercase tracking-wider block flex items-center gap-1">
                        <PhoneCall className="w-3.5 h-3.5" /> Emergency Contacts
                      </span>
                      <div className="space-y-1 text-[11px]">
                        <div>
                          <span className="text-slate-400">Primary: </span>
                          <strong className="text-white">Priya Sharma (Spouse)</strong>
                          <p className="text-emerald-400 font-mono font-semibold">+91 98765 43210</p>
                        </div>
                        <div className="pt-1 border-t border-slate-800/80">
                          <span className="text-slate-400">Secondary: </span>
                          <strong className="text-slate-300">Dr. R. K. Kapoor (Family Phys.)</strong>
                          <p className="text-slate-400 font-mono">+91 98111 22334</p>
                        </div>
                      </div>
                    </div>

                    {/* Allergy Warnings */}
                    <div className="bg-slate-900 p-3.5 rounded-xl border border-red-500/40 bg-red-500/5 space-y-2">
                      <span className="text-[10px] text-[#E11D48] font-bold uppercase tracking-wider block flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Allergy Warnings
                      </span>
                      <div className="space-y-1.5 text-[11px]">
                        <div className="bg-red-500/20 text-red-200 border border-red-500/30 p-2 rounded-lg font-bold flex items-center justify-between">
                          <span>⚠️ Penicillin Allergy</span>
                          <span className="text-[9px] bg-red-600 text-white px-1.5 py-0.5 rounded">CRITICAL</span>
                        </div>
                        <div className="bg-amber-500/10 text-amber-200 border border-amber-500/20 p-2 rounded-lg font-medium">
                          <span>Dust Mites & Environmental Pollen</span>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Past Encounters Timeline */}
                  <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Past Medical Encounters (EHR Timeline)
                    </span>

                    <div className="space-y-2">
                      <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-[11px]">
                        <div>
                          <strong className="text-white block">12 Mar 2026 • OPD Consultation</strong>
                          <span className="text-slate-400">Acute Bronchitis • Prescribed Salbutamol (Dr. Verma)</span>
                        </div>
                        <span className="text-[10px] bg-slate-900 text-slate-300 border border-slate-700 px-2 py-0.5 rounded">
                          OPD Record
                        </span>
                      </div>

                      <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-[11px]">
                        <div>
                          <strong className="text-white block">05 Nov 2025 • Cardiac Risk Screening</strong>
                          <span className="text-slate-400">Trop-I Negative • Normal Resting ECG Baseline</span>
                        </div>
                        <span className="text-[10px] bg-slate-900 text-slate-300 border border-slate-700 px-2 py-0.5 rounded">
                          Lab Report
                        </span>
                      </div>

                      <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-[11px]">
                        <div>
                          <strong className="text-white block">18 Aug 2025 • ER Visit</strong>
                          <span className="text-slate-400">Hyperthermia / Heat Exhaustion • Discharged in 4 hrs</span>
                        </div>
                        <span className="text-[10px] bg-slate-900 text-slate-300 border border-slate-700 px-2 py-0.5 rounded">
                          ER Discharge
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="space-y-2">
                    <button
                      onClick={() => handleInstantAdmission('ICU Bed 04', 'ICU')}
                      className="w-full bg-[#0284C7] hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 uppercase"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Push to TPA & Admit Fast-Track
                    </button>
                    <p className="text-center text-[10px] text-slate-400">
                      Auto-submits clinical summary to Ayushman Bharat TPA desk for instant pre-authorization.
                    </p>
                  </div>

                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-slate-400">
                  <QrCode className="w-12 h-12 text-slate-700 mb-2 animate-pulse" />
                  <p className="text-xs">Awaiting QR scan code input. Click 'Simulate Patient QR Scan'.</p>
                </div>
              )}

            </div>

          </div>
        )}


        {/* =========================================================
            MODULE 3: BED AVAILABILITY & ADMISSION MANAGEMENT
           ========================================================= */}
        {activeModule === 'bed_admission' && (
          <div className="space-y-6">
            
            {/* Quick Toggle Dashboard Header Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Total Beds */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                    TOTAL MONITORED BEDS
                  </span>
                  <span className="text-2xl font-black text-white">{totalBeds} Units</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <BedDouble className="w-5 h-5" />
                </div>
              </div>

              {/* ICU Beds Available */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider block">
                    ICU BEDS AVAILABLE
                  </span>
                  <span className="text-2xl font-black text-emerald-400">{icuAvailable} Beds</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
                  <Activity className="w-5 h-5" />
                </div>
              </div>

              {/* General Ward Available */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                    GENERAL WARD AVAILABLE
                  </span>
                  <span className="text-2xl font-black text-sky-400 tabular-nums">{generalAvailable} Beds</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#0284C7]/20 border border-[#0284C7]/30 flex items-center justify-center text-sky-400">
                  <Building2 className="w-5 h-5" />
                </div>
              </div>

            </div>

            {/* Department Filter Bar & One-Click Admission Header */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-4">
              
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h4 className="font-extrabold text-sm text-white uppercase tracking-wider flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-[#0D9488]" /> Hospital Bed Grid & One-Click Admission
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time bed occupancy telemetry integrated with ABHA insurance pre-authorization.
                  </p>
                </div>

                {/* Filter Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'ICU', 'Emergency ER', 'General Ward'] as const).map(dept => (
                    <button
                      key={dept}
                      onClick={() => setAdmissionDepartmentFilter(dept)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        admissionDepartmentFilter === dept
                          ? 'bg-[#0284C7] border-blue-400 text-white shadow-md'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visual Bed Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {beds
                  .filter(b => admissionDepartmentFilter === 'All' || b.department === admissionDepartmentFilter)
                  .map(bed => {
                    const isAvailable = bed.status === 'available';

                    return (
                      <div
                        key={bed.id}
                        className={`p-4 rounded-xl border transition-all flex flex-col justify-between space-y-3 ${
                          bed.status === 'occupied'
                            ? 'bg-red-500/10 border-red-500/30 text-red-200'
                            : bed.status === 'reserved'
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-950/80 border border-slate-800 text-slate-300">
                              {bed.department}
                            </span>
                            <span className={`text-[10px] font-black px-2.5 py-0.5 rounded uppercase ${
                              bed.status === 'occupied' ? 'bg-[#E11D48] text-white' :
                              bed.status === 'reserved' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white'
                            }`}>
                              {bed.status}
                            </span>
                          </div>

                          <h5 className="font-extrabold text-white text-base">{bed.bedNumber}</h5>
                          <p className="text-xs text-slate-300 mt-1">
                            {bed.assignedPatient ? `Assigned: ${bed.assignedPatient}` : 'Clean & Prepped for Instant Admission.'}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-800/80 flex justify-between items-center text-xs">
                          <span className="text-[10px] text-slate-400 font-mono">
                            Pre-Auth Sync: <strong className="text-emerald-400">Active</strong>
                          </span>

                          {bed.cloudDocId ? (
                            <button
                              onClick={() => handleReleaseCloudBed(bed.cloudDocId!)}
                              className="px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30"
                            >
                              Discharge & Release
                            </button>
                          ) : (
                            <button
                              onClick={() => handleInstantAdmission(bed.bedNumber, bed.department)}
                              disabled={!isAvailable || isAdmitting}
                              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                                isAvailable
                                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30'
                                  : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                              }`}
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              {isAvailable ? 'One-Click Instant Admission' : bed.status === 'reserved' ? 'Reserved' : 'Occupied'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>

            </div>

          </div>
        )}

        {/* =========================================================
            INSTANT ADMISSION SUCCESS MODAL / BANNER
           ========================================================= */}
        {admissionSuccess && (
          <div className="bg-emerald-500/20 border-2 border-emerald-500 p-5 rounded-2xl text-white space-y-3 shadow-2xl animate-fadeIn">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <h4 className="font-black text-base text-emerald-200 uppercase tracking-wide">
                    ONE-CLICK INSTANT ADMISSION AUTHORIZED!
                  </h4>
                  <p className="text-xs text-slate-200">
                    Bed Booking ID generated and cashless insurance pre-authorization synced in real-time.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAdmissionSuccess(null)}
                className="text-slate-400 hover:text-white text-xs font-bold bg-slate-900 border border-slate-700 px-3 py-1 rounded-lg"
              >
                Dismiss
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Booking ID</span>
                <strong className="text-emerald-400 font-mono text-sm">{admissionSuccess.bookingId}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Assigned Bed</span>
                <strong className="text-white text-sm">{admissionSuccess.bedNumber}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Patient Name</span>
                <strong className="text-slate-200 text-xs">{admissionSuccess.patientName}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Pre-Auth Cashless</span>
                <strong className="text-cyan-300 text-xs">{admissionSuccess.preAuthAmount}</strong>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
