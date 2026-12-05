module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'text/plain');
  const key = process.env.BYPASS_API_KEY;
  if (!key) return res.status(200).send('Missing BYPASS_API_KEY in Vercel settings');
  try {
    const r = await fetch('https://kys.linkvertise.lol/api/v3/links', {
      method: 'POST',
      headers: { 'c-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination_url: 'https://example.com',
        monetization: {
          provider: process.env.PROVIDER || 'linkvertise',
          provider_key: process.env.PUBLISHER_ID
        }
      })
    });
    res.status(200).send('Status: ' + r.status + '\n\n' + (await r.text()));
  } catch (e) {
    res.status(200).send('Request failed: ' + e.message);
  }
};
