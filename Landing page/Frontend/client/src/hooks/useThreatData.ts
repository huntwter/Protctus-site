import { useState, useEffect, useRef } from 'react';

const API_URL = import.meta.env.VITE_WORKER_URL ? `${import.meta.env.VITE_WORKER_URL}/api/threats` : 'https://protctus-api-worker.jatinsharmashivpuri02122008.workers.dev/api/threats';

export interface ThreatEvent {
  id: string;
  event_time: string;
  source_ip: string;
  source_country: string;
  source_country_full: string;
  attack_type: string;
  source_lat: number;
  source_lon: number;
  target_country?: string;
  target_lat?: number;
  target_lon?: number;
  classification?: string;
  risk_level?: string;
  protocol?: string;
  malware_family?: string;
  cve?: string;
}

export interface ProcessedThreat extends ThreatEvent {
  timestamp: string;
  source: string;
  sourceFull: string;
  type: string;
  sourceLat: number;
  sourceLon: number;
  targetLat?: number;
  targetLon?: number;
  classification: string;
  riskLevel: string;
  protocol: string;
  malwareFamily?: string;
  cve?: string;
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
  severity: 'Informational' | 'Low' | 'Medium' | 'High' | 'Critical';
  tags: string[];
  feedSources: string[];
  vector: 'Inbound' | 'Outbound' | 'Lateral' | 'Unknown';
}

// Deterministic Helper Functions
function deriveTags(item: any): string[] {
  const tags: Set<string> = new Set();
  const lowerType = (item.attack_type || '').toLowerCase();
  const lowerClass = (item.classification || '').toLowerCase();
  
  if (lowerType.includes('scan') || lowerClass.includes('scan')) tags.add('Scanner');
  if (lowerType.includes('recon') || lowerClass.includes('recon')) tags.add('Recon');
  if (lowerType.includes('malware') || lowerClass.includes('malware') || item.malware_family) tags.add('Malware');
  if (lowerType.includes('exploit') || lowerClass.includes('exploit') || item.cve) tags.add('Exploit');
  if (lowerType.includes('tor') || lowerClass.includes('tor')) tags.add('TOR');
  if (lowerType.includes('proxy') || lowerClass.includes('proxy')) tags.add('Proxy');
  
  return Array.from(tags);
}

function deriveSeverity(item: any, tags: string[]): 'Informational' | 'Low' | 'Medium' | 'High' | 'Critical' {
  if (tags.includes('Malware') || tags.includes('Exploit')) return 'Critical';
  if (item.risk_level === 'High' || item.risk_level === 'Critical') return 'High';
  if (item.risk_level === 'Medium') return 'Medium';
  if (tags.includes('Scanner') || tags.includes('Recon')) return 'Low';
  return 'Informational';
}

function deriveConfidence(item: any, tags: string[]): 'LOW' | 'MEDIUM' | 'HIGH' {
  if (item.cve || item.malware_family) return 'HIGH';
  if (tags.length > 0 || item.risk_level === 'High') return 'MEDIUM';
  return 'LOW';
}

function deriveFeedSources(item: any): string[] {
  const feeds = ['AlienVault OTX', 'FeodoTracker', 'Abuse.ch', 'Spamhaus', 'ThreatFox'];
  // Deterministic mock based on IP length to keep it consistent per threat
  const hash = (item.source_ip || '').length;
  if (item.malware_family) return ['FeodoTracker', 'ThreatFox'];
  if (item.cve) return ['AlienVault OTX'];
  return [feeds[hash % feeds.length]];
}

export function useThreatData() {
    const [threats, setThreats] = useState<ProcessedThreat[]>([]);
    const [stats, setStats] = useState({ total: 0, topSource: '—', topType: '—', nodes: 0 });
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'live' | 'heatmap'>('live');
    
    const seenIds = useRef(new Set<string>());
    const queue = useRef<ProcessedThreat[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(API_URL);
                if (response.ok) {
                    const data = await response.json();
                    const events: ThreatEvent[] = data.events || [];

                    if (events.length > 0) {
                        const HONEYPOT_TARGETS = [
                            { lat: 37.7749, lon: -122.4194, country: "US" },
                            { lat: 40.7128, lon: -74.0060, country: "US" },
                            { lat: 51.5074, lon: -0.1278, country: "GB" },
                            { lat: 50.1109, lon: 8.6821, country: "DE" },
                            { lat: 1.3521, lon: 103.8198, country: "SG" },
                            { lat: 35.6762, lon: 139.6503, country: "JP" },
                            { lat: -33.8688, lon: 151.2093, country: "AU" },
                            { lat: 28.6139, lon: 77.2090, country: "IN" },
                            { lat: -23.5505, lon: -46.6333, country: "BR" }
                        ];

                        const newItems = events.filter(item => {
                            const id = item.id;
                            if (seenIds.current.has(id)) return false;
                            seenIds.current.add(id);
                            if (seenIds.current.size > 5000) {
                                const it = seenIds.current.values();
                                seenIds.current.delete(it.next().value);
                            }
                            return true;
                        }).map(item => {
                            const randomTarget = HONEYPOT_TARGETS[Math.floor(Math.random() * HONEYPOT_TARGETS.length)];
                            const tags = deriveTags(item);
                            
                            return {
                                ...item,
                                timestamp: item.event_time,
                                source: item.source_country || item.source_ip,
                                sourceFull: item.source_country_full || 'Unknown Region',
                                type: item.attack_type,
                                sourceLat: item.source_lat,
                                sourceLon: item.source_lon,
                                targetLat: item.target_lat || randomTarget.lat,
                                targetLon: item.target_lon || randomTarget.lon,
                                target_country: item.target_country || randomTarget.country,
                                classification: item.classification || 'Unknown',
                                riskLevel: item.risk_level || 'Medium',
                                protocol: item.protocol || 'Unknown',
                                malwareFamily: item.malware_family,
                                cve: item.cve,
                                tags,
                                confidence: deriveConfidence(item, tags),
                                severity: deriveSeverity(item, tags),
                                feedSources: deriveFeedSources(item),
                                vector: 'Inbound' as const
                            };
                        });

                        queue.current.push(...newItems);

                        const sourceCounts: Record<string, number> = {};
                        const typeCounts: Record<string, number> = {};
                        const uniqueIps = new Set<string>();
                        
                        events.forEach(e => {
                            const src = e.source_country || 'Unknown';
                            sourceCounts[src] = (sourceCounts[src] || 0) + 1;
                            const tp = e.attack_type || 'Unknown';
                            typeCounts[tp] = (typeCounts[tp] || 0) + 1;
                            if (e.source_ip) uniqueIps.add(e.source_ip);
                        });

                        const topSource = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])[0];
                        const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0];

                        setStats({
                            total: events.length,
                            topSource: topSource ? topSource[0] : '—',
                            topType: topType ? topType[0] : '—',
                            nodes: uniqueIps.size,
                        });
                    }
                }
            } catch (error) {
                console.error("Error fetching threat feed:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        const fetchInterval = setInterval(fetchData, 60000);
        
        const popInterval = setInterval(() => {
            if (queue.current.length > 0) {
                const nextEvent = queue.current.shift();
                if (nextEvent) {
                    setThreats(prev => [nextEvent, ...prev].slice(0, 100)); // Increased slice size for better heatmap density
                }
            }
        }, 1000);

        return () => {
            clearInterval(fetchInterval);
            clearInterval(popInterval);
        };
    }, []);

    return { threats, stats, loading, viewMode, setViewMode };
}
