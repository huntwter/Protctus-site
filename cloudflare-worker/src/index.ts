import { Hono } from 'hono'
import { cors } from 'hono/cors'

export type Env = {
  DB: D1Database
  THREAT_CACHE: KVNamespace
  ALIENVAULT_API_KEY?: string
}

const app = new Hono<{ Bindings: Env }>()

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}))

// --- BLOGS API ---
app.get('/api/blogs', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM blogs ORDER BY updated_at DESC').all()
  return c.json(results || [])
})

app.get('/api/blogs/:slug', async (c) => {
  const slug = c.req.param('slug')
  const blog = await c.env.DB.prepare('SELECT * FROM blogs WHERE slug = ?').bind(slug).first()
  if (!blog) return c.notFound()
  return c.json(blog)
})

app.post('/api/blogs', async (c) => {
  const body = await c.req.json()
  const { title, slug, excerpt, content, image } = body
  
  await c.env.DB.prepare(
    'INSERT INTO blogs (slug, title, excerpt, content, image) VALUES (?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET title=excluded.title, excerpt=excluded.excerpt, content=excluded.content, image=excluded.image, updated_at=CURRENT_TIMESTAMP'
  ).bind(slug, title, excerpt, content, image).run()
  
  return c.json({ success: true, slug })
})

// --- CONTACTS API ---
app.get('/api/contacts', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all()
  return c.json(results || [])
})

app.post('/api/contact', async (c) => {
  const body = await c.req.json()
  const { name, email, message } = body
  
  await c.env.DB.prepare(
    'INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)'
  ).bind(name, email, message).run()
  
  return c.json({ success: true })
})

// --- THREAT FEED API ---
app.get('/api/threats', async (c) => {
  try {
    const rawEvents: any[] = [];
    
    // 1. Fetch FeodoTracker (Live Malware/C2) from Abuse.ch
    try {
      const ftRes = await fetch('https://feodotracker.abuse.ch/downloads/ipblocklist.json');
      if (ftRes.ok) {
        const data: any = await ftRes.json();
        // Take 15 random from feodo to mix in
        const shuffledFeodo = data.sort(() => 0.5 - Math.random()).slice(0, 15);
        shuffledFeodo.forEach((d: any) => {
          rawEvents.push({
            ip: d.ip_address,
            attackType: d.malware ? `Malware/C2 (${d.malware})` : 'Malware/C2',
            timestamp: d.first_seen ? new Date(d.first_seen).toISOString() : new Date().toISOString(),
            malwareFamily: d.malware || 'Unknown',
            classification: 'Malware Delivery / C2',
            protocol: 'TCP',
            riskLevel: 'Critical'
          });
        });
      }
    } catch (e) { console.error('FeodoTracker fail:', e) }

    // 2. Fetch TweetFeed (Live Phishing/Malware shared by infosec community)
    try {
      const tfRes = await fetch('https://api.tweetfeed.live/v1/today');
      if (tfRes.ok) {
        const tfData: any = await tfRes.json();
        // Filter out IPs to ensure we can geolocate them
        const tfIps = tfData.filter((d: any) => d.type === 'ip');
        const sampleTf = tfIps.sort(() => 0.5 - Math.random()).slice(0, 15);
        sampleTf.forEach((d: any) => {
          const tagStr = Array.isArray(d.tags) && d.tags.length > 0 ? d.tags.join(', ') : 'Malicious IP';
          let cls = 'Suspicious Activity';
          const t = tagStr.toLowerCase();
          if (t.includes('phishing')) cls = 'Credential Attack / Phishing';
          else if (t.includes('malware') || t.includes('c2')) cls = 'Malware Delivery / C2';
          else if (t.includes('scanner')) cls = 'Reconnaissance';

          rawEvents.push({
            ip: d.value,
            attackType: tagStr.replace(/#/g, ''), // e.g. "phishing", "C2"
            timestamp: d.date ? new Date(d.date).toISOString() : new Date().toISOString(),
            classification: cls,
            riskLevel: cls === 'Reconnaissance' ? 'Medium' : 'High'
          });
        });
      }
    } catch (e) { console.error('TweetFeed fail:', e) }

    // 2.5 Fetch SANS DShield (Live Scanners/Brute Forcers)
    const dshieldPorts = [
      { port: 22, type: 'SSH Brute Force', cls: 'Credential Attack', proto: 'TCP/22' },
      { port: 80, type: 'Web Exploit Probe', cls: 'Reconnaissance / L7 Exploit', proto: 'TCP/80' },
      { port: 445, type: 'SMB Ransomware Scan', cls: 'Reconnaissance / Ransomware', proto: 'TCP/445' }
    ];
    
    for (const p of dshieldPorts) {
      try {
        const dsRes = await fetch(`https://isc.sans.edu/api/sources/attacks/${p.port}?json&_t=${Date.now()}`);
        if (dsRes.ok) {
          const dsData: any = await dsRes.json();
          // Pick 10 random from each port
          const sampleDs = dsData.sort(() => 0.5 - Math.random()).slice(0, 10);
          sampleDs.forEach((d: any) => {
            rawEvents.push({
              ip: d.ip,
              attackType: p.type,
              timestamp: new Date().toISOString(), // DShield gives date but no exact time, using now
              classification: p.cls,
              protocol: p.proto,
              riskLevel: 'High'
            });
          });
        }
      } catch (e) { console.error(`DShield ${p.port} fail:`, e) }
    }

    // 3. AlienVault OTX
    if (c.env.ALIENVAULT_API_KEY) {
      try {
        const otxRes = await fetch('https://otx.alienvault.com/api/v1/pulses/subscribed?limit=5', {
          headers: { 'X-OTX-API-KEY': c.env.ALIENVAULT_API_KEY }
        });
        if (otxRes.ok) {
          const otxData: any = await otxRes.json();
          if (otxData && otxData.results) {
            otxData.results.forEach((pulse: any) => {
              if (pulse.indicators && Array.isArray(pulse.indicators)) {
                // Filter to get only IPv4 indicators
                const ips = pulse.indicators.filter((ind: any) => ind.type === 'IPv4' || ind.type === 'IPv6');
                ips.slice(0, 5).forEach((ind: any) => {
                  rawEvents.push({
                    ip: ind.indicator,
                    attackType: `OTX: ${pulse.name}`,
                    timestamp: pulse.created ? new Date(pulse.created).toISOString() : new Date().toISOString(),
                    classification: 'Threat Actor Infrastructure',
                    riskLevel: 'Critical',
                    cve: pulse.name.match(/CVE-\d{4}-\d{4,7}/i)?.[0] || undefined
                  });
                });
              }
            });
          }
        }
      } catch (e) { console.error('AlienVault OTX fail:', e) }
    }

    // 4. GreyNoise (Pending API Keys)
    // if (c.env.GREYNOISE_API_KEY) { /* Fetch GreyNoise Enterprise GNQL */ }

    // Shuffle and sample fresh events
    const shuffled = rawEvents.sort(() => 0.5 - Math.random());
    const sample = shuffled.slice(0, 50);
    
    if (sample.length === 0) {
      return c.json({ events: [] });
    }

    // Batch Geolocate the source IPs using ip-api.com
    const ips = sample.map((d: any) => d.ip);
    const geoRes = await fetch('http://ip-api.com/batch', {
      method: 'POST',
      body: JSON.stringify(ips)
    });
    const geoData: any = await geoRes.json();

    const events = sample.map((d: any, i: number) => {
      const geo = geoData[i] || { lat: 0, lon: 0, countryCode: 'Unknown', country: 'Unknown' };
      
      return {
        id: `osint-${d.ip}-${Date.now()}-${i}`,
        event_time: d.timestamp,
        source_ip: d.ip,
        source_country: geo.countryCode,
        source_country_full: geo.country,
        attack_type: d.attackType,
        source_lat: geo.lat,
        source_lon: geo.lon,
        classification: d.classification || 'Unknown',
        risk_level: d.riskLevel || 'Medium',
        protocol: d.protocol || 'Unknown',
        malware_family: d.malwareFamily,
        cve: d.cve
      };
    });

    return c.json({ events });
  } catch (err) {
    console.error('Error fetching OSINT threats:', err);
    return c.json({ events: [] });
  }
})

// --- SCHEDULED CRON JOB ---
// Not needed anymore since we fetch live, but kept for Cloudflare binding requirements
export default {
  fetch: app.fetch,
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    // No-op
  }
}
