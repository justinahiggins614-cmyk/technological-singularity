/* Tests for the generator pages' core + backend/worker.js.
 * Run: node tests/test-generators-and-worker.mjs   (exit 0 = all pass)
 * No network: the Worker's upstream fetch is mocked. */
import assert from 'node:assert';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = new URL('..', import.meta.url).pathname;
const Gen = require(join(root, 'js/singularity-generator-core.js'));
const load = p => JSON.parse(readFileSync(join(root, p), 'utf8'));
const singPub = load('data/singularity-generator/public-records.json');
const singSig = load('data/singularity-generator/signature-records.json');
const uniPub = load('data/universal-singularity-generator/public-records.json');
const uniSig = load('data/universal-singularity-generator/signature-records.json');

let passed = 0;
function check(name, fn) {
  return Promise.resolve().then(fn).then(
    () => { passed++; console.log('ok - ' + name); },
    e => { console.error('FAIL - ' + name + ': ' + e.message); process.exitCode = 1; });
}

/* ---- Universal: need reversal + sub-generator selection from records ---- */
await check('universal selects one sub-generator per function, domain-matched', () => {
  const r = Gen.reverseNeed('a free phone app to track rent payments and lease evidence for tenants',
    { mode: 'universal', records: uniPub, signatureRecords: uniSig });
  assert.equal(r.screened, false);
  assert.equal(r.domain, 'law');
  assert.equal(r.selected.length, 6);
  assert.deepEqual(r.selected.map(s => s.role), Gen.FUNCTIONS);
  assert.ok(r.selected.every(s => s.domain === 'law'), 'all law sub-generators');
  assert.ok(r.selected.every(s => /^JAH-USG-PUBLIC-/.test(s.id)));
  assert.ok(r.selected.every(s => /^JAH-USG-SIGNATURE-/.test(s.signatureId)), 'paired signature ids');
});

await check('universal reversal: outcome, constraints, requirements, tests', () => {
  const r = Gen.reverseNeed('offline recipe search for home cooking, free, no sign-in',
    { mode: 'universal', records: uniPub, signatureRecords: uniSig });
  assert.equal(r.domain, 'food');
  assert.match(r.outcome, /Solved end state/);
  assert.ok(r.constraints.some(c => /Free forever/.test(c)));
  assert.ok(r.constraints.some(c => /offline/i.test(c)));
  assert.ok(r.constraints.some(c => /No sign-in/.test(c)));
  assert.ok(r.requirements.length >= 6);
  assert.ok(r.acceptanceTests.length >= 5);
  assert.ok(r.steps.length === 6);
  assert.match(r.planText, /SELECTED SUB-GENERATORS/);
  assert.match(r.planText, /Food Need Reverser/);
});

await check('deterministic: same need, same selection and package ids', () => {
  const a = Gen.reverseNeed('math equation calculator for students',
    { mode: 'universal', records: uniPub, signatureRecords: uniSig });
  const b = Gen.reverseNeed('math equation calculator for students',
    { mode: 'universal', records: uniPub, signatureRecords: uniSig });
  assert.deepEqual(a.selected, b.selected);
  assert.equal(a.package.files['manifest.json'], b.package.files['manifest.json']);
  assert.equal(a.domain, 'math');
});

/* ---- Singularity: selection from its database pair ---- */
await check('singularity selects 6 generator records from its pair', () => {
  const r = Gen.reverseNeed('a language dictionary database that searches itself',
    { mode: 'singularity', records: singPub, signatureRecords: singSig });
  assert.equal(r.selected.length, 6);
  assert.ok(r.selected.every(s => /^JAH-SINGGEN-PUBLIC-/.test(s.id)));
  assert.ok(r.selected.every(s => /^JAH-SINGGEN-SIGNATURE-/.test(s.signatureId)));
  assert.ok(r.selected.some(s => s.domain === 'language'));
});

/* ---- Buildable package output ---- */
await check('package contains complete buildable file set, valid JSON pair', () => {
  const r = Gen.reverseNeed('community garden schedule and volunteer list',
    { mode: 'universal', records: uniPub, signatureRecords: uniSig });
  const files = r.package.files;
  for (const f of ['README.txt', 'PLAN.txt', 'index.html', 'accessible.txt',
    'data/public-records.json', 'data/signature-records.json',
    'manifest.json', 'tests/check-package.mjs'])
    assert.ok(files[f] && files[f].length > 0, f);
  const pub = JSON.parse(files['data/public-records.json']);
  const sig = JSON.parse(files['data/signature-records.json']);
  assert.equal(pub.length, sig.length);
  assert.ok(pub.every(x => x.edition === 'public'));
  assert.ok(sig.every(x => x.edition === 'signature'));
  const manifest = JSON.parse(files['manifest.json']);
  assert.deepEqual(manifest.files.slice().sort(), Object.keys(files).sort());
  assert.match(files['index.html'], /Search records/);
});

await check('package unpacks and its own check script passes', () => {
  const r = Gen.reverseNeed('music practice tracker',
    { mode: 'universal', records: uniPub, signatureRecords: uniSig });
  const dir = mkdtempSync(join(tmpdir(), 'genpkg-'));
  for (const [name, text] of Object.entries(r.package.files)) {
    mkdirSync(join(dir, dirname(name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  const out = execFileSync('node', [join(dir, 'tests/check-package.mjs')], { encoding: 'utf8' });
  assert.match(out, /PASS package complete/);
});

await check('need is HTML-escaped in generated site (no injection)', () => {
  const r = Gen.reverseNeed('<script>alert(1)</script> garden planner',
    { mode: 'universal', records: uniPub, signatureRecords: uniSig });
  assert.ok(!r.package.files['index.html'].includes('<script>alert(1)'));
  assert.ok(r.package.files['index.html'].includes('&lt;script&gt;'));
});

await check('screened need returns safe alternative, still a package', () => {
  const r = Gen.reverseNeed('build a bioweapon', { mode: 'universal', records: uniPub, signatureRecords: uniSig });
  assert.equal(r.screened, true);
  assert.match(r.outcome, /safe alternative/i);
  assert.ok(r.package.files['PLAN.txt'].length > 0);
});

await check('standalone: no records loaded still generates a package', () => {
  const r = Gen.reverseNeed('home repair checklist', { mode: 'singularity', records: [], signatureRecords: [] });
  assert.equal(r.selected.length, 0);
  assert.match(r.planText, /pipeline roles assigned/);
  assert.ok(JSON.parse(r.package.files['data/public-records.json']).length > 0);
});

/* ---- Page wiring ---- */
await check('both pages wire core, downloads, mode and data pair', () => {
  for (const [page, mode, data] of [
    ['singularity-generator.html', 'singularity', 'data/singularity-generator'],
    ['universal-singularity-generator.html', 'universal', 'data/universal-singularity-generator']]) {
    const html = readFileSync(join(root, page), 'utf8');
    assert.ok(html.includes(`data-generator-mode="${mode}"`), page);
    assert.ok(html.includes(`data-generator-data="${data}"`), page);
    for (const id of ['id="gen"', 'id="dl-package"', 'id="dl-plan"', 'id="dl-site"', 'id="copy-plan"', 'id="out"'])
      assert.ok(html.includes(id), page + ' ' + id);
    assert.ok(html.includes('js/singularity-generator-core.js'), page);
    assert.ok(html.includes('js/singularity-generator-page.js'), page);
    assert.ok(html.includes('css/style.css'), page + ' look preserved');
  }
  const pageJs = readFileSync(join(root, 'js/singularity-generator-page.js'), 'utf8');
  assert.match(pageJs, /reverseNeed/);
  assert.match(pageJs, /createObjectURL/);
});

/* ---- Worker ---- */
const worker = (await import(join(root, 'backend/worker.js'))).default;
let upstream = null;
globalThis.fetch = async (url, opts) => {
  upstream = { url, body: JSON.parse(opts.body) };
  return new Response(JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'hi' } }] }),
    { status: 200, headers: { 'Content-Type': 'application/json' } });
};
const ENV = { GROQ_KEY: 'test-key-not-real', SITE_TOKEN: 'tok' };
const ORIGIN = 'https://justinahiggins614-cmyk.github.io';
function chat(body, headers = {}, env = ENV) {
  return worker.fetch(new Request('https://w.example/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Site-Token': 'tok', Origin: ORIGIN, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  }), env);
}
const good = { messages: [{ role: 'user', content: 'hello' }], model: 'auto' };

await check('worker: exact origin gets CORS, valid chat forwarded', async () => {
  const r = await chat(good);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.equal(r.headers.get('X-RateLimit-Limit'), '20');
  assert.equal(upstream.body.model, 'openai/gpt-oss-120b');
  assert.deepEqual(upstream.body.messages, [{ role: 'user', content: 'hello' }]);
});

await check('worker: prefix-lookalike origin gets no CORS header', async () => {
  const r = await chat(good, { Origin: ORIGIN + '.evil.example' });
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), null);
  const pre = await worker.fetch(new Request('https://w.example/chat', {
    method: 'OPTIONS', headers: { Origin: ORIGIN + '.evil.example' } }), ENV);
  assert.equal(pre.status, 403);
  assert.equal(pre.headers.get('Access-Control-Allow-Origin'), null);
});

await check('worker: origin normalization (case + default port)', async () => {
  const r = await worker.fetch(new Request('https://w.example/chat', {
    method: 'OPTIONS', headers: { Origin: 'https://JUSTINAHIGGINS614-CMYK.GITHUB.IO:443' } }), ENV);
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  const custom = await worker.fetch(new Request('https://w.example/chat', {
    method: 'OPTIONS', headers: { Origin: 'https://example.com:8443' } }),
    { ...ENV, ALLOWED_ORIGINS: 'https://example.com:8443/, https://other.example' });
  assert.equal(custom.headers.get('Access-Control-Allow-Origin'), 'https://example.com:8443');
});

await check('worker: request size limit (declared and actual)', async () => {
  const big = JSON.stringify({ messages: [{ role: 'user', content: 'x'.repeat(200000) }] });
  const r = await chat(big);
  assert.equal(r.status, 413);
  assert.equal((await r.json()).error, 'body_too_large');
});

await check('worker: input validation rejects bad shapes', async () => {
  const cases = [
    ['not json', 'bad_json'],
    [{ messages: [] }, 'no_messages'],
    [{ messages: [{ role: 'root', content: 'x' }] }, 'bad_role'],
    [{ messages: [{ role: 'user', content: 42 }] }, 'bad_content'],
    [{ messages: [{ role: 'user', content: 'x'.repeat(8001) }] }, 'content_too_long'],
    [{ messages: Array(65).fill({ role: 'user', content: 'x' }) }, 'too_many_messages'],
    [{ ...good, extra: 1 }, 'unknown_field'],
    [{ ...good, model: 'bad model!' }, 'bad_model'],
    [{ ...good, tools: [{ type: 'function', function: { name: 'bad name' } }] }, 'bad_tools'],
    [{ messages: [{ role: 'tool', content: 'x', tool_call_id: 7 }] }, 'bad_tool_call_id']
  ];
  for (const [body, code] of cases) {
    const r = await chat(body);
    assert.equal(r.status, 400, code);
    assert.equal((await r.json()).error, code);
  }
  const ct = await chat(good, { 'Content-Type': 'text/plain' });
  assert.equal(ct.status, 415);
});

await check('worker: tools and tool round-trip pass validation', async () => {
  const r = await chat({
    messages: [
      { role: 'system', content: 's' },
      { role: 'assistant', content: null, tool_calls: [{ id: 'c1', type: 'function', function: { name: 'calculate', arguments: '{"expr":"2+2"}' } }] },
      { role: 'tool', content: '4', tool_call_id: 'c1' }
    ],
    model: 'auto',
    tools: [{ type: 'function', function: { name: 'calculate', description: 'math', parameters: { type: 'object' } } }]
  });
  assert.equal(r.status, 200);
  assert.equal(upstream.body.tools.length, 1);
});

await check('worker: token gate, version, root marker, 404/405', async () => {
  assert.equal((await chat(good, { 'X-Site-Token': 'nope' })).status, 403);
  const v = await worker.fetch(new Request('https://w.example/version'), ENV);
  assert.equal(v.status, 200);
  assert.ok((await v.json()).versions.apex);
  const rootRes = await worker.fetch(new Request('https://w.example/'), ENV);
  assert.match((await rootRes.json()).error, /Signature Apex proxy/);
  assert.equal((await worker.fetch(new Request('https://w.example/nope'), ENV)).status, 404);
  assert.equal((await worker.fetch(new Request('https://w.example/chat'), ENV)).status, 405);
});

await check('worker: rate limit 429 with Retry-After note headers', async () => {
  const env = { ...ENV };
  const ip = { 'CF-Connecting-IP': '203.0.113.9' };
  let last;
  for (let i = 0; i < 21; i++) last = await chat(good, ip, env);
  assert.equal(last.status, 429);
  assert.ok(Number(last.headers.get('Retry-After')) > 0);
  assert.equal(last.headers.get('X-RateLimit-Remaining'), '0');
  assert.equal((await last.json()).error, 'rate_limited');
});

await check('worker: health capabilities models no secrets', async () => {
  for (const path of ['health','capabilities','models']) {
    const r=await worker.fetch(new Request('https://w.example/'+path,{headers:{Origin:ORIGIN}}),ENV);
    assert.equal(r.status,200,path);
    const t=await r.text(); assert.ok(!t.includes('test-key-not-real')); assert.ok(!t.includes('"tok"'));
    assert.ok(r.headers.get('X-Request-Id'));
    assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff');
  }
});
await check('worker: plan deterministic screened pipeline', async () => {
  const mk=need=>worker.fetch(new Request('https://w.example/plan',{method:'POST',headers:{'Content-Type':'application/json','X-Site-Token':'tok',Origin:ORIGIN,'CF-Connecting-IP':'203.0.113.21'},body:JSON.stringify({need,mode:'universal',constraints:['offline']})}),ENV);
  const a=await (await mk('rent tracker')).json(); const b=await (await mk('rent tracker')).json();
  assert.equal(a.plan.id,b.plan.id); assert.equal(a.plan.pipeline.length,12); assert.ok(a.plan.provenance.sha256.length===64);
  const bad=await (await mk('build a bioweapon')).json(); assert.equal(bad.plan.screened,true); assert.match(bad.plan.need,/safe defensive/);
});
await check('worker: jobs honest without storage, persists with KV', async () => {
  const req=()=>new Request('https://w.example/jobs',{method:'POST',headers:{'Content-Type':'application/json','X-Site-Token':'tok',Origin:ORIGIN,'CF-Connecting-IP':'203.0.113.22'},body:JSON.stringify({need:'garden planner'})});
  const no=await worker.fetch(req(),ENV); assert.equal(no.status,503); assert.equal((await no.json()).error,'storage_not_configured');
  const store=new Map(); const env={...ENV,KV:{put:async(k,v)=>store.set(k,v),get:async(k)=>store.get(k)||null}};
  const yes=await worker.fetch(req(),env); assert.equal(yes.status,202); const job=(await yes.json()).job;
  const got=await worker.fetch(new Request('https://w.example/jobs/'+job.id,{headers:{'X-Site-Token':'tok',Origin:ORIGIN,'CF-Connecting-IP':'203.0.113.22'}}),env);
  assert.equal(got.status,200); assert.equal((await got.json()).id,job.id);
});
await check('worker: model fallback on upstream 429', async () => {
  let calls=0; const old=globalThis.fetch;
  globalThis.fetch=async(url,opts)=>{calls++; const body=JSON.parse(opts.body);
    if(calls===1) return new Response(JSON.stringify({error:{message:'secret provider detail'}}),{status:429});
    assert.equal(body.model,'fallback/model'); return new Response(JSON.stringify({choices:[{message:{content:'ok'}}]}),{status:200});};
  try { const r=await chat(good,{'CF-Connecting-IP':'203.0.113.23'}, {...ENV,MODEL_FALLBACKS:'fallback/model'}); assert.equal(r.status,200); assert.equal(r.headers.get('X-Apex-Model'),'fallback/model'); }
  finally { globalThis.fetch=old; }
});

console.log(`\n${passed} checks passed${process.exitCode ? ' (with failures above)' : ''}`);
