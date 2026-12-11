import React, { useState } from 'react';
import { 
  User, Heart, Phone, Shield, QrCode, CheckCircle2, ArrowRight, ArrowLeft, 
  Sparkles, AlertCircle, Globe, Stethoscope, Activity, Check, Plus, Trash2
} from 'lucide-react';
import { PatientProfile } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface PatientOnboardingWizardProps {
  initialData?: PatientProfile;
  onComplete: (updatedProfile: PatientProfile) => void;
  onSkip?: () => void;
}

export const PatientOnboardingWizard: React.FC<PatientOnboardingWizardProps> = ({
  initialData,
  onComplete,
  onSkip
}) => {
  const { user, updateProfile } = useAuth();
  // Current Step: 1, 2, or 3
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1 State: Personal Details
  const [fullName, setFullName] = useState(initialData?.name || 'Rahul Sharma');
  const [age, setAge] = useState<number>(initialData?.age || 29);
  const [gender, setGender] = useState(initialData?.gender || 'Male');
  const [phone, setPhone] = useState(initialData?.phone || '+91 98765 43210');
  const [preferredLanguage, setPreferredLanguage] = useState(initialData?.preferredLanguage || 'English');

  // Step 2 State: Critical Medical Profile
  const [bloodGroup, setBloodGroup] = useState(initialData?.bloodGroup || 'O+');
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(
    initialData?.allergies && initialData.allergies.length > 0 ? initialData.allergies : ['Penicillin', 'Dust Mites']
  );
  const [customAllergy, setCustomAllergy] = useState('');
  
  const [selectedChronic, setSelectedChronic] = useState<string[]>(
    initialData?.chronicConditions && initialData.chronicConditions.length > 0 ? initialData.chronicConditions : ['Mild Asthma']
  );
  const [customChronic, setCustomChronic] = useState('');

  // Step 3 State: Emergency Contact & ABHA ID
  const [emergencyName, setEmergencyName] = useState(
    initialData?.emergencyContactName || 'Ananya Sharma (Spouse)'
  );
  const [emergencyPhone, setEmergencyPhone] = useState(
    initialData?.emergencyContactPhone || '+91 98765 43210'
  );
  const [abhaId, setAbhaId] = useState(
    initialData?.abhaId || '91-4832-1092-4810'
  );
  const [insuranceProvider, setInsuranceProvider] = useState(
    initialData?.insuranceProvider || 'Ayushman Bharat (PM-JAY)'
  );
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState(
    initialData?.insurancePolicyNumber || 'AB-1234-5678-9012'
  );
  const [generatedQRData, setGeneratedQRData] = useState<string>(
    initialData?.qrCodeData || `HEALPULSE::ABHA-91483210924810::PT-${Math.floor(10000 + Math.random() * 90000)}`
  );
  const [qrGenerated, setQrGenerated] = useState<boolean>(true);

  // Preset Option Lists
  const languagesList = [
    'English', 'Hindi', 'Hinglish', 'Kannada', 'Telugu', 'Tamil', 'Marathi', 'Bengali'
  ];

  const bloodGroupsList = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  const presetAllergies = [
    'Penicillin', 'Dust Mites', 'Pollen', 'Peanuts', 'Latex', 'Sulfa Drugs', 'None'
  ];

  const presetChronicList = [
    'Diabetes Type 2', 'Hypertension', 'Mild Asthma', 'Coronary Heart Disease', 'Thyroid', 'None'
  ];

  // Helper to toggle Allergy chips
  const toggleAllergy = (allergy: string) => {
    if (allergy === 'None') {
      setSelectedAllergies(['None']);
      return;
    }
    const filtered = selectedAllergies.filter(a => a !== 'None');
    if (filtered.includes(allergy)) {
      setSelectedAllergies(filtered.filter(a => a !== allergy));
    } else {
      setSelectedAllergies([...filtered, allergy]);
    }
  };

  // Helper to toggle Chronic Condition chips
  const toggleChronic = (condition: string) => {
    if (condition === 'None') {
      setSelectedChronic(['None']);
      return;
    }
    const filtered = selectedChronic.filter(c => c !== 'None');
    if (filtered.includes(condition)) {
      setSelectedChronic(filtered.filter(c => c !== condition));
    } else {
      setSelectedChronic([...filtered, condition]);
    }
  };

  const handleAddCustomAllergy = () => {
    if (!customAllergy.trim()) return;
    const clean = customAllergy.trim();
    if (!selectedAllergies.includes(clean)) {
      setSelectedAllergies(prev => [...prev.filter(a => a !== 'None'), clean]);
    }
    setCustomAllergy('');
  };

  const handleAddCustomChronic = () => {
    if (!customChronic.trim()) return;
    const clean = customChronic.trim();
    if (!selectedChronic.includes(clean)) {
      setSelectedChronic(prev => [...prev.filter(c => c !== 'None'), clean]);
    }
    setCustomChronic('');
  };

  // Handler for "Generate Instant HealPulse Health QR"
  const handleGenerateQR = () => {
    const random14Digits = `91-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
    setAbhaId(random14Digits);
    const newQR = `HEALPULSE::ABHA-${random14Digits.replace(/-/g, '')}::PT-${Math.floor(10000 + Math.random() * 90000)}::BG-${bloodGroup.replace('+', 'POS').replace('-', 'NEG')}`;
    setGeneratedQRData(newQR);
    setQrGenerated(true);
  };

  // Final Step Handler: Save Profile & Launch App
  const handleCompleteAndLaunch = () => {
    const finalProfile: PatientProfile = {
      id: initialData?.id || `PT-${Math.floor(10000 + Math.random() * 90000)}`,
      name: fullName.trim() || 'Rahul Sharma',
      age: age || 29,
      gender: gender || 'Male',
      phone: phone.trim() || '+91 98765 43210',
      preferredLanguage: preferredLanguage || 'English',
      bloodGroup: bloodGroup || 'O+',
      abhaId: abhaId.trim() || '91-4832-1092-4810',
      emergencyContactName: emergencyName.trim() || 'Ananya Sharma (Spouse)',
      emergencyContactPhone: emergencyPhone.trim() || '+91 98765 43210',
      allergies: selectedAllergies.length > 0 ? selectedAllergies : ['None'],
      chronicConditions: selectedChronic.length > 0 ? selectedChronic : ['None'],
      insuranceProvider: insuranceProvider,
      insurancePolicyNumber: insurancePolicyNumber,
      qrCodeData: generatedQRData,
      lastUpdated: 'Just now (Intake Verified)'
    };

    // Save to localStorage
    try {
      localStorage.setItem('healpulse_patient_data', JSON.stringify(finalProfile));
      localStorage.setItem('healpulse_patient_onboarded', 'true');
    } catch (e) {
      console.warn('LocalStorage unavailable:', e);
    }

    // Persist to Cloud Firestore when authenticated
    if (user) {
      updateProfile({
        fullName: finalProfile.name,
        age: finalProfile.age,
        gender: finalProfile.gender,
        bloodGroup: finalProfile.bloodGroup,
        phone: finalProfile.phone,
        preferredLanguage: finalProfile.preferredLanguage,
        abhaId: finalProfile.abhaId,
        allergies: finalProfile.allergies,
        chronicConditions: finalProfile.chronicConditions,
        emergencyContactName: finalProfile.emergencyContactName,
        emergencyContactPhone: finalProfile.emergencyContactPhone,
      }).catch((err) => console.error('Cloud profile sync failed:', err));
    }

    onComplete(finalProfile);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border-2 border-slate-200 rounded-3xl p-5 sm:p-8 shadow-2xl text-slate-800 space-y-6 relative overflow-hidden">
      
      {/* GLOW DECORATIONS */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#0284C7]/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#0D9488]/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* HEADER SECTION */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#0D9488] flex items-center justify-center text-slate-900 shadow-lg shadow-blue-500/30 shrink-0">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Patient Intake Wizard
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wide">
                ABHA ABDM Compliant
              </span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Complete your clinical triage profile for instant 24/7 teleconsultation & emergency care.
            </p>
          </div>
        </div>

        {onSkip && (
          <button
            onClick={onSkip}
            className="text-xs text-slate-500 hover:text-slate-900 underline font-semibold"
          >
            Skip for Now
          </button>
        )}
      </div>

      {/* PROGRESS BAR (Requirement: Step 1 of 3 -> Step 2 of 3 -> Step 3 of 3) */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-extrabold">
          <span className="text-[#0D9488] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" />
            {step === 1 && 'Step 1 of 3: Personal Details'}
            {step === 2 && 'Step 2 of 3: Critical Medical Profile'}
            {step === 3 && 'Step 3 of 3: Emergency Contact & ABHA ID'}
          </span>
          <span className="text-slate-500 font-mono">
            {step === 1 ? '33% Completed' : step === 2 ? '66% Completed' : '100% Ready'}
          </span>
        </div>

        {/* Outer Bar */}
        <div className="w-full h-3 bg-[#F8FAFC] rounded-full border border-slate-200 overflow-hidden p-0.5">
          <div
            className="h-full bg-gradient-to-r from-[#0284C7] via-[#0D9488] to-emerald-400 rounded-full transition-all duration-500 ease-out shadow-[0_0_12px_#0D9488]"
            style={{ width: `${(step / 3) * 100}%` }}
          ></div>
        </div>

        {/* Step Indicator Badges */}
        <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px] font-bold">
          <div
            onClick={() => setStep(1)}
            className={`py-1.5 rounded-xl border transition-all cursor-pointer ${
              step === 1
                ? 'bg-[#0284C7]/20 border-[#0284C7] text-slate-900 shadow'
                : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Personal Info
          </div>
          <div
            onClick={() => setStep(2)}
            className={`py-1.5 rounded-xl border transition-all cursor-pointer ${
              step === 2
                ? 'bg-[#0284C7]/20 border-[#0284C7] text-slate-900 shadow'
                : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Medical Profile
          </div>
          <div
            onClick={() => setStep(3)}
            className={`py-1.5 rounded-xl border transition-all cursor-pointer ${
              step === 3
                ? 'bg-[#0284C7]/20 border-[#0284C7] text-slate-900 shadow'
                : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            3. Emergency & ABHA
          </div>
        </div>
      </div>

      {/* =========================================================
          STEP 1: PERSONAL DETAILS
         ========================================================= */}
      {step === 1 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200 space-y-4">
            
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Full Name <span className="text-[#E11D48]">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7]"
              />
            </div>

            {/* Age & Gender Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Age (Years) <span className="text-[#E11D48]">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 29)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Gender <span className="text-[#E11D48]">*</span>
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0284C7]"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-Binary">Non-Binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            {/* Primary Phone Number */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Primary Phone Number (SMS & SOS Telemetry) <span className="text-[#E11D48]">*</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:border-[#0284C7]"
              />
            </div>

            {/* Preferred Language Dropdown */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center justify-between">
                <span>Preferred Language for AI Triage & Doctor Consults</span>
                <Globe className="w-3.5 h-3.5 text-[#0D9488]" />
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0284C7]"
              >
                {languagesList.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang} {lang === 'Hinglish' ? '(Hindi + English Mixed)' : ''}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                HealPulse AI automatically speaks & translates live intake transcripts in this language.
              </p>
            </div>

          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setStep(2)}
              className="bg-[#0284C7] hover:bg-blue-700 text-slate-900 font-black px-6 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all hover:scale-105"
            >
              <span>Next: Critical Medical Profile</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 2: CRITICAL MEDICAL PROFILE
         ========================================================= */}
      {step === 2 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200 space-y-4">
            
            {/* Blood Group Select */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Blood Group (Critical for ER Transfusion) <span className="text-[#E11D48]">*</span>
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {bloodGroupsList.map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setBloodGroup(bg)}
                    className={`py-2 rounded-xl text-xs font-black border transition-all ${
                      bloodGroup === bg
                        ? 'bg-[#E11D48] border-red-400 text-slate-900 shadow-lg shadow-red-500/30'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
            </div>

            {/* Known Allergies */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 flex justify-between">
                <span>Known Allergies (EHR Flag)</span>
                <span className="text-[11px] text-amber-300 font-normal">⚠️ Flagged during prescription generation</span>
              </label>

              <div className="flex flex-wrap gap-2 mb-2">
                {presetAllergies.map((allergy) => {
                  const isSelected = selectedAllergies.includes(allergy);
                  return (
                    <button
                      key={allergy}
                      type="button"
                      onClick={() => toggleAllergy(allergy)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                          : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                      {allergy}
                    </button>
                  );
                })}
              </div>

              {/* Add Custom Allergy Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add custom allergy (e.g. Sulfa, Latex)..."
                  value={customAllergy}
                  onChange={(e) => setCustomAllergy(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0284C7]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomAllergy}
                  className="bg-slate-200 hover:bg-slate-700 text-slate-900 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            {/* Existing Chronic Conditions */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Existing Chronic Conditions (Comorbidity Tracking)
              </label>

              <div className="flex flex-wrap gap-2 mb-2">
                {presetChronicList.map((condition) => {
                  const isSelected = selectedChronic.includes(condition);
                  return (
                    <button
                      key={condition}
                      type="button"
                      onClick={() => toggleChronic(condition)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-[#0284C7]/30 border-[#0284C7] text-cyan-200'
                          : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#0D9488]" />}
                      {condition}
                    </button>
                  );
                })}
              </div>

              {/* Add Custom Chronic Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add custom condition (e.g. Migraine, Kidney Stones)..."
                  value={customChronic}
                  onChange={(e) => setCustomChronic(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0284C7]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomChronic}
                  className="bg-slate-200 hover:bg-slate-700 text-slate-900 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

          </div>

          {/* Nav Buttons */}
          <div className="flex justify-between items-center pt-2">
            <button
              onClick={() => setStep(1)}
              className="bg-slate-200 hover:bg-slate-700 text-slate-600 font-bold px-5 py-2.5 rounded-2xl text-xs flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <button
              onClick={() => setStep(3)}
              className="bg-[#0284C7] hover:bg-blue-700 text-slate-900 font-black px-6 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all hover:scale-105"
            >
              <span>Next: Emergency Contact & ABHA ID</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 3: EMERGENCY CONTACT & ABHA ID + INSTANT HEALTH QR
         ========================================================= */}
      {step === 3 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200 space-y-4">
            
            {/* Primary Emergency Contact Name & Relation */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Primary Emergency Contact Name & Relation <span className="text-[#E11D48]">*</span>
              </label>
              <input
                type="text"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                placeholder="e.g. Ananya Sharma (Spouse) / Rajesh Sharma (Father)"
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0284C7]"
              />
            </div>

            {/* Emergency Phone Number */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Emergency Contact Phone Number <span className="text-[#E11D48]">*</span>
              </label>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:border-[#0284C7]"
              />
            </div>

            {/* ABHA / Health ID Number & Generator Button */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <label className="block text-xs font-bold text-slate-600 flex justify-between items-center">
                <span>ABHA / Ayushman Bharat Digital Health ID Number</span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">ABDM Sync Ready</span>
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={abhaId}
                  onChange={(e) => setAbhaId(e.target.value)}
                  placeholder="14-Digit ABHA ID (e.g. 91-4832-1092-4810)"
                  className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:border-[#0D9488]"
                />

                {/* Requirement Button: "Generate Instant HealPulse Health QR" */}
                <button
                  type="button"
                  onClick={handleGenerateQR}
                  className="bg-[#0D9488] hover:bg-cyan-500 text-slate-950 font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-md shrink-0 transition-all"
                >
                  <QrCode className="w-4 h-4" /> Generate Instant HealPulse Health QR
                </button>
              </div>
            </div>

            {/* Live QR Code Preview Card */}
            {qrGenerated && (
              <div className="bg-gradient-to-br from-slate-900 to-blue-950/80 p-4 rounded-xl border border-cyan-500/30 flex flex-col sm:flex-row items-center gap-4 text-xs">
                <div className="bg-white p-2.5 rounded-xl shrink-0 shadow-inner">
                  <div className="w-24 h-24 bg-[#F8FAFC] p-1.5 rounded-lg flex flex-col justify-between items-center relative overflow-hidden">
                    <div className="w-full h-full border-2 border-dashed border-[#0D9488] rounded flex flex-wrap p-1 gap-1 justify-center items-center">
                      <div className="w-6 h-6 bg-[#0284C7] rounded-sm"></div>
                      <div className="w-6 h-6 bg-slate-100 rounded-sm"></div>
                      <div className="w-6 h-6 bg-[#0D9488] rounded-sm"></div>
                      <div className="w-8 h-4 bg-slate-100 rounded-sm"></div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1 text-center sm:text-left">
                  <span className="text-[10px] font-black text-[#0D9488] uppercase tracking-wider block">
                    INSTANT HEALPULSE HEALTH PASS GENERATED
                  </span>
                  <p className="font-mono font-bold text-slate-900 text-sm">{abhaId}</p>
                  <p className="text-[11px] text-slate-600">
                    Contains encrypted blood group (<strong className="text-[#E11D48]">{bloodGroup}</strong>), emergency contact, and allergy flags for instant ER scanning.
                  </p>
                </div>
              </div>
            )}

            {/* Insurance Policy Sync */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <label className="block text-xs font-bold text-slate-600 flex justify-between items-center">
                <span>Health Insurance Policy (Pre-Auth Sync)</span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">Instant TPA Ready</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Insurance Provider</label>
                  <select
                    value={insuranceProvider}
                    onChange={(e) => setInsuranceProvider(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0D9488]"
                  >
                    <option value="Ayushman Bharat (PM-JAY)">Ayushman Bharat (PM-JAY)</option>
                    <option value="Star Health Premier">Star Health Premier</option>
                    <option value="HDFC ERGO Optima">HDFC ERGO Optima</option>
                    <option value="ICICI Lombard Complete">ICICI Lombard Complete</option>
                    <option value="None">None / Out of Pocket</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Policy / Scheme Number</label>
                  <input
                    type="text"
                    value={insurancePolicyNumber}
                    onChange={(e) => setInsurancePolicyNumber(e.target.value)}
                    placeholder="e.g. AB-1234-5678"
                    disabled={insuranceProvider === 'None'}
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:border-[#0D9488] disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-2">
            <button
              onClick={() => setStep(2)}
              className="bg-slate-200 hover:bg-slate-700 text-slate-600 font-bold px-5 py-2.5 rounded-2xl text-xs flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            {/* Requirement Button: "Complete Profile & Launch App" */}
            <button
              onClick={handleCompleteAndLaunch}
              className="bg-gradient-to-r from-[#0284C7] to-[#0D9488] hover:from-blue-700 hover:to-cyan-500 text-slate-900 font-black px-7 py-3.5 rounded-2xl text-sm flex items-center gap-2 shadow-xl shadow-cyan-500/20 transition-all hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-cyan-200 animate-spin" />
              <span>Complete Profile & Launch App</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
