/* ✳ SIGNATURE — Apex backend proxy (Cloudflare Worker, free tier).
 *
 * WHAT: a tiny real backend for The Signature AI. Holds YOUR Groq key as an
 * encrypted Worker secret — the key never appears in page source, git, or any
 * browser. Users just chat; the Worker adds the key server-side.
 *
 * SETUP (5 minutes, free):
 *  1. Free account at https://dash.cloudflare.com/sign-up (your email)
 *  2. Workers & Pages → Create → Create Worker → name it e.g. signature-apex
 *  3. Replace the worker code with this file → Deploy
 *  4. Settings → Variables → Add variable:
 *       name  = GROQ_KEY        value = your groq key   (Encrypt!)
 *       name  = SITE_TOKEN       value = any random string you invent (Encrypt!)
 *  5. Copy the worker URL (https://signature-apex.<you>.workers.dev)
 *  6. On The Signature AI site → ⚙ Settings → paste it in "Backend URL" → Save.
 *     From then on NOBODY needs a key — not you, not users.
 *
 * SAFETY: per-IP rate limit below stops one abuser burning your quota.
 * Groq free tier is per-key; heavy abuse just slows down, costs nothing.
 */

const GROQ_API = 'https://api.groq.com/openai/v1/chat/completions';
const MAX_TOKENS = 800;
const ALLOWED_MODELS = null; /* null = any model Groq serves your key; or set ['openai/gpt-oss-120b'] */
const MAX_BODY_BYTES = 128 * 1024; /* hard request-size limit for POST /chat */
const MAX_MESSAGES = 64;
const MAX_CONTENT_CHARS = 8000;
const MAX_TOTAL_CONTENT_CHARS = 64000;
const MAX_TOOLS = 6;
const RATE_LIMIT = 20; /* requests per IP per minute, per isolate (see rate note) */
const RATE_WINDOW_MS = 60 * 1000;
const DEFAULT_ORIGIN = 'https://justinahiggins614-cmyk.github.io';

/* ---- Signature upgrade channel: the cloud's current versions ----
 * Every AI carries its OWN version, in BOTH forms — its own Cloudflare
 * version (the Worker) and its own Signature Cloudflare version (his
 * Signature Cloud). Not one shared generic backend version: each AI's
 * record shows which backend version it uses. The site's upgrade check
 * (GET /version) compares these against the versions shipped on the
 * site (js/apex-2.0.js AI_VERSIONS). Bump a version here when a newer
 * model, knowledge set, or capability registry ships — the sites will
 * report it as an available upgrade. Version values are semver-like
 * ("2.1") or dates ("2026-11-30") for data sets — never inventory
 * counts. The apex row also carries the brain's current model: the
 * site switches to it at once when an upgrade is applied. */
const CLOUD_VERSIONS = {
  apex:         { cloudflare: "2.0",        signature: "2.0",        model: "openai/gpt-oss-120b" },
  jahtalk:      { cloudflare: "2.1",        signature: "2.1" },
  supreme:      { cloudflare: "1.0",        signature: "1.0" },
  guide:        { cloudflare: "1.0",        signature: "1.0" },
  selfmodel:    { cloudflare: "2.0",        signature: "2.0" },
  phonebook:    { cloudflare: "2026-11-30", signature: "2026-11-30" },
  aop:          { cloudflare: "1.0",        signature: "1.0" },
  industry:     { cloudflare: "1.0",        signature: "1.0" },
  sigllama:     { cloudflare: "2.0",        signature: "2.0" },
  knowledge:    { cloudflare: "2026-11-30", signature: "2026-11-30" },
  capabilities: { cloudflare: "2026-11-30", signature: "2026-11-30" }
};

/* RATE NOTE: simple per-IP sliding window, per Worker isolate. It is abuse
 * damping, NOT a global hard limit — Cloudflare may run several isolates, so
 * the effective ceiling can be higher than RATE_LIMIT/minute. For a hard
 * global limit, add a Cloudflare Rate Limiting rule (or Durable Object /
 * KV counter) in front of /chat. 429 responses carry Retry-After and
 * X-RateLimit-* headers so clients can back off honestly. */
const hits = new Map();
function rateCheck(ip) {
  const now = Date.now();
  let a = (hits.get(ip) || []).filter(t => now - t < RATE_WINDOW_MS);
  const ok = a.length < RATE_LIMIT;
  if (ok) a.push(now);
  hits.set(ip, a);
  if (hits.size > 10000) { /* prune expired IPs so the map cannot grow forever */
    for (const [k, v] of hits) {
      if (!v.length || now - v[v.length - 1] >= RATE_WINDOW_MS) hits.delete(k);
    }
  }
  const resetMs = a.length ? RATE_WINDOW_MS - (now - a[0]) : RATE_WINDOW_MS;
  return { ok, remaining: Math.max(0, RATE_LIMIT - a.length), resetSeconds: Math.ceil(resetMs / 1000) };
}

/* Exact, normalized origin matching. Each ALLOWED_ORIGINS entry and the
 * request Origin are parsed as URLs and reduced to their canonical origin
 * (scheme + host + non-default port, lower-cased host). Only an exact
 * equality passes — a prefix lookalike such as
 * https://justinahiggins614-cmyk.github.io.evil.example never matches.
 * Disallowed origins get NO Access-Control-Allow-Origin header at all. */
function normalizeOrigin(value) {
  if (typeof value !== 'string') return null;
  try {
    const u = new URL(value.trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (u.username || u.password) return null;
    return u.origin; /* canonical: default ports dropped, host lower-cased */
  } catch (e) { return null; }
}
function allowedOrigins(env) {
  const list = String(env.ALLOWED_ORIGINS || DEFAULT_ORIGIN)
    .split(',').map(normalizeOrigin).filter(Boolean);
  return list.length ? [...new Set(list)] : [DEFAULT_ORIGIN];
}
function cors(origin, env) {
  const normalized = normalizeOrigin(origin);
  const ok = normalized !== null && allowedOrigins(env).includes(normalized);
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Site-Token',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
    'Content-Type': 'application/json'
  };
  if (ok) headers['Access-Control-Allow-Origin'] = normalized;
  return { headers, ok };
}

function jsonResponse(payload, status, headers, extra) {
  return new Response(JSON.stringify(payload),
    { status: status || 200, headers: { ...headers, ...(extra || {}) } });
}

/* Strict input validation for POST /chat. Returns {clean, model, tools} or
 * {error} with a stable machine-readable code. Nothing unvalidated is
 * forwarded upstream. */
function validateChatBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body))
    return { error: 'bad_body' };
  for (const k of Object.keys(body))
    if (!['messages', 'model', 'tools'].includes(k)) return { error: 'unknown_field' };
  if (!Array.isArray(body.messages) || !body.messages.length)
    return { error: 'no_messages' };
  if (body.messages.length > MAX_MESSAGES) return { error: 'too_many_messages' };
  let total = 0;
  const clean = [];
  for (const m of body.messages) {
    if (!m || typeof m !== 'object' || Array.isArray(m)) return { error: 'bad_message' };
    if (!['system', 'user', 'assistant', 'tool'].includes(m.role))
      return { error: 'bad_role' };
    const content = m.content == null ? '' : m.content;
    if (typeof content !== 'string') return { error: 'bad_content' };
    if (content.length > MAX_CONTENT_CHARS) return { error: 'content_too_long' };
    total += content.length;
    if (total > MAX_TOTAL_CONTENT_CHARS) return { error: 'content_too_long' };
    const out = { role: m.role, content };
    if (m.tool_calls !== undefined) {
      if (!Array.isArray(m.tool_calls) || m.tool_calls.length > MAX_TOOLS)
        return { error: 'bad_tool_calls' };
      for (const tc of m.tool_calls) {
        if (!tc || typeof tc !== 'object' || typeof tc.id !== 'string' ||
            tc.id.length > 128 || !tc.function ||
            typeof tc.function.name !== 'string' ||
            !/^[A-Za-z0-9_-]{1,64}$/.test(tc.function.name) ||
            typeof tc.function.arguments !== 'string' ||
            tc.function.arguments.length > 4000)
          return { error: 'bad_tool_calls' };
      }
      out.tool_calls = m.tool_calls;
    }
    if (m.tool_call_id !== undefined) {
      if (typeof m.tool_call_id !== 'string' || m.tool_call_id.length > 128)
        return { error: 'bad_tool_call_id' };
      out.tool_call_id = m.tool_call_id;
    }
    if (m.name !== undefined) {
      if (typeof m.name !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(m.name))
        return { error: 'bad_name' };
      out.name = m.name;
    }
    clean.push(out);
  }
  let model = body.model === undefined ? 'auto' : body.model;
  if (typeof model !== 'string' || model.length > 128 ||
      !/^[A-Za-z0-9._\/-]+$/.test(model)) return { error: 'bad_model' };
  if (model === 'auto' || (ALLOWED_MODELS && !ALLOWED_MODELS.includes(model)))
    model = (ALLOWED_MODELS && ALLOWED_MODELS[0]) || 'openai/gpt-oss-120b';
  let tools;
  if (body.tools !== undefined) {
    if (!Array.isArray(body.tools) || body.tools.length > MAX_TOOLS)
      return { error: 'bad_tools' };
    for (const t of body.tools) {
      if (!t || typeof t !== 'object' || t.type !== 'function' || !t.function ||
          typeof t.function.name !== 'string' ||
          !/^[A-Za-z0-9_-]{1,64}$/.test(t.function.name) ||
          (t.function.description !== undefined &&
            (typeof t.function.description !== 'string' ||
             t.function.description.length > 1000)) ||
          (t.function.parameters !== undefined &&
            (typeof t.function.parameters !== 'object' ||
             t.function.parameters === null ||
             Array.isArray(t.function.parameters))))
        return { error: 'bad_tools' };
    }
    if (body.tools.length) tools = body.tools;
  }
  return { clean, model, tools };
}

export default {
  async fetch(req, env) {
    env = env || {};
    const url = new URL(req.url);
    const { headers, ok: originOk } = cors(req.headers.get('Origin'), env);
    if (req.method === 'OPTIONS') {
      /* Preflight only for exact allowed origins. */
      if (!originOk) return jsonResponse({ error: 'origin_not_allowed' }, 403, headers);
      return new Response(null, { status: 204, headers });
    }
    /* Upgrade channel: GET /version returns the cloud's current versions
       (public metadata — no site token needed, no rate limit: a tiny GET).
       The site compares these against its shipped versions and reports
       per-AI upgrades. GET / is the deployment marker the site tests. */
    if (url.pathname === '/version') {
      if (req.method !== 'GET')
        return jsonResponse({ error: 'method_not_allowed' }, 405, headers, { Allow: 'GET, OPTIONS' });
      return jsonResponse({ service: 'Signature Apex', versions: CLOUD_VERSIONS }, 200, headers);
    }
    if (url.pathname === '/') {
      if (req.method !== 'GET')
        return jsonResponse({ error: 'method_not_allowed' }, 405, headers, { Allow: 'GET, OPTIONS' });
      return jsonResponse({ error: 'Signature Apex proxy — POST /chat' }, 200, headers);
    }
    if (url.pathname !== '/chat')
      return jsonResponse({ error: 'not_found' }, 404, headers);
    if (req.method !== 'POST')
      return jsonResponse({ error: 'method_not_allowed' }, 405, headers, { Allow: 'POST, OPTIONS' });

    /* cheap gate: page sends the site token (stops drive-by use of the endpoint) */
    if (env.SITE_TOKEN && req.headers.get('X-Site-Token') !== env.SITE_TOKEN)
      return jsonResponse({ error: 'forbidden' }, 403, headers);

    const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
    const rate = rateCheck(ip);
    const rateHeaders = {
      'X-RateLimit-Limit': String(RATE_LIMIT),
      'X-RateLimit-Remaining': String(rate.remaining),
      'X-RateLimit-Reset': String(rate.resetSeconds)
    };
    if (!rate.ok)
      return jsonResponse(
        { error: 'rate_limited', message: 'Too many requests — wait a minute.' },
        429, headers, { ...rateHeaders, 'Retry-After': String(rate.resetSeconds) });

    if (!env.GROQ_KEY)
      return jsonResponse({ error: 'no_key', message: 'Backend key not configured.' }, 500, headers, rateHeaders);

    const contentType = (req.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    if (contentType !== 'application/json')
      return jsonResponse({ error: 'bad_content_type' }, 415, headers, rateHeaders);

    /* Request size limit: declared length first, then the actual bytes read
       (a lying or absent Content-Length cannot bypass the cap). */
    const declared = Number(req.headers.get('Content-Length'));
    if (Number.isFinite(declared) && declared > MAX_BODY_BYTES)
      return jsonResponse({ error: 'body_too_large', limit: MAX_BODY_BYTES }, 413, headers, rateHeaders);
    const text = await req.text();
    if (new TextEncoder().encode(text).length > MAX_BODY_BYTES)
      return jsonResponse({ error: 'body_too_large', limit: MAX_BODY_BYTES }, 413, headers, rateHeaders);

    let body;
    try { body = JSON.parse(text); } catch (e) {
      return jsonResponse({ error: 'bad_json' }, 400, headers, rateHeaders);
    }
    const valid = validateChatBody(body);
    if (valid.error) return jsonResponse({ error: valid.error }, 400, headers, rateHeaders);

    const groqBody = { model: valid.model, messages: valid.clean, temperature: 0.7, max_tokens: MAX_TOKENS };
    if (valid.tools) {
      groqBody.tools = valid.tools;
      groqBody.tool_choice = 'auto';
    }

    const gr = await fetch(GROQ_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + env.GROQ_KEY },
      body: JSON.stringify(groqBody)
    });
    const data = await gr.json().catch(() => ({}));
    if (!gr.ok) {
      const msg = (data.error && data.error.message) || ('groq_' + gr.status);
      const code = gr.status === 401 ? 'badkey' : gr.status === 429 ? 'ratelimit' : 'api' + gr.status;
      return jsonResponse({ error: code, message: msg }, 502, headers, rateHeaders);
    }
    return jsonResponse(data, 200, headers, rateHeaders);
  }
};
