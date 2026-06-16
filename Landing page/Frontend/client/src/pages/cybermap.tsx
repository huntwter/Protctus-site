import React, { useState, useEffect } from 'react';
import { CyberMap } from "../components/CyberMap";
import { SidebarNav, TabId } from "../components/SidebarNav";
import { ThreatIntelligencePanel } from "../components/ThreatIntelligencePanel";
import { useThreatData, ProcessedThreat } from "../hooks/useThreatData";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from 'framer-motion';

// Placeholder components for the other tabs until we build them
import ThreatFeed from "./tabs/ThreatFeed";
import CVERadar from "./tabs/CVERadar";
import IOCExplorer from "./tabs/IOCExplorer";

export default function CyberMapPage() {
  const [activeTab, setActiveTab] = useState<TabId>('overwatch');
  const [dimensions, setDimensions] = useState({ w: window.innerWidth, h: window.innerHeight });
  const isMobile = dimensions.w < 768;

  // GLOBAL STATE - FETCHED ONCE
  const { threats, stats, loading, viewMode, setViewMode } = useThreatData();
  const [selectedSignal, setSelectedSignal] = useState<ProcessedThreat | null>(null);

  useEffect(() => {
    const onResize = () => setDimensions({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#1C1818] relative text-white">
      <Helmet>
        <title>Threat Intelligence | Protctus</title>
        <meta name="description" content="View global cyberattacks and threat intelligence in real-time." />
      </Helmet>

      {/* Navigation */}
      <SidebarNav activeTab={activeTab} setActiveTab={setActiveTab} isMobile={isMobile} />

      {/* Universal Intelligence Panel */}
      <ThreatIntelligencePanel 
        selectedSignal={selectedSignal} 
        setSelectedSignal={setSelectedSignal} 
        isMobile={isMobile} 
      />

      {/* 
        The 3D Map is ALWAYS mounted to prevent slow WebGL reloading.
        If activeTab is NOT overwatch, we render it but cover it with a dark overlay.
      */}
      <div 
        style={{ 
          position: 'absolute', 
          inset: 0, 
          // Shift right on desktop to make room for sidebar
          marginLeft: isMobile ? 0 : '80px',
          // Shift up on mobile to make room for bottom nav
          marginBottom: isMobile ? '70px' : 0,
        }}
      >
        <CyberMap 
          threats={threats}
          stats={stats}
          loading={loading}
          viewMode={viewMode}
          setViewMode={setViewMode}
          setSelectedSignal={setSelectedSignal}
        />
      </div>

      {/* Dark Overlay when not in Overwatch mode */}
      <AnimatePresence>
        {activeTab !== 'overwatch' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(28, 24, 24, 0.85)',
              backdropFilter: 'blur(24px)',
              marginLeft: isMobile ? 0 : '80px',
              marginBottom: isMobile ? '70px' : 0,
              zIndex: 10, // Above the map, below the tabs
              pointerEvents: 'auto',
            }}
          />
        )}
      </AnimatePresence>

      {/* Tab Content Rendering */}
      <div 
        style={{
          position: 'absolute',
          inset: 0,
          marginLeft: isMobile ? 0 : '80px',
          marginBottom: isMobile ? '70px' : 0,
          zIndex: 20,
          pointerEvents: activeTab === 'overwatch' ? 'none' : 'auto', // Let clicks pass through to map if overwatch
          overflowY: 'auto',
        }}
      >
        <AnimatePresence mode="wait">
          {activeTab === 'feed' && (
            <motion.div key="feed" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <ThreatFeed threats={threats} stats={stats} loading={loading} setSelectedSignal={setSelectedSignal} />
            </motion.div>
          )}
          {activeTab === 'cve' && (
            <motion.div key="cve" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <CVERadar threats={threats} setSelectedSignal={setSelectedSignal} />
            </motion.div>
          )}
          {activeTab === 'ioc' && (
            <motion.div key="ioc" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <IOCExplorer threats={threats} setSelectedSignal={setSelectedSignal} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Protctus Branding with SVG Logo */}
      <div 
        className="absolute bottom-6 z-50 flex flex-col gap-2 pointer-events-none"
        style={{ left: isMobile ? '24px' : '104px', transition: 'left 0.3s' }}
      >
        <img src="/ic_protctus_logo.svg" alt="PROTCTUS" className="h-4 md:h-5 opacity-90 filter drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
        <div className="text-[10px] tracking-widest text-white/60 font-mono uppercase mt-1">
          Global Threat Intelligence
        </div>
        <div className="text-[9px] text-white/40 mt-0.5 font-mono">
          © {new Date().getFullYear()} PROTCTUS INC. ALL RIGHTS RESERVED.
        </div>
      </div>

    </div>
  );
}
