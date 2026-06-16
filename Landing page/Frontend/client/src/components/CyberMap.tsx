import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import Globe, { GlobeMethods } from 'react-globe.gl';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { ProcessedThreat } from '../hooks/useThreatData';

// ─── Protctus Color Palette ───
const COLORS = {
  bg:        '#1C1818',
  surface:   '#2A2B31',
  text:      '#e3e3e3',
  textDim:   '#7F909F',
  accent:    '#D4C9BA',
  success:   '#10B981',
  error:     '#EF4444',
  outline:   '#4A5568',
  arcHigh:   '#EF4444',   
  arcMed:    '#F59E0B',   
  arcLow:    '#10B981',   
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

export function CyberMap({ 
  threats, 
  stats, 
  loading, 
  viewMode, 
  setViewMode, 
  setSelectedSignal 
}: { 
  threats: ProcessedThreat[], 
  stats: any, 
  loading: boolean, 
  viewMode: 'live' | 'heatmap', 
  setViewMode: (mode: 'live' | 'heatmap') => void,
  setSelectedSignal: (signal: ProcessedThreat) => void 
}) {
  const globeRef = useRef<GlobeMethods>();
  const [dimensions, setDimensions] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [globeReady, setGlobeReady] = useState(false);
  const [hexData, setHexData] = useState<any[]>([]);
  
  // Embed Mode Support
  const isEmbed = new URLSearchParams(window.location.search).get('embed') === 'true';

  useEffect(() => {
    fetch('https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(data => setHexData(data.features));
  }, []);

  useEffect(() => {
    const onResize = () => setDimensions({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const onGlobeReady = useCallback(() => {
    setGlobeReady(true);
    if (globeRef.current) {
      const controls = globeRef.current.controls();
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.4;
      controls.enableDamping = true;
      controls.dampingFactor = 0.1;
      controls.minDistance = 180;
      controls.maxDistance = 500;
      globeRef.current.pointOfView({ lat: 20, lng: 30, altitude: 2.5 }, 0);
    }
  }, []);

  const isLive = viewMode === 'live';

  const pointsData = useMemo(() => {
    if (!isLive) return [];
    const seen = new Set();
    return threats
      .filter(t => t.sourceLat && t.sourceLon)
      .filter(t => {
        const key = `${t.sourceLat.toFixed(1)}_${t.sourceLon.toFixed(1)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 150)
      .map(t => ({
        lat: t.sourceLat,
        lng: t.sourceLon,
        size: 0.35,
        color: getArcColor(t.type),
        label: t.sourceFull,
      }));
  }, [threats, isLive]);

  const ringsData = useMemo(() => {
    if (!isLive) return [];
    const seen = new Set();
    return threats
      .filter(t => t.sourceLat && t.sourceLon)
      .filter(t => {
        const key = `${t.sourceLat.toFixed(1)}_${t.sourceLon.toFixed(1)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 50)
      .map(t => ({
        lat: t.sourceLat,
        lng: t.sourceLon,
        maxR: Math.random() * 3 + 2,
        propagationSpeed: 1.5,
        repeatPeriod: 1200 + Math.random() * 800,
        color: getArcColor(t.type),
      }));
  }, [threats, isLive]);

  const arcsData = useMemo(() => {
    if (!isLive) return [];
    return threats
      .filter(t => t.sourceLat && t.sourceLon && t.targetLat && t.targetLon)
      .slice(0, 30)
      .map(t => ({
        startLat: t.sourceLat,
        startLng: t.sourceLon,
        endLat: t.targetLat,
        endLng: t.targetLon,
        color: getArcColor(t.type),
        data: t
      }));
  }, [threats, isLive]);

  const heatmapData = useMemo(() => {
    if (isLive) return [];
    return threats.filter(t => t.sourceLat && t.sourceLon).map(t => ({
      lat: t.sourceLat,
      lng: t.sourceLon,
      weight: t.riskLevel === 'Critical' ? 10 : t.riskLevel === 'High' ? 5 : 1
    }));
  }, [threats, isLive]);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: COLORS.bg,
      position: 'relative',
      overflow: 'hidden',
      fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
    }}>
      <Globe
        ref={globeRef}
        width={dimensions.w}
        height={dimensions.h}
        onGlobeReady={onGlobeReady}
        backgroundColor={COLORS.bg}
        showGlobe={true}
        showAtmosphere={true}
        atmosphereColor={COLORS.arcHigh}
        atmosphereAltitude={0.15}
        hexPolygonsData={hexData}
        hexPolygonResolution={3}
        hexPolygonMargin={0.3}
        hexPolygonColor={() => `${COLORS.accent}90`}
        hexPolygonAltitude={0.015}
        globeMaterial={(() => {
          const mat = new THREE.MeshPhongMaterial({
            color: '#13141a',
            emissive: '#000000',
            shininess: 40,
            transparent: false,
            opacity: 1,
          });
          return mat;
        })()}
        
        // Live Signals Layers
        pointsData={pointsData}
        pointColor={d => d.color}
        pointAltitude={0.01}
        pointRadius={d => d.size}
        pointsMerge={false}
        ringsData={ringsData}
        ringColor={d => () => d.color}
        ringMaxRadius={d => d.maxR}
        ringPropagationSpeed={d => d.propagationSpeed}
        ringRepeatPeriod={d => d.repeatPeriod}
        arcsData={arcsData}
        arcColor={d => [d.color, d.color]}
        arcDashLength={0.4}
        arcDashGap={1}
        arcDashInitialGap={() => Math.random()}
        arcDashAnimateTime={1500}
        arcStroke={0.5}
        onArcClick={(arc: any) => setSelectedSignal(arc.data)}
        
        // Heatmap Layer
        hexBinPointsData={heatmapData}
        hexBinPointWeight="weight"
        hexBinResolution={4}
        hexMargin={0.2}
        hexTopColor={() => COLORS.arcHigh}
        hexSideColor={() => COLORS.arcMed}
        hexBinMerge={true}
      />

      <div style={{
        position: 'absolute',
        top: isEmbed ? 20 : 80,
        left: 0,
        right: 0,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '4px',
        padding: '12px 16px',
        zIndex: 20,
        pointerEvents: 'none',
      }}>
        <StatBox label="ACTIVE THREATS" value={stats.total} color={COLORS.error} />
        <StatBox label="TOP SOURCE" value={stats.topSource} color={COLORS.text} />
        <StatBox label="TOP METHOD" value={stats.topType} color={COLORS.arcMed} />
        <StatBox label="NODES" value={stats.nodes} color={COLORS.success} />
      </div>

      <div style={{
        position: 'absolute',
        bottom: 10,
        left: 0,
        right: 0,
        textAlign: 'center',
        zIndex: 20,
        pointerEvents: 'none',
        color: COLORS.textDim,
        fontSize: '0.65rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
      }}>
        COPYRIGHT © {new Date().getFullYear()} PROTCTUS INC. ALL RIGHTS RESERVED.
      </div>

      {/* Floating Control Deck */}
      <div style={{
        position: 'absolute',
        bottom: 40,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '8px',
        background: 'rgba(42, 43, 49, 0.75)',
        backdropFilter: 'blur(16px)',
        padding: '6px',
        borderRadius: '8px',
        border: `1px solid ${COLORS.outline}`,
        zIndex: 40,
      }}>
        <button
          onClick={() => setViewMode('live')}
          style={{
            padding: '8px 16px',
            background: viewMode === 'live' ? COLORS.accent : 'transparent',
            color: viewMode === 'live' ? '#000' : COLORS.text,
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            transition: 'all 0.2s'
          }}
        >
          Live Signals
        </button>
        <button
          onClick={() => setViewMode('heatmap')}
          style={{
            padding: '8px 16px',
            background: viewMode === 'heatmap' ? COLORS.accent : 'transparent',
            color: viewMode === 'heatmap' ? '#000' : COLORS.text,
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            transition: 'all 0.2s'
          }}
        >
          Risk Heatmap
        </button>
      </div>

      {/* Attack Intelligence Panel extracted to layout */}

      <div style={{
        position: 'absolute',
        top: dimensions.w < 768 ? 'auto' : 0,
        bottom: dimensions.w < 768 ? 90 : 0,
        left: dimensions.w < 768 ? 0 : 'auto',
        right: 0,
        width: dimensions.w < 768 ? '100%' : '450px',
        height: dimensions.w < 768 ? '30%' : '100%',
        padding: dimensions.w < 768 ? '1rem' : '7rem 2rem 6rem 2rem',
        background: dimensions.w < 768 ? 'linear-gradient(to top, rgba(28,24,24,0.95) 60%, transparent)' : 'none',
        overflowY: 'hidden',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        pointerEvents: 'none',
      }}>
        <div>
          <div style={{
            fontSize: '0.65rem',
            textTransform: 'uppercase',
            letterSpacing: '0.2rem',
            color: COLORS.accent,
            fontWeight: 600,
            borderBottom: `1px solid ${COLORS.outline}`,
            paddingBottom: '8px',
            marginBottom: '8px',
            textShadow: `0 0 10px ${COLORS.accent}40`
          }}>{isLive ? 'Live Signals' : 'Heatmap Activity'}</div>
        </div>
        <ul style={{
          listStyle: 'none',
          padding: 0,
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          overflowY: 'auto',
          height: '100%',
          paddingRight: '6px',
          pointerEvents: 'auto',
        }} className="no-scrollbar">
          <AnimatePresence initial={false}>
            {threats.slice(0, 30).map((item) => (
              <motion.li
                key={item.id}
                onClick={() => setSelectedSignal(item)}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
                whileHover={{
                  background: 'rgba(28, 24, 24, 0.9)',
                  borderLeftColor: COLORS.accent,
                  x: -5
                }}
                style={{
                  background: 'rgba(42, 43, 49, 0.65)',
                  backdropFilter: 'blur(16px)',
                  borderRadius: '4px',
                  padding: '14px 18px',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderLeft: `2px solid ${getArcColor(item.type)}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    color: '#f0f0f0',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                  }}>{item.classification || item.type}</span>
                  <span style={{
                    fontSize: '0.7rem',
                    color: 'rgba(255,255,255,0.4)',
                    fontFamily: '"JetBrains Mono", monospace',
                  }}>{formatTime(item.timestamp)}</span>
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.75rem',
                  color: 'rgba(255,255,255,0.6)',
                  fontFamily: '"JetBrains Mono", monospace',
                }}>
                  <span>{item.sourceFull}</span>
                  <span style={{ color: `${COLORS.accent}80`, fontSize: '0.6rem' }}>|</span>
                  <span style={{ color: '#fff' }}>{item.source_ip}</span>
                  {item.target_country && (
                    <>
                      <span style={{ color: `${COLORS.accent}80`, fontSize: '0.6rem' }}>→</span>
                      <span>{item.target_country}</span>
                    </>
                  )}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      {loading && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          background: COLORS.bg,
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: 32, height: 32, border: `2px solid ${COLORS.outline}`,
              borderTopColor: COLORS.accent, borderRadius: '50%',
              animation: 'spin 0.8s linear infinite', margin: '0 auto 12px',
            }}/>
            <div style={{ color: COLORS.textDim, fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase' }}>
              Syncing Global Threat Network...
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 0; }
        * { -webkit-tap-highlight-color: transparent; }
      `}</style>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string, value: string | number, color: string }) {
  return (
    <div style={{
      background: '#2A2B31cc',
      backdropFilter: 'blur(12px)',
      borderRadius: '6px',
      padding: '8px 16px',
      textAlign: 'center',
      minWidth: '90px',
      border: '1px solid #4A556840',
    }}>
      <div style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '1px', color: '#7F909F', marginBottom: '2px' }}>
        {label}
      </div>
      <div style={{ fontSize: '16px', fontWeight: 700, color, fontFamily: 'monospace' }}>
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
