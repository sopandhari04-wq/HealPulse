import React, { useState } from 'react';
import { Activity, Sparkles, Building2, Menu, X, User, LogOut, ShieldCheck, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onScrollToSimulator: () => void;
  onOpenPartnerModal: () => void;
  onTriggerSOS: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onScrollToSimulator,
  onOpenPartnerModal,
  onTriggerSOS
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, openAuthModal, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-40 bg-[#0F172A] border-b border-slate-800 text-slate-100 shadow-lg">
      {/* Top Disclaimer Strip */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 py-1.5 px-4 text-center">
        <p className="text-[10px] md:text-xs font-semibold text-amber-200 uppercase tracking-widest flex items-center justify-center gap-1.5">
          <span className="text-amber-400">⚠️</span> AI Assistant is for preliminary triage only. Final assessment requires certified doctor sign-off.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0284C7] flex items-center justify-center text-white shadow-md shadow-[#0284C7]/20">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-2xl tracking-tight text-white">
                  Heal<span className="text-[#0D9488]">Pulse</span>
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[9px] font-bold text-slate-300 uppercase tracking-widest">
                  Clinical Ecosystem v1.0
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-extrabold tracking-wider uppercase block -mt-0.5">
                ENTERPRISE TELEMEDICINE
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-300">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {user ? 'Cloud Firestore Synced' : 'Cloud Firestore Ready'}
            </div>
            <button onClick={onScrollToSimulator} className="hover:text-white transition-colors flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#0D9488]" /> Simulator
            </button>
            <button onClick={onOpenPartnerModal} className="hover:text-white transition-colors flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#0284C7]" /> Partner
            </button>
          </div>

          {/* Right Desktop CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2 bg-slate-800/50 border border-slate-700 p-1.5 rounded-2xl pr-3">
                <button
                  onClick={() => openAuthModal()}
                  className="flex items-center gap-2 text-left hover:opacity-90 transition-opacity"
                  title="Edit Cloud Medical Profile"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#0284C7] text-white flex items-center justify-center font-bold text-sm shadow">
                    {user.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col mr-2">
                    <div className="text-xs font-bold text-white line-clamp-1">{user.full_name}</div>
                    <div className="text-[9px] text-slate-400 flex items-center gap-1.5">
                      <span>{user.age ?? 32}{(user.gender || 'U').charAt(0).toUpperCase()}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-600"></span>
                      <span className="text-red-400 font-bold">{user.blood_group || 'O+'}</span>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => openAuthModal()}
                  title="View Cloud Profile"
                  className="p-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-colors border border-slate-600"
                >
                  <QrCode className="w-4 h-4" />
                </button>
                <div className="w-px h-6 bg-slate-700 mx-1"></div>
                <button
                  onClick={logout}
                  title="Sign Out"
                  className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-700/50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal()}
                className="bg-[#0284C7] hover:bg-[#0369a1] text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow transition-all flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5 text-[#0D9488]" /> Sign In with Google
              </button>
            )}
          </div>

          {/* Mobile menu toggle button */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-800 py-4 px-2 space-y-3 bg-[#0F172A]">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs w-max mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {user ? 'Cloud Firestore Synced' : 'Cloud Firestore Ready'}
            </div>
            
            {user ? (
              <div className="p-3 bg-slate-800 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-[#0284C7] text-white flex items-center justify-center font-bold shadow">
                    {user.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{user.full_name}</div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                      <span>{user.age ?? 32}{(user.gender || 'U').charAt(0).toUpperCase()}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-600"></span>
                      <span className="text-red-400 font-bold">{user.blood_group || 'O+'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { openAuthModal(); setMobileMenuOpen(false); }}
                    className="p-2 bg-slate-700 text-white rounded-lg"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                  <button
                    onClick={logout}
                    className="p-2 text-red-400 bg-red-400/10 rounded-lg border border-red-400/20"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => { openAuthModal(); setMobileMenuOpen(false); }}
                className="w-full bg-[#0284C7] text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4 text-[#0D9488]" /> Sign In with Google
              </button>
            )}

            <button
              onClick={() => { onScrollToSimulator(); setMobileMenuOpen(false); }}
              className="w-full text-left py-2.5 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#0D9488]" /> Interactive 4-Role Demo
            </button>
            <button
              onClick={() => { onOpenPartnerModal(); setMobileMenuOpen(false); }}
              className="w-full text-left py-2.5 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl flex items-center gap-2"
            >
              <Building2 className="w-4 h-4 text-[#0284C7]" /> Partner With Us
            </button>
            <button
              onClick={() => { onTriggerSOS(); setMobileMenuOpen(false); }}
              className="w-full bg-[#E11D48] text-white font-bold py-3 px-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md uppercase tracking-wider"
            >
              Trigger SOS Emergency Demo
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
