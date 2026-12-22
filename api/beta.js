import crypto from 'node:crypto';

// ZULMAT 2.0 Protected Beta Key & Private GitHub Release Download API
// Vercel env vars: KV_REST_API_URL, KV_REST_API_TOKEN, ADMIN_PASSWORD, GITHUB_REPO, GITHUB_TOKEN
export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();

  const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const githubRepo = process.env.GITHUB_REPO || 'revilend/zulmat-beta-private';
  const githubToken = process.env.GITHUB_TOKEN;

  if (!redisUrl || !redisToken || !adminPassword) {
    return res.status(500).json({ error: 'Server env sozlanmagan' });
  }

  const redis = async (...cmd) => {
    const r = await fetch(redisUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(cmd),
    });
    return r.json();
  };

  // Safe short-lived redirect endpoint: GET /api/beta?download=<ticket>
  if (req.method === 'GET' && req.query?.download) {
    res.setHeader('Cache-Control', 'no-store');
    const ticket = String(req.query.download).trim();
    const raw = await redis('GET', `zulmat_beta:dl:${ticket}`);
    if (!raw?.result) {
      return res.status(403).send('Yuklash havolasi eskirgan yoki noto\'g\'ri.');
    }

    const { assetId, fallbackUrl } = JSON.parse(raw.result);
    if (fallbackUrl && !assetId) {
      return res.redirect(302, fallbackUrl);
    }

    if (!githubToken || !assetId) {
      return res.status(500).send('Private GitHub token yoki fayl sozlanmagan.');
    }

    const gh = await fetch(`https://api.github.com/repos/${githubRepo}/releases/assets/${assetId}`, {
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: 'application/octet-stream',
        'User-Agent': 'revilend-zulmat-beta',
      },
      redirect: 'manual',
    });

    const signedUrl = gh.headers.get('location');
    if (gh.status === 302 && signedUrl) {
      return res.redirect(302, signedUrl);
    }
    return res.status(502).send('GitHub fayl havolasini olib bo\'lmadi.');
  }

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

  // Public endpoint: redeem a beta key
  if (req.method === 'POST' && body.action === 'redeem') {
    const code = String(body.code || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ error: 'Kalitni kiriting' });

    const data = await redis('HGET', 'zulmat_beta:keys', code);
    if (!data?.result) return res.status(404).json({ error: 'Bunday kalit topilmadi' });

    const key = JSON.parse(data.result);
    const today = new Date().toISOString().slice(0, 10);
    if (!key.active) return res.status(403).json({ error: 'Kalit bloklangan' });
    if (key.expiry && key.expiry < today) return res.status(403).json({ error: 'Kalit muddati tugagan' });
    if (key.used >= key.maxUses) return res.status(403).json({ error: 'Kalit limiti tugagan' });

    let apkTicketUrl = '';
    let pcTicketUrl = '';
    let assetCount = 0;

    if (githubToken) {
      const relRes = await fetch(`https://api.github.com/repos/${githubRepo}/releases/latest`, {
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'revilend-zulmat-beta',
        },
      });
      if (relRes.ok) {
        const rel = await relRes.json();
        const assets = Array.isArray(rel.assets) ? rel.assets : [];
        const apkAsset = assets.find((a) => a.name.toLowerCase().endsWith('.apk'));
        const pcAsset = assets.find((a) => /\.(zip|exe)$/i.test(a.name) && !/console/i.test(a.name));

        if (apkAsset) {
          const t = crypto.randomBytes(24).toString('hex');
          await redis('SET', `zulmat_beta:dl:${t}`, JSON.stringify({ assetId: apkAsset.id }), 'EX', '3600');
          apkTicketUrl = `/api/beta?download=${t}`;
          assetCount += 1;
        }
        if (pcAsset) {
          const t = crypto.randomBytes(24).toString('hex');
          await redis('SET', `zulmat_beta:dl:${t}`, JSON.stringify({ assetId: pcAsset.id }), 'EX', '3600');
          pcTicketUrl = `/api/beta?download=${t}`;
          assetCount += 1;
        }
      }
    }

    // Fallback to admin-configured URLs if no GitHub Release asset exists yet
    if (assetCount === 0) {
      const sRes = await redis('GET', 'zulmat_beta:settings');
      const settings = sRes?.result ? JSON.parse(sRes.result) : {};
      if (settings.apkUrl) {
        const t = crypto.randomBytes(24).toString('hex');
        await redis('SET', `zulmat_beta:dl:${t}`, JSON.stringify({ fallbackUrl: settings.apkUrl }), 'EX', '3600');
        apkTicketUrl = `/api/beta?download=${t}`;
      }
      if (settings.pcUrl) {
        const t = crypto.randomBytes(24).toString('hex');
        await redis('SET', `zulmat_beta:dl:${t}`, JSON.stringify({ fallbackUrl: settings.pcUrl }), 'EX', '3600');
        pcTicketUrl = `/api/beta?download=${t}`;
      }
    }

    key.used += 1;
    await redis('HSET', 'zulmat_beta:keys', code, JSON.stringify(key));
    await redis(
      'LPUSH',
      'zulmat_beta:logs',
      JSON.stringify({ code, label: key.label || '', at: new Date().toISOString() })
    );
    await redis('LTRIM', 'zulmat_beta:logs', '0', '99');

    return res.status(200).json({
      ok: true,
      label: key.label || 'Beta Tester',
      used: key.used,
      maxUses: key.maxUses,
      expiresInSeconds: 3600,
      apkUrl: apkTicketUrl,
      pcUrl: pcTicketUrl,
    });
  }

  // Admin endpoints (require Authorization: Bearer <ADMIN_PASSWORD>)
  if (req.headers.authorization !== `Bearer ${adminPassword}`) {
    return res.status(401).json({ error: 'Ruxsat yo\'q' });
  }

  if (req.method === 'GET') {
    const [all, logsRes, sRes] = await Promise.all([
      redis('HGETALL', 'zulmat_beta:keys'),
      redis('LRANGE', 'zulmat_beta:logs', '0', '49'),
      redis('GET', 'zulmat_beta:settings'),
    ]);
    const arr = all?.result || [];
    const keys = [];
    for (let i = 0; i < arr.length; i += 2) keys.push(JSON.parse(arr[i + 1]));
    const logs = (logsRes?.result || []).map((x) => JSON.parse(x));
    const settings = sRes?.result ? JSON.parse(sRes.result) : {};
    return res.status(200).json({ keys, logs, settings });
  }

  if (req.method === 'POST' && body.action === 'upsert') {
    const key = body.key;
    if (!key?.code) return res.status(400).json({ error: 'code majburiy' });
    const clean = {
      code: String(key.code).trim().toUpperCase(),
      label: String(key.label || '').trim(),
      maxUses: Math.max(1, Number(key.maxUses || 1)),
      used: Math.max(0, Number(key.used || 0)),
      active: key.active !== false,
      expiry: key.expiry || '',
    };
    await redis('HSET', 'zulmat_beta:keys', clean.code, JSON.stringify(clean));
    return res.status(200).json({ ok: true, key: clean });
  }

  if (req.method === 'POST' && body.action === 'delete') {
    await redis('HDEL', 'zulmat_beta:keys', String(body.code || '').trim().toUpperCase());
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'POST' && body.action === 'settings') {
    await redis('SET', 'zulmat_beta:settings', JSON.stringify(body.settings || {}));
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
