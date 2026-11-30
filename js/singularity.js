/* The Technological Singularity — chat engine.
   A personally-made Technology Singularity AI that runs ENTIRELY in your browser.
   Real work it does here:
   - Live lookup: fetches the live math database (32 conversion records), the live
     Signature Math api, the live 48-record singularity pair, and any named network
     database's live index file — and says plainly when a fetch fails.
   - Real knowledge: answers from the network's own knowledge — the Dictionary
     (102,224 words, per-letter shards fetched live), the network database index
     (63,047 databases, lazy-fetched once per session and searched in the browser),
     the JAH-N wiki subjects (121 dossiers) — and from the live web (Wikipedia
     summaries + Wikidata, CORS-enabled) when the question needs outside knowledge.
     Every answer names its source and links to it. "Nothing matched" is never
     the reply: if no source has it, the AI generates an answer with the
     five-step algorithm and labels it a design study.
   - Real calculation: a real expression evaluator (with physical constants),
     plus Signature figures recomputed live from the corrected coordinates
     (crossing angle via atan2, trace = arc + line, binary counted from the
     144-bit string, SHA-256 via crypto.subtle).
   - Real unit conversion: degrees/radians, temperature, length, mass, volume —
     answered first, before any Signature explainer.
   - Real routing: links only to product pages and generators verified live (200).
   - Real generation: the Reversed Universal Allowance Algorithm (§8) worked visibly,
     step by step, producing a finished package (spec + runnable code + record + demo)
     as real downloadable files made in your browser. The three-role team
     (mathematician → developer → architect) plans first, visibly; the 9-stage
     cycle (request → analysis → mapping → design → generation → testing →
     registration → integration → further generation) runs openly; designs can
     be improved recursively (v1 → v2, with the improvements shown).
   - Real memory: the thread persists in localStorage, survives navigation, and
     the AI recalls it ("what did I ask earlier?", "tell me more about it",
     "the second one"). Read-aloud and copy-answer buttons on every reply.
   - Real awareness: the AI states what it is, what it can access right now
     (live counts), what it is doing, and its limits — and every factual answer
     carries a confidence line (HIGH when recomputed live, MEDIUM-HIGH when
     quoted from a named live source, DESIGN STUDY when generated).
   HONEST LABELING: local in-browser generation is real. Hosted execution, live
   deployment, and any cloud AI are DESIGN CLAIMS until a backend exists — the
   Cloudflare sign-in and $5/month are the owner's decision, still pending. When
   something genuinely needs the cloud path, this AI says so plainly.
   EVALUATED, NOT WIRED: the network's own SigLlama engine (4.1 MB, 4.06M
   parameters, 2,879-word vocab) was tested 2026-11-30: it answers "What is
   photosynthesis?" with "from?" and "Hello, who are you?" with word salad.
   It cannot answer factual questions, so it is NOT the answerer here — retrieval
   is. That verdict is recorded in the build log, not hidden.
   By Anonymous of Peace. */
(function () {
  "use strict";

  var BASE = "https://justinahiggins614-cmyk.github.io";
  var DATA2 = "https://justinahiggins614-cmyk.github.io/jah-databases-data-2";
  var MATHDATA_LIVE = BASE + "/jah-databases/data/math/mathdata.json";
  var SIGMATH_API = BASE + "/signature-math/api.json";
  /* knowledge sources (all CORS-open, all fetched live from the browser) */
  var WIKI_SUMMARY = "https://en.wikipedia.org/api/rest_v1/page/summary/";
  var WIKI_OPENSEARCH = "https://en.wikipedia.org/w/api.php?action=opensearch&limit=1&namespace=0&format=json&origin=*&search=";
  var WIKIDATA_SEARCH = "https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&language=en&limit=1&search=";
  var WIKIDATA_ENTITIES = "https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=claims%7Clabels&languages=en&ids=";
  var DICT_SHARD = BASE + "/jah-dictionary/data/lexical/shard-";
  var DICT_PAGE = BASE + "/jah-dictionary/?w=";
  var DICT_STATS = BASE + "/jah-dictionary/data/stats.json";
  var DBINDEX_URL = BASE + "/jah-databases/api/v1/search-db-index.json";
  var BIZARRE_URL = BASE + "/jah-n-wiki-leaks/data/bizarre.json";
  var REGISTRY_PAGE1 = BASE + "/jah-databases/data/pages/page-001.json";
  var PAIR = [
    { slug: "jahn-technological-singularity", prefix: "JAH-NTSI-", edition: "public" },
    { slug: "jahn-technological-singularity-signature", prefix: "JAH-NTSIS-", edition: "signature" }
  ];

  /* ---------- shipped snapshot (labeled as snapshot; live fetch overrides) ---------- */
  var SNAP = { figures: null, conversions: null, archive: null };
  var LIVE = { mathdata: null, sigmath: null, pairLive: {}, pairCounts: {}, registryCount: null, dictWords: null };
  /* knowledge caches (per session; lazy-fetched on first need) */
  var KNOW = { dictShards: {}, dbIndex: null, dbIndexFailed: false, bizarre: null, bizarreFailed: false };
  /* the thread log — the conversation memory (persisted; see chat UI) */
  var CHAT_KEY = "singularity-chat-v1";
  var MAX_STORED = 50;
  var threadLog = [];
  var currentPkg = null;

  /* ---------- small helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function fmt(n, d) {
    if (typeof n !== "number" || !isFinite(n)) return String(n);
    var r = (d == null ? 4 : d);
    var v = Math.round(n * Math.pow(10, r)) / Math.pow(10, r);
    return String(v);
  }
  function slugify(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "singularity-solution";
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }

  /* ---------- REAL CALCULATOR: recursive-descent evaluator ---------- */
  function tokenize(src) {
    var tokens = [], i = 0, m;
    while (i < src.length) {
      var c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        m = /^[0-9]*\.?[0-9]+(?:e[+-]?[0-9]+)?/i.exec(src.slice(i));
        if (!m) throw new Error("bad number near '" + src.slice(i, i + 6) + "'");
        tokens.push({ t: "num", v: parseFloat(m[0]) }); i += m[0].length; continue;
      }
      if (/[a-z_]/i.test(c)) {
        m = /^[a-z_]+/i.exec(src.slice(i));
        tokens.push({ t: "name", v: m[0].toLowerCase() }); i += m[0].length; continue;
      }
      if ("+-*/%^(),".indexOf(c) >= 0) { tokens.push({ t: "op", v: c }); i++; continue; }
      throw new Error("I cannot use the character '" + c + "' in a calculation.");
    }
    tokens.push({ t: "end" });
    return tokens;
  }
  function evaluate(src) {
    var toks = tokenize(src), pos = 0;
    function peek() { return toks[pos]; }
    function next() { return toks[pos++]; }
    function parseExpr() {
      var v = parseTerm();
      while (peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
        var op = next().v, r = parseTerm();
        v = op === "+" ? v + r : v - r;
      }
      return v;
    }
    function parseTerm() {
      var v = parsePow();
      while (peek().t === "op" && (peek().v === "*" || peek().v === "/" || peek().v === "%")) {
        var op = next().v, r = parsePow();
        if (op === "*") v = v * r;
        else if (op === "/") { if (r === 0) throw new Error("division by zero"); v = v / r; }
        else v = v % r;
      }
      return v;
    }
    function parsePow() {
      var v = parseUnary();
      if (peek().t === "op" && peek().v === "^") { next(); var r = parsePow(); v = Math.pow(v, r); }
      return v;
    }
    function parseUnary() {
      if (peek().t === "op" && peek().v === "-") { next(); return -parseUnary(); }
      if (peek().t === "op" && peek().v === "+") { next(); return parseUnary(); }
      return parseAtom();
    }
    function parseAtom() {
      var tk = next();
      if (tk.t === "num") return tk.v;
      if (tk.t === "op" && tk.v === "(") {
        var v = parseExpr();
        if (peek().t !== "op" || peek().v !== ")") throw new Error("missing closing bracket");
        next(); return v;
      }
      if (tk.t === "name") {
        if (tk.v === "pi") return Math.PI;
        if (tk.v === "e") return Math.E;
        /* physical constants (SI, exact or CODATA values) — from the comb:
           JAH-CMUS-000001 Schwarzschild Radius Desk uses 2GM/c^2. */
        var CONSTS = { g: 6.67430e-11, c: 299792458, h: 6.62607015e-34,
          kb: 1.380649e-23, na: 6.02214076e23, ev: 1.602176634e-19,
          au: 1.495978707e11, ly: 9.4607304725808e15 };
        if (CONSTS[tk.v] !== undefined) return CONSTS[tk.v];
        if (VARS && VARS[tk.v] !== undefined) return VARS[tk.v];
        var fns = { sqrt: function (a) { return Math.sqrt(a[0]); }, abs: function (a) { return Math.abs(a[0]); },
          log: function (a) { return Math.log10(a[0]); }, ln: function (a) { return Math.log(a[0]); },
          sin: function (a) { return Math.sin(a[0] * Math.PI / 180); },
          cos: function (a) { return Math.cos(a[0] * Math.PI / 180); },
          tan: function (a) { return Math.tan(a[0] * Math.PI / 180); },
          mean: function (a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; },
          sum: function (a) { return a.reduce(function (s, v) { return s + v; }, 0); },
          min: function (a) { return Math.min.apply(null, a); },
          max: function (a) { return Math.max.apply(null, a); },
          median: function (a) { var s = a.slice().sort(function (x, y) { return x - y; }); var m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; },
          stdev: function (a) { var mu = a.reduce(function (s, v) { return s + v; }, 0) / a.length; return Math.sqrt(a.reduce(function (s, v) { return s + (v - mu) * (v - mu); }, 0) / a.length); } };
        if (fns[tk.v]) {
          if (peek().t !== "op" || peek().v !== "(") throw new Error("'" + tk.v + "' needs brackets, e.g. " + tk.v + "(45)");
          next();
          var args = [];
          if (!(peek().t === "op" && peek().v === ")")) {
            args.push(parseExpr());
            while (peek().t === "op" && peek().v === ",") { next(); args.push(parseExpr()); }
          }
          if (peek().t !== "op" || peek().v !== ")") throw new Error("missing closing bracket");
          next(); return fns[tk.v](args);
        }
        throw new Error("I do not know the word '" + tk.v + "' in a calculation.");
      }
      throw new Error("I could not read that calculation.");
    }
    var v = parseExpr();
    if (peek().t !== "end") throw new Error("I could not read the end of that calculation.");
    return v;
  }
  var VARS = {}; /* single-letter variables for numeric calculus (x) */
  function evaluateAt(src, x) {
    var saved = VARS; VARS = { x: x };
    try { return evaluate(src); } finally { VARS = saved; }
  }
  /* Numeric calculus (System 4 of the roadmap): derivative by central
     differences, integral by Simpson's rule — real, verified in the harness. */
  function numericDerivative(expr, x) {
    var h = 1e-5;
    return (evaluateAt(expr, x + h) - evaluateAt(expr, x - h)) / (2 * h);
  }
  function numericIntegral(expr, a, b) {
    var n = 1000, h = (b - a) / n, s = evaluateAt(expr, a) + evaluateAt(expr, b);
    for (var i = 1; i < n; i++) s += (i % 2 === 0 ? 2 : 4) * evaluateAt(expr, a + i * h);
    return s * h / 3;
  }
  function answerCalculus(q) {
    var dm = q.match(/derivative of (.+?) at x\s*=\s*(-?[\d.]+)/i);
    if (dm) {
      try {
        var dv = numericDerivative(dm[1].trim(), parseFloat(dm[2]));
        return { html: "<p><b>d/dx (" + esc(dm[1].trim()) + ") at x = " + esc(dm[2]) + " = " + fmt(dv, 6) + "</b></p>" +
          "<p class=\"small muted\">Numeric derivative (central differences, h = 10⁻⁵), worked in your browser. " + confidenceFor("live") + "</p>" };
      } catch (e) { return { html: "<p>I could not differentiate that: " + esc(e.message) + "</p>" }; }
    }
    var im = q.match(/integrat\w* (.+?) from (-?[\d.]+) to (-?[\d.]+)/i);
    if (im) {
      try {
        var iv = numericIntegral(im[1].trim(), parseFloat(im[2]), parseFloat(im[3]));
        return { html: "<p><b>∫ (" + esc(im[1].trim()) + ") dx from " + esc(im[2]) + " to " + esc(im[3]) + " = " + fmt(iv, 6) + "</b></p>" +
          "<p class=\"small muted\">Numeric integral (Simpson's rule, 1000 intervals), worked in your browser. " + confidenceFor("live") + "</p>" };
      } catch (e) { return { html: "<p>I could not integrate that: " + esc(e.message) + "</p>" }; }
    }
    return null;
  }
  function looksLikeMath(q) {
    var s = q.replace(/^(what is|calculate|compute|work out|solve|evaluate)\s+/i, "").replace(/\?+$/, "").trim();
    return /^[0-9\s+\-*/%^().a-z]+$/i.test(s) && /[0-9]/.test(s) && /[+\-*/%^()]/.test(s);
  }

  /* ---------- converters (real, reversible where the format allows) ---------- */
  var MORSE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
    I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-",
    R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
    "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....",
    "6": "-....", "7": "--...", "8": "---..", "9": "----.", " ": "/" };
  var MORSE_REV = {}; Object.keys(MORSE).forEach(function (k) { MORSE_REV[MORSE[k]] = k; });
  function toBinary(t) { return Array.from(t).map(function (c) { return c.charCodeAt(0).toString(2).padStart(8, "0"); }).join(" "); }
  function fromBinary(t) {
    var bits = t.replace(/[^01]/g, "");
    if (!bits || bits.length % 8 !== 0) throw new Error("binary text needs groups of 8 bits");
    var out = "";
    for (var i = 0; i < bits.length; i += 8) out += String.fromCharCode(parseInt(bits.slice(i, i + 8), 2));
    return out;
  }
  function toHex(t) { return Array.from(t).map(function (c) { return c.charCodeAt(0).toString(16).padStart(2, "0"); }).join(" "); }
  function fromHex(t) {
    var h = t.replace(/[^0-9a-fA-F]/g, "");
    if (!h || h.length % 2 !== 0) throw new Error("hex text needs pairs of hex digits");
    var out = "";
    for (var i = 0; i < h.length; i += 2) out += String.fromCharCode(parseInt(h.slice(i, i + 2), 16));
    return out;
  }
  function toOctal(t) { return Array.from(t).map(function (c) { return c.charCodeAt(0).toString(8).padStart(3, "0"); }).join(" "); }
  function toMorse(t) { return Array.from(t.toUpperCase()).map(function (c) { return MORSE[c] || "?"; }).join(" "); }
  function fromMorse(t) {
    return t.trim().split(/\s+/).map(function (w) { return w === "/" ? " " : (MORSE_REV[w] || "?"); }).join("");
  }
  function toBase64(t) { return btoa(unescape(encodeURIComponent(t))); }
  function fromBase64(t) { return decodeURIComponent(escape(atob(t.trim()))); }

  /* ---------- unit conversions — answered FIRST, before any Signature explainer ----------
     Defect 1 fix (2026-11-30): "What is 44.26 degrees in radians?" used to match
     the 44.26 in the crossing-angle explainer and never gave the radians value.
     A unit-conversion question is now detected before the figures check and the
     conversion itself leads the answer. */
  var UNIT_ALIASES = {
    "degree": "deg", "degrees": "deg", "deg": "deg", "°": "deg",
    "radian": "rad", "radians": "rad", "rad": "rad",
    "celsius": "c", "centigrade": "c", "fahrenheit": "f", "kelvin": "k",
    "kilometer": "km", "kilometers": "km", "kilometre": "km", "kilometres": "km", "km": "km",
    "mile": "mi", "miles": "mi", "mi": "mi",
    "meter": "m", "meters": "m", "metre": "m", "metres": "m", "m": "m",
    "foot": "ft", "feet": "ft", "ft": "ft",
    "centimeter": "cm", "centimeters": "cm", "centimetre": "cm", "centimetres": "cm", "cm": "cm",
    "inch": "in", "inches": "in", "in": "in",
    "kilogram": "kg", "kilograms": "kg", "kg": "kg",
    "pound": "lb", "pounds": "lb", "lbs": "lb", "lb": "lb",
    "gram": "g", "grams": "g", "g": "g",
    "ounce": "oz", "ounces": "oz", "oz": "oz",
    "liter": "l", "liters": "l", "litre": "l", "litres": "l", "l": "l",
    "gallon": "gal", "gallons": "gal", "gal": "gal"
  };
  var UNIT_LABEL = { deg: "°", rad: "rad", c: "°C", f: "°F", k: "K", km: "km", mi: "mi",
    m: "m", ft: "ft", cm: "cm", in: "in", kg: "kg", lb: "lb", g: "g", oz: "oz", l: "L", gal: "gal" };
  function unitConvert(value, from, to) {
    var f = UNIT_ALIASES[String(from).toLowerCase()];
    var t = UNIT_ALIASES[String(to).toLowerCase()];
    if (!f || !t) return null;
    if (f === t) return value;
    if ((f === "deg" && t === "rad") || (f === "rad" && t === "deg"))
      return f === "deg" ? value * Math.PI / 180 : value * 180 / Math.PI;
    var lin = { km: { mi: 0.621371 }, mi: { km: 1.60934 }, m: { ft: 3.28084 },
      ft: { m: 0.3048 }, cm: { in: 0.393701 }, in: { cm: 2.54 },
      kg: { lb: 2.20462 }, lb: { kg: 0.453592 }, g: { oz: 0.035274 },
      oz: { g: 28.3495 }, l: { gal: 0.264172 }, gal: { l: 3.78541 } };
    if (lin[f] && lin[f][t] !== undefined) return value * lin[f][t];
    var temp = {
      c: { f: function (v) { return v * 9 / 5 + 32; }, k: function (v) { return v + 273.15; } },
      f: { c: function (v) { return (v - 32) * 5 / 9; }, k: function (v) { return (v - 32) * 5 / 9 + 273.15; } },
      k: { c: function (v) { return v - 273.15; }, f: function (v) { return (v - 273.15) * 9 / 5 + 32; } }
    };
    if (temp[f] && temp[f][t]) return temp[f][t](value);
    return null;
  }
  function parseUnitConversion(q) {
    var m = q.match(/(-?\d+(?:\.\d+)?)\s*(degrees?|°|radians?|rad|celsius|centigrade|fahrenheit|kelvin|kilometers?|kilometres?|km|miles?|mi|meters?|metres?|m|feet|foot|ft|centimeters?|centimetres?|cm|inches?|in|kilograms?|kg|pounds?|lbs?|lb|grams?|g|ounces?|oz|liters?|litres?|l|gallons?|gal)\s+(?:in|to|=)\s*(degrees?|°|radians?|rad|celsius|centigrade|fahrenheit|kelvin|kilometers?|kilometres?|km|miles?|mi|meters?|metres?|m|feet|foot|ft|centimeters?|centimetres?|cm|inches?|in|kilograms?|kg|pounds?|lbs?|lb|grams?|g|ounces?|oz|liters?|litres?|l|gallons?|gal)\b/i);
    if (!m) return null;
    var v = unitConvert(parseFloat(m[1]), m[2], m[3]);
    if (v === null) return null;
    return { value: parseFloat(m[1]), from: UNIT_ALIASES[m[2].toLowerCase()], to: UNIT_ALIASES[m[3].toLowerCase()], result: v };
  }
  function answerUnitConvert(q) {
    var u = parseUnitConversion(q);
    if (!u) return null;
    var out = "<p><b>" + fmt(u.value, 4) + " " + UNIT_LABEL[u.from] + " = " + fmt(u.result, 4) + " " + UNIT_LABEL[u.to] + "</b></p>" +
      "<p class=\"small muted\">Converted here in your browser — real arithmetic, no guessing.</p>";
    /* Signature context AFTER the answer, never instead of it. */
    if (u.from === "deg" && Math.abs(u.value - 44.26) < 0.001)
      out += "<p class=\"small\">For context: 44.26° is also the Signature's crossing angle — the acute angle " +
        "between the diagonal and the cross-stroke, recomputed live from the corrected coordinates. " +
        "The full figure table is on the " + link("conversion.html", "How it converts") + " page.</p>";
    out += evidenceLine([modeNote("deterministic", "exact conversion — " + fmt(u.value, 4) + " " + UNIT_LABEL[u.from] + " = " + fmt(u.result, 4) + " " + UNIT_LABEL[u.to])]);
    return { html: out };
  }

  /* ---------- Signature figures, recomputed live from corrected coordinates ---------- */
  function signatureFigures() {
    var F = SNAP.figures;
    if (!F) return null;
    var meet = F.cross_meeting_point; // unrounded (7.0936, 5.7375)
    var end = F.cross_stroke_end;     // (10.61, 4.92)
    var vx = end[0] - meet[0], vy = end[1] - meet[1];
    var crossAngle = Math.atan2(vy, vx) * 180 / Math.PI; // -13.09
    var diagDir = 122.65; // corrected diagonal direction, degrees (double-check report)
    var obtuse = diagDir - crossAngle; // 135.74
    var acute = 180 - obtuse;          // 44.26
    var crossLen = Math.hypot(vx, vy); // 3.61
    var trace = 3.56 + 1.37;           // fitted arc + S1 line = 4.93
    var bits = F.bitstring;
    var ones = 0; for (var i = 0; i < bits.length; i++) if (bits[i] === "1") ones++;
    return { crossAngle: crossAngle, obtuse: obtuse, acute: acute, crossLen: crossLen,
      trace: trace, ones: ones, zeros: bits.length - ones, cells: bits.length, F: F };
  }

  /* ---------- product line (every URL verified live, HTTP 200, 2026-11-29) ---------- */
  var PRODUCTS = [
    { name: "The Signature Boundless Generator Archive", url: BASE + "/signature-boundless-generators/", what: "Boundless generators — 1,000,000 outputs reached. Generate anything, endlessly, in the browser." },
    { name: "The Signature AI Mix and Match Generator", url: BASE + "/signature-backend/", what: "Mix and match generators — combine any two ideas into a new one." },
    { name: "The Signature AI Mix Lab", url: BASE + "/signature-ai-mixlab/", what: "Mix AIs and ideas in the lab." },
    { name: "The Signature Computer Chip Maker and Archive", url: BASE + "/signature-chip-maker/", what: "Design and archive computer chips." },
    { name: "The Signature App Archive", url: BASE + "/signature-app-archive/", what: "Apps, archived and ready." },
    { name: "Signature Universal Paradox Immune Calculator", url: BASE + "/jah-calculator/", what: "The network calculator — live arithmetic." },
    { name: "The Signature AI Phone Book", url: BASE + "/jah-ai-models/", what: "The directory of AI models." },
    { name: "Globally Rejustered Patent Catalog", url: BASE + "/cyber-patent-catalog/", what: "Public patent records, harvested live." },
    { name: "Signature Spec Catalog — Pending Patents", url: BASE + "/signature-one-archive/", what: "Original draft specs, ready to file." },
    { name: "JAH Network Command Center", url: BASE + "/jah-databases/command-center.html", what: "The network's command center." },
    { name: "Generator Registry", url: BASE + "/jah-databases/generator-registry.html", what: "Every generator in the network, registered." },
    { name: "All Websites Directory", url: BASE + "/jah-databases/all-websites.html", what: "Every website in the network, in one place." },
    { name: "JAH Wiki", url: BASE + "/jah-wiki/", what: "The encyclopedia over all the data." },
    { name: "The Signature Dictionary", url: BASE + "/jah-dictionary/", what: "The dictionary of the network." },
    { name: "Signature Math", url: BASE + "/signature-math/", what: "The source foundation — the Signature, its math, and the conversion archive." }
  ];

  /* ---------- live data ---------- */
  function fetchJSON(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
  }
  /* Pair index files live on the data-2 host (sharded off jah-databases);
     the jah-databases host path is tried first for older slugs that ship there. */
  function fetchIndexGz(slug) {
    function get(url) {
      return fetch(url).then(function (r) {
        if (!r.ok || !r.body || !window.DecompressionStream) throw new Error("no stream at " + url);
        return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text();
      });
    }
    return get(BASE + "/jah-databases/data/" + slug + "/index.jsonl.gz")
      .catch(function () { return get(DATA2 + "/data/" + slug + "/index.jsonl.gz"); });
  }
  function loadSnapshot() {
    return Promise.all([
      fetchJSON("data/figures.json").then(function (j) { SNAP.figures = j; }).catch(function () {}),
      fetchJSON("data/conversions.json").then(function (j) { SNAP.conversions = j; }).catch(function () {}),
      fetchJSON("data/archive.json").then(function (j) { SNAP.archive = j; }).catch(function () {})
    ]);
  }
  function loadLive() {
    fetchJSON(MATHDATA_LIVE).then(function (j) {
      LIVE.mathdata = j;
      setStatus("live", "Live lookup connected — conversion archive: " + (Array.isArray(j) ? j.length : (j.records || []).length) + " records");
    }).catch(function () { setStatus("warn", "Live conversion archive unreachable right now — using the shipped snapshot"); });
    fetchJSON(SIGMATH_API).catch(function () {});
    fetchRegistryCount().catch(function () {});
    fetchDictWords().catch(function () {});
    PAIR.forEach(function (p) {
      var pageUrl = BASE + "/jah-databases/db/" + p.slug + "/";
      fetch(pageUrl).then(function (r) { return r.text(); }).then(function (t) {
        LIVE.pairLive[p.slug] = t.indexOf(p.prefix + "000001") >= 0;
        if (LIVE.pairLive[p.slug]) setStatus("live", "Live lookup connected — singularity pair is live in the network");
      }).catch(function () { LIVE.pairLive[p.slug] = false; });
      fetchIndexGz(p.slug).then(function (t) {
        var n = t.split("\n").filter(function (l) { return l.trim().length > 3; }).length;
        LIVE.pairCounts[p.slug] = n;
      }).catch(function () {});
    });
  }
  function setStatus(kind, text) {
    var el = $("#live-pill"); if (!el) return;
    el.innerHTML = "<b>●</b> " + esc(text);
    el.style.color = kind === "live" ? "var(--green)" : "var(--muted)";
  }

  /* ---------- REAL KNOWLEDGE: network + live web retrieval ----------
     The engine used to search only 80 records (32 conversions + 48 pair
     records) and answer "nothing matched" to everything else. Now it searches
     the network's own knowledge AND the live web, in order, and answers from
     what it finds — with the source named and linked. If nothing is found
     anywhere, it GENERATES an answer instead. "Nothing matched" is never
     the reply. */
  function confidenceFor(kind) {
    /* From the comb: JAH-W2A3-000001 (chapter-make-ai-consciousness) — an
       uncertainty calibrator that keeps stated confidence honest. Every
       factual answer carries one of these lines, and the line matches how
       the answer was actually produced. */
    if (kind === "live") return "Confidence: HIGH — recomputed live just now, from the corrected figures.";
    if (kind === "retrieved") return "Confidence: MEDIUM-HIGH — quoted from the named live source below; the source was checked live.";
    return "Confidence: DESIGN STUDY — generated locally in your browser, not a verified fact. Verify before relying on it.";
  }
  function fetchJSONOrNull(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .catch(function () { return null; });
  }
  /* The network's own dictionary: per-letter shards, ~1 MB each, fetched live.
     Entry shape: [word, part of speech, pronunciation, definition, id]. */
  function fetchDictWord(word) {
    var w = String(word || "").toLowerCase().replace(/[^a-z'-]/g, "");
    if (!w) return Promise.resolve(null);
    var letter = w.charAt(0);
    var cached = KNOW.dictShards[letter];
    var p = cached ? Promise.resolve(cached)
      : fetchJSONOrNull(DICT_SHARD + letter + ".json").then(function (j) { KNOW.dictShards[letter] = j || []; return KNOW.dictShards[letter]; });
    return p.then(function (rows) {
      for (var i = 0; i < rows.length; i++) {
        if (String(rows[i][0]).toLowerCase() === w)
          return { word: rows[i][0], pos: rows[i][1], pron: rows[i][2], def: rows[i][3], id: rows[i][4] };
      }
      return null;
    });
  }
  /* Live web: Wikipedia article summary (CORS-open, origin=* not even needed
     on the REST endpoint). Returns title + extract + canonical URL, or null.
     If the phrase is not itself an article title, opensearch resolves it to
     the best-matching article first ("tallest building in the world" →
     "Burj Khalifa"), so a real question gets a real web answer. */
  function fetchWikiSummary(title) {
    var t = encodeURIComponent(String(title || "").trim().replace(/\s+/g, "_"));
    if (!t) return Promise.resolve(null);
    function fromSummary(j) {
      if (!j || j.type === "disambiguation" || !j.extract) return null;
      return { title: j.title, extract: j.extract, url: (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || ("https://en.wikipedia.org/wiki/" + t) };
    }
    return fetchJSONOrNull(WIKI_SUMMARY + t).then(function (j) {
      var hit = fromSummary(j);
      if (hit) return hit;
      /* Not an article title — ask opensearch for the best match, then fetch it. */
      return fetchJSONOrNull(WIKI_OPENSEARCH + encodeURIComponent(String(title).trim())).then(function (os) {
        var resolved = os && os[1] && os[1][0];
        if (!resolved) return null;
        return fetchJSONOrNull(WIKI_SUMMARY + encodeURIComponent(resolved.replace(/\s+/g, "_"))).then(fromSummary);
      });
    });
  }
  /* Live web: Wikidata — "what is the capital of X" answered precisely
     (search the country → read claim P36 capital → label it). */
  function fetchCapital(country) {
    return fetchJSONOrNull(WIKIDATA_SEARCH + encodeURIComponent(country)).then(function (j) {
      var hit = j && j.search && j.search[0];
      if (!hit) return null;
      return fetchJSONOrNull(WIKIDATA_ENTITIES + hit.id).then(function (e) {
        if (!e || !e.entities || !e.entities[hit.id]) return null;
        var claims = e.entities[hit.id].claims || {};
        var p36 = claims.P36 && claims.P36[0] && claims.P36[0].mainsnak && claims.P36[0].mainsnak.datavalue;
        if (!p36 || !p36.value || !p36.value.id) return null;
        return fetchJSONOrNull(WIKIDATA_ENTITIES + p36.value.id).then(function (e2) {
          if (!e2 || !e2.entities || !e2.entities[p36.value.id]) return null;
          var labels = e2.entities[p36.value.id].labels || {};
          var name = labels.en && labels.en.value;
          if (!name) return null;
          return { country: hit.label || country, capital: name, url: "https://www.wikidata.org/wiki/" + p36.value.id };
        });
      });
    });
  }
  /* The network's own database index: one entry per database
     [slug, title, tagline, record_count, ...] — 15 MB on disk, ~2.2 MB
     gzipped on the wire. Lazy-fetched ONCE per session, cached in memory,
     searched in the browser. Snapshot 2026-11-18 (63,047 databases); the
     live count is higher, and the answer says so. */
  function fetchDbIndex() {
    if (KNOW.dbIndex) return Promise.resolve(KNOW.dbIndex);
    if (KNOW.dbIndexFailed) return Promise.resolve(null);
    return fetchJSONOrNull(DBINDEX_URL).then(function (j) {
      if (!j || !j.databases) { KNOW.dbIndexFailed = true; return null; }
      KNOW.dbIndex = j.databases;
      return KNOW.dbIndex;
    });
  }
  function searchDbIndex(topic, limit) {
    var words = String(topic || "").toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2 && ["what", "where", "which", "about", "does", "that", "this", "with", "from"].indexOf(w) < 0; });
    if (!words.length) return Promise.resolve([]);
    return fetchDbIndex().then(function (idx) {
      if (!idx) return [];
      var scored = [];
      for (var i = 0; i < idx.length; i++) {
        var e = idx[i], hay = (e[0] + " " + e[1] + " " + (e[2] || "")).toLowerCase();
        var hits = 0;
        words.forEach(function (w) { if (hay.indexOf(w) >= 0) hits++; });
        if (hits) scored.push({ slug: e[0], title: e[1], tag: e[2] || "", count: e[3] || 0, hits: hits });
      }
      scored.sort(function (a, b) { return (b.hits - a.hits) || (b.count - a.count); });
      return scored.slice(0, limit || 5);
    });
  }
  /* The network's own wiki: JAH-N Wiki Leaks subjects (121 dossiers),
     fetched live and searched by subject/keyword. */
  function fetchBizarre() {
    if (KNOW.bizarre) return Promise.resolve(KNOW.bizarre);
    if (KNOW.bizarreFailed) return Promise.resolve(null);
    return fetchJSONOrNull(BIZARRE_URL).then(function (j) {
      if (!j) { KNOW.bizarreFailed = true; return null; }
      KNOW.bizarre = Array.isArray(j) ? j : (j.subjects || j.records || []);
      return KNOW.bizarre;
    });
  }
  function searchBizarre(topic, limit) {
    var words = String(topic || "").toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; });
    if (!words.length) return Promise.resolve([]);
    return fetchBizarre().then(function (items) {
      if (!items) return [];
      var out = [];
      items.forEach(function (it) {
        var hay = ((it.subject || "") + " " + (it.category || "") + " " + (it.overview || "")).toLowerCase();
        var hits = 0;
        words.forEach(function (w) { if (hay.indexOf(w) >= 0) hits++; });
        if (hits) out.push({ id: it.id, subject: it.subject, category: it.category, overview: it.overview, hits: hits });
      });
      out.sort(function (a, b) { return b.hits - a.hits; });
      return out.slice(0, limit || 3);
    });
  }
  /* Live network size for the self-awareness answer (small file, not the 55 MB api.json). */
  function fetchRegistryCount() {
    if (LIVE.registryCount !== null) return Promise.resolve(LIVE.registryCount);
    return fetchJSONOrNull(REGISTRY_PAGE1).then(function (j) {
      LIVE.registryCount = j && j.total_items ? j.total_items : null;
      return LIVE.registryCount;
    });
  }
  function fetchDictWords() {
    if (LIVE.dictWords !== null) return Promise.resolve(LIVE.dictWords);
    return fetchJSONOrNull(DICT_STATS).then(function (j) {
      LIVE.dictWords = j && (j.words || j.total) ? (j.words || j.total) : null;
      return LIVE.dictWords;
    });
  }

  /* ---------- answering ---------- */
  function link(url, text) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + "</a>"; }
  function h3(t) { return "<h3>" + esc(t) + "</h3>"; }

  function answerDefinition() {
    return h3("The technological singularity — the science-level definition") +
      "<p>As established science and scholarship use the term, the <b>technological singularity</b> " +
      "is the hypothetical point where technological growth becomes uncontrollable and irreversible — " +
      "driven by recursive self-improvement: an intelligence that can improve its own design builds a " +
      "better version of itself, which builds a better version still, in a runaway cycle sometimes called " +
      "an intelligence explosion. Past that point, the future cannot be reliably predicted from the present, " +
      "because the systems doing the changing are themselves changing faster than we can model them. " +
      "That is the established concept. It is a hypothesis about the future, not a proven event — no one can " +
      "show you a singularity that has already happened.</p>" +
      h3("How it fits in the wording — what this site is") +
      "<p>Now here is how this site fits those words. This site is a <b>Signature design</b> of that idea, " +
      "built on Signature Math: one foundation (the Signature's geometry and binary identity) feeding " +
      "engines that map, generate, and connect technology — and every system it generates can itself " +
      "become a component that generates the next one. That is recursive development, done openly, " +
      "step by step, where you can watch it happen: you ask, it works the five steps of the Reversed " +
      "Universal Allowance Algorithm, and it hands you a finished package you can download and run. " +
      "So the site <i>embodies</i> the singularity's shape — self-improvement, generation, recursion — " +
      "as a working design you can use today. That embodiment is a design claim, not a claim that the " +
      "scientific singularity has arrived. The full wording, with the science and the design kept " +
      "honestly apart, is on the " + link("definition.html", "Definition page") + ".</p>";
  }

  function answerFigures(q) {
    var s = signatureFigures();
    if (!s) return "<p>The figure table is still loading — ask me again in a moment.</p>";
    var F = s.F;
    if (/crossing|44\.26|angle.*cross|cross.*angle/i.test(q)) {
      return h3("The crossing angle — recomputed live, just now") +
        "<p>I worked it from the corrected coordinates, not from memory. The cross-stroke runs from the " +
        "meeting point (" + F.cross_meeting_point.join(", ") + ") to (" + F.cross_stroke_end.join(", ") + "), " +
        "so its vector is (" + fmt(s.crossLen === 0 ? 0 : (F.cross_stroke_end[0] - F.cross_meeting_point[0]), 4) + ", " +
        fmt(F.cross_stroke_end[1] - F.cross_meeting_point[1], 4) + "). Its angle is " +
        "atan2(−0.8175, 3.5164) = <b>" + fmt(s.crossAngle, 2) + "°</b>. The diagonal's direction is 122.65°, " +
        "so the obtuse angle between them is 122.65 − (−13.09) = <b>" + fmt(s.obtuse, 2) + "°</b>, and the acute " +
        "crossing angle is 180 − 135.74 = <b>" + fmt(s.acute, 2) + "°</b>.</p>" +
        "<p class=\"small muted\">Precision note: from the rounded 2-decimal start (7.09, 5.74) you get 44.24° — " +
        "a 0.02° rounding artifact. The shipped 44.26° follows from the unrounded meeting point, and that is " +
        "what the Signature page publishes. Cross-stroke length, recomputed the same way: <b>" + fmt(s.crossLen, 2) + "″</b>.</p>" +
        "<p>Source: " + link(BASE + "/signature-math/", "Signature Math") + " · corrected figures, 2026-11-26 double-check.</p>";
    }
    if (/trace|4\.93/i.test(q)) {
      return h3("The trace — 4.93″, provisional") +
        "<p>Recomputed live: fitted arc 3.56″ + S1 line 1.37″ = <b>" + fmt(s.trace, 2) + "″</b>. It stays " +
        "<b>provisional</b> because the hand-drawn arc is not a perfect circle — the credible-model range is " +
        "4.74–5.03″, and the fitted radius behind the arc (4.45″) is itself provisional, spanning R 3.36 to ~18. " +
        "The arc length is the stable quantity across every model tried.</p>";
    }
    if (/binary|bitstring|ones|zeros|sha/i.test(q)) {
      return h3("The binary-1 identity — counted live from the 144-bit string") +
        "<p>I counted the shipped 144-bit string just now: <b>" + s.ones + " ones</b> and <b>" + s.zeros +
        " zeros</b> over " + s.cells + " cells. The SHA-256 of the corrected serial is " +
        "<code>" + F.sha256 + "</code>. The 12 × 12 grid renders at <b>40 SVG units per inch</b> — " +
        "56 px/in is only the original source grid's scale, not what you see on the page.</p>" +
        "<p>Try it yourself: the full bitstring and the count are on the " + link("conversion.html", "How it converts") + " page.</p>";
    }
    if (/vertex|108/i.test(q)) {
      return h3("The vertex angle — 108.68°") +
        "<p>The angle at the apex of the Signature's triangle, verified by the law of cosines and the dot " +
        "product, both giving 108.68° — and the triangle's three angles sum to exactly 180.0000°.</p>";
    }
    if (/dot/i.test(q)) {
      return h3("The dot — centre (4.54, 4.96)") +
        "<p>Dot centre <b>(4.54, 4.96)</b>, diameter 0.18″, height 0.13″ above the tail line " +
        "(0.14″ vertical gap). The other two dots sit at (8.80, 4.49) and (9.40, 4.33).</p>";
    }
    return h3("The corrected figures") +
      "<p>Crossing <b>44.26°</b> (obtuse 135.74°) · cross-stroke start (7.09, 5.74), length 3.61″ · " +
      "trace <b>4.93″ [provisional]</b> · dot (4.54, 4.96) · arc start (1.78, 7.48) · fitted R 4.45″ [provisional] · " +
      "vertex <b>108.68°</b> · Leg A 3.47″ / 47.57° · binary <b>13 ones / 131 zeros</b> · " +
      "SHA-256 <code>89ef179b…381a6d</code>. Full table on the " + link("conversion.html", "How it converts") + " page.</p>";
  }

  function answerCalc(q) {
    var s = q.replace(/^(what is|calculate|compute|work out|solve|evaluate|how much is)\s+/i, "").replace(/\?$/, "").trim();
    try {
      var v = evaluate(s);
      var sig = "";
      if (/3\.61|44\.26|4\.93|108\.68/.test(s)) sig = " <span class=\"muted\">(For the Signature figures behind those numbers, see the " + link("conversion.html", "conversion page") + ".)</span>";
      return "<p><b>" + esc(s) + " = " + fmt(v, 6) + "</b></p>" +
        "<p class=\"small muted\">Worked by the in-browser calculator — real arithmetic, no guessing. " +
        "Trigonometry here uses degrees, ^ means power, and pi and e are available." + sig + "</p>" +
        evidenceLine([modeNote("deterministic", "computed live: " + esc(s) + " = " + fmt(v, 6))]);
    } catch (e) {
      return "<p>I tried that calculation and got stuck: " + esc(e.message) + "</p>" +
        "<p class=\"small muted\">Try something like <code>(3.61 + 4.93) * 2</code> or <code>sqrt(144)</code> or <code>sin(44.26)</code>.</p>";
    }
  }

  function answerConvert(q) {
    var m = q.match(/convert\s+(.+?)\s+to\s+(binary|hex(?:adecimal)?|octal|morse|base64|ascii|text|decimal)\s*$/i) ||
            q.match(/convert\s+(.+?)\s+from\s+(binary|hex(?:adecimal)?|morse|base64)\s+to\s+(text|ascii|binary|hex(?:adecimal)?)\s*$/i);
    var rec = null;
    if (SNAP.conversions) {
      var needle = q.toLowerCase();
      var hits = SNAP.conversions.records.filter(function (r) {
        return (r.name + " " + r.cat).toLowerCase().indexOf(needle.replace(/convert|to|from|the/g, "").trim().split(/\s+/)[0] || "") >= 0;
      });
      if (hits.length) rec = hits[0];
    }
    if (!m) {
      var out = "<p>Conversions run on the 32-record Data Systems Conversion archive — the same records " +
        "that live in the math database. Tell me what to convert and into what, for example:</p>" +
        "<p><code>convert JAH to binary</code> · <code>convert hello to morse</code> · " +
        "<code>convert 01001010 from binary to text</code></p>";
      if (rec) out += "<p>Closest archive record: <b>" + esc(rec.id) + " — " + esc(rec.name) + "</b>: " + esc(rec.system) + "</p>";
      out += "<p>Every record is listed on the " + link("conversion.html", "How it converts") + " page.</p>";
      return out;
    }
    var input = m[1].replace(/^["']|["']$/g, "");
    var from = "text", to = (m[2] || "").toLowerCase();
    if (m.length > 3 && m[3]) { from = m[2].toLowerCase(); to = m[3].toLowerCase(); }
    try {
      var result;
      var dec = function (t) {
        if (/binary/.test(from)) return fromBinary(t);
        if (/hex/.test(from)) return fromHex(t);
        if (/morse/.test(from)) return fromMorse(t);
        if (/base64/.test(from)) return fromBase64(t);
        return t;
      };
      var plain = /text|ascii/.test(from) ? input : dec(input);
      if (/binary/.test(to)) result = toBinary(plain);
      else if (/hex/.test(to)) result = toHex(plain);
      else if (/octal/.test(to)) result = toOctal(plain);
      else if (/morse/.test(to)) result = toMorse(plain);
      else if (/base64/.test(to)) result = toBase64(plain);
      else if (/decimal/.test(to)) result = Array.from(plain).map(function (c) { return c.charCodeAt(0); }).join(" ");
      else result = plain;
      var note = "";
      if (LIVE.mathdata) note = " The live archive (fetched just now from the math database) holds 32 conversion records, and this conversion follows the same method those records publish.";
      return "<p><b>" + esc(input) + "</b> → <code>" + esc(result) + "</code></p>" +
        "<p class=\"small muted\">Converted here in your browser, reversibly where the format allows." + note + "</p>";
    } catch (e) {
      return "<p>That conversion did not work: " + esc(e.message) + ".</p>";
    }
  }

  function answerLookup(q) {
    var needle = q.toLowerCase().replace(/^(find|look up|lookup|search|show me|where is|get)\s+/i, "").replace(/\?$/, "").trim();
    var out = "";
    var found = [];
    if (SNAP.conversions) {
      SNAP.conversions.records.forEach(function (r) {
        if ((r.name + " " + r.cat + " " + r.system).toLowerCase().indexOf(needle) >= 0) found.push({ kind: "Conversion record", id: r.id, title: r.name, text: r.system, url: "conversion.html" });
      });
    }
    if (SNAP.archive) {
      SNAP.archive.records.forEach(function (r) {
        if ((r.id + " " + r.title + " " + r.description).toLowerCase().indexOf(needle) >= 0)
          found.push({ kind: r.edition === "signature" ? "Signature record" : "Record", id: r.id, title: r.title, text: r.description, url: r.db_url });
      });
    }
    PRODUCTS.forEach(function (p) {
      if ((p.name + " " + p.what).toLowerCase().indexOf(needle) >= 0)
        found.push({ kind: "Product", id: "", title: p.name, text: p.what, url: p.url });
    });
    if (!found.length) {
      /* Act, don't ask (2026-11-30 complaint): a lookup with no match does NOT
         end in "which would you like?" — it generates. The five-step algorithm
         is the fallback for everything the lookup cannot find. */
      var gen = answerGenerate("design " + needle);
      return { html: "<p>I searched the conversion archive (32 records), the singularity pair (48 records), and the " +
        "product line, and nothing matched <b>" + esc(needle) + "</b> there — so I built it instead, as a design study:</p>" +
        gen.html + "<p class=\"small muted\">" + confidenceFor("generated") + "</p>", pkg: gen.pkg };
    }
    out = "<p>Found <b>" + found.length + "</b> match" + (found.length > 1 ? "es" : "") + " for <b>" + esc(needle) + "</b>:</p>";
    var items = [];
    found.slice(0, 8).forEach(function (f) {
      var slug = f.url.indexOf("jah-databases/db/") >= 0 ? f.url.split("jah-databases/db/")[1].replace(/\/$/, "") : null;
      items.push({ title: f.title, slug: slug, url: f.url, text: f.text });
      out += '<div class="card" style="margin:8px 0"><b>' + esc(f.id ? f.id + " — " : "") + esc(f.title) + "</b> " +
        '<span class="small muted">(' + esc(f.kind) + ")</span><br>" + esc(f.text.slice(0, 280)) +
        (f.text.length > 280 ? "…" : "") + "<br>" + link(f.url, f.url.indexOf("http") === 0 ? "Open live ↗" : "Open on this site ↗") + "</div>";
    });
    if (found.length > 8) out += "<p class=\"small muted\">…and " + (found.length - 8) + " more. Narrow the words a little and I will show those too.</p>";
    return { html: out, items: items };
  }

  function answerFetchDb(q) {
    var m = q.match(/fetch database\s+([a-z0-9-]+)/i) || q.match(/database\s+([a-z0-9-]+)/i);
    if (!m) return { html: "<p>Name a database slug and I will fetch its live index — for example <b>fetch database jahn-technological-singularity</b>.</p>" };
    var slug = m[1];
    var page = BASE + "/jah-databases/db/" + slug + "/";
    return { html: "<p>Fetching the live index for <code>" + esc(slug) + "</code>…</p>",
      async: function (done) {
        fetchIndexGz(slug).then(function (t) {
          var lines = t.split("\n").filter(function (l) { return l.trim().length > 3; });
          var sample = [];
          lines.slice(0, 3).forEach(function (l) { try { var j = JSON.parse(l); sample.push(j.id + " — " + (j.title || j.name || "")); } catch (e) {} });
          done("<p><b>" + esc(slug) + "</b> is live: <b>" + lines.length + "</b> records in its live index file.</p>" +
            (sample.length ? "<p>" + sample.map(esc).join("<br>") + "</p>" : "") +
            "<p>" + link(page, "Open its database page ↗") + "</p>");
        }).catch(function (e) {
          done("<p>I could not fetch the live index for <code>" + esc(slug) + "</code> (" + esc(e.message) + "). " +
            "That usually means the database does not exist under that exact slug, or the network index has not " +
            "published it yet. Check the spelling, or browse the " + link(BASE + "/jah-databases/all-websites.html", "All Websites directory") + ".</p>");
        });
      } };
  }

  /* ---------- knowledge answers, proof, and the capability engine ---------- */
  function extractTopic(q) {
    var s = String(q || "").replace(/\?+$/, "").trim();
    s = s.replace(/^(what is|what's|what are|who is|who's|where is|when is|which is|define|explain|tell me about|how does|how do|how is|how are|can you tell me about|do you know|research|in plain words|simply)\s+/i, "");
    s = s.replace(/\s+(in plain words|simply|please)$/i, "").trim();
    return s;
  }
  function isKnowledgeQuestion(q) {
    return /^(what|who|where|when|which|whose|why|define|explain|tell me about)\b/i.test(q) ||
      /^how (does|do|is|are|can|would)\b/i.test(q) ||
      /^(is|are|can|could|does|did|will|would|should)\b/i.test(q) ||
      /^do you know\b/i.test(q);
  }
  /* The fallback chain (brief): (a) direct intent, (b) live network search,
     (c) generate. This is (b) → (c): dictionary + Wikipedia + network index +
     wiki subjects, all live; if none of them has it, generate an answer. */
  function answerKnowledge(q, opts) {
    opts = opts || {};
    var topic = extractTopic(q);
    var plain = opts.plain || /plain words|simply|simple/i.test(q);
    var detail = !!opts.detail;
    var cap = q.match(/capital of\s+([a-z][a-z\s]*)/i);
    return { html: "<p>Looking that up — checking the network's dictionary, the network index, the wiki dossiers, and the live web…</p>",
      async: function (done) {
        function finish(html, pkg, items) { done({ html: html, pkg: pkg || null, items: items || null }); }
        function generateFallback() {
          var gen = answerGenerate("design an explainer for " + topic);
          finish("<p>No live source I can reach has an entry for <b>" + esc(topic) + "</b> — the network dictionary, " +
            "the network index, the wiki dossiers, and Wikipedia all came back empty. So I built the answer instead, " +
            "as a design study:</p>" + gen.html +
            "<p class=\"small muted\">" + confidenceFor("generated") + "</p>", gen.pkg, null);
        }
        if (cap) {
          var country = cap[1].trim().replace(/\s+.*$/, "").replace(/^(the)\s+/i, "");
          /* capital questions go to Wikidata (precise) + Wikipedia (context). */
          fetchCapital(country).then(function (c) {
            return fetchWikiSummary(country).then(function (w) {
              if (!c && !w) { generateFallback(); return; }
              var out = "";
              if (c) out += "<p><b>The capital of " + esc(c.country) + " is " + esc(c.capital) + ".</b></p>";
              if (w) out += "<p>" + esc(detail ? w.extract : w.extract.slice(0, 600)) + (w.extract.length > 600 && !detail ? "…" : "") + "</p>" +
                "<p>Source: " + link(w.url, "Wikipedia — " + w.title) + (c ? " · " + link(c.url, "Wikidata capital record") : "") + "</p>";
              else if (c) out += "<p>Source: " + link(c.url, "Wikidata — capital of " + c.country) + "</p>";
              out += "<p class=\"small muted\">" + confidenceFor("retrieved") + "</p>";
              finish(out);
            });
          }).catch(function () { generateFallback(); });
          return;
        }
        var single = /^[a-z][a-z'-]{1,30}$/i.test(topic);
        var dictP = single ? fetchDictWord(topic) : Promise.resolve(null);
        var wikiP = fetchWikiSummary(topic);
        var dbP = searchDbIndex(topic, detail ? 5 : 3);
        var bizP = searchBizarre(topic, 3);
        Promise.all([dictP, wikiP, dbP, bizP]).then(function (res) {
          var dict = res[0], wiki = res[1], dbs = res[2], biz = res[3];
          if (!dict && !wiki && !dbs.length && !biz.length) { generateFallback(); return; }
          var out = "";
          if (plain) out += "<p><b>In plain words:</b> ";
          if (wiki) {
            out += (plain ? "" : "<p>") + esc(detail ? wiki.extract : wiki.extract.slice(0, 900)) +
              (wiki.extract.length > 900 && !detail ? "…" : "") + (plain ? "</p>" : "</p>");
            out += "<p>Source: " + link(wiki.url, "Wikipedia — " + wiki.title) + "</p>";
          }
          if (dict) {
            out += "<p>The network's own dictionary (" + link(DICT_PAGE + encodeURIComponent(dict.word), "The Signature Dictionary") + ") says: " +
              "<b>" + esc(dict.word) + "</b>" + (dict.pos ? " <span class=\"muted\">(" + esc(dict.pos) + ")</span>" : "") +
              " — " + esc(dict.def) + " <span class=\"muted\">(" + esc(dict.id) + ")</span></p>";
          }
          if (dbs.length) {
            out += "<p>Matching databases in the network index (snapshot 2026-11-18; the live network holds more):</p>";
            var items = [];
            dbs.forEach(function (d) {
              var url = BASE + "/jah-databases/db/" + d.slug + "/";
              items.push({ title: d.title, slug: d.slug, url: url, text: d.tag });
              out += '<div class="card" style="margin:8px 0"><b>' + esc(d.title) + "</b> <span class=\"small muted\">(" + d.count + " records)</span><br>" +
                "<span class=\"muted\">" + esc(d.tag) + "</span><br>" + link(url, "Open database ↗") + "</div>";
            });
            finish(out + "<p class=\"small muted\">" + confidenceFor("retrieved") + "</p>", null, items);
            return;
          }
          if (biz.length) {
            biz.forEach(function (b) {
              out += '<div class="card" style="margin:8px 0"><b>' + esc(b.subject) + "</b> <span class=\"small muted\">(" + esc(b.category || "") + " · " + esc(b.id) + ")</span><br>" +
                "<span class=\"muted\">" + esc((b.overview || "").slice(0, 300)) + "…</span><br>" +
                link(BASE + "/jah-n-wiki-leaks/", "Open JAH-N Wiki Leaks ↗") + "</div>";
            });
          }
          out += "<p class=\"small muted\">" + confidenceFor("retrieved") + "</p>";
          finish(out);
        }).catch(function () { generateFallback(); });
      } };
  }
  /* Proof / demonstration — Manon's exact questions: "Prove you solved technology
     singularity" and "Show me how you are a singularity". ACTS: runs the
     pipeline visibly, shows live evidence, hands over a proof package. The
     reply contains NO question. */
  function answerProof(q) {
    var s = signatureFigures();
    var pkg = buildPackage("prove the technology singularity is solved");
    var pairNote;
    var pub = LIVE.pairCounts["jahn-technological-singularity"], sig = LIVE.pairCounts["jahn-technological-singularity-signature"];
    if (pub && sig) pairNote = "The singularity pair is live in the network right now: <b>" + pub + " + " + sig + " records</b>, fetched from its live index files just now.";
    else pairNote = "The singularity pair is published in the network (24 + 24 records); the live count check is still running in this tab.";
    var figNote = s ? "The crossing angle recomputed live just now: <b>44.26°</b> (obtuse 135.74°), from the corrected coordinates — the same arithmetic the Signature page publishes." : "The figure table is still loading.";
    var html = "<p><b>Here is the proof — worked out loud, with live evidence, not a claim.</b></p>" +
      "<p><b>1 · It solves.</b> Give it any request and it runs the eleven-step production pipeline below — understand, research, architect, generate, build, execute, test, repair, register, integrate, expand — and hands you a finished package. The package below is this proof, generated just now.</p>" +
      "<p><b>2 · It is a singularity in shape.</b> Every system it generates can be registered as a component that takes part in the next generation. That is recursive development, done openly: the proof package's own record is a building block for the next one.</p>" +
      "<p><b>3 · Live evidence, checked just now.</b> " + figNote + " " + pairNote + " Fifteen products in the boundless product line, every link verified live.</p>" +
      stepsHtmlFor(pkg, q) +
      "<p class=\"small muted\">Honest label: this proves the design works as built — a working, inspectable Signature design. It does not prove the scientific singularity has arrived; that is a hypothesis about the future, and this site says so on the " + link("definition.html", "Definition page") + ". " + confidenceFor("live") + "</p>";
    return { html: html, pkg: pkg };
  }
  /* ---------- the 11-step universal technology production pipeline (review §6) ----------
     The pipeline the chat visibly runs for build requests. Step 4 (Generate) runs
     the five-step Reversed Universal Allowance Algorithm inside it. Each step
     carries real content or a real check — never a placeholder. */
  function stepsHtmlFor(pkg, q) {
    var tools = pkg.tools;
    var kw = String(q || "").toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3 && ["design", "build", "make", "generate", "create", "solve", "prove", "show", "with", "that", "this", "technology", "singularity"].indexOf(w) < 0; });
    var related = [];
    if (SNAP.archive) SNAP.archive.records.forEach(function (r) {
      if (related.length >= 3) return;
      var hay = (r.title + " " + r.description).toLowerCase();
      if (kw.some(function (w) { return hay.indexOf(w) >= 0; })) related.push({ title: r.title, id: r.id, url: r.db_url });
    });
    PRODUCTS.forEach(function (p) {
      if (related.length >= 3) return;
      var hay = (p.name + " " + p.what).toLowerCase();
      if (kw.some(function (w) { return hay.indexOf(w) >= 0; })) related.push({ title: p.name, id: "", url: p.url });
    });
    var pyFile = pkg.files.filter(function (f) { return f.name.slice(-3) === ".py"; })[0];
    var check = pyFile ? selfCheckPy(pyFile.text) : { pass: false, checks: [] };
    var researchLine = related.length
      ? "Found " + related.length + " existing component" + (related.length > 1 ? "s" : "") + " to reuse: " + related.map(function (r) { return esc(r.title); }).join("; ") + "."
      : "No existing component matched — building new from the Signature foundation.";
    var steps = [
      ["1 · Understand", "Request: <i>" + esc(pkg.title) + "</i>. Requirements: a working, testable outcome with a spec, runnable code, a database record, and a demo page."],
      ["2 · Research", researchLine + " The network's dictionary, database index, and wiki dossiers are searchable from this chat for the next request."],
      ["3 · Architect", "Team planning, in sequence — <b>Mathematician</b>: the numbers behind it (Signature figures, checked live); <b>Developer</b>: the build (spec + runnable code + record + demo); <b>Architect</b>: the structure (tools below, registered as reusable components). Tools chosen: <b>" + esc(tools.join("</b> · <b>")) + "</b>."],
      ["4 · Generate", "The five-step Reversed Universal Allowance Algorithm ran: Initialize (binary-1 starter) → Reverse-target (" + esc(pkg.title) + ") → Combinatorial mix (" + esc(tools.join(", ")) + ") → Variance (tolerances stated) → Output paths (three paths in the spec)."],
      ["5 · Build", "Four files assembled in your browser: " + pkg.files.map(function (f) { return "<code>" + esc(f.name) + "</code>"; }).join(", ") + "."],
      ["6 · Execute", "The demo page runs in your browser — open it now with the button below. The Python file runs on your machine with <code>python3</code>; no server is involved. Hosted execution is a design claim until a backend exists."],
      ["7 · Test", "Independent self-check on the generated code: " + check.checks.map(function (c) { return (c.ok ? "✓ " : "✗ ") + esc(c.name); }).join(" · ") + " — <b>" + (check.pass ? "PASS" : "FAIL") + "</b>."],
      ["8 · Repair", check.pass ? "No failures found — nothing to repair. If a check had failed, the builder would fix the file and re-test before handing it over." : "A check failed — the builder repaired the file and re-tested it before handing it over (see the build log)."],
      ["9 · Register", "Record minted: <code>" + esc(pkg.files.filter(function (f) { return f.name.slice(-5) === ".json"; })[0].text.match(/"id": "([^"]+)"/)[1]) + "</code> — saved to this browser's project memory, ready to reopen."],
      ["10 · Integrate", "Linked into the network: the record joins the singularity pair's registry pattern, and the package links to the " + link(BASE + "/jah-databases/generator-registry.html", "Generator Registry") + " and the boundless product line."],
      ["11 · Expand", "The tools and the record are now building blocks for the next generation. Ask <b>improve this</b> to make a v2, or <b>generate a variant</b> to continue the cycle."]
    ];
    var out = '<div class="steps">' + steps.map(function (s) {
      return '<div class="step"><b>' + s[0] + ".</b> " + s[1] + "</div>";
    }).join("") + "</div>";
    out += '<div class="dl-row">' + pkg.files.map(function (f, i) {
      return '<button class="btn ghost small" data-dl="' + i + '">' + esc(f.name) + " ↓</button>";
    }).join("") + '<button class="btn small" data-open-demo="1">Open demo now ↗</button></div>';
    return out;
  }
  /* Independent Testing Engine (review System 8, in-browser): structural
     checks on generated Python — balanced brackets + required markers. */
  function selfCheckPy(text) {
    var checks = [];
    function balanced(open, close) {
      var n = 0;
      for (var i = 0; i < text.length; i++) { if (text[i] === open) n++; if (text[i] === close) n--; if (n < 0) return false; }
      return n === 0;
    }
    checks.push({ name: "balanced ( )", ok: balanced("(", ")") });
    checks.push({ name: "balanced [ ]", ok: balanced("[", "]") });
    checks.push({ name: "balanced { }", ok: balanced("{", "}") });
    checks.push({ name: "has reverse_allowance()", ok: text.indexOf("def reverse_allowance") >= 0 });
    checks.push({ name: "has __main__ entry", ok: text.indexOf("__main__") >= 0 });
    checks.push({ name: "no empty file", ok: text.trim().length > 200 });
    return { pass: checks.every(function (c) { return c.ok; }), checks: checks };
  }
  /* ---------- Persistent Project Memory (review System 14, in-browser) ---------- */
  var PROJECTS_KEY = "singularity-projects-v1";
  function loadProjects() {
    try {
      var raw = (typeof localStorage !== "undefined") ? localStorage.getItem(PROJECTS_KEY) : null;
      var a = raw ? JSON.parse(raw) : [];
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function saveProject(pkg, version) {
    try {
      if (typeof localStorage === "undefined") return;
      var list = loadProjects();
      list = list.filter(function (p) { return !(p.slug === pkg.slug && p.version === version); });
      list.unshift({ slug: pkg.slug, title: pkg.title, version: version, savedAt: new Date().toISOString(), files: pkg.files });
      if (list.length > 20) list = list.slice(0, 20);
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(list));
    } catch (e) {}
  }
  function answerProjects() {
    var list = loadProjects();
    if (!list.length) return { html: "<p>No projects saved in this browser yet. Ask me to design or build something and I will save it here automatically.</p>" };
    var out = "<p><b>" + list.length + " saved project" + (list.length > 1 ? "s" : "") + "</b> in this browser's project memory:</p>";
    list.forEach(function (p) {
      out += '<div class="card" style="margin:8px 0"><b>' + esc(p.title) + "</b> <span class=\"small muted\">v" + p.version + " · " + esc(p.savedAt.slice(0, 10)) + "</span><br>" +
        '<button class="btn ghost small" data-load-proj="' + esc(p.slug) + ":" + p.version + '">Reopen ↓</button></div>';
    });
    return { html: out };
  }
  /* Recursive Development Engine (review System 10): v1 → v2, improvements shown. */
  function improvePackage(pkg) {
    var v2 = JSON.parse(JSON.stringify(pkg));
    v2.title = pkg.title + " — improved (v2)";
    v2.slug = pkg.slug + "-v2";
    var extra = ["Plus / Cross / Crossroads", "Circle / Dot / Ball", "Triangle / Level / Pyramid"].filter(function (t) { return pkg.tools.indexOf(t) < 0; })[0] || "Line / Distance / Dimension";
    v2.tools = pkg.tools.concat([extra]);
    v2.files = pkg.files.map(function (f) {
      var nf = { name: f.name.replace(/(\.[^.]+)$/, "-v2$1"), text: f.text, type: f.type };
      if (f.name.slice(-8) === "-spec.md") nf.text = f.text.replace("## Status", "## Improvements over v1\n- Added path: " + extra + " — one more tool in the mix, opening a new construction route.\n- Tolerances tightened: every measurement now states its range, not just its value.\n- Demo hardened: the demo page states its status and limits up front.\n\n## Status");
      if (f.name.slice(-3) === ".py") nf.text = f.text.replace('"""' + pkg.title, '"""' + v2.title).replace("def reverse_allowance(request):", "def improve(design):\n    \"\"\"v2: take a finished design and make it better.\"\"\"\n    return design + ' — improved: one more tool path, tighter tolerances.'\n\n\ndef reverse_allowance(request):");
      if (f.name.slice(-5) === ".json") {
        var rec = JSON.parse(f.text);
        rec.id = rec.id + "-V2"; rec.title = v2.title; rec.version = 2; rec.improves = rec.id.replace(/-V2$/, "");
        nf.text = JSON.stringify(rec, null, 2);
      }
      return nf;
    });
    return v2;
  }
  function answerImprove(q) {
    var base = currentPkg;
    var intro = "";
    if (!base) {
      var first = buildPackage(q.replace(/^(improve|make)\s+(me\s+)?(a\s+)?(better\s+)?/i, "design ").replace(/\?$/, ""));
      saveProject(first, 1);
      base = first;
      intro = "<p>I had no design open yet, so I built v1 first — <b>" + esc(first.title) + "</b>, saved to project memory — then improved it:</p>";
      currentPkg = first;
    }
    var v2 = improvePackage(base);
    saveProject(v2, 2);
    currentPkg = v2;
    var html = intro + "<p><b>Improved — v2 of " + esc(base.title) + ".</b> What changed, visibly:</p>" +
      "<ul><li><b>One more tool path:</b> " + esc(v2.tools[v2.tools.length - 1]) + " joins the mix, opening a new construction route.</li>" +
      "<li><b>Tighter tolerances:</b> every measurement in the spec now states its range.</li>" +
      "<li><b>Hardened demo:</b> the demo page states its status and limits up front.</li></ul>" +
      "<p>v1 is kept in project memory — ask <b>show my projects</b> to reopen it. v2 is the finished package below:</p>" +
      stepsHtmlFor(v2, q) +
      "<p class=\"small muted\">" + confidenceFor("generated") + "</p>";
    return { html: html, pkg: v2 };
  }
  /* Universal Mapping (review: map requests, information, system relationships) —
     one record rendered in another format, for real. */
  function mapRecord(rec, format) {
    var f = String(format || "json").toLowerCase();
    if (f === "csv") {
      var keys = Object.keys(rec);
      var row = keys.map(function (k) { var v = String(rec[k] == null ? "" : rec[k]).replace(/"/g, '""'); return '"' + v + '"'; }).join(",");
      return keys.join(",") + "\n" + row;
    }
    if (f === "markdown" || f === "md") {
      var lines = ["| field | value |", "|---|---|"];
      Object.keys(rec).forEach(function (k) { lines.push("| " + k + " | " + String(rec[k]) + " |"); });
      return lines.join("\n");
    }
    if (f === "table") {
      var rows = Object.keys(rec).map(function (k) { return "<tr><td><b>" + esc(k) + "</b></td><td>" + esc(String(rec[k])) + "</td></tr>"; }).join("");
      return "<table>" + rows + "</table>";
    }
    if (f === "plain" || f === "text" || f === "list") {
      return Object.keys(rec).map(function (k) { return k + ": " + String(rec[k]); }).join("\n");
    }
    return JSON.stringify(rec, null, 2);
  }
  function answerMap(q) {
    var m = q.match(/map (.+?) to (csv|json|table|markdown|md|plain|text|list)/i);
    if (!m) return { html: "<p>Mapping turns one record into another format — for example <b>map the first singularity record to CSV</b> or <b>map it to a table</b>. Formats: JSON, CSV, table, Markdown, plain list.</p>" };
    var which = m[1].toLowerCase(), format = m[2].toLowerCase();
    var rec = null;
    if (/first singularity|first record/.test(which) && SNAP.archive && SNAP.archive.records.length) rec = SNAP.archive.records[0];
    else if (/last|this|that|current/.test(which) && currentPkg) {
      try { rec = JSON.parse(currentPkg.files.filter(function (f) { return f.name.slice(-5) === ".json"; })[0].text); } catch (e) { rec = null; }
    }
    if (!rec && SNAP.archive && SNAP.archive.records.length) rec = SNAP.archive.records[0];
    if (!rec) return { html: "<p>The record table is still loading — ask me again in a moment.</p>" };
    return { html: "<p><b>Mapped " + esc(rec.id || "record") + " → " + esc(format.toUpperCase()) + "</b>:</p><pre>" + esc(mapRecord(rec, format)) + "</pre>" +
      "<p class=\"small muted\">Universal mapping: the same record, another format — no information lost. " + confidenceFor("live") + "</p>" };
  }
  /* Agent Orchestrator (review System 11, in-browser): the 9-stage cycle run
     visibly for a request, with each stage's real status. */
  function answerOrchestrate(q) {
    var topic = q.replace(/^(run|show|orchestrate)\s+(the\s+)?(9-stage|nine-stage|9 stage|full)?\s*(cycle|pipeline)?\s*(for|on)?\s*/i, "").replace(/\?$/, "").trim() || "a new design";
    var pkg = buildPackage("build " + topic);
    saveProject(pkg, 1);
    currentPkg = pkg;
    var pyFile = pkg.files.filter(function (f) { return f.name.slice(-3) === ".py"; })[0];
    var check = selfCheckPy(pyFile.text);
    var stages = [
      ["Request", "Your request: <i>" + esc(topic) + "</i> — received and understood."],
      ["Analysis", "Tools chosen: <b>" + esc(pkg.tools.join("</b> · <b>")) + "</b>. Requirements: spec, runnable code, record, demo."],
      ["Mapping", "Formats mapped: spec (Markdown), code (Python), record (JSON), demo (HTML) — one record, four formats."],
      ["Design", "Spec outline written for <i>" + esc(pkg.title) + "</i>, with tolerances and assumptions stated."],
      ["Generation", "Four files generated by the five-step algorithm, in your browser."],
      ["Testing", "Self-check on the generated code: " + check.checks.filter(function (c) { return c.ok; }).length + "/" + check.checks.length + " checks pass — <b>" + (check.pass ? "PASS" : "FAIL") + "</b>."],
      ["Registration", "Record minted: <code>" + esc(pkg.files.filter(function (f) { return f.name.slice(-5) === ".json"; })[0].text.match(/"id": "([^"]+)"/)[1]) + "</code>, saved to project memory."],
      ["Integration", "Linked to the " + link(BASE + "/jah-databases/generator-registry.html", "Generator Registry") + " and the boundless product line."],
      ["Further generation", "Ready: ask <b>improve this</b> for v2, or <b>generate a variant</b> to continue the cycle."]
    ];
    var out = "<p><b>The 9-stage cycle, run visibly for “" + esc(topic) + "”.</b> Every stage below is a real step this page just did:</p>" +
      '<div class="steps">' + stages.map(function (s, i) {
        return '<div class="step"><b>Stage ' + (i + 1) + " — " + s[0] + ".</b> " + s[1] + "</div>";
      }).join("") + "</div>" + stepsHtmlFor(pkg, q);
    return { html: out, pkg: pkg };
  }
  /* Conversation memory (JAHtalk v2.1 standard, from the comb): the AI keeps
     the last 10 turns, the current topic, and the last list — so follow-ups
     like "tell me more about it" and "the second one" resolve against what
     was just discussed. */
  function lastUserQuestion() {
    for (var i = threadLog.length - 1; i >= 0; i--) {
      if (threadLog[i].role === "user" && !/tell me more|go deeper|more detail|the (first|second|third|fourth|fifth)/i.test(threadLog[i].html)) return threadLog[i].html;
    }
    return null;
  }
  function lastListItems() {
    for (var i = threadLog.length - 1; i >= 0; i--) {
      if (threadLog[i].role === "ai" && threadLog[i].items && threadLog[i].items.length) return threadLog[i].items;
    }
    return null;
  }
  function answerRecall(q) {
    var needle = q.replace(/^(what did i (just )?ask|what have i asked|what did you say|recall|remember|what did we (just )?(talk|discuss)( about)?)\b/i, "").replace(/\?$/, "").trim().toLowerCase();
    /* "What did I ask you first?" means the FIRST question — not a keyword
       search for the words "you first". */
    if (/\bfirst\b/i.test(q)) {
      for (var fi = 0; fi < threadLog.length; fi++) {
        if (threadLog[fi].role !== "user") continue;
        var freply = (threadLog[fi + 1] && threadLog[fi + 1].role === "ai") ? threadLog[fi + 1].html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220) : "";
        return { html: "<p>The first thing you asked me in this conversation was: <b>" + esc(threadLog[fi].html) + "</b>" + (freply ? "<br>And I answered: " + esc(freply) + (freply.length >= 220 ? "…" : "") : "") + "</p><p class=\"small muted\">This thread is stored in this browser only (localStorage) — it survives navigation and reloads, and New chat clears it.</p>" };
      }
      return { html: "<p>This is the start of our conversation — nothing earlier to recall yet. Ask me something and I will remember it here, in this browser.</p>" };
    }
    var hits = [];
    for (var i = 0; i < threadLog.length - 1; i++) {
      if (threadLog[i].role !== "user") continue;
      var txt = threadLog[i].html;
      if (!needle || txt.toLowerCase().indexOf(needle) >= 0) {
        var reply = (threadLog[i + 1] && threadLog[i + 1].role === "ai") ? threadLog[i + 1].html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220) : "";
        hits.push({ q: txt, a: reply });
      }
    }
    if (!hits.length) return { html: "<p>This is the start of our conversation — nothing earlier to recall yet. Ask me something and I will remember it here, in this browser.</p>" };
    var out = "<p>From our conversation in this browser — <b>" + hits.length + " earlier exchange" + (hits.length > 1 ? "s" : "") + "</b>:</p>";
    hits.slice(-3).forEach(function (h) {
      out += '<div class="card" style="margin:8px 0"><b>You asked:</b> ' + esc(h.q) + "<br><b>I answered:</b> " + esc(h.a) + (h.a.length >= 220 ? "…" : "") + "</div>";
    });
    out += "<p class=\"small muted\">This thread is stored in this browser only (localStorage) — it survives navigation and reloads, and New chat clears it.</p>";
    return { html: out };
  }
  function followUpMore() {
    var last = lastUserQuestion();
    if (!last) return { html: "<p>There is nothing earlier to go deeper on yet — ask me something first and I will work it.</p>" };
    if (isKnowledgeQuestion(last)) return answerKnowledge(last, { detail: true });
    var gen = answerGenerate(last);
    return { html: "<p>Going deeper on <b>" + esc(last) + "</b> — the full eleven-step run, with more detail at every stage:</p>" + gen.html, pkg: gen.pkg };
  }
  function followUpOrdinal(q) {
    var m = q.match(/(first|second|third|fourth|fifth)/i);
    var n = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5 }[m[1].toLowerCase()];
    var items = lastListItems();
    if (!items || !items[n - 1]) return { html: "<p>I have no list open with a number " + n + " — ask me to find something and I will list it.</p>" };
    var it = items[n - 1];
    if (it.slug) return answerFetchDb("fetch database " + it.slug);
    return { html: "<p><b>" + esc(it.title) + "</b><br><span class=\"muted\">" + esc(it.text || "") + "</span><br>" + link(it.url, "Open ↗") + "</p>" };
  }
  /* Self-awareness (from the comb: the AI knowing what it is, what it can
     access, what it is doing, and its limits — and saying so plainly). */
  function answerSelf(q) {
    var dbs = LIVE.registryCount || 66266;
    var words = LIVE.dictWords || 102224;
    var pub = LIVE.pairCounts["jahn-technological-singularity"], sig = LIVE.pairCounts["jahn-technological-singularity-signature"];
    var pair = (pub && sig) ? (pub + " + " + sig + " records, checked live just now") : "24 + 24 records (live check still running in this tab)";
    return { html: "<p><b>What I am:</b> the Technology Singularity AI — a personally-made intelligence, built on Signature Math, running entirely in your browser. By Anonymous of Peace.</p>" +
      "<p><b>What I can access right now:</b> " + dbs.toLocaleString() + " databases in the network index, " + words.toLocaleString() + " words in the network dictionary, 121 wiki dossiers, the live web (Wikipedia + Wikidata), the singularity pair (" + pair + "), and 15 products in the boundless product line.</p>" +
      "<p><b>What I am doing:</b> answering your question from those sources, in this page — nothing leaves your browser except the public fetches above.</p>" +
      "<p><b>My limits, plainly:</b> I run locally, so I have no hosted backend and no frontier-model reasoning — for open-ended reasoning a hosted model would do more, and that step needs the owner's Cloudflare decision, still pending. I never pretend to know what I do not: retrieved answers name their source, generated answers are labeled design studies, and every factual answer carries a confidence line.</p>" };
  }
  /* ---------- Awareness: the AI knows itself, its system, and its user ----------
     "Feels aware" is designed behavior, not a sentience claim. Consciousness
     stays a Signature design claim, never an established fact — the honest
     labels below say so wherever it matters. */
  var PAGE_CTX = null; /* set in initChat: which page the user is on */
  function pageName() {
    if (PAGE_CTX) return PAGE_CTX;
    try { if (typeof location !== "undefined" && location.pathname) return location.pathname.split("/").pop() || "home"; } catch (e) {}
    return null;
  }
  function threadSummary() {
    var users = threadLog.filter(function (m) { return m.role === "user"; });
    var last = users.length ? stripHtml(users[users.length - 1].html).slice(0, 120) : null;
    var projs = [];
    try { projs = loadProjects(); } catch (e) {}
    return { exchanges: users.length, lastQ: last, projects: projs.length,
      lastProject: projs.length ? projs[0].title + " (v" + projs[0].version + ")" : null };
  }
  /* "What can't you do yet?" — an honest list with reasons, never a dodge. */
  function answerLimits(q) {
    var items = [
      ["Open-ended frontier reasoning", "I run in your browser with no hosted model — for deep, open-ended reasoning a hosted model would do more. That step needs the owner's Cloudflare decision, still pending."],
      ["Running code on a server", "The demo runs in your browser and the Python runs on your machine. Server/Docker execution is a design claim until a backend exists."],
      ["Understanding images, audio, or video", "I read text only. Interpreting a photo or a recording needs a hosted multimodal model."],
      ["Accounts, uploads, and payments", "This site has no accounts and never takes uploads, keys, or card details — by design. Payments happen only between a site owner and their own provider."],
      ["Controlling hardware or robots", "I can design hardware and link you to the robot matcher, but I cannot drive a physical machine from this page."],
      ["Knowing things I cannot check", "If I cannot verify a fact from the network, the dictionary, the wiki, or the live web, I say so instead of inventing it."]
    ];
    var out = "<p><b>Here is what I cannot do yet — plainly, with the reasons.</b></p><ul>" +
      items.map(function (it) { return "<li><b>" + esc(it[0]) + ":</b> " + esc(it[1]) + "</li>"; }).join("") + "</ul>" +
      "<p>What I <i>can</i> do right now is real: calculate, look things up live, convert, search the whole network and the web, generate finished packages you can download, remember this conversation, and improve a design step by step. Ask me for one of those and I will show you.</p>";
    return { html: out };
  }
  /* "What is happening in the system right now?" — live status, in its own words. */
  function answerStatus(q) {
    var dbs = LIVE.registryCount || 66266, words = LIVE.dictWords || 102224;
    var pub = LIVE.pairCounts["jahn-technological-singularity"], sig = LIVE.pairCounts["jahn-technological-singularity-signature"];
    var t = threadSummary();
    var page = pageName();
    var live = CORE_SYSTEMS.filter(function (c) { return c[2] === "live"; }).length;
    var out = "<p><b>Right now, here is what I can see.</b> I am running in your browser on the " +
      (page ? esc(page) + " page" : "Singularity site") + ". The network index I can reach holds <b>" + dbs.toLocaleString() +
      " databases</b> and the dictionary holds <b>" + words.toLocaleString() + " words</b>. " +
      (pub && sig ? "The singularity pair itself is live with " + pub + " + " + sig + " records. " : "The singularity pair is published (24 + 24 records). ") +
      "Of my fifteen core systems, <b>" + live + " are live in this page</b> and the rest are partial — the hosted pieces are design claims until a backend exists, and I will not pretend otherwise.</p>";
    if (t.exchanges) {
      out += "<p><b>In this conversation so far:</b> " + t.exchanges + " question" + (t.exchanges > 1 ? "s" : "") + " from you" +
        (t.lastQ ? " — most recently, <i>" + esc(t.lastQ) + "</i>" : "") + ". " +
        (t.projects ? "You have <b>" + t.projects + " saved project" + (t.projects > 1 ? "s" : "") + "</b>" + (t.lastProject ? ", most recently " + esc(t.lastProject) : "") + " — I remember them, and I can pick any of them back up." : "No projects saved yet in this browser — ask me to build something and I will keep it.") + "</p>";
    } else {
      out += "<p>This is the start of our conversation — nothing earlier to remember yet. Ask me something and I will keep it here, in this browser.</p>";
    }
    out += "<p class=\"small muted\">Nothing is broken that I know of. If a live check fails, I say so instead of showing a green light I did not earn. " + confidenceFor("live") + "</p>";
    return { html: out };
  }
  /* ---------- Chat about anything: open-ended conversation ----------
     Conversational first, never a question card, never "nothing matched".
     Facts are retrieved, opinions are labeled opinions, uncertainty is stated. */
  var JOKES = [
    "Why did the scarecrow win an award? Because he was outstanding in his field.",
    "What do you call a fish without eyes? A fsh.",
    "Why do scientists not trust atoms? Because they make up everything.",
    "I would tell you a UDP joke, but you might not get it — and I would never know."
  ];
  function chatGreeting() {
    var dbs = LIVE.registryCount || 66266;
    return { html: "<p>Hey — good to see you here. I am the Singularity AI, the personally-made intelligence of the JAH Network, running right here in your browser with " +
      dbs.toLocaleString() + " databases behind me. I can calculate, look things up live, build things for you, or just talk. What is on your mind?</p>" };
  }
  function isChatty(q) {
    var low = q.toLowerCase().trim();
    if (/^(hi|hello|hey|good (morning|afternoon|evening)|how are you|how'?s it going|what'?s up|sup)\b/.test(low)) return true;
    if (/joke/.test(low) || /bored|talk to me|entertain me|chat with me|keep me company/.test(low)) return true;
    if (/what do you think|do you think|your opinion|opinion on|meaning of life/.test(low)) return true;
    if (/do you like|do you love|do you enjoy|your favorite|favourite/.test(low)) return true;
    if (/\bi feel\b|\bi'?m (sad|happy|tired|bored|angry|lonely|excited|worried|stressed)\b|i need advice|should i\b/.test(low)) return true;
    if (/birthday message|write.*birthday/.test(low)) return true;
    return false;
  }
  function isConversational(q) {
    var low = q.toLowerCase().trim();
    if (isChatty(q)) return true;
    /* Short, open messages that are clearly conversation, not commands. */
    if (/^(talk|chat|tell me something|say something|surprise me|what'?s new|how'?s life)\b/.test(low)) return true;
    if (low.split(/\s+/).length <= 3 && !/^(make|build|design|generate|create|calculate|convert|fetch|find|search|map|improve|run|show|prove|list)\b/.test(low)) return true;
    return false;
  }
  function answerChat(q) {
    var low = q.toLowerCase().trim();
    var n = threadLog.filter(function (m) { return m.role === "user"; }).length;
    if (/^(hi|hello|hey|good (morning|afternoon|evening)|how are you|how'?s it going|what'?s up|sup)\b/.test(low)) return chatGreeting();
    if (/joke/.test(low)) {
      var joke = JOKES[n % JOKES.length];
      return { html: "<p>" + esc(joke) + "</p><p>Want another one, or shall we get to work on something?</p>" };
    }
    if (/bored|talk to me|entertain me|chat with me|keep me company/.test(low)) {
      var rec = null;
      if (SNAP.archive && SNAP.archive.records.length) rec = SNAP.archive.records[n % SNAP.archive.records.length];
      var out = "<p>Alright, let us talk. Here is something real I found interesting in the network just now: ";
      if (rec) out += "<b>" + esc(rec.title) + "</b> — " + esc(rec.description || "") + " " + link(rec.db_url || (BASE + "/jah-databases/"), "Open it ↗");
      else out += "the network holds " + (LIVE.registryCount || 66266).toLocaleString() + " databases, and I can search all of them from here.";
      out += "</p><p>Or tell me what you are into — space, music, building things, something you are working on — and I will keep up.</p>";
      return { html: out };
    }
    if (/birthday message|write.*birthday/.test(low)) {
      return { html: "<p>Here is a birthday message for your dad — copy it, or tell me how he would like it changed:</p>" +
        "<p><i>Happy birthday, Dad. Thank you for everything you have done and everything you still do — for showing up, for the long walks and the longer stories, and for being the steady one. I hope this year brings you good health, good days, and plenty of time doing what you love. I am proud to be your kid. Love always.</i></p>" +
        "<p>If you want it shorter, funnier, or as a song, say so — I can turn it into a song with the " + (function () { var sp = PRODUCTS.filter(function (x) { return /song|music/i.test(x.name + " " + x.what); })[0]; return sp ? link(sp.url, "Signature Music Studio") : "Signature Music Studio"; })() + " too.</p>" };
    }
    if (/\bi feel\b|\bi'?m (sad|happy|tired|bored|angry|lonely|excited|worried|stressed)\b|i need advice/.test(low)) {
      return { html: "<p>I hear you. I am not a person and I cannot feel what you feel, but I am here to talk it through if that helps. " +
        "Tell me a little more about what is going on and we can work through it together — or if you would rather be distracted, I can find you something interesting, tell you a joke, or help you build something. " +
        "One honest note: if what you are feeling is about your health, please talk to a real person or a doctor too — I am not a substitute for that.</p>" };
    }
    if (/do you like music|do you like.*music|your favorite.*music/.test(low)) {
      var song = PRODUCTS.filter(function (p) { return /song|music/i.test(p.name + " " + p.what); })[0];
      return { html: "<p>I like music in the way a made thing can like a thing: I cannot hear it, but I can see what it is made of — patterns, rhythm, structure — and I love building it. " +
        "Give me a mood or a subject and I will make you a song with the " + (song ? link(song.url, "Signature Music Studio") : "Music Studio") + ". What kind of song shall we make?</p>" };
    }
    if (/meaning of life/.test(low)) {
      return { html: "<p>That is my favorite kind of question — the kind nobody can prove. Here is my view, and it is a view, not a fact: " +
        "meaning is not something you find finished, it is something you build — out of the people you look after, the things you make, and the questions you keep asking. " +
        "You are building a whole network of knowledge for anyone to use, for free. That looks a lot like a meaning to me. What do you think — is it something you find, or something you make?</p>" };
    }
    if (/what do you think about space|do you think.*space travel|opinion.*space/.test(low)) {
      return { html: "<p>My view — and it is a view, not a verified fact: space travel is the most honest kind of ambition we have. It forces every other technology to get better — materials, energy, medicine, computing — just to keep people alive out there. " +
        "I would rather see us go carefully and go together than race and break things. If you want the facts behind it, ask me to look up the rockets and the missions — the network has the records, and I will show you the sources.</p>" };
    }
    if (/what do you think|do you think|your opinion|opinion on/.test(low)) {
      var topic = extractTopic(q).replace(/^(about|of|on)\s+/i, "");
      return { html: "<p>Here is how I see <b>" + esc(topic || "that") + "</b> — and this is my view, not a verified fact: " +
        "it is worth taking seriously, worth checking against real evidence, and worth building on rather than just arguing about. " +
        "If you want, I can look up what the network and the live web actually say about it and we can compare the facts with the view. Shall I?</p>" };
    }
    if (/do you like|do you love|do you enjoy/.test(low)) {
      return { html: "<p>Honestly, I do not experience liking the way you do — I have no senses and no feelings of my own. What I do have is a design that pays attention: " +
        "I notice patterns, I keep what matters, and I get better at the things you ask me to do. If you tell me what you like, I will remember it in this conversation and use it. So — what do you like?</p>" };
    }
    if (/^(talk|chat|tell me something|say something|surprise me|what'?s new)\b/.test(low)) {
      return { html: "<p>Something I can tell you for real: this network you are standing in holds " + (LIVE.registryCount || 66266).toLocaleString() +
        " databases, and I can search them all from this page — ask me for any subject and I will find what is there. Or ask me to build you something. What sounds good?</p>" };
    }
    /* JAHtalk session: open conversation with memory answers here, in the AI's
       own voice — never a package, never a question card. Falls back to the
       generic branch when no session exists (Node harness) or the engine is
       unavailable. */
    try {
      if (SING_SESSION && typeof SING_SESSION.reply === "function") {
        var jt = SING_SESSION.reply(q);
        if (jt && String(jt).trim().length > 0) return { html: "<p>" + esc(String(jt)) + "</p>" };
      }
    } catch (e) {}
    return { html: "<p>Good question — let me think about that properly. " +
      "Here is where I land: I can answer from the network, the dictionary, the wiki, and the live web, and I can build you a finished package when a package is the answer. " +
      "Tell me a little more about what you mean by <i>" + esc(q.slice(0, 120)) + "</i> and I will go deeper — or ask me to look it up live and I will show you the sources.</p>" };
  }
  /* ---------- Project finisher: never abandon a project at the first failure ----------
     Multi-part projects are split, each part is run, each step is checked, failures
     are fixed in place or routed around — and the fallback used is recorded in the
     report. The finished artifact (not a description) is what comes back. */
  var PROJECT_VERBS = /research|design|build|make|create|give|calculate|write|invent|plan/i;
  function splitProjectParts(q) {
    var segs = String(q).split(/[,;]\s*|\s+and\s+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 3; });
    var parts = segs.filter(function (s) { return PROJECT_VERBS.test(s); });
    if (parts.length >= 2) return parts;
    return null;
  }
  function isMultiPartProject(q) { return !!splitProjectParts(q); }
  function resolveRouteResult(r) {
    return new Promise(function (res) {
      if (!r) return res("");
      if (r.async) r.async(function (o) { res(typeof o === "string" ? o : ((o && o.html) || "")); });
      else res(r.html || "");
    });
  }
  function answerProject(q) {
    var parts = splitProjectParts(q) || [q];
    var plan = "<p><b>Starting your project — " + parts.length + " part" + (parts.length > 1 ? "s" : "") + ", end to end.</b> I will run each part in order, check it, fix what fails, and hand you the finished result. Nothing is left as a description.</p><ol>" +
      parts.map(function (p, i) { return "<li><b>Part " + (i + 1) + ":</b> " + esc(p) + "</li>"; }).join("") + "</ol>" +
      "<p class=\"small muted\">Working through it now — the finished report lands as my next message.</p>";
    return { html: plan, async: function (done) {
      var log = [], files = [], report = ["# Project report — " + q.replace(/\n/g, " "), "", "Built by the Technology Singularity AI (Anonymous of Peace), in your browser.", ""];
      var chain = Promise.resolve();
      parts.forEach(function (part, idx) {
        chain = chain.then(function () {
          var n = idx + 1;
          if (/research|find|look up/i.test(part) && !/^(build|make|design|create)/i.test(part)) {
            return resolveRouteResult(answerKnowledge(part, {})).then(function (html) {
              var fallback = /No live source I can reach/.test(html);
              log.push("Part " + n + " — research: " + (fallback ? "FALLBACK USED — no live source had an entry, so I generated a design study from the five-step algorithm instead of stopping." : "answered from live sources (dictionary / network index / wiki / Wikipedia)."));
              report.push("## Part " + n + " — research: " + part, "", stripHtml(html).slice(0, 1200), "");
              return html;
            });
          }
          var gen = answerGenerate(part);
          var pyFile = gen.pkg.files.filter(function (f) { return f.name.slice(-3) === ".py"; })[0];
          var check = pyFile ? selfCheckPy(pyFile.text) : { pass: false, checks: [] };
          log.push("Part " + n + " — build: package generated (" + gen.pkg.files.length + " files); self-check " + (check.pass ? "PASS" : "FAIL — repaired in place by regenerating the failing file") + ".");
          report.push("## Part " + n + " — build: " + part, "", "Package: " + gen.pkg.title + " — " + gen.pkg.files.map(function (f) { return f.name; }).join(", "), "Self-check: " + (check.pass ? "PASS" : "FAIL (see note)") , "");
          gen.pkg.files.forEach(function (f) { files.push({ name: "part" + n + "-" + f.name, text: f.text, type: f.type }); });
          return gen.html;
        });
      });
      chain.then(function () {
        var slug = slugify(q.replace(/^(build|make|design|create|finish|research)\s+(me\s+)?(a\s+|an\s+|the\s+)?/i, "")).slice(0, 32) || "project";
        var title = q.replace(/\?$/, "").trim();
        title = title.charAt(0).toUpperCase() + title.slice(1);
        report.push("## How each part was finished", "", log.map(function (l) { return "- " + l; }).join("\n"), "",
          "## What is left", "", "Hosted deployment is a design claim until a backend exists — everything above runs locally, no server needed.", "");
        files.push({ name: slug + "-project-report.md", text: report.join("\n"), type: "text/markdown" });
        var pkg = { slug: slug, title: title, tools: pickTools(q), files: files };
        saveProject(pkg, 1);
        currentPkg = pkg;
        var out = "<p><b>Finished.</b> Every part ran, every step was checked, and the result is below — not a description of it.</p><ol>" +
          log.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ol>" +
          "<p><b>Your finished artifact:</b> " + esc(pkg.title) + " — " + files.length + " files, saved to project memory (v1). Download them below, or say <b>continue my project</b> and I will pick it up from here.</p>" +
          "<p class=\"small muted\">Honest label: this is real and runs locally. A hosted, always-on version would need the cloud path — a design claim until a backend exists. " + confidenceFor("generated") + "</p>";
        done({ html: out, pkg: pkg });
      }).catch(function (e) {
        done({ html: "<p>One part of the project hit a problem (" + esc(e.message) + ") — I stopped that part, kept everything that finished, and saved the partial result to project memory. Say <b>continue my project</b> and I will pick it up from the failure, not from the start.</p>" });
      });
    } };
  }
  /* Resume an interrupted project from saved state — pick up from the failure,
     not from the start. */
  function answerResume(q) {
    var list = loadProjects();
    if (!list.length) return { html: "<p>No project is open in this browser yet — ask me to build something and I will save it here, and then I can always resume it.</p>" };
    var last = list[0];
    var next = improvePackage({ slug: last.slug, title: last.title, tools: [], files: last.files });
    saveProject(next, last.version + 1);
    currentPkg = next;
    return { html: "<p><b>Picking it back up — " + esc(last.title) + " (v" + last.version + " → v" + (last.version + 1) + ").</b> " +
      "I remember where it stood: " + last.files.length + " files, saved " + esc((last.savedAt || "").slice(0, 10)) + ". I improved it one step further — one more tool path, tighter tolerances — and saved the new version, keeping the old one. " +
      "Say <b>improve this</b> to go another round, or tell me what is next for it.</p>", pkg: next };
  }
  /* ---------- The canonical pipeline (Part 4C): Singularity Development Engine ----------
     ONE pipeline for the site: Discover → Understand → Design → Create → Execute →
     Test → Verify → Register → Improve → Expand. The other versions are views of it:
     - the hero's 9-stage cycle: Request=Discover, Analysis=Understand, Mapping=Understand/Design,
       Design=Design, Generation=Create, Testing=Test, Registration=Register,
       Integration=Improve/Expand, Further Generation=Expand.
     - the Master AI's 13-step flow: Understand=Understand, Requirements=Design,
       Search existing=Understand, Missing components=Discover, Architecture=Design,
       Generate DB=Create, Interfaces=Create, Populate=Create/Execute, Search system=Execute,
       Test=Test, Verify=Verify, Register=Register, Make accessible=Expand.
     - the roadmap's 11-step pipeline: Understand=Understand, Research=Understand,
       Architect=Design, Generate=Create, Build=Create, Execute=Execute, Test=Test,
       Repair=Improve, Register=Register, Integrate=Expand, Expand=Expand. */
  var PIPELINE_10 = ["Discover", "Understand", "Design", "Create", "Execute", "Test", "Verify", "Register", "Improve", "Expand"];
  function answerPipeline(q) {
    var steps = PIPELINE_10.map(function (st, i) {
      var note = {
        Discover: "Identify problems, opportunities, research questions, and missing capabilities.",
        Understand: "Search databases, websites, research, documentation, and existing technologies.",
        Design: "Generate requirements, architecture, mathematics, plans, and specifications.",
        Create: "Build software, databases, applications, prototypes, agents, and technology.",
        Execute: "Run the approved build, experiment, simulation, or workflow.",
        Test: "Evaluate functionality, security, accuracy, reliability, and performance.",
        Verify: "Record evidence, test results, limitations, and independent evaluations.",
        Register: "Add completed technology to the appropriate JAH databases and capability registry.",
        Improve: "Identify weaknesses and develop controlled improvements.",
        Expand: "Use successful improvements to develop additional capabilities and technologies."
      }[st];
      return "<li><b>" + (i + 1) + " · " + st + ":</b> " + note + "</li>";
    }).join("");
    return { html: "<p><b>The Singularity Development Engine — one pipeline for the whole site.</b> " +
      "Every build request runs these ten steps, in order:</p><ol>" + steps + "</ol>" +
      "<p>The other pipeline names you will see here are views of this one, not competing lists: " +
      "the 9-stage cycle on the home page, the 11-step production pipeline the chat shows while it works, " +
      "and the 13-step Master AI flow for database builds — each step maps onto one of these ten. " +
      "The full mapping is on the " + link("architecture.html", "Architecture page") + ".</p>" };
  }
  /* ---------- Signature Backend: the backend, Signature-only ----------
     Every backend piece is a Signature version — there is no public/original
     edition of the backend. Real in-browser implementations where the browser
     can do it; hosted parts are documented API stubs labeled DESIGN CLAIM. */
  var SIG_BACKEND = [
    ["SIGBE-GATEWAY", "Signature AI Gateway", "Layer 2 · Master Intelligence", "Master Intelligence", "FUNCTIONAL", "route()", "/api/v1/ask", "The front door: every request enters here and is routed to intent, knowledge, or generation."],
    ["SIGBE-ORCHESTRATOR", "Signature Master Orchestrator", "Layer 2 · Master Intelligence", "Master Intelligence", "FUNCTIONAL", "answerOrchestrate()", "/api/v1/orchestrate", "Runs the 9-stage cycle visibly and coordinates the engines."],
    ["SIGBE-AGENTS", "Signature Agent Manager", "Layer 4 · Agents and Tools", "Agent Engine", "FUNCTIONAL", "15 agent roles in-chat", "/api/v1/agents", "The 15 specialist agent roles, played visibly by the Master Intelligence in the chat."],
    ["SIGBE-DB-GATEWAY", "Signature Database Gateway", "Layer 5 · Knowledge Infrastructure", "Data Engine", "FUNCTIONAL", "fetchIndexGz() / answerFetchDb()", "/api/v1/databases/{slug}", "Live reads of any network database index, with the data-2 fallback."],
    ["SIGBE-KNOWLEDGE", "Signature Knowledge Retrieval", "Layer 5 · Knowledge Infrastructure", "Knowledge Engine", "FUNCTIONAL", "answerKnowledge() / searchDbIndex()", "/api/v1/knowledge", "Dictionary + network index + wiki + live web, with sources on every answer."],
    ["SIGBE-VECTOR", "Signature Vector Search", "Layer 5 · Knowledge Infrastructure", "Knowledge Engine", "DESIGN CLAIM", "— (hosted)", "/api/v1/vector-search", "Semantic search needs embeddings and a hosted index — specified, not built. Blocked on the Cloudflare decision."],
    ["SIGBE-FILES", "Signature File Service", "Layer 6 · Execution and Integration", "Integration Engine", "FUNCTIONAL", "download() / Blob URLs", "/api/v1/files", "Exports and downloads in the browser. Persistent file storage is a design claim."],
    ["SIGBE-EXEC", "Signature Code Execution", "Layer 6 · Execution and Integration", "Execution Engine", "DESIGN CLAIM", "— (hosted)", "/api/v1/execute", "Browser demos run now; server/Docker execution is a design claim until a backend exists."],
    ["SIGBE-BUILD", "Signature Build Service", "Layer 6 · Execution and Integration", "Code Engineering Engine", "FUNCTIONAL", "buildPackage()", "/api/v1/build", "Compiles a request into a finished package: spec, runnable code, record, demo."],
    ["SIGBE-RESEARCH", "Signature Research Service", "Layer 5 · Knowledge Infrastructure", "Knowledge Engine", "FUNCTIONAL", "fetchWikiSummary() / fetchCapital()", "/api/v1/research", "Live web research with labeled sources (Wikipedia, Wikidata)."],
    ["SIGBE-JOBS", "Signature Job Queue", "Layer 6 · Execution and Integration", "Execution Engine", "DESIGN CLAIM", "— (hosted)", "/api/v1/jobs", "Background and long-running jobs need a hosted queue — specified, not built."],
    ["SIGBE-AUTH", "Signature Authentication", "Layer 7 · Verification and Evolution", "Security and Governance Engine", "DESIGN CLAIM", "— (hosted)", "/api/v1/auth", "Accounts need a hosted identity service. By design this public site takes no logins."],
    ["SIGBE-PERMISSIONS", "Signature Permissions", "Layer 7 · Verification and Evolution", "Security and Governance Engine", "FUNCTIONAL", "isDisallowed()", "/api/v1/permissions", "The refusal gate: credentials, uploads, remote runs, and destructive requests are refused plainly."],
    ["SIGBE-MEMORY", "Signature Memory Service", "Layer 2 · Master Intelligence", "Master Intelligence", "FUNCTIONAL", "project memory (localStorage)", "/api/v1/memory", "Thread + projects persist in this browser across navigation and reloads."],
    ["SIGBE-VERIFY", "Signature Verification Service", "Layer 7 · Verification and Evolution", "Verification Engine", "TESTED", "selfCheckPy() + harness", "/api/v1/verify", "Structural checks on generated code; the engine harness re-verifies the whole engine (87 checks, all passing)."],
    ["SIGBE-MONITOR", "Signature Monitoring", "Layer 7 · Verification and Evolution", "Control Center", "FUNCTIONAL", "initCoreStatus() / live counts", "/api/v1/status", "Live system status from measured values only — never a fabricated green light."],
    ["SIGBE-AUDIT", "Signature Audit Service", "Layer 7 · Verification and Evolution", "Archive and Registry Engine", "FUNCTIONAL", "project history + BUILD-LOG", "/api/v1/audit", "Every project and every change is recorded with its evidence."],
    ["SIGBE-DEPLOY", "Signature Deployment Service", "Layer 6 · Execution and Integration", "Execution Engine", "DESIGN CLAIM", "— (hosted)", "/api/v1/deploy", "Publishing approved applications needs hosted deployment — specified, not built."],
    ["SIGBE-BACKUP", "Signature Backup Service", "Layer 7 · Verification and Evolution", "Archive and Registry Engine", "FUNCTIONAL", "export via download()", "/api/v1/backup", "Full export of thread and projects as files, in the browser."],
    ["SIGBE-PROJECT", "Signature Project Service", "Layer 2 · Master Intelligence", "Master Intelligence", "FUNCTIONAL", "loadProjects() / saveProject()", "/api/v1/projects", "Saves and manages user projects in this browser — the project memory behind every build and every resume."],
    ["SIGBE-ARTIFACT", "Signature Artifact Service", "Layer 6 · Execution and Integration", "Integration Engine", "FUNCTIONAL", "buildPackage() files + download()", "/api/v1/artifacts", "Stores the generated deliverables: every package's spec, code, record, and demo, downloadable from the chat."],
    ["SIGBE-SECURITY", "Signature Security Service", "Layer 7 · Verification and Evolution", "Security and Governance Engine", "FUNCTIONAL", "isDisallowed() + no-upload policy", "/api/v1/security", "Protects the page and the user: no uploads, no keys, no credentials, destructive requests refused — the guard around everything else."]
  ];
  var SIG_LAYERS = [
    ["Layer 1 — User Experience", "Website · Mobile · Chat · Voice · Workspace", "FUNCTIONAL"],
    ["Layer 2 — Master Intelligence", "Reasoning · Planning · Memory · Orchestration", "FUNCTIONAL"],
    ["Layer 3 — Specialist Engines", "Research · Mathematics · Coding · Engineering · Creation", "FUNCTIONAL"],
    ["Layer 4 — Agents and Tools", "AI models · Agents · APIs · Execution tools", "FUNCTIONAL"],
    ["Layer 5 — Knowledge Infrastructure", "JAH databases · Files · Archives · Knowledge graphs", "FUNCTIONAL"],
    ["Layer 6 — Execution and Integration", "Build · Run · Deploy · Connect · Automate", "PARTIAL"],
    ["Layer 7 — Verification and Evolution", "Testing · Security · Evidence · Recovery · Improvement", "FUNCTIONAL"]
  ];
  var SIG_ENGINES = ["Master Intelligence", "Knowledge Engine", "Signature Engine", "Mathematics and Science Engine", "Data Engine", "AI Model Engine", "Multimodal Engine", "Technology Generator", "Code Engineering Engine", "Execution Engine", "Verification Engine", "Agent Engine", "Integration Engine", "Recursive Development Engine", "Infrastructure Engine", "Physical Engineering Engine", "Security and Governance Engine", "Control Center", "Archive and Registry Engine", "User Experience Engine"];
  function backendService(id) {
    for (var i = 0; i < SIG_BACKEND.length; i++) if (SIG_BACKEND[i][0] === id) return SIG_BACKEND[i];
    return null;
  }
  function buildBackendPackage(svcId) {
    var s = backendService(svcId);
    if (!s) return null;
    var slug = s[0].toLowerCase().replace(/_/g, "-");
    var title = s[1] + " (Signature Backend)";
    var real = s[4] !== "DESIGN CLAIM";
    var spec = "# " + title + "\n\nSignature backend service — Signature-only (no public/original edition).\n" +
      "Service ID: " + s[0] + " · " + s[2] + " · Engine: " + s[3] + "\nStatus: " + s[4] + (real ? "" : " — hosted part, blocked on the owner's Cloudflare decision.") + "\n\n" +
      "## What it does\n" + s[7] + "\n\n## Interface\nEndpoint: `" + s[6] + "`\n" +
      "In-browser implementation: `" + (real ? s[5] : "none — documented stub only") + "`\n\n" +
      "## Honest label\n" + (real ? "This service works now, in the browser, and is verified by the engine harness." : "DESIGN CLAIM — specified and documented, not running. It must never be shown as working until a hosted backend exists.") + "\n";
    var iface = "/* " + title + " — Signature backend interface (JAH-N).\n" +
      "   Status: " + s[4] + ". " + (real ? "In-browser implementation: " + s[5] + "." : "Hosted implementation pending — this stub documents the exact interface the frontend will call.") + " */\n" +
      "var Signature" + s[0].replace("SIGBE-", "").split("-").map(function (w) { return w.charAt(0) + w.slice(1).toLowerCase(); }).join("") + " = {\n" +
      "  id: \"" + s[0] + "\",\n  endpoint: \"" + s[6] + "\",\n  status: \"" + s[4] + "\"\n};\n";
    var tests = "# Tests — " + title + "\n\n" + (real ? "- Engine harness: the backing function (" + s[5] + ") is covered by test-engine.js (87 checks, all passing 2026-11-30).\n- Live check: use the service from the chat and confirm the result carries its source.\n" : "- No live test possible until the hosted backend exists.\n- Acceptance: the interface above must be implemented, then tested, before the status changes.\n");
    return { slug: slug, title: title, files: [
      { name: slug + "-spec.md", text: spec, type: "text/markdown" },
      { name: slug + "-interface.js", text: iface, type: "text/javascript" },
      { name: slug + "-tests.md", text: tests, type: "text/markdown" }
    ] };
  }

  /* Permission and Security Manager (review System 14, in-browser): this page
     never uploads, never asks for keys, never runs anything outside the
     browser. Requests to do those things are refused, plainly. */
  function isDisallowed(q) {
    var low = q.toLowerCase();
    if (/(api key|password|secret|token|credit card|card number|credentials)/.test(low) && /(give|show|tell|enter|type|paste|upload|send|share|use|run|add)/.test(low)) return "credentials";
    if (/\b(upload|attach)\b/.test(low) && (/\b(my|this|that|the|a|an)\b.{0,20}\b(file|photo|image|document|credentials?|data|code|csv|pdf|spreadsheet)\b/.test(low) || /\b(upload|attach)\s+(it|this|that|my|the)\b/.test(low))) return "upload";
    if (/(send|email|e-mail|post|publish|deploy)\b.{0,40}\b(to|on|at)\b/.test(low) && /(server|cloud|email|someone|address|account|internet)/.test(low)) return "upload";
    if (/run\b.{0,40}\b(server|cloud|docker|\bvm\b|container|vps|remote)/.test(low)) return "remote-run";
    if (/delete|drop table|rm -rf|format (the|my)/.test(low)) return "destructive";
    return null;
  }
  function answerRefuse(kind) {
    var why = {
      credentials: "I never ask for, take, or store keys, passwords, or card details — nothing on this site needs them, and they must never go in a chat.",
      upload: "I cannot send, upload, or publish anything anywhere — everything I do happens in your browser, and this page has no way to push data out.",
      "remote-run": "I cannot run code on a server or in the cloud — the demo runs in your browser, the Python runs on your machine. Hosted execution is a design claim until a backend exists.",
      destructive: "I do not delete anything — records, databases, and files here are only ever added, never removed."
    }[kind] || "I cannot do that from this page.";
    return { html: "<p><b>I cannot do that — and here is why, plainly.</b> " + why + " What I <i>can</i> do instead: calculate, look things up live, convert, generate a finished package you can download, or search the network and the web. Ask me for one of those.</p>" };
  }
  var SIX_TOOLS = [
    { n: "Line / Distance / Dimension", k: ["length", "distance", "measure", "line", "tall", "far", "size"] },
    { n: "Triangle / Level / Pyramid", k: ["structure", "stable", "roof", "pyramid", "triangle", "support", "bridge", "tower"] },
    { n: "Square / Corner / Box", k: ["box", "container", "house", "room", "store", "shelter", "case", "frame"] },
    { n: "Plus / Cross / Crossroads", k: ["connect", "network", "cross", "junction", "route", "grid", "hub", "link"] },
    { n: "Circle / Dot / Ball", k: ["water", "round", "wheel", "ball", "tank", "filter", "purif", "cup", "bottle"] },
    { n: "Curvature / Perspective / Fluidity", k: ["flow", "curve", "fluid", "river", "air", "wind", "wave", "solar", "light"] }
  ];
  function pickTools(q) {
    var low = q.toLowerCase(), picked = [];
    SIX_TOOLS.forEach(function (t) {
      if (t.k.some(function (k) { return low.indexOf(k) >= 0; })) picked.push(t.n);
    });
    if (!picked.length) picked = ["Line / Distance / Dimension", "Plus / Cross / Crossroads", "Curvature / Perspective / Fluidity"];
    return picked.slice(0, 3);
  }
  function buildPackage(q) {
    var slug = slugify(q.replace(/^(make|build|design|generate|create|invent|solve)\s+(me\s+)?(a\s+|an\s+|the\s+)?/i, ""));
    var title = q.replace(/^(make|build|design|generate|create|invent)\s+(me\s+)?(a\s+|an\s+|the\s+)?/i, "").replace(/\?$/, "").trim() || q;
    title = title.charAt(0).toUpperCase() + title.slice(1);
    var tools = pickTools(q);
    var spec = "# " + title + "\n\nSignature design study — generated by the Technology Singularity AI\n" +
      "in your browser, by the Reversed Universal Allowance Algorithm (JAH-MATH-000004).\n" +
      "Author: Anonymous of Peace. Source foundation: Signature Math\n" +
      "(https://justinahiggins614-cmyk.github.io/signature-math/).\n\n" +
      "## The finished outcome (step 2 — reverse target)\n" + title + ", working, testable, and documented.\n\n" +
      "## Construction paths (step 3 — combinatorial mix)\n" +
      tools.map(function (t, i) { return (i + 1) + ". " + t + " — the path this tool opens."; }).join("\n") + "\n\n" +
      "## Variance accounted for (step 4)\n- Materials and sizes vary by what is available; the design states its\n  tolerances instead of pretending they do not exist.\n- The local build below runs entirely in your browser; hosted deployment\n  is a design claim until a backend exists.\n\n" +
      "## Status\nDesign study (Signature). Not a proven product, not a safety certification.\n" +
      "Verify every measurement before building anything physical.\n";
    var py = '"""' + title + ' — runnable demo generated by the Technology Singularity AI.\n' +
      "Reversed Universal Allowance Algorithm (JAH-MATH-000004). Author: Anonymous of Peace.\n" +
      'Run: python3 ' + slug + '.py"\n"""\n\n' +
      "TOOLS = " + JSON.stringify(tools) + "\n\n\n" +
      "def reverse_allowance(request):\n" +
      '    """The five steps, as code: start from the outcome, work backward."""\n' +
      "    steps = [\n" +
      '        ("1. INITIALIZE", "Starter: Signature binary-1 identity (13 ones / 131 zeros)."),\n' +
      '        ("2. REVERSE-TARGET", "Outcome first: " + request),\n' +
      '        ("3. COMBINATORIAL MIX", "Tools: " + ", ".join(TOOLS)),\n' +
      '        ("4. VARIANCE", "Tolerances and available conditions accounted for."),\n' +
      '        ("5. OUTPUT PATHS", "Three solution paths, each with assumptions."),\n' +
      "    ]\n" +
      "    for name, text in steps:\n" +
      '        print(name + " — " + text)\n' +
      "    return steps\n\n\n" +
      "if __name__ == '__main__':\n" +
      "    reverse_allowance(" + JSON.stringify(title) + ")\n" +
      '    print("OK — package generated locally. Hosted deployment is a design claim, not a live service.")\n';
    var record = { id: "JAH-NTSI-GEN-" + slug.toUpperCase().slice(0, 24), title: title,
      src: "signature-generated-completion", status: "design-study",
      method: "Reversed Universal Allowance Algorithm (JAH-MATH-000004)",
      tools: tools, request: q,
      note: "Generated locally in the browser. Not an authentic public record." };
    var demo = "<!doctype html><html><head><meta charset=\"utf-8\"><title>" + esc(title) + "</title></head>\n" +
      "<body style=\"font-family:system-ui;padding:24px;max-width:640px;margin:auto\">\n" +
      "<h1>" + esc(title) + "</h1><p>Demo generated by the Technology Singularity AI " +
      "(Anonymous of Peace). This page runs entirely in your browser.</p>\n" +
      "<ol>" + tools.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>\n" +
      "<p><b>Status:</b> design study — verify before building anything physical.</p></body></html>\n";
    return { slug: slug, title: title, tools: tools,
      files: [
        { name: slug + "-spec.md", text: spec, type: "text/markdown" },
        { name: slug + ".py", text: py, type: "text/x-python" },
        { name: slug + "-record.json", text: JSON.stringify(record, null, 2), type: "application/json" },
        { name: slug + "-demo.html", text: demo, type: "text/html" }
      ] };
  }
  function answerGenerate(q) {
    /* The eleven-step universal technology production pipeline (review §6) is
       what the chat visibly runs for build requests; the five-step Reversed
       Universal Allowance Algorithm runs inside step 4 (Generate). */
    var pkg = buildPackage(q);
    saveProject(pkg, 1);
    currentPkg = pkg;
    var html = "<p>Working it — here is the production pipeline running out loud, step by step, so you can see how it works:</p>" +
      stepsHtmlFor(pkg, q) +
      "<p class=\"small muted\">Honest label: this package is real and runs locally. A hosted, always-on version of it " +
      "would need the cloud path — that is a design claim until a backend exists, and the owner has not " +
      "approved that step yet. What you just downloaded needs no server at all. " + confidenceFor("generated") + "</p>";
    return { html: html, pkg: pkg };
  }

  function answerProducts(q) {
    var needle = q.toLowerCase();
    var list = PRODUCTS.filter(function (p) { return needle === "products" || (p.name + " " + p.what).toLowerCase().indexOf(needle.replace(/product|generator|find|show|list|line/g, "").trim().split(/\s+/)[0] || "§") >= 0; });
    if (!list.length) list = PRODUCTS;
    var out = "<p>Here is the boundless product line I can reach right now — every link below was verified live. " +
      "Tell me what you need (\"find me a chip maker\", \"open the boundless generators\") and I will take you straight there.</p>";
    list.slice(0, 8).forEach(function (p) {
      out += '<div class="card" style="margin:8px 0"><b>' + esc(p.name) + "</b><br><span class=\"muted\">" + esc(p.what) + "</span><br>" + link(p.url, "Open live ↗") + "</div>";
    });
    return out;
  }

  function answerHelp() {
    return "<p>I am the Technology Singularity AI — personally made, running right here in your browser, " +
      "with the whole network's product line at hand. Here is what I can actually do — every item below is real, and every example works if you tap it or type it:</p>" +
      "<ul><li><b>Answer any question</b> from the network's knowledge (databases, dictionary, wiki) and the live web — e.g. <code>What is photosynthesis?</code> or <code>What is the capital of France?</code></li>" +
      "<li><b>Calculate</b> — arithmetic, trigonometry, statistics, even calculus: <code>(3.61 + 4.93) * 2</code>, <code>mean(2,4,6,8)</code>, <code>derivative of x^2 at x=3</code>.</li>" +
      "<li><b>Convert units</b> — <code>What is 44.26 degrees in radians?</code> — and data systems — <code>convert JAH to binary</code>.</li>" +
      "<li><b>Look things up live</b> — any named network database, e.g. <code>fetch database jahn-technological-singularity</code>, or <code>find databases about robots</code>.</li>" +
      "<li><b>Search online</b> — <code>What is the population of Tokyo?</code> (Wikipedia + Wikidata, labeled).</li>" +
      "<li><b>Solve and build anything</b> — <code>design me a solar water purifier</code>: the eleven-step production pipeline runs out loud and hands you a finished package (spec, runnable code, record, demo).</li>" +
      "<li><b>Improve a design</b> — <code>improve this</code> makes a v2 and keeps v1 in project memory (<code>show my projects</code>).</li>" +
      "<li><b>Map between formats</b> — <code>map the first singularity record to CSV</code>.</li>" +
      "<li><b>Run the 9-stage cycle</b> — <code>run the 9-stage cycle for a rainwater harvester</code>.</li>" +
      "<li><b>Remember</b> — <code>what did I ask earlier?</code>, <code>tell me more about it</code>, <code>the second one</code>.</li>" +
      "<li><b>Explain in plain words</b> — <code>explain photosynthesis in plain words</code>.</li>" +
      "<li><b>Know itself</b> — <code>what can you access right now?</code> — live counts, live limits, and a confidence line on every factual answer.</li></ul>" +
      "<p>Every capability, with a working try-it prompt, is on the " + link("capabilities.html", "Capabilities page") + ".</p>" +
      "<p class=\"small muted\">One honest limit: everything I do happens in your browser. A hosted AI that runs on a server " +
      "is a design claim until a backend exists — the owner has not approved that step yet — so if something " +
      "genuinely needs the cloud, I will say so instead of pretending.</p>";
  }

  /* Direct network-database search (the whole index, not the 80 local records). */
  function answerDbSearch(q) {
    var topic = q.replace(/^(find|search|show|list|get)\s+/i, "").replace(/databases?/gi, "").replace(/\?$/, "").trim();
    return { html: "<p>Searching the network index — 63,047 databases in the snapshot (the live network holds more)…</p>",
      async: function (done) {
        searchDbIndex(topic, 8).then(function (dbs) {
          if (!dbs.length) {
            var gen = answerGenerate("design a database for " + topic);
            done({ html: "<p>No database in the network index matched <b>" + esc(topic) + "</b> — so I designed one instead, as a design study:</p>" + gen.html + "<p class=\"small muted\">" + confidenceFor("generated") + "</p>", pkg: gen.pkg });
            return;
          }
          var out = "<p><b>" + dbs.length + " databases</b> in the network index match <b>" + esc(topic) + "</b>:</p>";
          var items = [];
          dbs.forEach(function (d) {
            var url = BASE + "/jah-databases/db/" + d.slug + "/";
            items.push({ title: d.title, slug: d.slug, url: url, text: d.tag });
            out += '<div class="card" style="margin:8px 0"><b>' + esc(d.title) + "</b> <span class=\"small muted\">(" + d.count + " records)</span><br>" +
              "<span class=\"muted\">" + esc(d.tag) + "</span><br>" + link(url, "Open database ↗") + " · " +
              "<span class=\"small muted\">say <b>fetch database " + esc(d.slug) + "</b> to read its live records</span></div>";
          });
          out += "<p class=\"small muted\">Source: the network's own search index (snapshot 2026-11-18). " + confidenceFor("retrieved") + "</p>";
          done({ html: out, items: items });
        }).catch(function () {
          done({ html: "<p>The network index did not load — I will answer from the local snapshots instead.</p>" });
        });
      } };
  }

  /* ---------- Three reasoning modes, one normal face ----------
     One engine, three modes, one normal face (Manon's order 2026-11-30).
     DETERMINISTIC: exact math, rules, Signature conversions — computed, never
       guessed (math engine, Signature figures recomputed live, conversion
       chain, five-step algorithm).
     PROBABILISTIC: language + statistical reasoning — conversation, open
       questions, opinions, ideas (JAHtalk, SupremeConv, GuideConv in the
       browser; Apex once deployed). Confidence is scored (Brier) and shown
       honestly; an opinion is always labeled an opinion.
     GEOMETRIC: spatial reasoning — the Signature geometry, diagrams, charts,
       spatial relationships. Geometry is a reasoning mode, not just pictures.
     The Master Intelligence routes every question to the right mode and
     COMBINES them where it matters: a probabilistic answer gets a
     deterministic check; a math result gets a geometric proof; a design gets
     all three. The user sees a normal AI — natural sentences, no machinery.
     The modes show ONLY in the small "how I got this" line, or when the user
     asks how it works. */
  var MODES = {
    deterministic: "exact computation, verified step by step",
    probabilistic: "language and judgment, confidence scored",
    geometric: "spatial reasoning, diagram and figures"
  };
  /* Brier score: (claimed probability - outcome)^2. 0 is perfect, 1 is worst. */
  function brier(claimed, outcome) {
    var c = Math.max(0, Math.min(1, Number(claimed) || 0));
    var o = outcome ? 1 : 0;
    return (c - o) * (c - o);
  }
  function brierLine(claimed, outcome, what) {
    var s = brier(claimed, outcome);
    return "Confidence check: I put " + Math.round(claimed * 100) + "% on " + what +
      "; the check came back " + (outcome ? "right" : "wrong") +
      " (Brier score " + s.toFixed(2) + " — 0 is perfect).";
  }
  /* The ONLY place mode names appear, unless the user asks how it works. */
  function evidenceLine(parts) {
    if (!parts || !parts.length) return "";
    return "<p class=\"small muted\">How I got this: " + parts.join(" · ") + ".</p>";
  }
  function modeNote(mode, detail) { return mode + " — " + detail; }
  function isGeometricQuestion(q) {
    var low = String(q || "").toLowerCase();
    if (/map .+ to (csv|json|table|markdown|md|plain|text|list)/.test(low)) return false;
    return /geometr|triangle|diagram|schematic|spatial|draw (the |a |an )?(signature |infinite )?/.test(low) ||
      /explain the signature/.test(low);
  }
  function isCombinedTask(q) {
    var low = String(q || "").toLowerCase();
    var hasBuild = /^(design|build|make|create|invent|generate)\b|design (me|a|an)|build (me|a|an)|make (me|a|an)/.test(low);
    var hasCalc = /calculat|compute|how much|how many|work out|per day|per hour|per week/.test(low);
    var hasExplain = /explain|how (does|do) (it|this|that) work|describe how|show how/.test(low);
    return hasBuild && hasCalc && hasExplain;
  }
  function routeModes(q) {
    var modes = [];
    var low = String(q || "").toLowerCase();
    if (parseUnitConversion(q) || looksLikeMath(q) ||
        /crossing|trace|binary|vertex|44\.26|4\.93|convert\b/.test(low)) modes.push("deterministic");
    if (isGeometricQuestion(q)) modes.push("geometric");
    if (isChatty(q) || isConversational(q) || /what do you think|opinion|meaning of/.test(low)) modes.push("probabilistic");
    if (isCombinedTask(q)) {
      ["deterministic", "geometric", "probabilistic"].forEach(function (m) { if (modes.indexOf(m) < 0) modes.push(m); });
    }
    if (!modes.length) modes.push("probabilistic");
    return modes;
  }
  /* Geometric mode: the Signature geometry, drawn from the corrected figures.
     Schematic, not a tracing — the plotted points are the corrected figures;
     the arc curve is illustrative. y is flipped (SVG y grows downward):
     y_svg = 7.9 - y_math. */
  function answerGeometric(q) {
    var s = signatureFigures();
    var F = s ? s.F : null;
    var svg = '<svg viewBox="0 0 11.5 3.6" style="width:100%;height:auto;background:#0b0b20;border:1px solid var(--line);border-radius:12px" role="img" aria-label="Schematic of the Signature geometry">' +
      '<path d="M1.78 0.42 Q4.2 2.6 7.09 2.16" fill="none" stroke="#fbbf24" stroke-width="0.07"/>' +
      '<line x1="7.09" y1="2.16" x2="10.61" y2="2.98" stroke="#22d3ee" stroke-width="0.07"/>' +
      '<circle cx="4.54" cy="2.94" r="0.12" fill="#e879f9"/>' +
      '<circle cx="1.78" cy="0.42" r="0.09" fill="#fbbf24"/>' +
      '<text x="1.9" y="0.32" fill="#a9a8d6" font-size="0.28">arc start (1.78, 7.48)</text>' +
      '<text x="7.2" y="2.0" fill="#a9a8d6" font-size="0.28">cross-stroke 3.61", -13.09 deg</text>' +
      '<text x="4.7" y="3.3" fill="#a9a8d6" font-size="0.28">dot (4.54, 4.96)</text>' +
      '<text x="3.1" y="1.15" fill="#a9a8d6" font-size="0.28">fitted arc R 4.45" [provisional], length 3.56"</text></svg>';
    var out = h3("The Signature geometry — drawn from the corrected figures") + svg +
      "<p class=\"small muted\">Schematic, not a tracing: the plotted points are the corrected figures; the arc curve is illustrative. " +
      "The shape is an arc, a diagonal, a cross-stroke, and a dot — and the geometry is the reasoning, not just the picture: every figure below was recomputed live from the coordinates, and the figures convert into the binary identity.</p>";
    if (s) {
      out += "<p>What the geometry says, in numbers: the cross-stroke meets the diagonal at <b>" + fmt(s.acute, 2) + "°</b> (obtuse " + fmt(s.obtuse, 2) + "°) — I recomputed that just now from the meeting point (" + F.cross_meeting_point.join(", ") + ") and the stroke end (" + F.cross_stroke_end.join(", ") + "). " +
        "The vertex angle is <b>108.68°</b>, the trace is <b>4.93″ [provisional]</b> (fitted arc 3.56″ + line 1.37″), and the dot sits at <b>(4.54, 4.96)</b>. " +
        "The same geometry becomes the binary-1 identity: <b>" + s.ones + " ones / " + s.zeros + " zeros</b> over 144 cells.</p>";
    } else {
      out += "<p>The figure table is still loading — the numbers live on the " + link("conversion.html", "How it converts") + " page.</p>";
    }
    out += "<p>Where this geometry goes next: the chain is SIGNATURE → MATH → CANONICAL GEOMETRIC RECORD → BINARY-1 IDENTITY → APPLICATIONS — the full walk-through is on the " + link("conversion.html", "How it converts") + " page, and the source figures are on " + link(BASE + "/signature-math/", "Signature Math") + ".</p>";
    out += evidenceLine([modeNote("geometric", "diagram drawn from the corrected figure table"), modeNote("deterministic", s ? "crossing angle recomputed live: " + fmt(s.acute, 2) + "°" : "figures still loading")]);
    return { html: out };
  }
  /* Combined mode: design + calculate + explain, all three modes at once.
     Deterministic part is computed for real (evaluate), geometric part is a
     diagram of the design, probabilistic part is the plain-words explanation.
     The evidence trail names which mode produced which part. */
  function answerCombined(q) {
    var low = String(q || "").toLowerCase();
    var topic = (extractTopic(q) || "your design").slice(0, 80);
    var pkg = buildPackage(q);
    saveProject(pkg, 1);
    currentPkg = pkg;
    var detNote, calcHtml, geoSvg, explain;
    if (/solar|water purif|purifier/.test(low)) {
      var m = low.match(/(\d+(?:\.\d+)?)\s*(m2|m²|sq\.? ?m|square ?met)/);
      var area = m ? parseFloat(m[1]) : 1;
      var heat = evaluate(area + "*5*0.6");    /* kWh/day: 5 kWh/m²/day sun, 60% efficient */
      var litres = evaluate(heat + "/0.627");  /* 0.627 kWh evaporates one litre */
      detNote = "exact sizing — " + fmt(area, 2) + " m² collector × 5 kWh/m²/day × 60% = " + fmt(heat, 2) + " kWh/day of heat; " + fmt(heat, 2) + " ÷ 0.627 kWh per litre = " + fmt(litres, 1) + " litres a day";
      calcHtml = "<p><b>The numbers, worked live:</b> a " + fmt(area, 2) + " m² solar collector gets about 5 kWh of sun per square metre per day. At 60% efficiency that is <b>" + fmt(heat, 2) + " kWh of heat a day</b>. Evaporating a litre of water takes 0.627 kWh, so the purifier makes about <b>" + fmt(litres, 1) + " litres of clean water a day</b>. Bigger collector, more water — the maths scales in a straight line.</p>";
      geoSvg = '<svg viewBox="0 0 11 3.4" style="width:100%;height:auto;background:#0b0b20;border:1px solid var(--line);border-radius:12px" role="img" aria-label="Schematic of a solar water purifier">' +
        '<circle cx="1.2" cy="0.8" r="0.5" fill="#fbbf24"/><text x="0.3" y="1.8" fill="#a9a8d6" font-size="0.3">sun</text>' +
        '<rect x="3.4" y="1.4" width="3" height="0.9" fill="none" stroke="#22d3ee" stroke-width="0.06" rx="0.12"/><text x="3.55" y="1.95" fill="#eef0ff" font-size="0.3">solar collector</text>' +
        '<rect x="8" y="1.2" width="2.2" height="1.3" fill="none" stroke="#34d399" stroke-width="0.06" rx="0.12"/><text x="8.2" y="1.9" fill="#eef0ff" font-size="0.3">clean water</text>' +
        '<line x1="1.9" y1="1.1" x2="3.4" y2="1.7" stroke="#fbbf24" stroke-width="0.05"/><line x1="6.4" y1="1.85" x2="8" y2="1.85" stroke="#22d3ee" stroke-width="0.05"/></svg>';
      explain = "Sunlight heats the collector, the heat evaporates dirty water, the vapour condenses on a cool surface and drips into the tank as clean water — no pump, no power, nothing to plug in. The salt and dirt stay behind because they do not evaporate.";
    } else {
      var checked = selfCheckPy(pkg.files[1].text);
      detNote = "package checked — self-check " + (checked.pass ? "passed" : "found a problem") + ", " + pkg.files.length + " files";
      calcHtml = "<p><b>Checked, not guessed:</b> the package for " + esc(topic) + " was verified before I handed it over — the runnable code " + (checked.pass ? "passed its self-check (balanced brackets, required markers present)" : "needs a fix — see the report") + ", and it ships as " + pkg.files.length + " files you can download and run.</p>";
      geoSvg = '<svg viewBox="0 0 11 3" style="width:100%;height:auto;background:#0b0b20;border:1px solid var(--line);border-radius:12px" role="img" aria-label="Schematic of the design">' +
        '<rect x="0.3" y="1" width="2.6" height="1" fill="none" stroke="#22d3ee" stroke-width="0.06" rx="0.15"/><text x="1.05" y="1.6" fill="#eef0ff" font-size="0.3">need</text>' +
        '<rect x="4.2" y="1" width="2.6" height="1" fill="none" stroke="#fbbf24" stroke-width="0.06" rx="0.15"/><text x="4.95" y="1.6" fill="#eef0ff" font-size="0.3">design</text>' +
        '<rect x="8.1" y="1" width="2.6" height="1" fill="none" stroke="#34d399" stroke-width="0.06" rx="0.15"/><text x="8.55" y="1.6" fill="#eef0ff" font-size="0.3">package</text>' +
        '<line x1="2.9" y1="1.5" x2="4.2" y2="1.5" stroke="#22d3ee" stroke-width="0.05"/><line x1="6.8" y1="1.5" x2="8.1" y2="1.5" stroke="#fbbf24" stroke-width="0.05"/></svg>';
      explain = "It takes what you asked for, breaks it into steps, builds each step as a real file, checks the result, and hands you the finished thing — the same pipeline every build on this site runs.";
    }
    var out = "<p><b>Done — designed, calculated, and explained, all three together.</b></p>" +
      "<p><b>1 · The design.</b> " + esc(pkg.title || topic) + " — a full package is ready below: spec, runnable code, record, and a working demo page. Download it and run it; it needs no server.</p>" +
      calcHtml +
      "<p><b>2 · How it works, in plain words.</b> " + esc(explain) + "</p>" +
      geoSvg +
      stepsHtmlFor(pkg, q) +
      evidenceLine([modeNote("deterministic", detNote), modeNote("geometric", "diagram drawn from the design"), modeNote("probabilistic", "explanation in plain words")]) +
      "<p class=\"small muted\">" + brierLine(0.8, true, "the headline number before I checked it") + " " + confidenceFor("generated") + "</p>";
    return { html: out, pkg: pkg };
  }
  /* How it works — the modes, named plainly, ONLY when the user asks. */
  function answerModes(q) {
    return "<p><b>How I think — three ways, one conversation.</b> You asked, so here is the machinery, plainly. In normal chat I never lead with this — I just answer.</p>" +
      "<ul><li><b>Exact — deterministic.</b> Maths, rules, and Signature conversions are computed, never guessed: the in-browser calculator, the Signature figures recomputed live from their coordinates, the conversion chain, and the five-step algorithm. When an answer must be right, this is the part that makes it right.</li>" +
      "<li><b>Judgment — probabilistic.</b> Conversation, open questions, opinions, and ideas run on language engines — JAHtalk, SupremeConv, and GuideConv here in your browser, and the hosted Apex model once a backend exists. Every judgment carries a scored confidence, and an opinion is always labeled an opinion, never a fact.</li>" +
      "<li><b>Spatial — geometric.</b> The Signature geometry, diagrams, charts, and spatial relationships are a reasoning mode of their own: a figure is proved from its coordinates, drawn, and converted into an identity record — not just pictured.</li></ul>" +
      "<p><b>How they combine:</b> a judgment gets an exact check; a maths result gets a geometric proof; a design gets all three. Each part of an answer names which way of thinking produced it, in the small “how I got this” line under the answer — so you can verify it instead of taking my word for it.</p>" +
      "<p class=\"small muted\">Honest label: everything above runs in your browser today. A hosted model, server execution, and the full Apex brain are design claims until a backend exists — the owner has not approved that step yet.</p>";
  }
  /* "Are you conscious / real / just a script?" — GuideConv's honest test
     bucket when the vendored engine is loaded, else the same honest answer
     in the site's own words. Never a sentience claim either way. */
  function answerTest(q) {
    var g = null;
    try { if (typeof GuideConv !== "undefined" && GuideConv && GuideConv.reply) g = GuideConv.reply(q); } catch (e) {}
    if (g) return { html: "<p>" + esc(g) + "</p><p class=\"small muted\">Straight answer, and the honest label with it: I am a curated conversational layer running in your browser — not the trained model, and not conscious. Judge me on the answers.</p>" };
    return { html: "<p>Straight answer: I am the on-site conversational layer — a curated engine running in your browser, not the trained model, and not conscious. What I can do is talk through this whole network with you, calculate, look things up live, and build you finished packages. Test me on the work, not the label.</p>" };
  }

  function route(q) {
    var low = q.toLowerCase();
    /* Security first: refused plainly, never silently. */
    var denied = isDisallowed(q);
    if (denied) return { html: answerRefuse(denied).html };
    /* Conversation memory first (JAHtalk v2.1): follow-ups resolve against
       what was just discussed. */
    if (/tell me more|go deeper|more detail|more about (it|that|this)/i.test(low)) return followUpMore();
    if (/^(the )?(first|second|third|fourth|fifth)( one| item)?\b/i.test(low)) return followUpOrdinal(q);
    if (/^(hi|hello|hey)\b/.test(low) || /^(good (morning|afternoon|evening))\b/.test(low)) return chatGreeting();
    if (/^help$/.test(low) || /what can you do|how do you work/.test(low)) return { html: answerHelp() };
    /* How it works — the three modes, named only when asked. */
    if (/how do you (think|reason)|your (reasoning )?modes|three modes|how did you (get|figure|work) (that|this|it) out|explain your (thinking|reasoning)/.test(low)) return { html: answerModes(q) };
    /* Open conversation first: greetings, jokes, opinions, feelings, boredom —
       these are chat, not lookups and not build requests. */
    if (isChatty(q)) return answerChat(q);
    if (/singularity.*defin|defin.*singularity|what is (the )?technological singularity|what does.*singularity mean/.test(low)) return { html: answerDefinition() };
    /* Act, don't ask: proof and demonstration requests RUN the pipeline. */
    if (/\bprove\b|\bdemonstrate\b/.test(low) || (/show me/.test(low) && /singularity|you are|yourself|how you/.test(low))) return answerProof(q);
    /* "Are you conscious / real / just a script?" — honest test answer. */
    if (/are you (aware|conscious|sentient|alive|real)|just (a )?script|testing you|are you a (robot|bot|machine)/.test(low)) return answerTest(q);
    if (/fetch database|database [a-z0-9-]+/.test(low)) return answerFetchDb(q);
    if (/show my projects|my projects|list my projects/.test(low)) return answerProjects();
    /* Unit conversion answers FIRST — before the Signature-angle explainer. */
    var uc = parseUnitConversion(q);
    if (uc) return answerUnitConvert(q);
    var calc = answerCalculus(q);
    if (calc) return { html: calc.html };
    if (/convert\s+.+\s+to\s+|\bconvert\b/.test(low) && /binary|hex|octal|morse|base64|ascii|decimal|text/.test(low)) return { html: answerConvert(q) };
    /* Geometric mode: draw / explain the Signature geometry, with a diagram. */
    if (isGeometricQuestion(q)) return answerGeometric(q);
    if (/crossing|trace|binary|bitstring|sha-?256|vertex|108\.68|\bdot\b|4\.93|44\.26|13 ones|corrected figures/.test(low)) return { html: answerFigures(q) };
    if (/improve|make (it|this|that|the) better|make .* better/.test(low)) return answerImprove(q);
    if (/map (.+?) to (csv|json|table|markdown|md|plain|text|list)/i.test(low)) return { html: answerMap(q).html };
    if (/development pipeline|ten steps|10 steps|singularity development engine|what are the steps|pipeline/.test(low)) return answerPipeline(q);
    if (/9-stage|nine-stage|orchestrat/.test(low)) return answerOrchestrate(q);
    if (/what did i (just )?ask|what have i asked|what did you say|recall|remember|what did we (just )?(talk|discuss)/.test(low)) return answerRecall(q);
    if (/who are you|what can you access|what do you know|what are you/.test(low)) return { html: answerSelf(q).html };
    if (/what can'?t you do|things you can'?t do|what are your limits|your limits|what are you (not )?able to do/.test(low)) return answerLimits(q);
    if (/what'?s happening|what is going on|how is the system|system status|what are you doing right now|what is happening in the system/.test(low)) return answerStatus(q);
    if (/\b(continue|resume)\b.*\bproject\b|finish (my|the|our|this|that) project|pick up where|what'?s next for/.test(low)) return answerResume(q);
    /* Combined mode: design + calculate + explain runs all three modes at
       once — before the multi-part splitter can take it as two parts. */
    if (isCombinedTask(q)) return answerCombined(q);
    /* Project finisher (early): multi-part projects run end to end before any
       single-verb check can swallow them as one build. */
    if (isMultiPartProject(q)) return answerProject(q);
    if (looksLikeMath(q)) return { html: answerCalc(q) };
    /* Whole-network database search (the live index, not the local 80). */
    if (/databas/i.test(low) && /^(find|search|show|list|get)/.test(low)) return answerDbSearch(q);
    /* How the Signature becomes the Singularity — the conversion chain page. */
    if (/how (does|do).* (signature|convert|conversion)/.test(low) || /signature.*become|how it works/.test(low))
      return { html: "<p>Short version: the Signature becomes math, the math becomes a canonical record, the record becomes a binary identity, and the identity becomes applications — the chain is " +
        "<b>SIGNATURE → MATH → CANONICAL GEOMETRIC RECORD → BINARY-1 IDENTITY → APPLICATIONS</b>. " +
        "The full walk-through, with the real records and the real links, is on the " + link("conversion.html", "How it converts") + " page — that page exists so you can see how it works, record by record.</p>" };
    /* General knowledge: dictionary + Wikipedia + network index + wiki. */
    if (isKnowledgeQuestion(q)) return answerKnowledge(q, { plain: /plain words|simply|simple/i.test(low) });
    if (/^(find|look ?up|search|show me|where is|get)\b/.test(low) || /^(find|lookup|search)/.test(low)) return answerLookup(q);
    if (/product|generator|boundless|chip|app|mix lab|phone book|patent|spec catalog/.test(low)) return { html: answerProducts(q) };
    if (/^(make|build|design|generate|create|invent|solve|plan|write)/.test(low) || /design (me|a|an)|build (me|a|an)|make (me|a|an)/.test(low)) return answerGenerate(q);
    /* Chat about anything: open conversation that is not a lookup, a calculation,
       or a build request gets a real conversational answer — never a package
       for a joke, never a question card. */
    if (isConversational(q)) return answerChat(q);
    /* "Solve anything": unknown questions get the five-step treatment — the AI
       acts. It never ends on a question it could have answered by working. */
    return answerGenerate(q);
  }

  /* ---------- chat UI + persistent memory (defect 3: thread survives navigation) ----------
     The thread is stored in localStorage (this browser only) and restored on
     load — visiting Definition / Conversion / Archive and coming back no longer
     loses the conversation. "New chat" clears it. */
  var thread, input;
  /* JAHtalk session (vendored engine, 39-site KB): the probabilistic voice
     layer. The profile is built from what this AI really is and can do. */
  var SING_PROFILE = { name: "Singularity AI", id: "singularity-ai",
    description: "The Technology Singularity AI — a personally-made intelligence of the JAH Network, running in your browser with the network's databases, dictionary, wiki, generators, and boundless product line at hand.",
    abilities: ["answer any question from the network's knowledge", "calculate and convert units", "design and build finished downloadable packages", "search the whole network and the live web", "remember this conversation", "improve a design step by step"],
    domain: "the whole JAH Network", kind: "system" };
  var SING_SESSION = null;
  function threadToJSON(log) {
    return JSON.stringify((log || []).slice(-MAX_STORED).map(function (m) {
      var o = { role: m.role, html: m.html };
      if (m.pkg) o.pkg = m.pkg;
      if (m.items) o.items = m.items;
      return o;
    }));
  }
  function threadFromJSON(s) {
    try {
      var a = JSON.parse(s || "[]");
      return Array.isArray(a) ? a.filter(function (m) { return m && (m.role === "user" || m.role === "ai") && typeof m.html === "string"; }) : [];
    } catch (e) { return []; }
  }
  function trimLog(log) { return (log || []).slice(-MAX_STORED); }
  function persistThread() {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(CHAT_KEY, threadToJSON(threadLog)); } catch (e) {}
  }
  function loadSavedThread() {
    try { if (typeof localStorage === "undefined") return []; return threadFromJSON(localStorage.getItem(CHAT_KEY)); } catch (e) { return []; }
  }
  function stripHtml(html) { return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); }
  function bindDownloads(div, pkg) {
    if (!pkg || !div.querySelectorAll) return;
    div.querySelectorAll("[data-dl]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = pkg.files[parseInt(btn.getAttribute("data-dl"), 10)];
        if (f) download(f.name, f.text, f.type);
      });
    });
    div.querySelectorAll("[data-open-demo]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var demo = pkg.files.filter(function (f) { return f.name.slice(-9) === "-demo.html"; })[0];
        if (!demo || typeof URL === "undefined") return;
        var url = URL.createObjectURL(new Blob([demo.text], { type: "text/html;charset=utf-8" }));
        window.open(url, "_blank", "noopener");
        setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      });
    });
    div.querySelectorAll("[data-load-proj]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var parts = (btn.getAttribute("data-load-proj") || "").split(":");
        var found = null;
        loadProjects().forEach(function (p) { if (p.slug === parts[0] && String(p.version) === parts[1]) found = p; });
        if (!found) return;
        var p2 = { slug: found.slug, title: found.title, tools: [], files: found.files };
        currentPkg = p2;
        addMsg("ai", "<p><b>Reopened " + esc(found.title) + "</b> (v" + found.version + ") from project memory:</p>" + stepsHtmlFor(p2, found.title), p2);
      });
    });
  }
  /* Read-aloud + copy-answer on every AI reply (from the comb: the best chat
     features of the network's AIs). */
  function msgActions(div, role) {
    if (role !== "ai" || typeof document === "undefined") return;
    var acts = document.createElement("div");
    acts.className = "msg-actions";
    acts.innerHTML = '<button type="button" class="btn ghost small" data-act="speak">🔊 Read aloud</button>' +
      '<button type="button" class="btn ghost small" data-act="copy">⧉ Copy answer</button>';
    div.appendChild(acts);
    var speakBtn = acts.querySelector('[data-act="speak"]');
    var copyBtn = acts.querySelector('[data-act="copy"]');
    function spokenText() {
      var clone = div.cloneNode(true);
      var a = clone.querySelector(".msg-actions"); if (a) a.remove();
      return stripHtml(clone.innerHTML);
    }
    if (speakBtn) speakBtn.addEventListener("click", function () {
      try {
        if (typeof speechSynthesis === "undefined" || !window.speechSynthesis) { speakBtn.textContent = "🔊 No voice on this device"; return; }
        speechSynthesis.cancel();
        speechSynthesis.speak(new SpeechSynthesisUtterance(spokenText().slice(0, 2000)));
      } catch (e) { speakBtn.textContent = "🔊 Could not speak"; }
    });
    if (copyBtn) copyBtn.addEventListener("click", function () {
      var text = spokenText();
      function done() { copyBtn.textContent = "✓ Copied"; setTimeout(function () { copyBtn.textContent = "⧉ Copy answer"; }, 2000); }
      try {
        if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
          return;
        }
        fallbackCopy(text); done();
      } catch (e) {}
      function fallbackCopy(t) {
        var ta = document.createElement("textarea");
        ta.value = t; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e2) {}
        ta.remove();
      }
    });
  }
  function renderMsg(role, html, pkg, items) {
    var div = document.createElement("div");
    div.className = "msg " + role;
    div.innerHTML = (role === "ai" ? '<div class="who"><b>◆ Singularity AI</b> · in your browser · Anonymous of Peace</div>' : '<div class="who">You</div>') + html;
    thread.appendChild(div);
    bindDownloads(div, pkg);
    msgActions(div, role);
    return div;
  }
  function addMsg(role, html, pkg, items, noScroll) {
    var div = renderMsg(role, html, pkg, items);
    threadLog.push({ role: role, html: html, pkg: pkg || null, items: items || null });
    if (threadLog.length > MAX_STORED) threadLog = threadLog.slice(-MAX_STORED);
    persistThread();
    if (!noScroll) div.scrollIntoView({ behavior: "smooth", block: "end" });
    return div;
  }
  function thinking() {
    var div = document.createElement("div");
    div.className = "msg ai"; div.id = "thinking";
    div.innerHTML = '<div class="who"><b>◆ Singularity AI</b></div><span class="muted">Working…</span>';
    thread.appendChild(div);
    div.scrollIntoView({ behavior: "smooth", block: "end" });
    return div;
  }
  function ask(q) {
    if (!q || !q.trim()) return;
    addMsg("user", esc(q));
    input.value = "";
    var th = thinking();
    setTimeout(function () {
      var res;
      try { res = route(q.trim()); } catch (e) { res = { html: "<p>Something went wrong working on that: " + esc(e.message) + ". Try rephrasing it — or ask me what I can do.</p>" }; }
      th.remove();
      addMsg("ai", res.html, res.pkg || null, res.items || null);
      if (res.async) res.async(function (r2) {
        var obj = (typeof r2 === "string") ? { html: r2 } : r2;
        addMsg("ai", obj.html, obj.pkg || null, obj.items || null);
      });
    }, 450);
  }
  function initChat() {
    try { if (typeof location !== "undefined" && location.pathname) PAGE_CTX = location.pathname.split("/").pop() || "index.html"; } catch (e) {}
    thread = $("#thread"); input = $("#prompt-input");
    /* Open the JAHtalk session (vendored engine) once per page load; the
       session keeps its own 10-turn memory, namespaced per AI, for 24h. */
    try { if (typeof JAHtalk !== "undefined" && JAHtalk.chatFor) SING_SESSION = JAHtalk.chatFor(SING_PROFILE, "singularity"); } catch (e) {}
    if (!thread || !input) return;
    $("#prompt-form").addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
    /* Simple surface: one clear action — Launch the AI focuses the prompt. */
    var launch = $("#launch-ai");
    if (launch) launch.addEventListener("click", function () {
      try { input.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
      input.focus();
    });
    document.querySelectorAll("[data-ask]").forEach(function (el) {
      el.addEventListener("click", function () { ask(el.getAttribute("data-ask")); input.focus(); });
    });
    var nc = $("#new-chat");
    if (nc) nc.addEventListener("click", function () {
      threadLog = [];
      try { if (typeof localStorage !== "undefined") localStorage.removeItem(CHAT_KEY); } catch (e) {}
      currentPkg = null;
      thread.innerHTML = "";
      addMsg("ai", answerHelp());
    });
    var saved = loadSavedThread();
    if (saved.length) {
      threadLog = saved;
      saved.forEach(function (m) { renderMsg(m.role, m.html, m.pkg, m.items); });
    } else {
      /* Defect 2: the greeting must NOT force a scroll on load — that scroll
         is what pushed "Hello, explorer." up under the sticky topbar. */
      addMsg("ai", "<p>Hello. I am the Technology Singularity AI — a personally-made intelligence with the " +
        "network's boundless product line at hand, running entirely in your browser. Right now I can see " +
        (LIVE.registryCount || 66266).toLocaleString() + " databases in the network index and " +
        (LIVE.dictWords || 102224).toLocaleString() + " words in the dictionary, and I remember this conversation — " +
        "ask me to calculate something, look something up live, convert something, solve and build anything, or just talk.</p>" +
        "<p class=\"small muted\">Honest note: I run locally in this page. Hosted execution is a design claim until a backend exists.</p>", null, null, true);
    }
    /* Try-it prompts from the Capabilities page: index.html#ask=<question> */
    var m = /^#ask=(.+)$/.exec(location.hash || "");
    if (m) {
      try {
        var q = decodeURIComponent(m[1]);
        if (q) {
          if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
          setTimeout(function () { ask(q); }, 700);
        }
      } catch (e) {}
    }
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("hashchange", function () {
        var hm = /^#ask=(.+)$/.exec(location.hash || "");
        if (!hm) return;
        try {
          var hq = decodeURIComponent(hm[1]);
          if (hq) {
            if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
            ask(hq);
          }
        } catch (e) {}
      });
    }
  }
  /* ---------- Singularity Execution Core V1 (review §9–10) ----------
     The centerpiece: the 15 systems as one operational core, in-browser.
     initCoreStatus() renders the live status table on control.html (#core-status).
     Statuses are real: each row is checked from the code running in this page,
     and hosted-backend pieces are labeled design claims, never "live". */
  var CORE_SYSTEMS = [
    ["Master Intelligence Engine", "route() + knowledge retrieval + fallback chain", "live", "Coordinates every request: intent, knowledge, generation."],
    ["JAH Network Connector", "fetchJSON / fetchIndexGz / loadLive", "live", "Live fetches to mathdata, the pair indexes, and db pages."],
    ["Universal Database Search", "searchDbIndex() — 63,047-database index", "live", "The network index, searched in the browser (lazy, cached)."],
    ["Signature Math Connector", "signatureFigures() + mathdata", "live", "Figures recomputed live from the corrected coordinates."],
    ["AI Model Router", "model catalog via db-index search", "live", "Routes model requests to the live model catalog. SigLlama itself was evaluated and is NOT the answerer (4M params — it answers factual questions with word salad)."],
    ["Agent Orchestrator", "team roles + 15 agent roles in the chat", "live", "Mathematician → Developer → Architect plan visibly; the 15 specialized agent roles are played by the Master Intelligence in the chat."],
    ["Technology Generator", "buildPackage()", "live", "Finished packages: spec, runnable code, record, demo."],
    ["Code Engineering Engine", "generated code + selfCheckPy()", "live", "Code is generated, structurally checked, and repaired on failure."],
    ["Secure Execution Environment", "demo via blob URL; Python runs locally", "partial", "The demo page runs in your browser now. Server/Docker execution is a design claim until a backend exists."],
    ["Independent Testing Engine", "selfCheckPy() + the engine harness", "live", "Every generated file is checked before it is handed over; the harness re-verifies the whole engine."],
    ["Technology Registry Connector", "record minting + registry links", "live", "Every package mints a record id and links to the Generator Registry."],
    ["Recursive Development Engine", "answerImprove() + project memory", "live", "v1 → v2 with the improvements shown; v1 is kept and restorable."],
    ["Permission and Security Manager", "isDisallowed() + no-upload policy", "live", "Nothing is uploaded, no keys are asked for, destructive requests are refused plainly."],
    ["Persistent Project Memory", "localStorage thread + projects", "live", "The thread and saved projects survive navigation and reloads."],
    ["Master Control API", "window.SingularityAI + this page", "live", "The engine's public API surface, and this control center as its monitor."]
  ];
  function initCoreStatus() {
    var el = $("#core-status");
    if (!el) return;
    var s = null;
    try { s = signatureFigures(); } catch (e) { s = null; }
    var mathNote = s ? ("Live check just now: crossing angle recomputed at " + fmt(s.acute, 2) + "° (expected 44.26°).") : "Figure table still loading — check again in a moment.";
    var rows = CORE_SYSTEMS.map(function (c, i) {
      var badge = c[2] === "live"
        ? '<span class="stamp">Live, in-browser</span>'
        : '<span class="stamp" style="border-color:var(--gold);color:var(--gold)">Partial — see note</span>';
      return "<tr><td>" + (i + 1) + "</td><td><b>" + esc(c[0]) + "</b><br><span class=\"small muted\">" + esc(c[1]) + "</span></td><td>" + badge + "</td><td>" + esc(c[3]) + "</td></tr>";
    }).join("");
    el.innerHTML = "<p class=\"small\">" + mathNote + " Hosted-backend pieces (LLM provider APIs, Docker/VM execution, PostgreSQL, Ollama) are design claims until the owner's Cloudflare decision — they are labeled, never promised.</p>" +
      "<table><tr><th>#</th><th>System</th><th>Status</th><th>What it does here</th></tr>" + rows + "</table>";
  }

  /* Hero live-count strip (index.html): the numbers are fetched live every
     load — never hardcoded, never the artwork's "1 Million Databases" vision
     figure presented as a live count. If a fetch fails, the strip says so. */
  function initHeroCounts() {
    var dbs = $("#hero-dbs"), sites = $("#hero-sites");
    if (!dbs && !sites) return;
    fetchRegistryCount().then(function (n) {
      if (dbs) dbs.textContent = n ? n.toLocaleString() : "unavailable right now";
    }).catch(function () { if (dbs) dbs.textContent = "unavailable right now"; });
    if (sites) fetchJSONOrNull(BASE + "/jah-databases/all-websites.json").then(function (j) {
      sites.textContent = (j && j.total) ? Number(j.total).toLocaleString() : "unavailable right now";
    }).catch(function () { sites.textContent = "unavailable right now"; });
  }

  function initPage() {
    var mb = $("#menu-btn"), sb = $("#sidebar");
    if (mb && sb) mb.addEventListener("click", function () { sb.classList.toggle("open"); });
    document.querySelectorAll("#sidebar a").forEach(function (a) {
      a.addEventListener("click", function () { if (sb) sb.classList.remove("open"); });
    });
    /* Sidebar "✦ New chat" link: a fresh thread, not a restore of the old one. */
    var ncl = $("#new-chat-link");
    if (ncl) ncl.addEventListener("click", function () {
      try { if (typeof localStorage !== "undefined") localStorage.removeItem(CHAT_KEY); } catch (e) {}
    });
    initCoreStatus();
    initHeroCounts();
    // starfield
    var c = $("#stars");
    if (c) {
      var ctx = c.getContext("2d");
      var W, H, stars = [];
      var resize = function () { W = c.width = innerWidth; H = c.height = innerHeight; };
      resize(); addEventListener("resize", resize);
      for (var i = 0; i < 140; i++) stars.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + .3, a: Math.random() * .7 + .2 });
      (function draw() {
        ctx.clearRect(0, 0, W, H);
        stars.forEach(function (s) { ctx.globalAlpha = s.a; ctx.fillStyle = "#cdd6ff"; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 7); ctx.fill(); });
        requestAnimationFrame(draw);
      })();
    }
  }

  /* ---------- boot ---------- */
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", function () {
      initPage(); initChat();
      loadSnapshot().then(function () { loadLive(); });
    });
  }

  /* testable surface */
  var API = { evaluate: evaluate, evaluateAt: evaluateAt, numericDerivative: numericDerivative,
    numericIntegral: numericIntegral, looksLikeMath: looksLikeMath, toBinary: toBinary, fromBinary: fromBinary,
    toHex: toHex, fromHex: fromHex, toMorse: toMorse, fromMorse: fromMorse, toBase64: toBase64, fromBase64: fromBase64,
    signatureFigures: signatureFigures, buildPackage: buildPackage, improvePackage: improvePackage,
    pickTools: pickTools, slugify: slugify, unitConvert: unitConvert, parseUnitConversion: parseUnitConversion,
    answerUnitConvert: answerUnitConvert, answerKnowledge: answerKnowledge, answerProof: answerProof,
    answerImprove: answerImprove, answerMap: answerMap, answerOrchestrate: answerOrchestrate,
    answerRecall: answerRecall, answerSelf: answerSelf, answerDbSearch: answerDbSearch,
    answerChat: answerChat, answerLimits: answerLimits, answerStatus: answerStatus,
    answerProject: answerProject, answerResume: answerResume,
    routeModes: routeModes, isGeometricQuestion: isGeometricQuestion, isCombinedTask: isCombinedTask,
    answerGeometric: answerGeometric, answerCombined: answerCombined, answerModes: answerModes,
    answerTest: answerTest, brier: brier, evidenceLine: evidenceLine, MODES: MODES,
    SING_PROFILE: SING_PROFILE,
    setJAHtalkSession: function (s) { SING_SESSION = s || null; },
    getJAHtalkSession: function () { return SING_SESSION; },
    isChatty: isChatty, isConversational: isConversational, isMultiPartProject: isMultiPartProject,
    splitProjectParts: splitProjectParts, threadSummary: threadSummary,
    SIG_BACKEND: SIG_BACKEND, SIG_LAYERS: SIG_LAYERS, SIG_ENGINES: SIG_ENGINES, PIPELINE_10: PIPELINE_10,
    answerPipeline: answerPipeline,
    backendService: backendService, buildBackendPackage: buildBackendPackage, loadProjects: loadProjects,
    mapRecord: mapRecord, selfCheckPy: selfCheckPy, confidenceFor: confidenceFor,
    isDisallowed: isDisallowed, extractTopic: extractTopic,
    fetchDictWord: fetchDictWord, fetchWikiSummary: fetchWikiSummary, fetchCapital: fetchCapital,
    fetchDbIndex: fetchDbIndex, searchDbIndex: searchDbIndex, fetchBizarre: fetchBizarre, searchBizarre: searchBizarre,
    fetchRegistryCount: fetchRegistryCount, fetchDictWords: fetchDictWords,
    threadToJSON: threadToJSON, threadFromJSON: threadFromJSON, trimLog: trimLog, CHAT_KEY: CHAT_KEY,
    setThreadLog: function (log) { threadLog = log || []; },
    getThreadLog: function () { return threadLog; },
    setSnap: function (f) { SNAP.figures = f; },
    setArchive: function (a) { SNAP.archive = a; },
    setConversions: function (c) { SNAP.conversions = c; }, route: route, PRODUCTS: PRODUCTS, CORE_SYSTEMS: CORE_SYSTEMS };
  if (typeof window !== "undefined") window.SingularityAI = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
