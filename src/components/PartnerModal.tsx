import React, { useState } from 'react';
import { X, Building2, Stethoscope, Truck, ShieldCheck, CheckCircle2, Send, RefreshCw } from 'lucide-react';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, clampStr } from '../firebase';
import { useAuth } from '../context/AuthContext';

interface PartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PartnerModal: React.FC<PartnerModalProps> = ({ isOpen, onClose }) => {
  const { user, authReady } = useAuth();
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState<'Hospital' | 'Doctor Network' | 'Pharmacy' | 'Insurer / Enterprise'>('Hospital');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{ applicationId?: string; message?: string } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (authReady && user?.id) {
        const appRef = doc(collection(db, 'partnerApplications'));
        const appPath = `partnerApplications/${appRef.id}`;
        try {
          await setDoc(appRef, {
            userId: user.id,
            organization: clampStr(organization, 150),
            category,
            contactPerson: clampStr(contactPerson, 100),
            email: clampStr(email, 150),
            phone: clampStr(phone, 30),
            notes: clampStr(notes, 1000),
            status: 'submitted',
            createdAt: serverTimestamp(),
          });
          setSubmittedData({
            applicationId: appRef.id,
            message: `Partner application for ${organization} saved to HealPulse Cloud Firestore.`,
          });
          return;
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, appPath);
        }
      }

      const response = await fetch('/api/partner-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ organization, category, contactPerson, email, phone, notes })
      });
      const data = await response.json();
      setSubmittedData(data);
    } catch (err) {
      console.error('Partner request failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-xl w-full p-6 sm:p-8 relative shadow-2xl text-white space-y-6">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#0D9488] flex items-center justify-center text-white shadow-lg">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Partner With HealPulse Ecosystem</h3>
            <p className="text-xs text-slate-400">Join our connected network of hospitals, doctors, pharmacies &amp; insurers.</p>
          </div>
        </div>

        {submittedData ? (
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-white text-base">Partner Application Received!</h4>
            <p className="text-xs text-slate-300">{submittedData.message}</p>
            <span className="text-xs font-mono font-bold text-cyan-400 block">
              Application ID: {submittedData.applicationId}
            </span>
            <button
              onClick={onClose}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2 rounded-xl text-xs"
            >
              Close Window
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Partner Category</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: 'Hospital', icon: Building2 },
                  { name: 'Doctor Network', icon: Stethoscope },
                  { name: 'Pharmacy', icon: Truck },
                  { name: 'Insurer / Enterprise', icon: ShieldCheck }
                ].map(cat => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setCategory(cat.name as any)}
                    className={`p-2.5 rounded-xl border text-left font-medium flex items-center gap-2 ${
                      category === cat.name
                        ? 'bg-blue-600/20 border-blue-400 text-cyan-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <cat.icon className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 block mb-1">Organization / Hospital Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. City Care Hospital"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Contact Person</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Dr. Ramesh V. (Medical Director)"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 block mb-1">Official Email Address</label>
                <input
                  required
                  type="email"
                  placeholder="partner@hospital.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Phone Number</label>
                <input
                  required
                  type="tel"
                  placeholder="+91 98765 00000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Ecosystem Onboarding Requirements / Notes</label>
              <textarea
                rows={2}
                placeholder="Mention bed capacity, API sync preference, or ABHA gateway integration details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5 text-xs focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-3 rounded-xl text-xs shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan-200" /> Transmitting Partner Onboarding Application...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Submit Ecosystem Partner Application
                </>
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
