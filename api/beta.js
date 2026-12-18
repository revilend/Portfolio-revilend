// Vercel Serverless Function template for real server-side beta keys
// Add env vars in Vercel: ADMIN_PASSWORD, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token, ADMIN_PASSWORD } = process.env;
  if (!url || !token || !ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'Server env sozlanmagan (ADMIN_PASSWORD, UPSTASH_REDIS_REST_URL, TOKEN)' });
  }

  const redis = async (...cmd) => {
    const r = await fetch(`${url}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(cmd),
    });
    return r.json();
  };

  if (req.method === 'POST' && req.body?.action === 'redeem') {
    const code = String(req.body.code || '').trim().toUpperCase();
    const data = await redis('HGET', 'zulmat:beta_keys', code);
    if (!data?.result) return res.status(404).json({ error: 'Bunday kalit topilmadi' });

    const key = JSON.parse(data.result);
    const today = new Date().toISOString().slice(0, 10);
    if (!key.active) return res.status(403).json({ error: 'Kalit bloklangan' });
    if (key.expiry && key.expiry < today) return res.status(403).json({ error: 'Kalit muddati tugagan' });
    if (key.used >= key.maxUses) return res.status(403).json({ error: 'Kalit limiti tugagan' });

    key.used += 1;
    await redis('HSET', 'zulmat:beta_keys', code, JSON.stringify(key));

    const settingsRes = await redis('GET', 'zulmat:settings');
    const settings = settingsRes?.result ? JSON.parse(settingsRes.result) : {};
    return res.status(200).json({
      ok: true,
      label: key.label,
      used: key.used,
      maxUses: key.maxUses,
      apkUrl: settings.apkUrl || '',
      pcUrl: settings.pcUrl || '',
    });
  }

  // Admin endpoints (require Authorization: Bearer <ADMIN_PASSWORD>)
  if (req.headers.authorization !== `Bearer ${ADMIN_PASSWORD}`) {
    return res.status(401).json({ error: 'Ruxsat yo\'q' });
  }

  if (req.method === 'GET') {
    const all = await redis('HGETALL', 'zulmat:beta_keys');
    const arr = all?.result || [];
    const keys = [];
    for (let i = 0; i < arr.length; i += 2) keys.push(JSON.parse(arr[i + 1]));
    return res.status(200).json({ keys });
  }

  if (req.method === 'POST' && req.body?.action === 'upsert') {
    const key = req.body.key;
    if (!key?.code) return res.status(400).json({ error: 'code majburiy' });
    await redis('HSET', 'zulmat:beta_keys', key.code.toUpperCase(), JSON.stringify(key));
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'POST' && req.body?.action === 'delete') {
    await redis('HDEL', 'zulmat:beta_keys', String(req.body.code || '').toUpperCase());
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
