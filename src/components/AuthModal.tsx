import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Fingerprint,
  ScanFace,
  CheckCircle2,
  Cloud,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    user,
    signInWithGoogle,
    updateProfile,
  } = useAuth();

  // Biometric Simulation State
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Cloud Profile Editor State (for signed-in users)
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState<number>(32);
  const [gender, setGender] = useState('Not Specified');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [allergiesInput, setAllergiesInput] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setAge(user.age ?? 32);
      setGender(user.gender || 'Not Specified');
      setBloodGroup(user.blood_group || 'O+');
      setAllergiesInput((user.allergies || []).join(', '));
      setEmergencyName(user.emergency_contact_name || '');
      setEmergencyPhone(user.emergency_contact_phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthModalOpen) {
      setIsScanning(false);
      setScanComplete(false);
      setError(null);
      setSaveSuccess(false);
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    const res = await signInWithGoogle();
    if (!res.success) {
      setError(res.error || 'Failed to sign in with Google.');
      setScanComplete(false);
    }
    setLoading(false);
  };

  const simulateBiometricAndSignIn = () => {
    setIsScanning(true);
    setError(null);
    setScanComplete(false);

    setTimeout(() => {
      setIsScanning(false);
      setScanComplete(true);
      setTimeout(() => {
        handleGoogleSignIn();
      }, 600);
    }, 1400);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaveSuccess(false);

    const allergiesArr = allergiesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await updateProfile({
      fullName,
      age: Number(age),
      gender,
      bloodGroup,
      allergies: allergiesArr,
      emergencyContactName: emergencyName,
      emergencyContactPhone: emergencyPhone,
    });

    if (res.success) {
      setSaveSuccess(true);
    } else {
      setError(res.error || 'Could not update cloud profile.');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden text-slate-100 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#0284C7]/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-[#0D9488]/20 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-full transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-2 bg-sky-500/10 text-[#0D9488] rounded-xl border border-sky-500/20">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#0D9488] uppercase tracking-wider flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5" /> Cloud Firestore & Firebase Auth
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {user ? 'Cloud Medical Profile' : 'Sign In to HealPulse Cloud'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {user
              ? 'Your patient profile, triage reports, pill reminders, and vitals sync automatically to Firestore.'
              : 'Authenticate with Google to persist your medical profile, AI triage reports, pill reminders, and vitals across devices.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-emerald-400 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Cloud medical profile saved to Firestore.</span>
          </div>
        )}

        {user ? (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="p-3 bg-slate-950/70 rounded-2xl border border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0284C7] text-white flex items-center justify-center font-black">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="text-xs">
                <div className="font-bold text-white flex items-center gap-1.5">
                  {user.email}
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-[11px] text-slate-400 font-mono">ABHA: {user.abha_id}</div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#0284C7]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Age</label>
                <input
                  type="number"
                  min={0}
                  max={150}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Not Specified">Not Specified</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-1">Allergies (comma separated)</label>
              <input
                type="text"
                value={allergiesInput}
                onChange={(e) => setAllergiesInput(e.target.value)}
                placeholder="e.g. Penicillin, Peanuts"
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Emergency Contact Name</label>
                <input
                  type="text"
                  maxLength={100}
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Emergency Phone</label>
                <input
                  type="text"
                  maxLength={30}
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#0284C7] hover:bg-sky-600 font-extrabold text-white text-sm rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#0D9488]" />
              <span>{loading ? 'Saving to Cloud...' : 'Save Cloud Medical Profile'}</span>
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={simulateBiometricAndSignIn}
              disabled={loading || isScanning || scanComplete}
              className={`w-full py-5 font-extrabold text-sm rounded-2xl transition-all shadow-lg flex flex-col items-center justify-center gap-2 border-2 ${
                scanComplete
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                  : isScanning
                  ? 'bg-[#0284C7]/10 border-[#0284C7] text-[#0D9488] overflow-hidden'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-[#0284C7] hover:text-white'
              }`}
            >
              {scanComplete ? (
                <>
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mb-1 animate-bounce" />
                  <span>Biometric Verified — Launching Google Sign-In...</span>
                </>
              ) : isScanning ? (
                <>
                  <div className="relative mb-1 p-2 rounded-full bg-[#0284C7]/20 border border-[#0284C7]/30">
                    <ScanFace className="w-10 h-10 text-[#0D9488]" />
                    <div className="absolute left-0 right-0 h-0.5 bg-[#0D9488] shadow-[0_0_10px_3px_rgba(13,148,136,0.8)] animate-scan z-10 rounded-full" />
                  </div>
                  <span className="animate-pulse">Scanning Biometrics...</span>
                </>
              ) : (
                <>
                  <div className="flex gap-4 mb-1">
                    <Fingerprint className="w-8 h-8 text-slate-400" />
                    <ScanFace className="w-8 h-8 text-slate-400" />
                  </div>
                  <span>Biometric Verify & Continue with Google</span>
                </>
              )}
            </button>

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink-0 mx-4 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                Or Direct Sign-In
              </span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading || isScanning}
              className="w-full py-3 bg-[#0284C7] hover:bg-sky-600 font-extrabold text-white text-sm rounded-xl transition-all shadow-lg flex items-center justify-center gap-2.5"
            >
              <Sparkles className="w-4 h-4 text-cyan-200" />
              <span>{loading ? 'Connecting to Google...' : 'Continue with Google Account'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
