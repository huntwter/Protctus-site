import React from "react";
import { useThreatData } from "../hooks/useThreatData";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";

const COLORS = {
  bg: '#1C1818',
  accent: '#D4C9BA',
  error: '#EF4444',
  arcMed: '#F59E0B',
  arcLow: '#10B981',
  textDim: '#7F909F',
};

function getFeedColor(type: string) {
  if (!type) return COLORS.arcMed;
  const t = type.toLowerCase();
  if (t.includes('malware') || t.includes('ransomware') || t.includes('trojan') || t.includes('c2')) return COLORS.error;
  if (t.includes('ddos') || t.includes('brute') || t.includes('exploit')) return COLORS.error;
  if (t.includes('ssh') || t.includes('ftp') || t.includes('telnet')) return COLORS.arcMed;
  if (t.includes('scan') || t.includes('probe') || t.includes('recon')) return COLORS.arcLow;
  return COLORS.arcMed;
}

function formatTime(ts: string) {
  try {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch { return '—'; }
}

export default function ProtctusFeed() {
  const { threats, stats, loading } = useThreatData();

  return (
    <div className="min-h-screen bg-[#1C1818] font-sans overflow-x-hidden pt-24 px-4 pb-12">
      <Helmet>
        <title>Live Threat Feed | Protctus</title>
        <meta name="description" content="Real-time global threat signals intercepted by Protctus." />
        <meta property="og:site_name" content="Protctus" />
        <meta property="og:title" content="Live Threat Feed | Protctus" />
        <meta property="og:description" content="Real-time global threat signals intercepted by Protctus." />
        <meta property="og:type" content="website" />
      </Helmet>

      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-widest text-[#D4C9BA]">Live Intelligence Feed</h1>
            <p className="text-[#7F909F] mt-2 tracking-wide font-light">Real-time global threat signals intercepted by Protctus.</p>
          </div>
          <Link href="/">
            <button className="border border-white/20 px-6 py-2 rounded text-sm text-white/80 hover:bg-white/5 transition-colors uppercase tracking-widest">
              Return to Base
            </button>
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="ACTIVE THREATS" value={stats.total} color={COLORS.error} />
          <StatCard label="TOP SOURCE" value={stats.topSource} color="#fff" />
          <StatCard label="TOP METHOD" value={stats.topType} color={COLORS.arcMed} />
          <StatCard label="NODES" value={stats.nodes} color={COLORS.arcLow} />
        </div>

        {/* Feed List */}
        <div className="flex flex-col gap-3 relative min-h-[400px]">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-spin w-8 h-8 border-2 border-white/20 border-t-[#D4C9BA] rounded-full"></div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {threats.slice(0, 50).map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="bg-[#2A2B31]/60 backdrop-blur-md rounded border border-white/5 p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-[#2A2B31]/80 transition-colors"
                style={{ borderLeft: `3px solid ${getFeedColor(item.type)}` }}
              >
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-bold uppercase tracking-widest text-[#f0f0f0]">{item.type || 'Unknown Signal'}</span>
                  <div className="flex items-center gap-2 text-xs font-mono text-white/60">
                    <span className="text-[#D4C9BA]">{item.sourceFull}</span>
                    <span>|</span>
                    <span className="text-white/90">{item.source_ip}</span>
                  </div>
                </div>
                
                <div className="text-xs font-mono text-white/40">
                  {formatTime(item.timestamp)}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {!loading && threats.length === 0 && (
            <div className="text-center py-20 text-[#7F909F] tracking-widest uppercase text-sm">
              No active signals detected.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string, value: string | number, color: string }) {
  return (
    <div className="bg-[#2A2B31]/60 border border-white/5 p-4 rounded text-center">
      <div className="text-[10px] uppercase tracking-[0.15em] text-[#7F909F] mb-2">{label}</div>
      <div className="text-xl font-bold font-mono" style={{ color }}>{value}</div>
    </div>
  );
}
