import React, { useState, useMemo } from 'react';
import { ProcessedThreat } from '../../hooks/useThreatData';
import { motion, AnimatePresence } from 'framer-motion';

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

function getFeedColor(severity: string) {
  if (severity === 'Critical') return COLORS.error;
  if (severity === 'High') return '#F97316'; // Orange
  if (severity === 'Medium') return COLORS.arcMed;
  if (severity === 'Low') return COLORS.arcLow;
  return COLORS.textDim;
}

function formatTime(ts: string) {
  try {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch { return '—'; }
}

interface Props {
  threats: ProcessedThreat[];
  stats: any;
  loading: boolean;
  setSelectedSignal: (s: ProcessedThreat) => void;
}

export default function ThreatFeed({ threats, stats, loading, setSelectedSignal }: Props) {
  const [filter, setFilter] = useState('');
  const [focusMode, setFocusMode] = useState(false);

  // Derived Analytics from current ephemeral window
  const analytics = useMemo(() => {
    const clusters: Record<string, number> = { Recon: 0, Malware: 0, Exploit: 0, Scanner: 0, TOR: 0, Proxy: 0 };
    const protocols: Record<string, number> = {};
    const sources: Record<string, number> = {};
    const feeds: Record<string, number> = {};
    const activeCountries = new Set<string>();

    threats.forEach(t => {
      // Clusters
      t.tags?.forEach(tag => { if (clusters[tag] !== undefined) clusters[tag]++; });
      // Protocols
      const p = t.protocol || 'Unknown';
      protocols[p] = (protocols[p] || 0) + 1;
      // Sources
      sources[t.sourceFull] = (sources[t.sourceFull] || 0) + 1;
      // Feeds
      t.feedSources?.forEach(f => { feeds[f] = (feeds[f] || 0) + 1; });
      // Countries
      if (t.sourceFull !== 'Unknown Region') activeCountries.add(t.sourceFull);
    });

    const topSources = Object.entries(sources).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const protoEntries = Object.entries(protocols).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const feedEntries = Object.entries(feeds).sort((a, b) => b[1] - a[1]);

    return { clusters, topSources, protoEntries, feedEntries, activeCountries: activeCountries.size };
  }, [threats]);

  const filteredThreats = threats.filter(t => 
    t.source_ip.includes(filter) || 
    t.type.toLowerCase().includes(filter.toLowerCase()) ||
    t.sourceFull.toLowerCase().includes(filter.toLowerCase()) ||
    (t.tags && t.tags.some(tag => tag.toLowerCase().includes(filter.toLowerCase())))
  );

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(threats, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `threat-feed-${new Date().toISOString()}.json`;
    a.click();
  };

  const exportCSV = () => {
    if (threats.length === 0) return;
    const keys = ['id', 'timestamp', 'source_ip', 'sourceFull', 'type', 'severity', 'confidence', 'protocol', 'vector'];
    const csvContent = [
      keys.join(','),
      ...threats.map(t => keys.map(k => `"${(t as any)[k] || ''}"`).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `threat-feed-${new Date().toISOString()}.csv`;
    a.click();
  };

  return (
    <div className="h-full flex flex-col font-sans bg-[#1C1818] overflow-hidden">
      
      {/* Top Bar */}
      <div className="flex-shrink-0 flex flex-col md:flex-row justify-between items-center border-b border-white/10 px-6 py-4 bg-[#1C1818] z-20 shadow-md gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <h1 className="text-xl font-bold uppercase tracking-widest text-[#D4C9BA] hidden md:block">Threat Feed</h1>
          <button 
            onClick={() => setFocusMode(!focusMode)}
            className={`px-4 py-1.5 rounded border border-white/20 text-xs font-mono uppercase tracking-widest transition-colors ${focusMode ? 'bg-[#D4C9BA] text-black' : 'text-white hover:bg-white/5'}`}
          >
            {focusMode ? 'Exit Focus Mode' : 'Focus Mode'}
          </button>
          
          <div className="flex gap-2">
            <button onClick={exportJSON} className="px-3 py-1.5 rounded border border-white/10 text-[10px] text-white/70 uppercase tracking-wider hover:bg-white/5">JSON</button>
            <button onClick={exportCSV} className="px-3 py-1.5 rounded border border-white/10 text-[10px] text-white/70 uppercase tracking-wider hover:bg-white/5">CSV</button>
          </div>
        </div>

        {/* Live Threat Ticker */}
        <div className="flex-1 overflow-hidden h-8 flex items-center mx-4 bg-white/5 rounded border border-white/5 px-4 relative">
          <div className="text-[10px] uppercase tracking-widest text-white/40 absolute left-4 z-10 bg-[#1C1818] px-2">Live Stream</div>
          <div className="flex gap-8 animate-ticker whitespace-nowrap pl-24">
            {threats.slice(0, 15).map((t, i) => (
              <span key={`${t.id}-${i}`} className="text-xs font-mono text-white/60">
                <span style={{color: getFeedColor(t.severity)}}>{t.classification || t.type}</span> 
                {' '} {t.source} → {t.target_country}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Column (Widgets) */}
        <AnimatePresence>
          {!focusMode && (
            <motion.div 
              initial={{ opacity: 0, width: 0, x: -50 }}
              animate={{ opacity: 1, width: 320, x: 0 }}
              exit={{ opacity: 0, width: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="hidden md:flex flex-col border-r border-white/10 overflow-y-auto custom-scrollbar bg-[#1C1818] z-10 flex-shrink-0"
            >
              <div className="p-6 flex flex-col gap-6">
                
                {/* Live Snapshot */}
                <div>
                  <h3 className="text-[10px] uppercase tracking-[2px] text-[#7F909F] mb-3">Live Snapshot</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white/5 p-3 rounded border border-white/5">
                      <div className="text-2xl font-mono text-white">{threats.length}</div>
                      <div className="text-[9px] uppercase tracking-wider text-white/40">Events</div>
                    </div>
                    <div className="bg-white/5 p-3 rounded border border-white/5">
                      <div className="text-2xl font-mono text-[#D4C9BA]">{analytics.activeCountries}</div>
                      <div className="text-[9px] uppercase tracking-wider text-white/40">Countries</div>
                    </div>
                  </div>
                </div>

                {/* Threat Clusters */}
                <div>
                  <h3 className="text-[10px] uppercase tracking-[2px] text-[#7F909F] mb-3">Active Clusters</h3>
                  <div className="flex flex-col gap-2">
                    {Object.entries(analytics.clusters).filter(([_, count]) => count > 0).map(([cluster, count]) => (
                      <div key={cluster} className="flex justify-between items-center text-xs font-mono bg-white/5 px-3 py-2 rounded">
                        <span className="text-white/80">{cluster}</span>
                        <span className="text-[#D4C9BA]">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Feed Health */}
                <div>
                  <h3 className="text-[10px] uppercase tracking-[2px] text-[#7F909F] mb-3">Feed Health</h3>
                  <div className="flex flex-col gap-2">
                    {analytics.feedEntries.map(([feed, count]) => (
                      <div key={feed} className="flex flex-col gap-1 bg-white/5 p-2 rounded">
                        <div className="flex justify-between text-xs">
                          <span className="text-white/90">{feed}</span>
                          <span className="text-[#10B981] font-mono text-[10px]">ONLINE</span>
                        </div>
                        <div className="text-[9px] text-white/40 uppercase tracking-widest">{Math.round((count / threats.length) * 100)}% Contribution</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Sources */}
                <div>
                  <h3 className="text-[10px] uppercase tracking-[2px] text-[#7F909F] mb-3">Top Sources</h3>
                  <div className="flex flex-col gap-2">
                    {analytics.topSources.map(([source, count], idx) => (
                      <div key={source} className="flex items-center gap-3 text-xs">
                        <span className="text-white/30 font-mono">{idx + 1}</span>
                        <span className="text-white/80 flex-1 truncate">{source}</span>
                        <span className="text-[#D4C9BA] font-mono">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center Column (Feed) */}
        <div className="flex-1 flex flex-col overflow-hidden relative bg-[#1C1818]">
          
          {/* Filter Deck */}
          <div className="p-6 border-b border-white/5 flex-shrink-0">
             <input 
              type="text" 
              placeholder="Search IP, Country, Protocol, or Tag..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full bg-[#2A2B31]/60 border border-white/20 text-white px-4 py-3 rounded text-sm focus:outline-none focus:border-[#D4C9BA] transition-colors shadow-inner"
            />
          </div>

          {/* Event Grid */}
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar relative">
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-2 border-white/20 border-t-[#D4C9BA] rounded-full"></div>
              </div>
            )}

            <div className="flex flex-col gap-3 pb-20">
              <AnimatePresence initial={false}>
                {filteredThreats.slice(0, 100).map((item) => (
                  <motion.div
                    key={item.id}
                    onClick={() => setSelectedSignal(item)}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="bg-[#2A2B31]/80 backdrop-blur-md rounded border border-white/5 p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-[#3A3B41]/80 transition-colors cursor-pointer group"
                    style={{ borderLeft: `3px solid ${getFeedColor(item.severity)}` }}
                  >
                    <div className="flex flex-col gap-1 w-full md:w-[25%]">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold uppercase tracking-widest text-[#f0f0f0] truncate">{item.classification || item.type}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono text-white/60">
                        <span className="text-[#D4C9BA]">{item.source_ip}</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-1 w-full md:w-[35%]">
                      <div className="flex items-center gap-2 text-xs font-mono text-white/60 truncate">
                        <span className="text-white/80">{item.sourceFull}</span>
                        <span className="text-white/30">→</span>
                        <span className="text-white/60">{item.target_country || 'Unknown'}</span>
                      </div>
                      <div className="flex gap-2">
                        {item.tags?.slice(0,2).map(tag => (
                          <span key={tag} className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-white/5 rounded text-white/50 border border-white/10">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col items-end w-full md:w-[20%] gap-1">
                      <span className="text-[10px] uppercase tracking-wider text-white/40">
                        {item.vector}
                      </span>
                      <span className="text-[10px] font-mono text-white/60">
                        {item.protocol || 'TCP/IP'}
                      </span>
                    </div>

                    <div className="flex flex-col items-end w-full md:w-[20%] gap-1">
                      <span className="text-xs font-mono text-white/40">{formatTime(item.timestamp)}</span>
                      <span style={{ color: getFeedColor(item.severity) }} className="text-[10px] uppercase tracking-wider font-bold">
                        {item.severity}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {!loading && filteredThreats.length === 0 && (
              <div className="text-center py-20 text-[#7F909F] tracking-widest uppercase text-sm">
                No signals match the current criteria.
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-ticker {
          animation: ticker 30s linear infinite;
        }
      `}</style>
    </div>
  );
}
