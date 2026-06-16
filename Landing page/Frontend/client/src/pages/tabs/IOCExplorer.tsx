import React, { useState } from 'react';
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

export default function IOCExplorer({ threats, setSelectedSignal }: Props) {
  const [query, setQuery] = useState('');

  const results = query.length > 2 ? threats.filter(t => 
    t.source_ip.includes(query) || 
    t.sourceFull.toLowerCase().includes(query.toLowerCase()) ||
    (t.malwareFamily && t.malwareFamily.toLowerCase().includes(query.toLowerCase())) ||
    (t.cve && t.cve.toLowerCase().includes(query.toLowerCase()))
  ) : [];

  return (
    <div className="p-8 md:p-12 max-w-5xl mx-auto font-sans flex flex-col h-full">
      <div className="border-b border-white/10 pb-6 mb-8 text-center">
        <h1 className="text-3xl font-bold uppercase tracking-widest text-[#D4C9BA]">IOC Explorer</h1>
        <p className="text-[#7F909F] mt-2 tracking-wide font-light">Investigate Indicators of Compromise across the live ephemeral dataset.</p>
      </div>

      <div className="relative mb-8">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
        <input 
          type="text"
          placeholder="Search by IP Address, Country, CVE, or Malware Signature..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="w-full bg-[#2A2B31]/60 border-2 border-white/10 text-white pl-12 pr-4 py-4 rounded-lg text-lg focus:outline-none focus:border-[#D4C9BA] transition-colors backdrop-blur-md shadow-lg"
        />
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {query.length > 2 ? (
          results.length > 0 ? (
            <div className="flex flex-col gap-4">
              <AnimatePresence initial={false}>
                {results.map((item) => (
                  <motion.div
                    key={item.id}
                    onClick={() => setSelectedSignal(item)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#2A2B31]/80 backdrop-blur-md rounded border border-white/5 p-4 hover:bg-[#3A3B41]/80 transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-[#f0f0f0] font-mono text-lg">{item.source_ip}</span>
                        <span className="text-[10px] uppercase tracking-wider px-2 py-1 bg-black/40 rounded text-[#7F909F] border border-white/5">
                          IPv4 Address
                        </span>
                      </div>
                      <span className="text-xs text-[#7F909F] font-mono">{new Date(item.timestamp).toLocaleString()}</span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-black/20 p-3 rounded border border-white/5">
                      <div>
                        <div className="text-[10px] text-[#7F909F] uppercase mb-1">Origin</div>
                        <div className="text-sm text-white">{item.sourceFull}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#7F909F] uppercase mb-1">Threat Type</div>
                        <div className="text-sm text-[#D4C9BA]">{item.classification || item.type}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#7F909F] uppercase mb-1">Protocol</div>
                        <div className="text-sm text-white font-mono">{item.protocol || 'TCP/IP'}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#7F909F] uppercase mb-1">Confidence</div>
                        <div className="text-sm text-green-400">Verified</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-20 text-[#7F909F] tracking-widest uppercase text-sm">
              No matching indicators found in the active session.
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center h-64 opacity-50">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={COLORS.textDim} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
            <div className="text-[#7F909F] tracking-widest uppercase text-xs">
              Enter at least 3 characters to begin deep search.
            </div>
          </div>
        )}
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
      `}</style>
    </div>
  );
}
