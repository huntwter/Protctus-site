import React from 'react';
import { motion } from 'framer-motion';

const COLORS = {
  bg: '#1C1818',
  surface: '#2A2B31',
  text: '#e3e3e3',
  textDim: '#7F909F',
  accent: '#D4C9BA',
  outline: '#4A5568',
};

// Extremely simple SVG icons to avoid missing dependencies
const Icons = {
  Globe: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      <path d="M2 12h20" />
    </svg>
  ),
  List: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  ),
  Radar: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19.07 4.93A10 10 0 0 0 6.99 3.34" />
      <path d="M4 6h1v4" />
      <path d="M22 8v3a10 10 0 0 1-2.14 6.15" />
      <path d="M16 16v3.83" />
      <path d="M7 16l-3.83 3.83" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Search: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Logo: () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
};

export type TabId = 'overwatch' | 'feed' | 'cve' | 'ioc';

interface SidebarNavProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  isMobile: boolean;
}

export function SidebarNav({ activeTab, setActiveTab, isMobile }: SidebarNavProps) {
  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'overwatch', label: 'Global Overwatch', icon: <Icons.Globe /> },
    { id: 'feed', label: 'Threat Feed', icon: <Icons.List /> },
    { id: 'cve', label: 'CVE Radar', icon: <Icons.Radar /> },
    { id: 'ioc', label: 'IOC Explorer', icon: <Icons.Search /> },
  ];

  if (isMobile) {
    return (
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '70px',
        background: 'rgba(28, 24, 24, 0.95)',
        backdropFilter: 'blur(20px)',
        borderTop: `1px solid ${COLORS.outline}`,
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        zIndex: 100,
        paddingBottom: 'env(safe-area-inset-bottom)'
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              background: 'transparent',
              border: 'none',
              color: activeTab === tab.id ? COLORS.accent : COLORS.textDim,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              padding: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {tab.icon}
            <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{tab.label}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      bottom: 0,
      width: '80px',
      background: 'rgba(28, 24, 24, 0.6)',
      backdropFilter: 'blur(20px)',
      borderRight: `1px solid ${COLORS.outline}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '24px 0',
      zIndex: 100,
    }}>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', marginTop: '60px' }}>
        {tabs.map((tab) => (
          <div key={tab.id} style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <button
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: 'transparent',
                border: 'none',
                color: activeTab === tab.id ? COLORS.accent : COLORS.textDim,
                cursor: 'pointer',
                transition: 'all 0.2s',
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: activeTab === tab.id ? 'rgba(212, 201, 186, 0.1)' : 'transparent',
              }}
              title={tab.label}
            >
              {tab.icon}
            </button>
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeTabIndicator"
                style={{
                  position: 'absolute',
                  left: -1,
                  top: '10%',
                  height: '80%',
                  width: '3px',
                  background: COLORS.accent,
                  borderRadius: '0 4px 4px 0',
                  boxShadow: `0 0 10px ${COLORS.accent}`,
                }}
              />
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 'auto' }}>
        {/* Optional: Add settings or user icon here */}
      </div>
    </div>
  );
}
