import React, { useState, useEffect } from 'react';
import { X, Lock, Mail, User, ShieldCheck, Heart, AlertCircle, Sparkles, Fingerprint, ScanFace, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, authModalMode, login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(authModalMode);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('patient');
  const [age, setAge] = useState<number>(32);
  const [gender, setGender] = useState('Male');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [allergiesInput, setAllergiesInput] = useState('Penicillin, Dust');
  const [emergencyName, setEmergencyName] = useState('Sarah Vance');
  const [emergencyPhone, setEmergencyPhone] = useState('+1 555-0199');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Biometric Simulation State
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);

  // Reset state when modal closes
  useEffect(() => {
    if (!isAuthModalOpen) {
      setIsScanning(false);
      setScanComplete(false);
      setError(null);
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email || !password || (mode === 'register' && !fullName)) {
      setError('Please fill in all required fields before scanning.');
      return;
    }

    setLoading(true);
    setError(null);

    if (mode === 'login') {
      const res = await login(email, password);
      if (!res.success) {
        setError(res.error || 'Invalid credentials');
      }
    } else {
      const allergiesArr = allergiesInput
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const res = await register({
        email,
        password,
        fullName,
        role,
        age: Number(age),
        gender,
        bloodGroup,
        allergies: allergiesArr,
        emergencyContactName: emergencyName,
        emergencyContactPhone: emergencyPhone
      });

      if (!res.success) {
        setError(res.error || 'Registration failed');
      }
    }
    setLoading(false);
  };

  const simulateBiometric = () => {
    if (!email || !password || (mode === 'register' && !fullName)) {
      setError('Please fill in all required fields first.');
      return;
    }
    
    setIsScanning(true);
    setError(null);
    setScanComplete(false);

    setTimeout(() => {
      setIsScanning(false);
      setScanComplete(true);
      
      // Auto-submit after successful scan
      setTimeout(() => {
        handleSubmit();
      }, 800);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden text-slate-100 max-h-[90vh] overflow-y-auto custom-scrollbar">
        {/* Glow Accent */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#0052CC]/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-[#00B8D9]/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-full transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-2 bg-blue-500/10 text-[#00B8D9] rounded-xl border border-blue-500/20">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#00B8D9] uppercase tracking-wider">
              Secure JWT Auth Engine
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {mode === 'login' ? 'Sign In to HealPulse' : 'Create Your Account'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Access persistent AI clinical triage history, pill reminders, and medical records.
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 p-1 bg-slate-950/80 rounded-2xl border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`py-2.5 text-xs font-bold rounded-xl transition-all ${
              mode === 'login'
                ? 'bg-[#0052CC] text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`py-2.5 text-xs font-bold rounded-xl transition-all ${
              mode === 'register'
                ? 'bg-[#0052CC] text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-red-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Dr. Alex Vance"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#0052CC]"
                  />
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Account Role *</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'patient', label: 'Patient' },
                    { id: 'doctor', label: 'Doctor' },
                    { id: 'hospital', label: 'Hospital ER' },
                    { id: 'pharmacy', label: 'Pharmacy' }
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id as UserRole)}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all text-center ${
                        role === r.id
                          ? 'bg-blue-600/20 border-[#0052CC] text-[#00B8D9]'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#0052CC]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#0052CC]"
              />
            </div>
          </div>

          {mode === 'register' && role === 'patient' && (
            <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-3">
              <span className="text-[10px] font-extrabold text-[#00B8D9] uppercase tracking-wider block">
                Patient Medical Profile Details
              </span>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Blood Group</label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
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
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Emergency Contact Name</label>
                  <input
                    type="text"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Emergency Phone</label>
                  <input
                    type="text"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="pt-2">
            <div className="relative flex items-center mb-4">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink-0 mx-4 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                Clinical Authentication
              </span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={simulateBiometric}
                disabled={loading || isScanning || scanComplete}
                className={`w-full py-4 font-extrabold text-sm rounded-xl transition-all shadow-lg flex flex-col items-center justify-center gap-2 border-2 ${
                  scanComplete
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : isScanning
                    ? 'bg-[#0052CC]/10 border-[#0052CC] text-[#00B8D9] overflow-hidden'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-[#0052CC] hover:text-white'
                }`}
              >
                {scanComplete ? (
                  <>
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mb-1 animate-bounce" />
                    <span>Identity Verified</span>
                  </>
                ) : isScanning ? (
                  <>
                    <div className="relative mb-1 p-2 rounded-full bg-[#0052CC]/20 border border-[#0052CC]/30">
                      <ScanFace className="w-10 h-10 text-[#00B8D9]" />
                      <div className="absolute left-0 right-0 h-0.5 bg-[#00B8D9] shadow-[0_0_10px_3px_rgba(0,184,217,0.8)] animate-scan z-10 rounded-full" />
                    </div>
                    <span className="animate-pulse">Scanning Biometrics...</span>
                  </>
                ) : (
                  <>
                    <div className="flex gap-4 mb-1">
                      <Fingerprint className="w-8 h-8 text-slate-400" />
                      <ScanFace className="w-8 h-8 text-slate-400" />
                    </div>
                    <span>Tap to scan Fingerprint or FaceID</span>
                  </>
                )}
              </button>
              
              <button
                type="submit"
                disabled={loading || isScanning}
                className="w-full py-2 bg-transparent hover:bg-slate-800 font-bold text-slate-400 text-xs rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span>Processing fallback...</span>
                ) : (
                  <span>Use fallback password authentication</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
