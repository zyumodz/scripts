// Put this file in your repo as api/link.js
// Vercel settings needed: BYPASS_API_KEY and PUBLISHER_ID (and PROVIDER if you use lootlabs)

// Your real destinations. They stay here on the server, so visitors never see them.
// Left side = the name used in your page ('api:name'), right side = the real URL.
const DESTINATIONS = {
  'katchi': 'https://kys.linkvertise.lol/DTOM/6f3be6f3-507d-4243-a1b3-0116ec2c3767?antibypass=true&apimade=fl',
  'melody': 'https://kys.linkvertise.lol/DTOM/6d5191a2-2efe-452f-a95e-85859202a531?antibypass=true&apimade=fl',
  'free-5050': 'https://kys.linkvertise.lol/DTOM/b594965d-8ed5-4f7b-b4f8-e1bfa5ad6ec2?antibypass=true&apimade=fl',
  'iron-stake': 'https://kys.linkvertise.lol/DTOM/0a251c94-4fcc-49c1-a986-f1b287f9c801?antibypass=true&apimade=fl',
  'voivode': 'https://kys.linkvertise.lol/DTOM/467dafbd-2a2c-451b-9d23-3a8d3d45ff14?antibypass=true&apimade=fl',
  'baguette': 'https://kys.linkvertise.lol/DTOM/4c15bd7c-9644-41b0-83b1-761d7e0c54f6?antibypass=true&apimade=fl',
  'fflags': 'https://kys.linkvertise.lol/DTOM/118ce1d1-1f4b-4e9b-81df-56a401bddc33?antibypass=true&apimade=fl',
  'bloxstrap': 'https://kys.linkvertise.lol/DTOM/de9facb7-f9f9-4545-b9c7-bb59279eaf90?antibypass=true&apimade=fl',
  'auto-block-v9': 'https://kys.linkvertise.lol/DTOM/b71a9de1-b60f-4afa-98b4-6abb926e5480?antibypass=true&apimade=fl',
  'supa-tech': 'https://kys.linkvertise.lol/DTOM/156cab1f-515a-47da-b00a-9128aad92a8e?antibypass=true&apimade=fl',
  'lethal-tech': 'https://kys.linkvertise.lol/DTOM/0d85ea07-ca38-46f3-9de5-f1e164466114?antibypass=true&apimade=fl',
  'loopdash-v3': 'https://kys.linkvertise.lol/DTOM/34449026-1284-4c12-a184-92d64a424ec2?antibypass=true&apimade=fl',
  'king-tech': 'https://kys.linkvertise.lol/DTOM/786e0ab9-03ff-4305-a511-c8619da2696e?antibypass=true&apimade=fl',
  'loopyen-tech': 'https://kys.linkvertise.lol/DTOM/dcab1135-9c8f-40be-bad9-2f15fa208d84?antibypass=true&apimade=fl',
  'evade-spring': 'https://kys.linkvertise.lol/DTOM/cf6f1cee-d2b4-4cc6-a686-e1db71e91b3a?antibypass=true&apimade=fl',
};

// Optional extra settings from the API docs (gateway, protection, on_detection).
// Example: { gateway: { captcha: true }, on_detection: 'block' }
const EXTRA = {};

const hits = new Map();

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  const send = (code, body) => res.status(code).send(JSON.stringify(body));

  // Only your own site may ask for links
  let fromSite = false;
  try { fromSite = new URL(req.headers.referer || '').host === req.headers.host; } catch (e) {}
  if (!fromSite) return send(403, { error: 'Not allowed' });

  // At most 10 links per minute per visitor
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  if (hits.size > 1000) hits.clear();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 10) return send(429, { error: 'Too many requests. Wait a minute.' });
  recent.push(now);
  hits.set(ip, recent);

  const name = String((req.query && req.query.id) || '');
  const destination = Object.hasOwn(DESTINATIONS, name) ? DESTINATIONS[name] : '';
  if (!destination || destination.includes('REPLACE')) return send(404, { error: 'Unknown script' });

  const key = process.env.BYPASS_API_KEY;
  if (!key) return send(500, { error: 'Server is not set up' });

  try {
    const r = await fetch('https://kys.linkvertise.lol/api/v3/links', {
      method: 'POST',
      headers: { 'c-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination_url: destination,
        monetization: {
          provider: process.env.PROVIDER || 'linkvertise',
          provider_key: process.env.PUBLISHER_ID
        },
        ...EXTRA
      })
    });
    const data = await r.json();
    if (!r.ok || !data.success || !data.link) return send(502, { error: 'Could not create link' });
    return send(200, { link: data.link });
  } catch (e) {
    return send(502, { error: 'Could not create link' });
  }
};
