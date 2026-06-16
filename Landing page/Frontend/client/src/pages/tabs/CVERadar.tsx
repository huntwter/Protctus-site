import React, { useMemo } from 'react';
import { ProcessedThreat } from '../../hooks/useThreatData';
import { motion, AnimatePresence } from 'framer-motion';

const COLORS = {
  accent: '#D4C9BA',
  error: '#EF4444',
  textDim: '#7F909F',
};

interface Props {
  threats: ProcessedThreat[];
  setSelectedSignal: (s: ProcessedThreat) => void;
}

export default function CVERadar({ threats, setSelectedSignal }: Props) {
  
  const cveList = useMemo(() => {
    const counts: Record<string, { count: number, recent: ProcessedThreat }> = {};
    
    threats.forEach(t => {
      if (t.cve) {
        if (!counts[t.cve]) {
          counts[t.cve] = { count: 0, recent: t };
        }
        counts[t.cve].count += 1;
        // Keep the most recent threat as reference
        if (new Date(t.timestamp) > new Date(counts[t.cve].recent.timestamp)) {
          counts[t.cve].recent = t;
        }
      }
    });

    return Object.entries(counts)
      .map(([cve, data]) => ({ cve, count: data.count, threat: data.recent }))
      .sort((a, b) => b.count - a.count); // Sort by most active
  }, [threats]);

  return (
    <div className="p-8 md:p-12 max-w-5xl mx-auto font-sans">
      <div className="border-b border-white/10 pb-6 mb-8">
        <h1 className="text-3xl font-bold uppercase tracking-widest text-[#D4C9BA]">CVE Radar</h1>
        <p className="text-[#7F909F] mt-2 tracking-wide font-light">Actively exploited vulnerabilities intercepted in the live stream.</p>
      </div>

      <div className="flex flex-col gap-4">
        <AnimatePresence initial={false}>
          {cveList.map((item, index) => (
            <motion.div
              key={item.cve}
              onClick={() => setSelectedSignal(item.threat)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="bg-[#2A2B31]/80 backdrop-blur-md rounded border border-white/5 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-[#3A3B41]/80 transition-colors cursor-pointer"
              style={{ borderLeft: `4px solid ${COLORS.error}` }}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold font-mono tracking-widest text-[#EF4444]">{item.cve}</span>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-1 bg-[#EF4444]/20 rounded text-[#EF4444] border border-[#EF4444]/30">
                    Critical Severity
                  </span>
                </div>
                <div className="text-sm text-white/70">
                  Associated Threat: <span className="text-[#D4C9BA]">{item.threat.classification || item.threat.type}</span>
                </div>
              </div>

              <div className="flex items-center gap-8">
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-black font-mono text-white">{item.count}</span>
                  <span className="text-[10px] uppercase tracking-widest text-[#7F909F]">Live Hits</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-xs text-white/40 font-mono">Last Seen</span>
                  <span className="text-sm font-mono text-[#D4C9BA]">{new Date(item.threat.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {cveList.length === 0 && (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-lg bg-[#2A2B31]/40">
            <div className="text-[#D4C9BA] font-bold uppercase tracking-widest mb-2">No Active Exploits Detected</div>
            <div className="text-[#7F909F] text-sm">The current live data stream contains no verified CVE tags.</div>
          </div>
        )}
      </div>
    </div>
  );
}
