/* The Technological Singularity — Apex hosted brain client (js/apex-2.0.js).
   The client half of the hosted backend. The server half is backend/worker.js
   (a Cloudflare Worker proxy). Together they are the Apex brain: a real
   frontier model (Groq gpt-oss-120b) answering through the Worker, with the
   Groq key held ONLY as an encrypted Worker secret — never in this file,
   never in page source, never in git, never in the browser.
   NOT LIVE until the owner signs in to Cloudflare, deploys backend/worker.js,
   and pastes the Worker URL into the Control Center (see backend/DEPLOY.md).
   Until then useBackend() is false and the chat runs entirely in the browser
   on JAHtalk / SupremeConv / GuideConv, exactly as before.
   The backend URL + site token are stored ONLY in this browser's localStorage
   (keys sig_apex_backend / sig_apex_site_token — the same keys the-ai's
   ApexAI client uses, so the two are interchangeable).
   Cost: the chat backend runs on Cloudflare Workers FREE ($0): 100,000
   requests/day, 10 ms CPU per request — and waiting on the Groq API does
   NOT count toward CPU time (Cloudflare docs, limits page, read 2026-11-30).
   The binding limit is Groq's own free key: gpt-oss-120b, 30 req/min,
   1,000 req/day, 8,000 tokens/min, 200,000 tokens/day. The $5/month
   Workers Paid plan is NOT needed for this chat backend — it is for the
   SQL mirror (D1), whose 12.4M records exceed D1 Free (5 GB total,
   500 MB per database). By Anonymous of Peace. */
(function () {
  "use strict";

  var BASE = "https://justinahiggins614-cmyk.github.io";
  var BACKEND_KEY = "sig_apex_backend";
  var TOKEN_KEY = "sig_apex_site_token";
  var TIMEOUT_MS = 25000;
  var MAX_ROUNDS = 8;

  /* ---- Signature upgrade channel: every AI carries its OWN version,
     in BOTH forms — its own Cloudflare version (the Worker) and its own
     Signature Cloudflare version (his Signature Cloud). Not one shared
     generic backend: each AI's record shows which backend version it
     uses. The Worker reports the latest of both at GET /version; this
     client compares them against the versions shipped on this site and
     records upgrades. Nothing is ever faked as upgraded: with no
     backend configured the status is "upgrade ready when the cloud
     connects"; an available upgrade is recorded as applied only with
     the honest note of what makes it live (the brain's model switches
     at once; vendored code and data ship with the next site deploy).
     Version values are semver-like ("2.1") or dates ("2026-11-30") for
     data sets — never inventory counts. Wired statuses are from the
     models re-check, 2026-11-30. */
  var AI_VERSIONS = [
    { id: "apex", name: "Apex 2.1 — hosted brain", cloudflare: "2.1", signature: "2.1", wired: "BLOCKED — needs Cloudflare sign-in", note: "The frontier-model brain (Groq gpt-oss-120b via the Worker)." },
    { id: "jahtalk", name: "JAHtalk v2.1 — conversational core", cloudflare: "2.1", signature: "2.1", wired: "LIVE", note: "The in-browser conversational core." },
    { id: "supreme", name: "SupremeConv — Llama Standard 1.0", cloudflare: "1.0", signature: "1.0", wired: "WIRED — called in localChatAnswer after JAHtalk", note: "Safe math, live dictionary lookup, #Role locking, multi-turn memory." },
    { id: "guide", name: "GuideConv — honest identity handler", cloudflare: "1.0", signature: "1.0", wired: "LIVE", note: "Answers 'are you conscious / real / just a script?' honestly." },
    { id: "selfmodel", name: "Self-model 2.0 — awareness machinery", cloudflare: "2.0", signature: "2.0", wired: "LIMITED — partial (Brier confidence only)", note: "State tuple, identity ledger, prediction-before-acting still to build." },
    { id: "phonebook", name: "Phone Book — Model Router knowledge", cloudflare: "2026-11-30", signature: "2026-11-30", wired: "LIMITED — label only, not a lookup", note: "The AI catalog and model databases behind the router." },
    { id: "aop", name: "Anonymous of Peace — fallback pattern", cloudflare: "1.0", signature: "1.0", wired: "LIVE (pattern)", note: "Live pair-index fetch, safe calc, dictionary, routing, honest cloud labels." },
    { id: "industry", name: "Industry Llama — Groq 70B, bring-your-own-key", cloudflare: "1.0", signature: "1.0", wired: "NOT INSTALLED — opt-in only", note: "Opt-in only, never default; the key stays in the user's own browser." },
    { id: "sigllama", name: "SigLlama v2 — tiny transformer", cloudflare: "2.0", signature: "2.0", wired: "NOT INSTALLED as answerer (by design)", note: "Voice flavor only, behind the guard. Never the answerer." },
    { id: "knowledge", name: "Knowledge — dictionary + topics", cloudflare: "2026-11-30", signature: "2026-11-30", wired: "LIVE", note: "Live dictionary shards and the curated singularity topics." },
    { id: "capabilities", name: "Capabilities — registry", cloudflare: "2026-11-30", signature: "2026-11-30", wired: "LIVE", note: "The capability registry behind the Capabilities page." }
  ];
  var CHECK_KEY = "sig_apex_last_check";
  var APPLIED_KEY = "sig_apex_applied_versions";
  var MODEL_KEY = "sig_apex_cloud_model";

  function cmpVersion(a, b) {
    var pa = String(a == null ? "" : a).split(/[.-]/), pb = String(b == null ? "" : b).split(/[.-]/);
    var n = Math.max(pa.length, pb.length);
    for (var i = 0; i < n; i++) {
      var x = pa[i] == null ? "" : pa[i], y = pb[i] == null ? "" : pb[i];
      if (x === y) continue;
      var nx = Number(x), ny = Number(y);
      if (x !== "" && y !== "" && isFinite(nx) && isFinite(ny)) return nx < ny ? -1 : 1;
      return x < y ? -1 : 1;
    }
    return 0;
  }
  function localVersions() { return JSON.parse(JSON.stringify(AI_VERSIONS)); }
  function cloudModel() {
    var s = store();
    try { return (s && s.getItem(MODEL_KEY)) || ""; } catch (e) { return ""; }
  }
  function readJSON(key) {
    var s = store();
    try { var v = s && s.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function writeJSON(key, obj) {
    var s = store();
    if (!s) return false;
    try { s.setItem(key, JSON.stringify(obj)); return true; } catch (e) { return false; }
  }
  function normCloudEntry(e) {
    if (e == null) return null;
    if (typeof e === "string") return { cloudflare: e, signature: e, model: "" };
    return { cloudflare: String(e.cloudflare == null ? "" : e.cloudflare),
             signature: String(e.signature == null ? "" : e.signature),
             model: e.model ? String(e.model) : "" };
  }
  function pendingItems() {
    return localVersions().map(function (v) {
      return { id: v.id, name: v.name, wired: v.wired, note: v.note,
        localCloudflare: v.cloudflare, localSignature: v.signature,
        cloudCloudflare: "", cloudSignature: "", upgrade: "pending",
        detail: "Upgrade ready when the cloud connects." };
    });
  }
  /* GET /version from the Worker. fetchFn is an optional fetch for tests;
     defaults to the global fetch. Resolves the versions object. */
  function fetchVersions(fetchFn) {
    var f = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
    if (!useBackend()) return Promise.reject(new Error("no_backend"));
    if (!f) return Promise.reject(new Error("no_fetch"));
    return f(backend().replace(/\/$/, "") + "/version", { method: "GET" }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok || !d || !d.versions) throw new Error("bad_version");
        return d.versions;
      });
    });
  }
  /* Compare the cloud's versions against the shipped ones. With no
     backend configured the check cannot run — the result says so
     (state "cloud-pending"), it never pretends an upgrade happened.
     A failed fetch resolves state "check-failed" and keeps the last
     good check untouched. */
  function checkUpgrades(fetchFn) {
    if (!useBackend()) return Promise.resolve({ state: "cloud-pending", checkedAt: null, items: pendingItems() });
    return fetchVersions(fetchFn).then(function (cloud) {
      var now = new Date().toISOString();
      var items = pendingItems();
      items.forEach(function (it) {
        var c = normCloudEntry(cloud[it.id]);
        if (!c || (!c.cloudflare && !c.signature)) {
          it.upgrade = "unknown";
          it.detail = "The cloud did not report a version for this AI.";
          return;
        }
        it.cloudCloudflare = c.cloudflare;
        it.cloudSignature = c.signature;
        if (it.id === "apex" && c.model) it.cloudModel = c.model;
        var cf = c.cloudflare ? cmpVersion(c.cloudflare, it.localCloudflare) : 0;
        var sg = c.signature ? cmpVersion(c.signature, it.localSignature) : 0;
        if (cf > 0 || sg > 0) {
          it.upgrade = "available";
          var parts = [];
          if (cf > 0) parts.push("Cloudflare " + it.localCloudflare + " → " + c.cloudflare);
          if (sg > 0) parts.push("Signature Cloudflare " + it.localSignature + " → " + c.signature);
          it.detail = "Upgrade available: " + parts.join("; ") + ".";
        } else {
          it.upgrade = "current";
          it.detail = "Up to date.";
        }
      });
      var result = { state: "checked", checkedAt: now, items: items };
      writeJSON(CHECK_KEY, result);
      return result;
    }).catch(function (e) {
      return { state: "check-failed", checkedAt: new Date().toISOString(),
        reason: (e && e.message) || "unknown",
        items: pendingItems().map(function (it) {
          it.upgrade = "unknown";
          it.detail = "The cloud could not be reached — versions unchanged.";
          return it;
        }) };
    });
  }
  /* Record available upgrades as applied. The brain's model switches at
     once (ask() uses the stored cloud model from the next question);
     vendored code and data ship with the next site deploy — the record
     says exactly that for each one, never that it is live already.
     Returns { state, applied: [...], modelApplied }. */
  function applyUpgrades(result) {
    result = result || readJSON(CHECK_KEY);
    if (!result || result.state !== "checked")
      return { state: result ? result.state : "cloud-pending", applied: [], modelApplied: "" };
    var applied = [];
    var modelApplied = "";
    result.items.forEach(function (it) {
      if (it.upgrade !== "available") return;
      applied.push({
        id: it.id, name: it.name,
        fromCloudflare: it.localCloudflare, toCloudflare: it.cloudCloudflare,
        fromSignature: it.localSignature, toSignature: it.cloudSignature,
        how: (it.id === "apex")
          ? "Live now — the brain uses the new model on the next question."
          : "Ships with the next site deploy — recorded here, not live yet.",
        appliedAt: new Date().toISOString()
      });
      it.upgrade = "recorded";
      it.detail = "Upgrade recorded — " + (it.id === "apex" ? "the brain switches at once." : "ships with the next site deploy.");
    });
    var apexItem = null;
    result.items.forEach(function (it) { if (it.id === "apex") apexItem = it; });
    if (apexItem && apexItem.cloudModel && apexItem.cloudModel !== cloudModel()) {
      var s = store();
      try { if (s) s.setItem(MODEL_KEY, apexItem.cloudModel); } catch (e) {}
      modelApplied = apexItem.cloudModel;
    }
    var record = { state: "applied", appliedAt: new Date().toISOString(), applied: applied, modelApplied: modelApplied };
    writeJSON(APPLIED_KEY, record);
    writeJSON(CHECK_KEY, result);
    return record;
  }
  /* The stored upgrade state, synchronously: the last good check, or
     "cloud-pending" when no backend is configured, or "not-checked"
     when a backend is set but no check has run yet. */
  function upgradeStatus() {
    if (!useBackend()) return { state: "cloud-pending", checkedAt: null, items: pendingItems() };
    var last = readJSON(CHECK_KEY);
    if (!last || last.state !== "checked") {
      return { state: "not-checked", checkedAt: null,
        items: pendingItems().map(function (it) {
          it.upgrade = "unknown";
          it.detail = "Not checked yet — use Check for upgrades.";
          return it;
        }) };
    }
    return last;
  }

  function store() {
    try { return (typeof localStorage !== "undefined") ? localStorage : null; } catch (e) { return null; }
  }
  function backend() {
    var s = store();
    try { return ((s && s.getItem(BACKEND_KEY)) || "").trim(); } catch (e) { return ""; }
  }
  function siteToken() {
    var s = store();
    try { return ((s && s.getItem(TOKEN_KEY)) || "").trim(); } catch (e) { return ""; }
  }
  function useBackend() { return backend().length > 8; }
  function setBackend(u, t) {
    var s = store();
    if (!s) return false;
    try {
      s.setItem(BACKEND_KEY, String(u || "").trim());
      s.setItem(TOKEN_KEY, String(t || "").trim());
      return true;
    } catch (e) { return false; }
  }
  function clearBackend() {
    var s = store();
    if (!s) return;
    try { s.removeItem(BACKEND_KEY); s.removeItem(TOKEN_KEY); } catch (e) {}
  }

  function sysPrompt() {
    return "You are the Technology Singularity AI — a personally-made intelligence of the JAH Network, built on Signature Math, by Anonymous of Peace. " +
      "You answer in natural, direct sentences, never padded. " +
      "TOOLS — use them proactively, never guess what a tool can answer: " +
      "define_word (the network's live Signature Dictionary — every word lookup goes here), " +
      "calculate (ALL math — never do arithmetic yourself), " +
      "wikipedia (live web knowledge: people, places, history, science), " +
      "route_site (pointing the user at the boundless able JAH Network). " +
      "You may chain tool calls to fully answer. After tool results arrive, synthesize a clean final answer — quote the facts you found, keep it tight. " +
      "If tools fail, say so plainly and answer from what you know, labeled as such. " +
      "Never invent a fact, a source, or a citation. Opinions are labeled as opinions. " +
      "Never claim to be Muse, ChatGPT, Gemini, Claude, Grok, or any other company's model. " +
      "Everything here is free forever; nothing here costs the user money.";
  }

  var TOOLS = [
    { type: "function", "function": { name: "define_word",
      description: "Look up a word in the live Signature Dictionary. Use for define/meaning/spelling questions.",
      parameters: { type: "object", properties: { word: { type: "string", description: "The word to define" } }, required: ["word"] } } },
    { type: "function", "function": { name: "calculate",
      description: "Safely evaluate a math expression (supports + - * / % ^ parentheses).",
      parameters: { type: "object", properties: { expr: { type: "string", description: "Math expression, e.g. 12*8+3" } }, required: ["expr"] } } },
    { type: "function", "function": { name: "wikipedia",
      description: "Get a Wikipedia summary for web knowledge (people, places, history, science).",
      parameters: { type: "object", properties: { title: { type: "string", description: "Article title to look up" } }, required: ["title"] } } },
    { type: "function", "function": { name: "route_site",
      description: "Point the user at a JAH Network site (dictionary, wiki, calculator, patents, specs, music, llama, etc).",
      parameters: { type: "object", properties: { topic: { type: "string", description: "What the user wants: e.g. patents, music, wiki, math" } }, required: ["topic"] } } }
  ];

  /* The 39 network sites, for route_site. The live directory is the fallback. */
  var SITES = [
    ["math", "Signature Math", "/signature-math/"], ["calcul", "Signature Calculator", "/jah-calculator/"],
    ["dictionary", "The Signature Dictionary", "/jah-dictionary/"], ["word", "The Signature Dictionary", "/jah-dictionary/"],
    ["wiki", "JAH Wiki", "/jah-wiki/"], ["leak", "JAH-N Wiki Leaks", "/jah-n-wiki-leaks/"],
    ["llama", "Signature Llama", "/signature-llama/"], ["phone", "The Signature AI Phone Book", "/jah-ai-models/"],
    ["patent", "Globally Rejustered Patent Catalog", "/cyber-patent-catalog/"],
    ["spec", "Signature Spec Catalog", "/signature-one-archive/"],
    ["computer", "The Signature PC System Depository", "/jah-computer-systems/"],
    ["book", "The Signature Book Depository", "/signature-books/"],
    ["comic", "The Signature Comic Store", "/signature-comics/"],
    ["news", "The Signature Global Newspaper Archive", "/signature-newspapers/"],
    ["mix", "The Signature AI Mix and Match Generator", "/signature-backend/"],
    ["generator", "The Signature Boundless Generator Archive", "/signature-boundless-generators/"],
    ["mixlab", "The Signature AI Mix Lab", "/signature-ai-mixlab/"],
    ["olympic", "AI Olympics", "/signature-ai-olypics/"],
    ["chip", "The Signature Computer Chip Maker and Archive", "/signature-chip-maker/"],
    ["app", "The Signature App Archive", "/signature-app-archive/"],
    ["robot", "The Signature AI to Robot Matcher", "/signature-ai-robot-matcher/"],
    ["experiment", "The Signature Experiment Solver", "/signature-experiment-solver/"],
    ["pixel", "Signature AI Pixel", "/signature-ai-image-video-maker/"],
    ["music", "Signature Music Studio", "/signature-ai-song-maker/"],
    ["song", "Signature Music Studio", "/signature-ai-song-maker/"],
    ["fix", "The Signature Mr Fix-It", "/signature-fixit/"],
    ["univers", "Signature University", "/signature-university/"],
    ["earth", "Signature Earth", "/signature-earth/"],
    ["flight", "The Signature Flight School", "/signature-flight-school/"],
    ["game", "The Signature Game Store", "/signature-game-store/"],
    ["website", "Signature Website Creator", "/signature-website-creator/"],
    ["antivirus", "The Signature Antivirus", "/signature-antivirus/"],
    ["updat", "The Signature OS Updater", "/signature-os-updater/"],
    ["space", "Signature Space Mapping", "/signature-space-mapping/"],
    ["cook", "The Signature Cookbook", "/signature-cookbook/"],
    ["spell", "The Signature Spell Check", "/signature-spell-check/"],
    ["grid", "The Signature Image Grid and Measure", "/signature-image-grid-measure/"],
    ["mall", "The Signature Cyber Mega-Mall", "/signature-cyber-mega-mall/"],
    ["3d", "The Signature 3D Print Mega Mall", "/signature-3d-print/"],
    ["singularity", "The Technological Singularity", "/technological-singularity/"]
  ];

  function safeCalc(expr) {
    try {
      var e = String(expr || "").replace(/\^/g, "**");
      if (!/^[\d\s+\-*/().%*]+$/.test(e) || !/\d/.test(e)) return "not a valid math expression";
      var v = Function('"use strict";return (' + e + ")")();
      return (typeof v === "number" && isFinite(v)) ? String(v) : "could not calculate";
    } catch (err) { return "could not calculate"; }
  }

  function engine() {
    try {
      if (typeof window !== "undefined" && window.SingularityAI) return window.SingularityAI;
    } catch (e) {}
    return null;
  }

  function dictLookup(word) {
    var eng = engine();
    if (eng && eng.fetchDictWord) {
      return eng.fetchDictWord(word).then(function (r) {
        if (!r) return "Not found in the Signature Dictionary: " + word;
        return r.word + (r.pos ? " (" + r.pos + ")" : "") + ": " + (r.def || "on file") + " [" + r.id + "]";
      });
    }
    var w = String(word || "").toLowerCase().replace(/[^a-z'-]/g, "");
    if (!w) return Promise.resolve("Not found in the Signature Dictionary: " + word);
    return fetch(BASE + "/jah-dictionary/data/lexical/shard-" + w.charAt(0) + ".json")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (rows) {
        for (var i = 0; i < rows.length; i++) {
          if (String(rows[i][0]).toLowerCase() === w)
            return rows[i][0] + (rows[i][1] ? " (" + rows[i][1] + ")" : "") + ": " + (rows[i][3] || "on file") + " [" + rows[i][4] + "]";
        }
        return "Not found in the Signature Dictionary: " + word;
      })
      .catch(function () { return "Dictionary lookup failed for: " + word; });
  }

  function wikiLookup(title) {
    var eng = engine();
    if (eng && eng.fetchWikiSummary) {
      return eng.fetchWikiSummary(title).then(function (w) {
        if (!w) return "Wikipedia lookup failed for: " + title;
        return w.title + ": " + w.extract;
      });
    }
    var t = encodeURIComponent(String(title || "").trim().replace(/\s+/g, "_"));
    if (!t) return Promise.resolve("Wikipedia lookup failed for: " + title);
    return fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + t)
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { return (j.title ? j.title + ": " : "") + (j.extract || "no summary"); })
      .catch(function () { return "Wikipedia lookup failed for: " + title; });
  }

  function routeSite(topic) {
    var t = String(topic || "").toLowerCase();
    for (var i = 0; i < SITES.length; i++) {
      if (t.indexOf(SITES[i][0]) >= 0) return Promise.resolve(SITES[i][1] + ": " + BASE + SITES[i][2]);
    }
    return Promise.resolve("JAH Network directory: " + BASE + "/jah-databases/all-websites.html");
  }

  function runTool(name, args) {
    args = args || {};
    if (name === "define_word") return dictLookup(args.word);
    if (name === "calculate") {
      var eng = engine();
      if (eng && eng.evaluate) {
        try { return Promise.resolve(String(eng.evaluate(String(args.expr || "")))); } catch (e) { return Promise.resolve(safeCalc(args.expr)); }
      }
      return Promise.resolve(safeCalc(args.expr));
    }
    if (name === "wikipedia") return wikiLookup(args.title);
    if (name === "route_site") return routeSite(args.topic);
    return Promise.resolve("unknown tool: " + name);
  }

  function withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise(function (_, reject) {
        setTimeout(function () { reject(new Error("timeout")); }, ms);
      })
    ]);
  }

  function postChat(messages) {
    var url = backend().replace(/\/$/, "") + "/chat";
    /* The brain's model: the cloud model from the last upgrade check when
       one was applied (an upgrade that switches at once), else "auto" —
       the Worker's default. */
    var body = JSON.stringify({ messages: messages, tools: TOOLS, model: cloudModel() || "auto" });
    return withTimeout(fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Site-Token": siteToken() },
      body: body
    }), TIMEOUT_MS).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok || (d && d.error)) throw new Error((d && d.error) || ("api" + r.status));
        return d;
      }, function () { throw new Error("api" + r.status); });
    }, function () { throw new Error("netfail"); });
  }

  /* Ask the hosted brain. messages: [{role, content}] (system prompt is
     added here). Returns a Promise of the answer text. Rejects on any
     failure — the caller falls back to the local engines. */
  function ask(messages) {
    if (!useBackend()) return Promise.reject(new Error("no_backend"));
    var msgs = [{ role: "system", content: sysPrompt() }].concat((messages || []).slice(-20));
    var rounds = 0;
    function call(ms) {
      return postChat(ms).then(function (data) {
        var msg = data && data.choices && data.choices[0] && data.choices[0].message;
        if (!msg) throw new Error("bad_reply");
        if (msg.tool_calls && msg.tool_calls.length && rounds < MAX_ROUNDS) {
          rounds++;
          ms.push(msg);
          var chain = Promise.resolve();
          msg.tool_calls.forEach(function (tc) {
            chain = chain.then(function () {
              var a = {};
              try { a = JSON.parse((tc["function"] && tc["function"].arguments) || "{}"); } catch (e) {}
              return runTool(tc["function"].name, a).then(function (out) {
                ms.push({ role: "tool", tool_call_id: tc.id, content: String(out).slice(0, 2000) });
              });
            });
          });
          return chain.then(function () { return call(ms); });
        }
        return msg.content || "(no answer)";
      });
    }
    return call(msgs);
  }

  /* Is the Worker URL set AND reachable? GET the Worker root: the proxy
     answers 200 with {"error":"Signature Apex proxy — POST /chat"} for any
     non-POST request, which proves the Worker is deployed and answering.
     Resolves {ok:true} or {ok:false, reason}. Never throws. */
  function testBackend() {
    if (!useBackend()) return Promise.resolve({ ok: false, reason: "no_backend" });
    return withTimeout(fetch(backend().replace(/\/$/, ""), { method: "GET" }), TIMEOUT_MS)
      .then(function (r) {
        if (!r.ok) return { ok: false, reason: "http" + r.status };
        return r.text().then(function (t) {
          return (t && t.indexOf("Signature Apex proxy") >= 0)
            ? { ok: true }
            : { ok: false, reason: "not-apex" };
        });
      })
      .catch(function () { return { ok: false, reason: "netfail" }; });
  }

  function backendJson(path, options) {
    if (!useBackend()) return Promise.reject(new Error("no_backend"));
    options = options || {};
    var headers = { "X-Site-Token": siteToken() };
    if (options.body) headers["Content-Type"] = "application/json";
    return withTimeout(fetch(backend().replace(/\/$/, "") + path, {
      method: options.method || "GET", headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    }), TIMEOUT_MS).then(function(r){
      return r.json().then(function(d){
        if (!r.ok) { var e=new Error((d&&d.error)||("api"+r.status)); e.data=d; throw e; }
        return d;
      });
    });
  }
  function fetchHealth(){ return backendJson("/health"); }
  function fetchCapabilities(){ return backendJson("/capabilities"); }
  function planNeed(need, mode, constraints){ return backendJson("/plan",{method:"POST",body:{need:String(need||""),mode:mode||"universal",constraints:constraints||[]}}); }
  function createJob(need, mode, constraints){ return backendJson("/jobs",{method:"POST",body:{need:String(need||""),mode:mode||"universal",constraints:constraints||[]}}); }
  function getJob(id){ return backendJson("/jobs/"+encodeURIComponent(String(id||""))); }

  function errText(e) {
    var m = (e && e.message) || "";
    if (m === "no_backend") return "No backend is connected yet — the owner signs in to Cloudflare and pastes the Worker URL in the Control Center.";
    if (m === "timeout") return "The hosted brain took too long to answer — the local engines answered instead.";
    if (m === "badkey") return "The backend key was rejected by Groq. The owner needs to check the GROQ_KEY secret in the Worker settings.";
    if (m === "forbidden") return "The backend refused the request. The site token may be wrong — check it in the Control Center.";
    if (m === "no_key") return "The backend has no key configured yet — the owner needs to add GROQ_KEY in the Worker settings.";
    if (m === "ratelimit" || m === "rate_limited") return "Groq rate limit hit (free tier busy). Wait a minute and try again — the local engines still work.";
    if (m === "netfail") return "This browser could not reach the backend — check the connection, or the local engines answered instead.";
    if (m === "storage_not_configured") return "The backend plan was made, but job storage is not bound yet — bind KV, a Queue, or D1 in Cloudflare.";
    if (m === "upstream_timeout") return "The hosted model timed out — the local engines answered instead.";
    if (m.indexOf("api") === 0) return "Groq returned error " + m.slice(3) + ". The local engines answered instead.";
    return "The hosted brain did not answer (" + (m || "unknown") + ") — the local engines answered instead.";
  }

  var ApexClient = {
    backend: backend,
    useBackend: useBackend,
    setBackend: setBackend,
    clearBackend: clearBackend,
    testBackend: testBackend,
    ask: ask,
    runTool: runTool,
    sysPrompt: sysPrompt,
    errText: errText,
    BACKEND_KEY: BACKEND_KEY,
    TOKEN_KEY: TOKEN_KEY,
    /* Signature upgrade channel */
    localVersions: localVersions,
    cmpVersion: cmpVersion,
    fetchVersions: fetchVersions,
    checkUpgrades: checkUpgrades,
    applyUpgrades: applyUpgrades,
    upgradeStatus: upgradeStatus,
    cloudModel: cloudModel,
    fetchHealth: fetchHealth,
    fetchCapabilities: fetchCapabilities,
    planNeed: planNeed,
    createJob: createJob,
    getJob: getJob
  };

  if (typeof window !== "undefined") window.ApexClient = ApexClient;
  if (typeof module !== "undefined" && module.exports) module.exports = ApexClient;
})();
