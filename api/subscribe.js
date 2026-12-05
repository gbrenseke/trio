// Vercel serverless function: adds a Trio quiz-taker to beehiiv with their persona and answers.
// Needs BEEHIIV_API_KEY in Vercel → Settings → Environment Variables. Never put the key in this repo.
const PUB = process.env.BEEHIIV_PUBLICATION_ID || 'pub_fae2cfeb-52fe-441e-ab7d-e9b80dc0244b';
const BASE = `https://api.beehiiv.com/v2/publications/${PUB}`;
const FIELDS = ['first_name', 'persona', 'persona_code', 'city', 'drive_minutes', 'intent', 'interests', 'budget', 'delivery_day', 'delivery_time'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
let fieldsReady = false;

const call = (path, opts = {}) => fetch(BASE + path, {
  ...opts,
  headers: { Authorization: `Bearer ${(process.env.BEEHIIV_API_KEY || "").trim().replace(/^Bearer\s+/i, "")}`, 'Content-Type': 'application/json', ...(opts.headers || {}) },
});

// beehiiv ignores custom fields that don't exist yet, so create any missing ones once per server instance.
async function ensureFields() {
  if (fieldsReady) return;
  try {
    const r = await call('/custom_fields?limit=100');
    const have = new Set(((await r.json()).data || []).map(f => f.display));
    for (const name of FIELDS.filter(f => !have.has(f))) {
      await call('/custom_fields', { method: 'POST', body: JSON.stringify({ kind: 'string', display: name }) });
    }
    fieldsReady = true;
  } catch (e) { console.error('custom field setup failed', e); }
}

const clean = (v, max = 300) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });
  if (!process.env.BEEHIIV_API_KEY) return res.status(500).json({ ok: false, error: 'Signup is not configured yet' });

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: bots fill hidden fields
  const email = clean(b.email, 254).toLowerCase();
  if (!EMAIL.test(email)) return res.status(400).json({ ok: false, error: 'Enter a valid email address.' });

  await ensureFields();
  const f = b.fields || {};
  const custom_fields = FIELDS.filter(k => f[k] != null && f[k] !== '').map(k => ({ name: k, value: clean(Array.isArray(f[k]) ? f[k].join(', ') : f[k]) }));

  try {
    if (b.update) {
      // Later steps (delivery day/time): update the existing subscriber.
      const r = await call(`/subscriptions/by_email/${encodeURIComponent(email)}`, { method: 'PUT', body: JSON.stringify({ custom_fields }) });
      return res.status(r.ok ? 200 : 502).json({ ok: r.ok });
    }
    const r = await call('/subscriptions', {
      method: 'POST',
      body: JSON.stringify({
        email,
        reactivate_existing: false,
        send_welcome_email: true,
        utm_source: clean(b.utm_source || 'trio-quiz', 100),
        utm_medium: clean(b.utm_medium || 'quiz', 100),
        referring_site: 'trio-mocha-tau.vercel.app',
        custom_fields,
      }),
    });
    if (!r.ok) {
      const body = await r.text();
      console.error('beehiiv error', r.status, body);
      // Status code only (no beehiiv response body) so problems can be diagnosed from the browser.
      return res.status(502).json({ ok: false, error: `Couldn’t save your email (code ${r.status}). Try again in a minute.` });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ ok: false, error: 'Couldn’t save your email. Try again in a minute.' });
  }
};
