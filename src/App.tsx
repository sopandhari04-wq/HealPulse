import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { RoleSwitcherSection } from './components/RoleSwitcher/RoleSwitcherSection';
import { FeatureHighlights } from './components/FeatureHighlights';
import { EcosystemWorkflow } from './components/EcosystemWorkflow';
import { PartnerModal } from './components/PartnerModal';
import { SOSModal } from './components/SOSModal';
import { Footer } from './components/Footer';

export default function App() {
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);

  const scrollToSimulator = () => {
    const el = document.getElementById('interactive-switcher');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-800 selection:bg-[#0D9488] selection:text-white">
      {/* Navigation Header with Disclaimer */}
      <Navbar
        onScrollToSimulator={scrollToSimulator}
        onOpenPartnerModal={() => setPartnerModalOpen(true)}
        onTriggerSOS={() => setSosModalOpen(true)}
      />

      {/* Hero Section */}
      <HeroSection
        onScrollToSimulator={scrollToSimulator}
        onOpenPartnerModal={() => setPartnerModalOpen(true)}
        onTriggerSOS={() => setSosModalOpen(true)}
      />

      {/* Core Live Interactive 4-Role Switcher */}
      <RoleSwitcherSection onTriggerSOS={() => setSosModalOpen(true)} />

      {/* Key Feature Highlights */}
      <FeatureHighlights onScrollToSimulator={scrollToSimulator} />

      {/* Interactive Ecosystem Workflow Diagram */}
      <EcosystemWorkflow onScrollToSimulator={scrollToSimulator} />

      {/* Footer */}
      <Footer
        onScrollToSimulator={scrollToSimulator}
        onOpenPartnerModal={() => setPartnerModalOpen(true)}
        onTriggerSOS={() => setSosModalOpen(true)}
      />

      {/* Modals */}
      <PartnerModal
        isOpen={partnerModalOpen}
        onClose={() => setPartnerModalOpen(false)}
      />

      <SOSModal
        isOpen={sosModalOpen}
        onClose={() => setSosModalOpen(false)}
      />
    </div>
  );
}
