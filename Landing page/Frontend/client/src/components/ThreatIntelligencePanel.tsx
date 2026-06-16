import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProcessedThreat } from '../hooks/useThreatData';

const COLORS = {
  bg: '#1C1818',
  surface: '#2A2B31',
  text: '#e3e3e3',
  textDim: '#7F909F',
  accent: '#D4C9BA',
  success: '#10B981',
  error: '#EF4444',
  outline: '#4A5568',
  arcHigh: '#EF4444',   
  arcMed: '#F59E0B',   
  arcLow: '#10B981',   
};

function getArcColor(type: string) {
  if (!type) return COLORS.arcMed;
  const t = type.toLowerCase();
  if (t.includes('malware') || t.includes('ransomware') || t.includes('trojan') || t.includes('c2')) return COLORS.arcHigh;
  if (t.includes('ddos') || t.includes('brute') || t.includes('exploit')) return COLORS.arcHigh;
  if (t.includes('ssh') || t.includes('ftp') || t.includes('telnet')) return COLORS.arcMed;
  if (t.includes('scan') || t.includes('probe') || t.includes('recon')) return COLORS.arcLow;
  return COLORS.arcMed;
}

function getConfidenceColor(conf: string) {
  if (conf === 'HIGH') return COLORS.error;
  if (conf === 'MEDIUM') return COLORS.arcMed;
  return COLORS.success;
}

function getExplanation(tags: string[], type: string): string {
  const t = type.toLowerCase();
  if (tags.includes('Malware')) return "Malware signature matched. High probability of host infection or command and control (C2) communication.";
  if (tags.includes('Exploit')) return "Active exploitation attempt detected. Attackers are attempting to leverage a known vulnerability.";
  if (tags.includes('Scanner') && t.includes('rdp')) return "RDP Scan: Indicates credential targeting or brute-force attempts on Windows remote desktop services.";
  if (tags.includes('Scanner') && t.includes('ssh')) return "SSH Scan: Automated brute-forcing of Linux/Unix administration ports.";
  if (tags.includes('Scanner')) return "Port Scan: Often used to identify exposed services and map network topology prior to an attack.";
  if (tags.includes('Recon')) return "Reconnaissance activity. The source is actively probing for structural weaknesses.";
  if (tags.includes('TOR')) return "Traffic originates from a TOR exit node, indicating intentional anonymization.";
  return "Anomalous traffic pattern detected. Requires further investigation.";
}

function InfoBadge({ label, value, color }: { label: string, value: string, color: string }) {
  if (!value || value === 'Unknown' || value === '—') return null;
  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '6px', border: `1px solid ${COLORS.outline}40` }}>
      <div style={{ color: COLORS.textDim, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
        {label}
      </div>
      <div style={{ color, fontSize: '0.9rem', fontWeight: 600 }}>
        {value}
      </div>
    </div>
  );
}

function formatTime(ts: string) {
  try {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch { return '—'; }
}

export function ThreatIntelligencePanel({ selectedSignal, setSelectedSignal, isMobile }: { selectedSignal: ProcessedThreat | null, setSelectedSignal: (s: ProcessedThreat | null) => void, isMobile: boolean }) {
  return (
    <AnimatePresence>
      {selectedSignal && (
        <motion.div 
          initial={{ opacity: 0, x: isMobile ? 0 : -50, y: isMobile ? 50 : 0 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: isMobile ? 0 : -50, y: isMobile ? 50 : 0 }}
          style={{
            position: 'absolute',
            top: isMobile ? 'auto' : '50%',
            bottom: isMobile ? (isMobile ? 80 : 0) : 'auto',
            left: isMobile ? 0 : 80,
            transform: isMobile ? 'none' : 'translateY(-50%)',
            width: isMobile ? '100%' : '420px',
            maxHeight: isMobile ? '80vh' : '90vh',
            overflowY: 'auto',
            background: 'rgba(28, 24, 24, 0.95)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${COLORS.outline}`,
            borderTop: `4px solid ${getArcColor(selectedSignal.type)}`,
            borderRadius: isMobile ? '16px 16px 0 0' : '8px',
            padding: '24px',
            zIndex: 60,
            boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
            fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif"
          }}
          className="custom-scrollbar"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <div style={{ color: COLORS.accent, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '4px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span>Threat Context</span>
                {selectedSignal.confidence && (
                  <span style={{ 
                    padding: '2px 6px', 
                    background: `${getConfidenceColor(selectedSignal.confidence)}20`, 
                    color: getConfidenceColor(selectedSignal.confidence), 
                    borderRadius: '4px',
                    fontSize: '0.6rem',
                    fontWeight: 'bold',
                    border: `1px solid ${getConfidenceColor(selectedSignal.confidence)}40`
                  }}>
                    {selectedSignal.confidence} CONFIDENCE
                  </span>
                )}
              </div>
              <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem' }}>{selectedSignal.classification || selectedSignal.type}</h3>
            </div>
            <button 
              onClick={() => setSelectedSignal(null)}
              style={{ background: 'transparent', border: 'none', color: COLORS.textDim, cursor: 'pointer', fontSize: '1.5rem', lineHeight: 1 }}
            >
              ×
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Why This Matters */}
            <div style={{ background: 'rgba(212, 201, 186, 0.05)', padding: '12px', borderRadius: '6px', borderLeft: `2px solid ${COLORS.accent}` }}>
              <div style={{ color: COLORS.accent, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px', fontWeight: 'bold' }}>
                Why This Matters
              </div>
              <div style={{ color: '#fff', fontSize: '0.85rem', lineHeight: 1.4 }}>
                {getExplanation(selectedSignal.tags || [], selectedSignal.type)}
              </div>
            </div>

            {/* Core Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              <InfoBadge label="Severity" value={selectedSignal.severity || 'Medium'} color={getArcColor(selectedSignal.type)} />
              <InfoBadge label="Protocol" value={selectedSignal.protocol || 'TCP/IP'} color={COLORS.text} />
              <InfoBadge label="Vector" value={selectedSignal.vector || 'Unknown'} color={COLORS.text} />
            </div>

            {/* Tags */}
            {selectedSignal.tags && selectedSignal.tags.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {selectedSignal.tags.map(tag => (
                  <span key={tag} style={{ 
                    fontSize: '0.7rem', 
                    padding: '4px 8px', 
                    background: 'rgba(255,255,255,0.05)', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    borderRadius: '4px', 
                    color: '#fff',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
            
            {/* Network Context */}
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '6px', border: `1px solid ${COLORS.outline}40` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: COLORS.textDim, fontSize: '0.75rem' }}>Source IP</span>
                <span style={{ color: '#fff', fontSize: '0.8rem', fontFamily: 'monospace' }}>{selectedSignal.source_ip}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: COLORS.textDim, fontSize: '0.75rem' }}>Origin</span>
                <span style={{ color: '#fff', fontSize: '0.8rem' }}>{selectedSignal.sourceFull}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: COLORS.textDim, fontSize: '0.75rem' }}>ASN</span>
                <span style={{ color: COLORS.textDim, fontSize: '0.8rem' }}>Unavailable</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: COLORS.textDim, fontSize: '0.75rem' }}>Provider</span>
                <span style={{ color: COLORS.textDim, fontSize: '0.8rem' }}>Unavailable</span>
              </div>

              {selectedSignal.target_country && selectedSignal.target_country !== 'Unknown' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', paddingTop: '8px', borderTop: `1px solid ${COLORS.outline}40` }}>
                  <span style={{ color: COLORS.textDim, fontSize: '0.75rem' }}>Target Region</span>
                  <span style={{ color: '#fff', fontSize: '0.8rem' }}>{selectedSignal.target_country}</span>
                </div>
              )}
            </div>

            {/* Feed Sources */}
            {selectedSignal.feedSources && selectedSignal.feedSources.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.03)', padding: '10px 12px', borderRadius: '6px' }}>
                <span style={{ color: COLORS.textDim, fontSize: '0.75rem' }}>Feed Source(s)</span>
                <span style={{ color: '#fff', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                  {selectedSignal.feedSources.join(', ')}
                </span>
              </div>
            )}

            {/* Signatures */}
            {(selectedSignal.cve || selectedSignal.malwareFamily) && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '12px', borderRadius: '6px', border: `1px solid ${COLORS.error}40` }}>
                {selectedSignal.cve && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: selectedSignal.malwareFamily ? '8px' : '0' }}>
                    <span style={{ color: COLORS.error, fontSize: '0.75rem', fontWeight: 600 }}>Known Vulnerability</span>
                    <span style={{ color: '#fff', fontSize: '0.8rem', fontFamily: 'monospace' }}>{selectedSignal.cve}</span>
                  </div>
                )}
                {selectedSignal.malwareFamily && selectedSignal.malwareFamily !== 'Unknown' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: COLORS.error, fontSize: '0.75rem', fontWeight: 600 }}>Malware Signature</span>
                    <span style={{ color: '#fff', fontSize: '0.8rem' }}>{selectedSignal.malwareFamily}</span>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', color: COLORS.textDim, fontSize: '0.7rem', fontFamily: 'monospace', marginTop: '4px' }}>
              <span>First Seen: {formatTime(selectedSignal.timestamp)}</span>
              <span>Last Seen: {formatTime(selectedSignal.timestamp)}</span>
            </div>
          </div>
          
          <style>{`
            .custom-scrollbar::-webkit-scrollbar { width: 4px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
