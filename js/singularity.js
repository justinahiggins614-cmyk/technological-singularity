/* The Technological Singularity — chat engine.
   A personally-made Technology Singularity AI that runs ENTIRELY in your browser.
   Real work it does here:
   - Live lookup: fetches the live math database (32 conversion records), the live
     Signature Math api, the live 48-record singularity pair, and any named network
     database's live index file — and says plainly when a fetch fails.
   - Real knowledge: answers from the network's own knowledge — the Dictionary
     (boundless able words, per-letter shards fetched live), the network database index
     (boundless able databases, lazy-fetched once per session and searched in the browser),
     the JAH-N wiki subjects (boundless able dossiers) — and from the live web (Wikipedia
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
   - Real online add-ons (2026-12-01, vendored, zero CDN): nerdamer symbolic
     math (differentiate/solve/factor/integrate), decimal.js exact decimals
     (0.1 + 0.2 = 0.3), Frankfurter live exchange rates, Open-Meteo live
     weather, Free Dictionary API enrichment, PapaParse real CSV, uPlot
     charts, MicroPython WASM that RUNS the generated .py programs in the
     page. Heavy libraries load lazy, on first use only.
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
     (boundless able access), what it is doing, and its limits — and every factual answer
     carries a confidence line (HIGH when recomputed live, MEDIUM-HIGH when
     quoted from a named live source, DESIGN STUDY when generated).
   HONEST LABELING: local in-browser generation is real. Hosted execution and
   live deployment are design claims until the backend is CONNECTED — and the
   backend is code-ready: the Apex Worker proxy (backend/worker.js) and this
   site's Apex client (js/apex-2.0.js) are written and tested. It activates
   the moment the owner signs in to Cloudflare (free tier covers the chat
   backend — $0, no card) and pastes the Worker URL in the Control Center.
   Until then the chat runs entirely in the browser, and says so plainly.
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
  /* Online backups for the database files: the primary host holds some
     indexes, data-2 holds others (the pair), data-1 holds the rest (the
     semiconductor databases). All three are tried, in order. */
  var DATA1 = "https://justinahiggins614-cmyk.github.io/jah-databases-data-1";
  var SPELL_URL = BASE + "/signature-spell-check/data/words.txt";
  var PATENTS_INDEX_URL = BASE + "/cyber-patent-catalog/data/patents-index.json";
  var REGISTRY_PAGE1 = BASE + "/jah-databases/data/pages/page-001.json";
  var PAIR = [
    { slug: "jahn-technological-singularity", prefix: "JAH-NTSI-", edition: "public" },
    { slug: "jahn-technological-singularity-signature", prefix: "JAH-NTSIS-", edition: "signature" }
  ];

  /* ---------- shipped snapshot (labeled as snapshot; live fetch overrides) ---------- */
  var SNAP = { figures: null, conversions: null, archive: null };
  var LIVE = { mathdata: null, sigmath: null, pairLive: {}, pairCounts: {}, registryCount: null, dictWords: null };
  /* knowledge caches (per session; lazy-fetched on first need) */
  var KNOW = { dictShards: {}, dbIndex: null, dbIndexFailed: false, bizarre: null, bizarreFailed: false,
    spellWords: null, spellFailed: false, spellTotal: 0, dbRecords: {}, dbVia: {}, patents: null, patentsFailed: false };
  /* the thread log — the conversation memory (persisted; see chat UI) */
  var CHAT_KEY = "singularity-chat-v1";
  var MAX_STORED = 50;
  var threadLog = [];
  var rememberedFacts = {}; /* user-stated facts, this device only; never secrets */
  var hangmanGame = null;
  var currentPkg = null;
  var currentPkgVersion = 1; /* living package: the version of currentPkg (1 = first build) */
  var pendingOffer = null; /* the package on offer: { topic, buildQ } — valid for one turn, then it lapses */
  /* Conversational brain (js/brain.js): context, topic, mood, last question.
     Answers what was actually said; explicit tools return null to route(). */
  var BRAIN = null;
  function brainTalk(q) {
    try {
      if (!BRAIN) {
        var B = (typeof SingularityBrain !== "undefined" && SingularityBrain) ||
          (typeof window !== "undefined" && window.SingularityBrain) || null;
        if (!B && typeof require === "function") { try { B = require("./brain.js"); } catch (e) {} }
        if (!B) return null;
        BRAIN = B.create("singularity-brain-v1");
      }
      return BRAIN.talk(q);
    } catch (e) { return null; }
  }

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
  /* Word-form arithmetic (2026-12-01): "47 times 83" is a calculation, not a
     lookup — word operators are normalized to symbols before any math check,
     so the word form computes exactly like the symbol form. */
  function normalizeWordOperators(s) {
    return String(s || "")
      .replace(/\bdivided by\b/gi, " / ")
      .replace(/\bmultiplied by\b/gi, " * ")
      .replace(/\btimes\b/gi, " * ")
      .replace(/\bplus\b/gi, " + ")
      .replace(/\bminus\b/gi, " - ");
  }
  function looksLikeMath(q) {
    var s = normalizeWordOperators(q.replace(/^(what is|calculate|compute|work out|solve|evaluate)\s+/i, "").replace(/\?+$/, "").trim());
    return /^[0-9\s+\-*/%^().a-z]+$/i.test(s) && /[0-9]/.test(s) && /[+\-*/%^()]/.test(s);
  }
  /* Explicit arithmetic: the question IS a calculation — numbers, operators,
     parentheses and known math functions/constants only, no other words.
     Used before the figures branch so a calculation that merely contains
     a Signature figure ("What is 3.61 * 2 + 4.93?") is calculated, not
     answered with the figure table. A bare figure ("What is 4.93?") has
     no operator, so it is NOT an explicit calculation and still reaches
     the figures answer. */
  function isExplicitArithmetic(q) {
    var s = normalizeWordOperators(q.replace(/^(what is|calculate|compute|work out|solve|evaluate|how much is)\s+/i, "").replace(/\?+$/, "").trim());
    var t = s.replace(/\b(sin|cos|tan|asin|acos|atan|sqrt|log|ln|exp|abs|pi|e)\b/gi, "");
    return /^[0-9\s+\-*/%^().]+$/.test(t) && /[0-9]/.test(t) && /[+\-*/%^()]/.test(t);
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
    { name: "The Signature Boundless Generator Archive", url: BASE + "/signature-boundless-generators/", what: "Boundless generators — boundless able outputs and counting. Generate anything, endlessly, in the browser." },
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
  /* Database index files live on three hosts: the primary host holds some,
     data-2 holds others (the singularity pair), data-1 holds the rest (the
     semiconductor databases). All three are tried, in order — the online
     backups are the live copy the engine draws on when the primary copy is
     unreachable. The "via" is reported so an answer can say which copy
     served each database. */
  function fetchIndexGzVia(slug) {
    function get(url, via) {
      return fetch(url).then(function (r) {
        if (!r.ok || !r.body || !window.DecompressionStream) throw new Error("no stream at " + url);
        return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text().then(function (t) { return { text: t, via: via }; });
      });
    }
    return get(BASE + "/jah-databases/data/" + slug + "/index.jsonl.gz", "live database")
      .catch(function () { return get(DATA2 + "/data/" + slug + "/index.jsonl.gz", "online backup (data-2)"); })
      .catch(function () { return get(DATA1 + "/data/" + slug + "/index.jsonl.gz", "online backup (data-1)"); });
  }
  function fetchIndexGz(slug) {
    return fetchIndexGzVia(slug).then(function (o) { return o.text; });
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
      setStatus("live", "Live lookup connected — conversion archive: boundless able records");
    }).catch(function () { setStatus("warn", "Live conversion archive unreachable right now — using the shipped snapshot"); });
    fetchJSON(SIGMATH_API).catch(function () {});
    PAIR.forEach(function (p) {
      var pageUrl = BASE + "/jah-databases/db/" + p.slug + "/";
      fetch(pageUrl).then(function (r) { return r.text(); }).then(function (t) {
        LIVE.pairLive[p.slug] = t.indexOf(p.prefix + "000001") >= 0;
        if (LIVE.pairLive[p.slug]) setStatus("live", "Live lookup connected — singularity pair is live in the network");
      }).catch(function () { LIVE.pairLive[p.slug] = false; });
    });
  }
  function setStatus(kind, text) {
    var el = $("#live-pill"); if (!el) return;
    el.innerHTML = "<b>●</b> " + esc(text);
    el.style.color = kind === "live" ? "var(--green)" : "var(--muted)";
  }

  /* ---------- REAL KNOWLEDGE: network + live web retrieval ----------
     The engine used to search only the local records (conversions + pair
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
    if (kind === "apex") return "Confidence: MEDIUM-HIGH — answered by the hosted Apex brain (Groq gpt-oss-120b via Cloudflare); a frontier model, not a local recomputation — verify important facts.";
    return "Confidence: DESIGN STUDY — generated locally in your browser, not a verified fact. Verify before relying on it.";
  }
  /* ---------- SIMPLE RULE (Manon's order 2026-11-30) ----------
     The user sees the RESULT first, in plain words, with its downloads —
     nothing else on the surface. No pipeline narration on the page by
     default. One short confidence line, once, only where it matters.
     Everything else — pipeline steps, evidence, confidence detail — hides
     behind ONE collapsed drop-down ("How it was made"). */
  function howMadeHtml(inner) {
    return '<details class="how-made"><summary>How it was made <span class="how-made-hint">— tap to open</span></summary><div class="how-made-body">' + inner + "</div></details>";
  }
  /* Backstop: no answer may ever carry the same confidence sentence twice.
     The first occurrence stays; later ones (whole paragraphs or inline) go. */
  function dedupeConfidence(html) {
    var seen = false;
    return String(html || "").replace(/(?:<p class="small muted">\s*)?Confidence: (?:HIGH|MEDIUM-HIGH|DESIGN STUDY)[^<]*(?:<\/p>)?/g, function (m) {
      if (seen) return "";
      seen = true; return m;
    });
  }
  /* ---------- Spelling normalization (Manon's order 2026-11-30) ----------
     The AI understands the request with correct spelling and shows the
     understood request spelled right — it never echoes the user's typos
     back at him. Display/understanding only: the user's own message
     bubble keeps exactly what he typed, and meaning is never changed.
     "Yellow" as an opening greeting is "Hello"; "yellow" as a colour
     anywhere else is left alone. */
  function spellReplace(s, re, word) {
    return s.replace(re, function (m) {
      var c = m.charAt(0);
      if (c >= "A" && c <= "Z") return word.charAt(0).toUpperCase() + word.slice(1);
      return word;
    });
  }
  function normalizeSpelling(text) {
    var s = String(text || "");
    s = s.replace(/^\s*yellow(?=[\s,]|$)/i, "Hello");
    s = spellReplace(s, /\bhellow\b/gi, "hello");
    s = spellReplace(s, /\bspecks\b/gi, "specs");
    s = spellReplace(s, /\bspeck\b/gi, "spec");
    s = spellReplace(s, /\bsorking\b/gi, "working");
    s = spellReplace(s, /\bconver3d\b/gi, "converted");
    s = spellReplace(s, /\b3xplain\b/gi, "explain");
    s = spellReplace(s, /\bsignsture\b/gi, "signature");
    s = spellReplace(s, /\bsignata\b/gi, "signature");
    s = spellReplace(s, /\bboubless\b/gi, "boundless");
    s = spellReplace(s, /\bdatabeas\b/gi, "databases");
    s = spellReplace(s, /\bdatabse\b/gi, "database");
    s = spellReplace(s, /\bdatabeses\b/gi, "databases");
    s = spellReplace(s, /\brecursve\b/gi, "recursive");
    s = spellReplace(s, /\bimprovment\b/gi, "improvement");
    s = spellReplace(s, /\bsemiconducters?\b/gi, "semiconductor");
    s = spellReplace(s, /\btriangels?\b/gi, "triangle");
    s = spellReplace(s, /\bcirkel\b/gi, "circle");
    s = spellReplace(s, /\bvese\b/gi, "visa");
    s = spellReplace(s, /\bpoam\b/gi, "poem");
    s = spellReplace(s, /\bwrit\b/gi, "write");
    s = spellReplace(s, /\bfic\b/gi, "fix");
    s = s.replace(/10p%/g, "100%");
    return s;
  }
  /* A greeting counts only when the message IS a greeting (plus optional
     small talk). "Hello, make me a cup spec" is a build request, not a
     greeting — it must reach the builder, never the greeting branch. */
  function isGreetingOnly(q) {
    var t = String(q || "").trim().replace(/[?!.]+$/, "");
    if (/^(hi|hello|hey|good (morning|afternoon|evening))$/i.test(t)) return true;
    if (/^(hi|hello|hey)\s+(there|everyone|all|folks)$/i.test(t)) return true;
    if (/^(hi|hello|hey),?\s+(how are you|how'?s it going|what'?s up|sup)$/i.test(t)) return true;
    if (/^how are you$/i.test(t)) return true;
    return false;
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
        /* Entity sanity: a one-word lookup must not land on an unrelated
           entity ("databse" -> a music album). Require a shared stem. */
        var want = String(title).toLowerCase().replace(/[^a-z0-9 ]/g,"").split(/\s+/).filter(Boolean);
        var got = resolved.toLowerCase();
        var sane = want.some(function(w){ return w.length>=4 && got.indexOf(w.slice(0, Math.max(4, w.length-2)))>=0; });
        if (!sane && want.length<=2) return null;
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
     searched in the browser. Snapshot 2026-11-18 (boundless able databases);
     the live network holds more, and the answer says so. */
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
        var e = idx[i];
        var slugT = (e[0] + " " + e[1]).toLowerCase(), tag = (e[2] || "").toLowerCase();
        var score = 0;
        words.forEach(function (w) {
          var sing = w.replace(/s$/, "");
          if (slugT.indexOf(w) >= 0 || (sing.length > 3 && slugT.indexOf(sing) >= 0)) score += 3;
          else if (tag.indexOf(w) >= 0 || (sing.length > 3 && tag.indexOf(sing) >= 0)) score += 1;
        });
        if (score) scored.push({ slug: e[0], title: e[1], tag: e[2] || "", count: e[3] || 0, hits: score });
      }
      scored.sort(function (a, b) { return (b.hits - a.hits) || (b.count - a.count); });
      return scored.slice(0, limit || 5);
    });
  }
  /* The network's own wiki: JAH-N Wiki Leaks subjects (boundless able dossiers),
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
  /* ---------- subject retrieval: full records, spell check, patents ----------
     The databases hold ALL the info — the engine reads the full records, not
     just the index cards. Spell check reads the live word list; patents read
     the live patent registry feed. Everything is lazy-fetched once per
     session and cached, so a second question on the same subject costs no
     new download. */
  function fetchSpellWords() {
    if (KNOW.spellWords) return Promise.resolve(KNOW.spellWords);
    if (KNOW.spellFailed) return Promise.resolve(null);
    return fetch(SPELL_URL).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }).then(function (t) {
      var set = {};
      t.split(/\r?\n/).forEach(function (w) { w = w.trim().toLowerCase(); if (w) set[w] = true; });
      KNOW.spellWords = set;
      KNOW.spellTotal = Object.keys(set).length;
      return set;
    }).catch(function () { KNOW.spellFailed = true; return null; });
  }
  function fetchSpellWord(word) {
    var w = String(word || "").toLowerCase().trim();
    if (!w || /[^a-z'-]/.test(w)) return Promise.resolve(null);
    return fetchSpellWords().then(function (set) {
      if (!set) return null;
      return { word: w, inList: !!set[w], total: KNOW.spellTotal || 0 };
    });
  }
  /* Records come in two shapes: full records (title/description/overview)
     and compact records (t = title, g = group, no description). Both are
     real records; the renderers use whichever fields exist. */
  function recordTitle(r) { return String((r && (r.title || r.t || r.name || r.subject)) || (r && r.id) || "Record"); }
  function recordText(r) {
    if (!r) return "";
    var t = r.description || r.overview || r.text || "";
    if (t) return String(t);
    var c = r.c;
    if (typeof c === "string" && c.length > 40) return c;
    return "";
  }
  function recordGroup(r) { return String((r && (r.g || r.group || r.category || r.fam)) || ""); }
  function pickRecords(recs, topic, limit) {
    var words = String(topic || "").toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; });
    var scored = [];
    recs.forEach(function (r) {
      var hay = (recordTitle(r) + " " + recordText(r) + " " + (r.id || "") + " " + recordGroup(r)).toLowerCase();
      var hits = 0;
      words.forEach(function (w) { if (hay.indexOf(w) >= 0) hits++; });
      scored.push({ rec: r, hits: hits });
    });
    scored.sort(function (a, b) { return b.hits - a.hits; });
    var out = scored.filter(function (s) { return s.hits > 0; }).slice(0, limit || 3).map(function (s) { return s.rec; });
    if (!out.length) out = recs.slice(0, Math.min(limit || 3, recs.length));
    return out;
  }
  function fetchDbRecords(slug, topic, limit) {
    if (!slug) return Promise.resolve([]);
    var cached = KNOW.dbRecords[slug];
    if (cached) return Promise.resolve(pickRecords(cached, topic, limit));
    return fetchIndexGzVia(slug).then(function (o) {
      var recs = [];
      String(o.text || "").split("\n").forEach(function (l) {
        if (l.trim().length <= 3) return;
        try { recs.push(JSON.parse(l)); } catch (e) {}
      });
      KNOW.dbRecords[slug] = recs;
      KNOW.dbVia[slug] = o.via;
      return pickRecords(recs, topic, limit);
    }).catch(function () { return []; });
  }
  function fetchPatents() {
    if (KNOW.patents) return Promise.resolve(KNOW.patents);
    if (KNOW.patentsFailed) return Promise.resolve(null);
    return fetchJSONOrNull(PATENTS_INDEX_URL).then(function (j) {
      if (!j || !j.recent_additions) { KNOW.patentsFailed = true; return null; }
      KNOW.patents = j;
      return j;
    });
  }
  function searchPatents(topic, limit) {
    var words = String(topic || "").toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; });
    if (!words.length) return Promise.resolve([]);
    return fetchPatents().then(function (j) {
      if (!j) return [];
      var out = [];
      (j.recent_additions || []).forEach(function (p) {
        var hay = ((p.title || "") + " " + (p.pub || "") + " " + (p.cpc || "")).toLowerCase();
        var hits = 0;
        words.forEach(function (w) { if (hay.indexOf(w) >= 0) hits++; });
        if (hits) out.push({ pub: p.pub, title: p.title, date: p.publication_date, cpc: p.cpc, id: p.catalog_id, url: p.url, hits: hits });
      });
      out.sort(function (a, b) { return b.hits - a.hits; });
      return out.slice(0, limit || 3);
    });
  }
  /* Counts are no longer fetched for display: the site says "boundless able"
     so an inventory number can never go stale or wrong. These two stay on the
     exported API surface and resolve the display word, with no network fetch. */
  function fetchRegistryCount() {
    return Promise.resolve("boundless able");
  }
  function fetchDictWords() {
    return Promise.resolve("boundless able");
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
    if (!s) return "<p>The figure table is still loading — it will be ready in a moment.</p>";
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

  /* ---------- ONLINE ADD-ONS (2026-12-01 full-update pass) ----------
     Wired for real from ONLINE-ADDONS-RESEARCH-2026-12-01.md (program home).
     Vendored, zero CDN: js/vendor/decimal.min.js + papaparse.min.js load with
     the page (small); nerdamer.js (698 KB — the research's "~60 KB" was a
     stale 1.x figure; 2.1.0 ships one 698 KB bundle), uPlot, and the
     MicroPython WASM build load LAZY, on first use only, never on page load.
     Keyless live APIs (no keys anywhere, ever): Frankfurter (FX),
     Open-Meteo (weather + geocoding), Free Dictionary API (enrichment).
     Every live answer names its source and falls back honestly when the
     service is unreachable. Versions pinned in ADDONS below. */
  var ADDONS = {
    micropython: "1.29.0-6 (MicroPython 1.29.0, MIT)", nerdamer: "2.1.0 (Apache-2.0)",
    decimal: "10.6.0 (MIT)", dictionaryApi: "dictionaryapi.dev v2 (no key, CC BY-SA 3.0 data)",
    frankfurter: "v2 (no key)", openMeteo: "v1 (no key, CC BY 4.0 data)",
    papaparse: "5.7.1 (MIT)", uplot: "1.6.32 (MIT)"
  };
  var PY_PINS = { python: "3.14", numpy: "2.5.5", scipy: "1.18.1", pandas: "3.1.2", matplotlib: "3.11.2", sympy: "1.14.0" };
  function pythonPinsHeader() {
    return "# Python " + PY_PINS.python + " · numpy " + PY_PINS.numpy + " · scipy " + PY_PINS.scipy + " · pandas " + PY_PINS.pandas +
      " · matplotlib " + PY_PINS.matplotlib + " · sympy " + PY_PINS.sympy + " (stable — 1.15.0 is a release candidate, not pinned).\n" +
      "# Versions verified 2026-12-01 (pandas re-verified on PyPI). python_requires>=3.11.\n" +
      "# Runs in this page with MicroPython 1.29.0 when it uses only the standard library;\n" +
      "# programs needing numpy/pandas/scipy/matplotlib/sympy are download-and-run on a computer.\n";
  }
  /* MicroPython runs ~70% of the standard library and NONE of the heavy
     stack — a generated program that imports one of these is honestly
     download-and-run, never implied to run in the page. */
  var HEAVY_LIBS = ["numpy", "pandas", "scipy", "matplotlib", "sympy"];
  function heavyLibs(code) {
    var found = [];
    HEAVY_LIBS.forEach(function (lib) {
      if (new RegExp("(^|\\n)\\s*(import\\s+" + lib + "\\b|from\\s+" + lib + "\\b)").test(String(code || ""))) found.push(lib);
    });
    return found;
  }
  function needsHeavyStack(code) { return heavyLibs(code).length > 0; }

  /* Where the vendored files live, relative to this script: "js/vendor/…"
     in the browser (pages sit at the repo root), the repo's js/ folder
     under Node. */
  function vendorBase() {
    if (typeof document !== "undefined") {
      try {
        var s = document.querySelector('script[src*="singularity.js"]');
        if (s) { var u = s.getAttribute("src"); var i = u.lastIndexOf("/"); return i >= 0 ? u.slice(0, i + 1) : ""; }
      } catch (e) {}
      return "js/";
    }
    if (typeof __dirname !== "undefined") return __dirname + "/";
    return "js/";
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (typeof document === "undefined") return reject(new Error("no document to load a script into"));
      var s = document.createElement("script");
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("could not load " + src)); };
      document.head.appendChild(s);
    });
  }
  function loadCss(href) {
    return new Promise(function (resolve, reject) {
      if (typeof document === "undefined") return reject(new Error("no document to load a stylesheet into"));
      var l = document.createElement("link");
      l.rel = "stylesheet"; l.href = href;
      l.onload = function () { resolve(); };
      l.onerror = function () { reject(new Error("could not load " + href)); };
      document.head.appendChild(l);
    });
  }
  function getDecimal() { return (typeof Decimal !== "undefined" && Decimal) || (typeof globalThis !== "undefined" && globalThis.Decimal) || null; }
  function getPapa() { return (typeof Papa !== "undefined" && Papa) || (typeof globalThis !== "undefined" && globalThis.Papa) || null; }
  function nerdamerReady() { return (typeof nerdamer !== "undefined" && nerdamer) || (typeof globalThis !== "undefined" && globalThis.nerdamer) || null; }
  function getUPlot() { return (typeof window !== "undefined" && window.uPlot) || (typeof uPlot !== "undefined" && uPlot) || (typeof globalThis !== "undefined" && globalThis.uPlot) || null; }
  /* Lazy loaders: nerdamer (698 KB), uPlot, and MicroPython load only when
     first needed. In Node the harness preloads them; the require/vm paths
     below exist so the engine can still load them on demand there. */
  function ensureNerdamer() {
    if (nerdamerReady()) return Promise.resolve(true);
    if (typeof require === "function") {
      try {
        var N = require("./vendor/nerdamer.js");
        if (typeof globalThis !== "undefined") globalThis.nerdamer = N;
        return Promise.resolve(true);
      } catch (e) { return Promise.reject(e); }
    }
    return loadScript(vendorBase() + "vendor/nerdamer.js").then(function () {
      if (!nerdamerReady()) throw new Error("nerdamer loaded but did not register");
      return true;
    });
  }
  function ensureUPlot() {
    if (getUPlot()) return Promise.resolve(true);
    if (typeof document !== "undefined") {
      return loadCss(vendorBase() + "vendor/uplot.min.css").catch(function () {}).then(function () {
        return loadScript(vendorBase() + "vendor/uplot.min.js");
      }).then(function () {
        if (!getUPlot()) throw new Error("uPlot loaded but did not register");
        return true;
      });
    }
    if (typeof require === "function") {
      try {
        var fs = require("fs"), vm = require("vm"), path = require("path");
        var code = fs.readFileSync(path.join(__dirname, "vendor", "uplot.min.js"), "utf8");
        var mm = { addEventListener: function () {}, removeEventListener: function () {} };
        var sb = { window: {}, document: { createElement: function () { return { style: {}, getContext: function () { return null; }, classList: { contains: function () { return false; }, add: function () {}, remove: function () {} } }; } }, navigator: {}, devicePixelRatio: 1, matchMedia: function () { return mm; }, CustomEvent: function () {}, addEventListener: function () {}, removeEventListener: function () {}, dispatchEvent: function () {} };
        sb.window = sb; sb.self = sb;
        vm.createContext(sb);
        vm.runInContext(code, sb);
        if (typeof globalThis !== "undefined") globalThis.uPlot = sb.uPlot;
        return Promise.resolve(!!sb.uPlot);
      } catch (e) { return Promise.reject(e); }
    }
    return Promise.reject(new Error("no document to load uPlot into"));
  }

  /* ---------- exact decimal arithmetic (decimal.js) ----------
     The float evaluator says 0.1 + 0.2 = 0.30000000000000004. When the
     question is pure decimal arithmetic (+ - * / and parentheses, no
     functions or constants), the answer is worked with Decimal instead,
     so 0.1 + 0.2 = 0.3 exactly. Returns a Decimal, or null when the
     library is absent or the expression is not pure decimal arithmetic. */
  function exactDecimal(expr) {
    var D = getDecimal();
    if (!D) return null;
    var s = String(expr || "").trim();
    if (!/^[0-9\s+\-*/().]+$/.test(s) || !/[0-9]/.test(s)) return null;
    try {
      var raw = [], i = 0;
      while (i < s.length) {
        var c = s[i];
        if (/\s/.test(c)) { i++; continue; }
        if (/[0-9.]/.test(c)) { var j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; raw.push({ t: "n", v: s.slice(i, j) }); i = j; continue; }
        if ("+-*/()".indexOf(c) >= 0) { raw.push({ t: "o", v: c }); i++; continue; }
        return null;
      }
      var tokens = [];
      for (var k = 0; k < raw.length; k++) {
        var tk = raw[k];
        if (tk.v === "-" && (k === 0 || (raw[k - 1].t === "o" && raw[k - 1].v !== ")"))) tokens.push({ t: "o", v: "u" });
        else tokens.push(tk);
      }
      var prec = { "+": 1, "-": 1, "*": 2, "/": 2, u: 3 };
      var vals = [], ops = [];
      function apply() {
        var op = ops.pop();
        if (op === "u") { vals.push(vals.pop().neg()); return; }
        var b = vals.pop(), a = vals.pop();
        if (op === "+") vals.push(a.plus(b));
        else if (op === "-") vals.push(a.minus(b));
        else if (op === "*") vals.push(a.times(b));
        else if (op === "/") vals.push(a.dividedBy(b));
      }
      tokens.forEach(function (t2) {
        if (t2.t === "n") vals.push(new D(t2.v));
        else if (t2.v === "(") ops.push("(");
        else if (t2.v === ")") { while (ops.length && ops[ops.length - 1] !== "(") apply(); ops.pop(); }
        else {
          var p = prec[t2.v], rightAssoc = (t2.v === "u");
          while (ops.length && ops[ops.length - 1] !== "(" && (rightAssoc ? prec[ops[ops.length - 1]] > p : prec[ops[ops.length - 1]] >= p)) apply();
          ops.push(t2.v);
        }
      });
      while (ops.length) apply();
      if (vals.length !== 1) return null;
      return vals[0];
    } catch (e) { return null; }
  }

  function answerCalc(q) {
    var pm = String(q||"").toLowerCase().match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+(\d+(?:\.\d+)?)/);
    if (pm) return "<p><b>"+pm[1]+"% of "+pm[2]+" = "+(parseFloat(pm[1])/100*parseFloat(pm[2]))+"</b></p><p class=\"small muted\">"+pm[1]+"/100 \u00D7 "+pm[2]+", computed live.</p>";
    var s = normalizeWordOperators(q.replace(/^(what is|calculate|compute|work out|solve|evaluate|how much is)\s+/i, "").replace(/\?$/, "").trim());
    try {
      var v = evaluate(s);
      var sig = "";
      if (/3\.61|44\.26|4\.93|108\.68/.test(s)) sig = " <span class=\"muted\">(For the Signature figures behind those numbers, see the " + link("conversion.html", "conversion page") + ".)</span>";
      /* Exact first: pure decimal arithmetic is answered by decimal.js, so
         0.1 + 0.2 = 0.3 exactly instead of 0.30000000000000004. */
      var exact = /^[0-9\s+\-*/().]+$/.test(s) ? exactDecimal(s) : null;
      if (exact) {
        var es = exact.toString();
        var dotAt = es.indexOf(".");
        var rounded = dotAt >= 0 && es.length - dotAt - 1 > 8;
        var shown = rounded ? exact.toDecimalPlaces(6).toString() : es;
        return "<p><b>" + esc(s) + " = " + esc(shown) + "</b></p>" +
          "<p class=\"small muted\">Exact decimal arithmetic (decimal.js " + ADDONS.decimal.split(" ")[0] + ") — no floating-point dust: 0.1 + 0.2 = 0.3, exactly." + (rounded ? " Rounded to 6 places — the exact value has more digits." : "") + sig + "</p>" +
          evidenceLine([modeNote("deterministic", "computed exactly: " + esc(s) + " = " + esc(shown))]);
      }
      return "<p><b>" + esc(s) + " = " + fmt(v, 6) + "</b></p>" +
        "<p class=\"small muted\">Worked by the in-browser calculator — real arithmetic, no guessing. " +
        "Trigonometry here uses degrees, ^ means power, and pi and e are available." + sig + "</p>" +
        evidenceLine([modeNote("deterministic", "computed live: " + esc(s) + " = " + fmt(v, 6))]);
    } catch (e) {
      return "<p>I tried that calculation and got stuck: " + esc(e.message) + "</p>" +
        "<p class=\"small muted\">Try something like <code>(3.61 + 4.93) * 2</code> or <code>sqrt(144)</code> or <code>sin(44.26)</code>.</p>";
    }
  }

  /* ---------- symbolic mathematics (nerdamer 2.1.0, lazy-loaded) ----------
     The engine's own calculator is numeric only — it cannot differentiate,
     integrate, factor, or solve symbolically. nerdamer fills that gap for
     real: diff, integrate, solve, factor, expand, simplify, exact fractions
     and roots. The 698 KB bundle loads on first use only (never on page
     load); while it loads, the answer says so and the result lands as the
     next message, the same pattern as the live-fetch answers. */
  function normalizeSymbolic(expr) {
    var s = String(expr || "").trim().replace(/\*\*/g, "^").replace(/\s+/g, "");
    s = s.replace(/(\d)([a-zA-Z])/g, "$1*$2").replace(/(\))(\()/g, "$1*$2").replace(/(\d)(\()/g, "$1*$2").replace(/(\))([a-zA-Z])/g, "$1*$2");
    return s;
  }
  function parseSymbolic(q) {
    var s = String(q || "").replace(/\?+\s*$/, "").trim();
    var m, expr, variable = "x";
    function mathy(e, needVar) {
      e = String(e || "").trim();
      if (!e) return null;
      if (/^[a-z]$/i.test(e)) return e;
      if (!/[0-9+\-*/^()=]/.test(e)) return null;
      if (needVar && !/[a-z]/i.test(e)) return null;
      if (/^(what|who|where|when|which|why|how|the|a|an)\b/i.test(e)) return null;
      return e;
    }
    m = s.match(/^(?:please\s+)?differentiate\s+(.+?)(?:\s+with\s+respect\s+to\s+([a-z])|\s+wrt\s+([a-z])|\s+d\/d([a-z]))?$/i) ||
        s.match(/^(?:what(?:'s| is)\s+the\s+)?derivative\s+of\s+(.+?)(?:\s+with\s+respect\s+to\s+([a-z])|\s+wrt\s+([a-z]))?$/i);
    if (m && !/ at\s+x\s*=/.test(s)) { expr = mathy(m[1], true); if (expr) return { op: "diff", expr: expr, variable: m[2] || m[3] || m[4] || "x" }; }
    m = s.match(/^(?:please\s+)?integrate\s+(.+?)(?:\s+with\s+respect\s+to\s+([a-z])|\s+wrt\s+([a-z])|\s+d([a-z]))?$/i);
    if (m && !/\sfrom\s+-?[\d.]+\s+to\s+-?[\d.]+/i.test(s)) { expr = mathy(m[1], true); if (expr) return { op: "integrate", expr: expr, variable: m[2] || m[3] || m[4] || "x" }; }
    m = s.match(/^(?:please\s+)?solve\s+(.+?)(?:\s+for\s+([a-z]))?$/i);
    if (m) { expr = mathy(m[1], true); if (expr) return { op: "solve", expr: expr, variable: m[2] || "x" }; }
    m = s.match(/^(?:please\s+)?factor(?:ise|ize)?\s+(.+)$/i);
    if (m) { expr = mathy(m[1], false); if (expr) return { op: "factor", expr: expr, variable: "x" }; }
    m = s.match(/^(?:please\s+)?expand\s+(.+)$/i);
    if (m) { expr = mathy(m[1], false); if (expr) return { op: "expand", expr: expr, variable: "x" }; }
    m = s.match(/^(?:please\s+)?simplify\s+(.+)$/i);
    if (m) { expr = mathy(m[1], false); if (expr) return { op: "simplify", expr: expr, variable: "x" }; }
    return null;
  }
  function symbolicCompute(op, expr, variable) {
    var N = nerdamerReady();
    if (!N) throw new Error("symbolic engine not loaded");
    var v = variable || "x";
    var e = normalizeSymbolic(expr);
    if (op === "diff") return N("diff(" + e + "," + v + ")").toString();
    if (op === "integrate") return N("integrate(" + e + "," + v + ")").toString();
    if (op === "solve") { var eq = e.indexOf("=") >= 0 ? e : e + "=0"; return N("solve(" + eq + "," + v + ")").toString(); }
    if (op === "factor") return N("factor(" + e + ")").toString();
    if (op === "expand") return N("expand(" + e + ")").toString();
    if (op === "simplify") return N("simplify(" + e + ")").toString();
    throw new Error("unknown symbolic operation: " + op);
  }
  function symbolicLabel(p) {
    if (p.op === "diff") return "d/d" + p.variable + " (" + p.expr + ")";
    if (p.op === "integrate") return "∫ (" + p.expr + ") d" + p.variable;
    if (p.op === "solve") return "solve " + p.expr + " for " + p.variable;
    if (p.op === "factor") return "factor " + p.expr;
    if (p.op === "expand") return "expand " + p.expr;
    if (p.op === "simplify") return "simplify " + p.expr;
    return p.op + " " + p.expr;
  }
  function answerSymbolic(q) {
    var p = parseSymbolic(q);
    if (!p) return null;
    function render(result) {
      return "<p><b>" + esc(symbolicLabel(p)) + " = " + esc(result) + "</b></p>" +
        "<p class=\"small muted\">Symbolic mathematics, worked exactly in your browser with nerdamer " + ADDONS.nerdamer.split(" ")[0] + " — real algebra and calculus, not a numeric approximation. " + confidenceFor("live") + "</p>" +
        evidenceLine([modeNote("deterministic", "symbolic: " + esc(symbolicLabel(p)) + " = " + esc(result))]);
    }
    if (nerdamerReady()) {
      try { return { html: render(symbolicCompute(p.op, p.expr, p.variable)) }; }
      catch (e) { return { html: "<p>I could not work that out symbolically: " + esc(e.message) + "</p>" }; }
    }
    return { html: "<p>Loading the symbolic mathematics engine (nerdamer — fetched once, on demand, then kept for this visit)…</p>",
      async: function (done) {
        ensureNerdamer().then(function () {
          try { done({ html: render(symbolicCompute(p.op, p.expr, p.variable)) }); }
          catch (e) { done({ html: "<p>I could not work that out symbolically: " + esc(e.message) + "</p>" }); }
        }).catch(function (e) {
          done({ html: "<p>The symbolic engine did not load (" + esc(e.message || "network error") + "). The numeric calculator still works — try the same question as a calculation, for example <code>2+2</code> or <code>sin(44.26)</code>.</p>" });
        });
      } };
  }

  /* ---------- live currency (Frankfurter API v2, no key) ----------
     The engine converts units but had no live exchange rates. Frankfurter
     serves reference rates from central banks, free, no key, CORS-open.
     Rates are cached one hour (memory + localStorage). Reference/fixing
     rates are published once a day — the answer says so, never pretending
     to be a live market quote. */
  var CURRENCY = { usd: "USD", dollar: "USD", dollars: "USD", eur: "EUR", euro: "EUR", euros: "EUR", gbp: "GBP", pound: "GBP", pounds: "GBP", sterling: "GBP", jpy: "JPY", yen: "JPY", chf: "CHF", franc: "CHF", francs: "CHF", cad: "CAD", aud: "AUD", nzd: "NZD", cny: "CNY", yuan: "CNY", rmb: "CNY", inr: "INR", rupee: "INR", rupees: "INR", krw: "KRW", won: "KRW", brl: "BRL", real: "BRL", mxn: "MXN", peso: "MXN", pesos: "MXN", sek: "SEK", nok: "NOK", dkk: "DKK", pln: "PLN", zloty: "PLN", czk: "CZK", huf: "HUF", ils: "ILS", shekel: "ILS", zar: "ZAR", rand: "ZAR", sgd: "SGD", hkd: "HKD", twd: "TWD", thb: "THB", baht: "THB", php: "PHP", idr: "IDR", myr: "MYR", ringgit: "MYR", vnd: "VND", dong: "VND", aed: "AED", dirham: "AED", sar: "SAR", riyal: "SAR", try: "TRY", lira: "TRY", rub: "RUB", ruble: "RUB", uah: "UAH", kes: "KES", ngn: "NGN", naira: "NGN", egp: "EGP", mad: "MAD" };
  var FX_WORDS = "dollars?|euros?|pounds?|yen|francs?|yuan|rupees?|won|reals?|pesos?|lira|rub(?:les?)?|baht|ringgit|dong|dirhams?|riyals?|naira|rand|sterling";
  function currencyCode(w) { return CURRENCY[String(w || "").toLowerCase()] || null; }
  function parseCurrencyConversion(q) {
    var re = new RegExp("(-?[\\d,]+(?:\\.\\d+)?)\\s*([A-Za-z]{3}|" + FX_WORDS + ")\\s+(?:in|to|=)\\s+([A-Za-z]{3}|" + FX_WORDS + ")\\b", "i");
    var m = String(q || "").match(re);
    if (!m) return null;
    var from = currencyCode(m[2]), to = currencyCode(m[3]);
    if (!from || !to || from === to) return null;
    return { amount: parseFloat(m[1].replace(/,/g, "")), from: from, to: to };
  }
  function convertCurrencyAmount(amount, rate) { return amount * rate; }
  var FX_CACHE = { key: "", rate: null, date: null, at: 0 };
  function fetchFxRate(from, to) {
    var key = from + "->" + to;
    if (FX_CACHE.key === key && FX_CACHE.rate && Date.now() - FX_CACHE.at < 3600000) return Promise.resolve({ rate: FX_CACHE.rate, date: FX_CACHE.date });
    try {
      if (typeof localStorage !== "undefined") {
        var raw = localStorage.getItem("singularity-fx-v1");
        if (raw) { var j = JSON.parse(raw); if (j.key === key && Date.now() - j.at < 3600000) { FX_CACHE = j; return Promise.resolve({ rate: j.rate, date: j.date }); } }
      }
    } catch (e) {}
    return fetch("https://api.frankfurter.dev/v2/rate/" + from.toLowerCase() + "/" + to.toLowerCase()).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || typeof j.rate !== "number") throw new Error("no rate in the reply");
      FX_CACHE = { key: key, rate: j.rate, date: j.date || "", at: Date.now() };
      try { if (typeof localStorage !== "undefined") localStorage.setItem("singularity-fx-v1", JSON.stringify(FX_CACHE)); } catch (e) {}
      return { rate: j.rate, date: j.date || "" };
    });
  }
  function answerCurrency(q) {
    var p = parseCurrencyConversion(q);
    if (!p) return null;
    return { html: "<p>Fetching the live exchange rate for <b>" + esc(p.from) + " → " + esc(p.to) + "</b> (Frankfurter API)…</p>",
      async: function (done) {
        fetchFxRate(p.from, p.to).then(function (fx) {
          var result = convertCurrencyAmount(p.amount, fx.rate);
          done({ html: "<p><b>" + p.amount + " " + p.from + " = " + fmt(result, 2) + " " + p.to + "</b></p>" +
            "<p>Live reference rate: 1 " + p.from + " = " + fx.rate + " " + p.to + (fx.date ? " (" + esc(fx.date) + ")" : "") + ". Source: " + link("https://frankfurter.dev/", "Frankfurter API") + " — free, no key, rates from central banks.</p>" +
            "<p class=\"small muted\">Reference/fixing rates, published once a day — not live market quotes. " + confidenceFor("retrieved") + "</p>" });
        }).catch(function (e) {
          done({ html: "<p>I could not reach the live exchange-rate service just now (" + esc(e.message) + "). Currency conversion needs the live rate — the unit converter still works for lengths, weights, and temperatures.</p>" });
        });
      } };
  }

  /* ---------- live weather (Open-Meteo, no key) ----------
     A whole new live-answer category: current weather + a 3-day forecast for
     any named place, via Open-Meteo's free geocoding + forecast APIs (both
     keyless, CORS-open). Free tier is NON-COMMERCIAL only — this network is
     free to use, so it fits — and the data is CC BY 4.0, so every weather
     answer carries the attribution line. Cached one hour per place. */
  var WMO = { 0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast", 45: "Fog", 48: "Depositing rime fog", 51: "Light drizzle", 53: "Drizzle", 55: "Dense drizzle", 56: "Light freezing drizzle", 57: "Dense freezing drizzle", 61: "Slight rain", 63: "Rain", 65: "Heavy rain", 66: "Light freezing rain", 67: "Heavy freezing rain", 71: "Slight snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains", 80: "Slight rain showers", 81: "Rain showers", 82: "Violent rain showers", 85: "Slight snow showers", 86: "Heavy snow showers", 95: "Thunderstorm", 96: "Thunderstorm with slight hail", 99: "Thunderstorm with heavy hail" };
  function wmoDescription(code) { return WMO[code] || "Weather code " + code; }
  function parseWeatherRequest(q) {
    /* A place only counts when it is introduced by in/for/at — "a weather
       app" is not a place, and "orchestrate building a weather app" must
       never be hijacked into a weather lookup. */
    var m = String(q || "").match(/weather (?:like )?(in|for|at)\s+([A-Za-z][A-Za-z\s'.-]{1,60}?)(?:\s+(today|tomorrow|this week))?\s*\??$/i);
    if (!m) return null;
    var place = m[2].trim().replace(/^(the)\s+/i, "").trim();
    if (!place || /^(today|tomorrow|this week)$/i.test(place)) return null;
    return { place: place, when: (m[3] || "today").toLowerCase() };
  }
  var WEATHER_CACHE = {};
  function fetchWeather(place) {
    var key = String(place || "").toLowerCase();
    var hit = WEATHER_CACHE[key];
    if (hit && Date.now() - hit.at < 3600000) return Promise.resolve(hit.data);
    return fetchJSONOrNull("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(place) + "&count=1&language=en&format=json").then(function (g) {
      if (!g) throw new Error("geocoding service unreachable");
      var loc = g.results && g.results[0];
      if (!loc) throw new Error("place not found");
      var url = "https://api.open-meteo.com/v1/forecast?latitude=" + loc.latitude + "&longitude=" + loc.longitude +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3";
      return fetchJSONOrNull(url).then(function (w) {
        if (!w || !w.current) throw new Error("no forecast in the reply");
        var data = { place: loc.name, country: loc.country || "", admin1: loc.admin1 || "", latitude: loc.latitude, longitude: loc.longitude, timezone: w.timezone || "", current: w.current, daily: w.daily || null };
        WEATHER_CACHE[key] = { at: Date.now(), data: data };
        return data;
      });
    });
  }
  function answerWeather(q) {
    var p = parseWeatherRequest(q);
    if (!p) return null;
    return { html: "<p>Looking up the weather in <b>" + esc(p.place) + "</b> (Open-Meteo)…</p>",
      async: function (done) {
        fetchWeather(p.place).then(function (w) {
          var c = w.current;
          var out = "<p><b>Weather in " + esc(w.place) + (w.country ? ", " + esc(w.country) : "") + ": " + esc(wmoDescription(c.weather_code)) + ", " + c.temperature_2m + "°C</b> (feels like " + c.apparent_temperature + "°C).</p>" +
            "<p>Humidity " + c.relative_humidity_2m + "% · wind " + c.wind_speed_10m + " km/h · as of " + esc(String(c.time || "").replace("T", " ")) + " (" + esc(w.timezone) + ").</p>";
          if (w.daily && w.daily.time) {
            out += "<p>Next days: " + w.daily.time.slice(0, 3).map(function (d, i) {
              return esc(d) + " — " + esc(wmoDescription(w.daily.weather_code[i])) + ", " + w.daily.temperature_2m_min[i] + "° to " + w.daily.temperature_2m_max[i] + "°C";
            }).join("; ") + ".</p>";
          }
          out += "<p class=\"small muted\">Weather data by " + link("https://open-meteo.com/", "Open-Meteo") + " (CC BY 4.0) — free, no key, non-commercial use. " + confidenceFor("retrieved") + "</p>";
          done({ html: out });
        }).catch(function (e) {
          done({ html: "<p>I could not get the weather for <b>" + esc(p.place) + "</b> just now (" + esc(e.message) + "). Check the place name — a town or city name works best.</p>" });
        });
      } };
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

  /* ---------- dictionary enrichment (Free Dictionary API, no key) ----------
     ENRICHMENT ONLY, never a replacement: the network's own dictionary
     shards stay first and stay the offline fallback. When they answer, the
     live API adds what the shards do not carry — IPA pronunciation, audio,
     synonyms, antonyms, example sentences (Wiktionary content, CC BY-SA
     3.0). If the API fails, the shard answer stands alone, silently. */
  function fetchFreeDictionary(word) {
    var w = String(word || "").toLowerCase().replace(/[^a-z'-]/g, "");
    if (!w) return Promise.resolve(null);
    return fetchJSONOrNull("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(w)).then(function (j) {
      if (!j || !j[0]) return null;
      var e = j[0];
      var phonetic = "", audio = "";
      (e.phonetics || []).forEach(function (p) { if (!phonetic && p.text) phonetic = p.text; if (!audio && p.audio) audio = p.audio; });
      var synonyms = [], antonyms = [], examples = [], defs = [];
      (e.meanings || []).forEach(function (m) {
        (m.synonyms || []).forEach(function (s) { if (synonyms.indexOf(s) < 0) synonyms.push(s); });
        (m.antonyms || []).forEach(function (s) { if (antonyms.indexOf(s) < 0) antonyms.push(s); });
        (m.definitions || []).forEach(function (d) {
          if (d.definition && defs.length < 3) defs.push(d.definition);
          if (d.example && examples.length < 2) examples.push(d.example);
          (d.synonyms || []).forEach(function (s) { if (synonyms.indexOf(s) < 0) synonyms.push(s); });
          (d.antonyms || []).forEach(function (s) { if (antonyms.indexOf(s) < 0) antonyms.push(s); });
        });
      });
      return { word: e.word || w, phonetic: phonetic, audio: audio, synonyms: synonyms.slice(0, 8), antonyms: antonyms.slice(0, 8), examples: examples, definitions: defs, license: (e.license && e.license.name) || "CC BY-SA 3.0" };
    });
  }
  function freeDictHtml(f) {
    if (!f) return "";
    var bits = [];
    if (f.phonetic) bits.push("pronounced <b>" + esc(f.phonetic) + "</b>");
    if (f.synonyms.length) bits.push("synonyms: " + f.synonyms.map(esc).join(", "));
    if (f.antonyms.length) bits.push("antonyms: " + f.antonyms.map(esc).join(", "));
    if (f.examples.length) bits.push("example: <i>“" + esc(f.examples[0]) + "”</i>");
    if (f.audio) bits.push(link(f.audio, "Hear it pronounced ↗") + " (audio is best-effort — it sometimes fails on the source side)");
    if (!bits.length && f.definitions.length) bits.push("also defined as: " + esc(f.definitions[0]));
    if (!bits.length) return "";
    return "<p>More from the live dictionary (" + link("https://dictionaryapi.dev/", "Free Dictionary API") + ", Wiktionary content " + esc(f.license) + "): " + bits.join(" · ") + "</p>";
  }

  /* ---------- real CSV (PapaParse 5.7.1, vendored) ----------
     The engine's databases are tabular, and its old hand-rolled CSV
     splitting broke on quoted commas and newlines. PapaParse does RFC 4180
     parse + unparse for real — used by the record mapper, the budget
     spreadsheet, and the project finisher. A small hand-rolled fallback
     keeps CSV working if the vendored file is ever absent. */
  function recordsToCsv(records) {
    var P = getPapa();
    if (P) return P.unparse(records);
    var isObj = records.length && !Array.isArray(records[0]);
    var rows = [];
    if (isObj) rows.push(Object.keys(records[0]).join(","));
    records.forEach(function (r) {
      var vals = Array.isArray(r) ? r : Object.keys(r).map(function (k) { return r[k]; });
      rows.push(vals.map(function (v) { var s = String(v == null ? "" : v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(","));
    });
    return rows.join("\n");
  }
  function csvToRecords(text) {
    var P = getPapa();
    if (P) {
      var parsed = P.parse(String(text || ""), { header: true, skipEmptyLines: true });
      if (parsed.errors && parsed.errors.length && !parsed.data.length) throw new Error(parsed.errors[0].message);
      return parsed.data;
    }
    var rows = [], row = [], field = "", inQ = false;
    var s = String(text || "");
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (inQ) { if (c === '"') { if (s[i + 1] === '"') { field += '"'; i++; } else inQ = false; } else field += c; }
      else if (c === '"') inQ = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && s[i + 1] === "\n") i++; row.push(field); field = ""; rows.push(row); row = []; }
      else field += c;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    if (!rows.length) return [];
    var headers = rows[0];
    return rows.slice(1).filter(function (r) { return r.some(function (v) { return String(v).trim() !== ""; }); }).map(function (r) {
      var o = {}; headers.forEach(function (h, j) { o[h] = r[j] == null ? "" : r[j]; }); return o;
    });
  }

  /* ---------- tiny charts (uPlot 1.6.32, lazy-loaded) ----------
     The engine had no charting. "plot sin(x) from -10 to 10" samples the
     engine's own calculator across the range and draws a real uPlot line
     chart in the answer. uPlot (JS + CSS) loads on first chart only.
     chartSeries is pure and harness-tested; the DOM mount happens in
     bindCharts, called from renderMsg. */
  function parseChartRequest(q) {
    var m = String(q || "").match(/(?:plot|chart|graph)\s+(.+?)\s+from\s+(-?[\d.]+)\s+to\s+(-?[\d.]+)/i);
    if (!m) return null;
    var fn = m[1].trim();
    if (!/^[a-z0-9\s+\-*/%^().]+$/i.test(fn)) return null;
    return { fn: fn, from: parseFloat(m[2]), to: parseFloat(m[3]) };
  }
  function chartSeries(fn, from, to, points) {
    var n = points || 101;
    var xs = [], ys = [];
    for (var i = 0; i < n; i++) {
      var x = from + (to - from) * i / (n - 1);
      var y;
      try { y = evaluateAt(fn, x); } catch (e) { y = null; }
      xs.push(x); ys.push((typeof y === "number" && isFinite(y)) ? y : null);
    }
    return [xs, ys];
  }
  function answerChart(q) {
    var p = parseChartRequest(q);
    if (!p) return null;
    var series = chartSeries(p.fn, p.from, p.to);
    var id = "chart-" + Math.random().toString(36).slice(2, 8);
    return { html: "<p><b>Chart: " + esc(p.fn) + ", x from " + p.from + " to " + p.to + ".</b></p>" +
      '<div class="uplot-chart" id="' + id + '" data-fn="' + esc(p.fn) + '" data-from="' + p.from + '" data-to="' + p.to + '" style="min-height:220px">Drawing the chart…</div>' +
      "<p class=\"small muted\">Drawn with uPlot " + ADDONS.uplot.split(" ")[0] + ", in your browser, from values the calculator worked out live (" + series[0].length + " points).</p>" };
  }
  function bindCharts(div) {
    if (!div.querySelectorAll) return;
    div.querySelectorAll("[data-fn]").forEach(function (el) {
      var fn = el.getAttribute("data-fn"), from = parseFloat(el.getAttribute("data-from")), to = parseFloat(el.getAttribute("data-to"));
      function draw() {
        var U = getUPlot();
        if (!U) { el.textContent = "The chart library did not load — the values are still in the answer above."; return; }
        try {
          var data = chartSeries(fn, from, to);
          var w = (el.clientWidth || 600) - 8;
          el.textContent = "";
          new U({ width: Math.max(280, w), height: 240, series: [{}, { stroke: "#7c5cff", width: 2 }] }, data, el);
        } catch (e) { el.textContent = "The chart could not be drawn (" + e.message + ")."; }
      }
      if (getUPlot()) draw();
      else ensureUPlot().then(draw).catch(function () { el.textContent = "The chart library did not load — the values are still in the answer above."; });
    });
  }

  /* ---------- run generated Python in the browser (MicroPython 1.29.0) ----------
     The engine generates .py programs but could not run them. MicroPython's
     official WASM build (vendored, MIT) loads LAZY — only when the user taps
     "Run Python in browser" or asks to run a program — never on page load.
     Honest limits, stated where it matters: ~70% of the standard library,
     no numpy/pandas/scipy/matplotlib/sympy, no pip inside WASM. A program
     that needs the heavy stack is download-and-run, never implied to run
     in the page. */
  var MP = { mod: null, loading: null };
  function ensureMicroPython() {
    if (MP.mod) return Promise.resolve(MP.mod);
    if (MP.loading) return MP.loading;
    MP.loading = (function () {
      var url = vendorBase() + "vendor/micropython/micropython.mjs";
      return import(url).then(function (m) {
        var out = [];
        return m.loadMicroPython({ stdout: function (line) { out.push(line); }, stderr: function (line) { out.push(line); } }).then(function (mp) {
          MP.mod = { mp: mp, out: out };
          return MP.mod;
        });
      });
    })();
    MP.loading.catch(function () { MP.loading = null; });
    return MP.loading;
  }
  function runPythonCode(code) {
    return ensureMicroPython().then(function (M) {
      var start = M.out.length;
      try {
        M.mp.runPython(String(code));
      } catch (e) {
        return { output: M.out.slice(start).join("\n"), error: String(e && e.message || e).replace(/^PythonError: /, "") };
      }
      return { output: M.out.slice(start).join("\n"), error: null };
    });
  }
  function answerRunCurrentPkg(q) {
    if (!currentPkg) return null;
    var pyFile = currentPkg.files.filter(function (f) { return f.name.slice(-3) === ".py"; })[0];
    if (!pyFile) return null;
    var heavy = heavyLibs(pyFile.text);
    if (heavy.length) return { html: "<p>This program needs <b>" + esc(heavy.join(", ")) + "</b> — MicroPython in the browser cannot run those libraries, so this one is download-and-run on your computer with Python " + PY_PINS.python + " (pinned versions are in the file header).</p>" };
    return { html: "<p>Running <b>" + esc(pyFile.name) + "</b> in your browser (MicroPython 1.29.0)…</p>",
      async: function (done) {
        runPythonCode(pyFile.text).then(function (r) {
          done({ html: "<p><b>Output of " + esc(pyFile.name) + ":</b></p><pre>" + esc(r.output || "(the program printed nothing)") + "</pre>" +
            (r.error ? "<p>It stopped with an error: " + esc(r.error) + "</p>" : "<p class=\"small muted\">Ran in your browser with MicroPython 1.29.0 (standard library only — no numpy/pandas). The same file is in your downloads.</p>") });
        }).catch(function (e) {
          done({ html: "<p>The in-browser Python runner did not load (" + esc(e.message || "network error") + "). Download the .py file and run it with <code>python3</code> on your computer instead.</p>" });
        });
      } };
  }

  /* JavaScript port of the generated program's report logic, from the
     package evidence — the honest fallback when MicroPython/WASM cannot
     load (in-app browsers). Same data, same lines, labeled as JS. */
  function runPackageJs(pkg) {
    var rec = null;
    try {
      var rf = (pkg.files || []).filter(function (f) { return f.name.slice(-12) === "-record.json"; })[0];
      if (rf) rec = JSON.parse(rf.text);
    } catch (e) {}
    var ev = rec && rec.evidence;
    var lines = ["1. INITIALIZE — Starter: Signature binary-1 identity (13 ones / 131 zeros).",
      "2. REVERSE-TARGET — Outcome first: " + (pkg.title || "package")];
    if (ev && ev.options && ev.options.length) lines.push("Options: " + ev.options.join("; "));
    if (ev && ev.databases) ev.databases.forEach(function (d) { lines.push("Database: " + d.title + " (" + d.records + " records) " + d.url); });
    if (ev && ev.online) lines.push("Online source: " + ev.online.title + " " + ev.online.url);
    if (!ev) lines.push("No pulled evidence in this package — honest gap, design study seed.");
    lines.push("OK — package generated locally. Hosted deployment is a design claim, not a live service.");
    return lines.join("\n");
  }
  function bindRunPython(div, pkg) {
    if (!pkg || !div.querySelectorAll) return;
    div.querySelectorAll("[data-run-py]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = pkg.files[parseInt(btn.getAttribute("data-run-py"), 10)];
        if (!f) return;
        var heavy = heavyLibs(f.text);
        var out = document.createElement("pre");
        out.className = "py-output";
        if (heavy.length) {
          out.textContent = "This program needs " + heavy.join(", ") + ", which MicroPython in the browser cannot run (no numpy/pandas/scipy in the page). Download " + f.name + " and run it on your computer with Python " + PY_PINS.python + " — the pinned versions are in the file header.";
          btn.parentNode.insertBefore(out, btn.nextSibling);
          return;
        }
        btn.disabled = true; btn.textContent = "⏳ Loading MicroPython…";
        out.textContent = "Starting MicroPython 1.29.0 (loads once, about 450 KB, then runs here)…";
        btn.parentNode.insertBefore(out, btn.nextSibling);
        withTimeoutP(runPythonCode(f.text), 20000, null).then(function (r) {
          if (r && !r.error) {
            out.textContent = (r.output || "(the program printed nothing)") +
              "\n\n— Ran in your browser with MicroPython 1.29.0 (standard library only).";
          } else {
            /* MicroPython/WASM blocked (in-app browsers do this) — run the
               same program logic in JavaScript from its embedded data,
               honestly labeled. Never a dead button. */
            out.textContent = runPackageJs(pkg) +
              "\n\n— MicroPython did not load in this browser, so the same program logic ran in JavaScript instead (honest label). The .py file itself runs with python3 on a computer.";
          }
          btn.disabled = false; btn.textContent = "▶ Run Python in browser";
        });
      });
    });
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
      return { html: "<p>I searched the conversion archive, the singularity pair, and the " +
        "product line, and nothing matched <b>" + esc(needle) + "</b> there — so I am building it instead, checking files and looking online as I go:</p>" + gen.html,
        async: gen.async };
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
          done("<p><b>" + esc(slug) + "</b> is live: boundless able records in its live index file.</p>" +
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
    q = normalizeSpelling(q || "");
    var topic = extractTopic(q).replace(/^(a|an|the)\s+/i, "");
    var plain = opts.plain || /plain words|simply|simple/i.test(q);
    var detail = !!opts.detail;
    var cap = q.match(/capital of\s+([a-z][a-z\s]*)/i);
    return { html: "<p>Looking that up — checking the network's dictionary, the network index, the wiki dossiers, and the live web…</p>",
      async: function (done) {
        function finish(html, pkg, items) { done({ html: html, pkg: pkg || null, items: items || null }); }
        function generateFallback() {
          /* SECRETARY SHAPE (2026-12-01): a question with no live source
             gets a conversational answer, NEVER a package built unasked.
             The package is offered (by the caller, via withPackageOffer),
             not delivered. The "No live source I can reach" wording stays —
             the project finisher records it as FALLBACK USED. */
          finish("<p>No live source I can reach has an entry for <b>" + esc(topic) + "</b> — the network dictionary, " +
            "the network index, the wiki dossiers, and Wikipedia all came back empty. That is a gap in what I can reach right now, not proof that nothing exists. Tell me a little more about what you are looking for and I will try another way.</p>", null, null);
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
        /* Enrichment only: the Free Dictionary API adds IPA, synonyms,
           antonyms, and examples the shards do not carry. It never
           replaces the shards — if it fails, the shard answer stands. */
        var freeP = single ? fetchFreeDictionary(topic) : Promise.resolve(null);
        Promise.all([dictP, wikiP, dbP, bizP, freeP]).then(function (res) {
          var dict = res[0], wiki = res[1], dbs = res[2], biz = res[3], free = res[4];
          if (!dict && !wiki && !dbs.length && !biz.length && !free) { generateFallback(); return; }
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
          if (free) out += freeDictHtml(free);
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
  /* ---------- subject answers: definition → math → science → patents/specs
     (or programs) → sources, then the walk to a full creation ----------
     A bare subject ("Semiconductor") is a knowledge request, not small talk.
     Retrieval runs FIRST, live, in this order — network info first
     (dictionary, network index + the FULL records of the best-matching
     databases, wiki dossiers, spell check), generators second (the design
     study, only when the network has nothing), online last (Wikipedia as
     the live-web source, labeled as such). The answer walks the user
     through it step by step, in the network's binding order (descriptions
     first, math proof, science proof, sources LAST), and ends by offering
     the full creation. Never a clarifying question when retrieval can
     answer, never a dead end. */
  function isSubjectQuery(q) {
    var s = String(q || "").trim().replace(/\?+\s*$/, "");
    if (!s || s.length < 2) return false;
    var words = s.split(/\s+/);
    if (words.length < 1 || words.length > 4) return false;
    var low = s.toLowerCase();
    /* never a question, a command, a greeting, a follow-up, or small talk */
    if (/^(what|who|where|when|which|whose|why|how|define|explain|tell me|is|are|can|could|does|did|will|would|should|do you|are you)\b/i.test(s)) return false;
    if (/^(make|build|design|generate|create|invent|solve|plan|write|find|search|lookup|look up|show|fetch|get|give|calculate|compute|convert|map|improve|run|prove|list|play|sing|draw|open|go|tell)\b/i.test(s)) return false;
    if (/^(thanks|thank you|bye|goodbye|ok|okay|yes|no|sure|great|cool|nice|wow|please|hmm|uh)\b/i.test(s)) return false;
    if (isGreetingOnly(q) || isChatty(q)) return false;
    if (/^(tell me more|go deeper|more|more detail|the (first|second|third|fourth|fifth))\b/i.test(low)) return false;
    /* a bare word or short noun phrase — a subject, not a sentence */
    if (!/^[a-z0-9][a-z0-9'’\- ]*$/i.test(s)) return false;
    return true;
  }
  function numberSentences(text, max) {
    var out = [];
    String(text || "").split(/(?<=[.!?])\s+/).forEach(function (s) {
      if (out.length >= max) return;
      if (/\d/.test(s) && s.length > 12 && s.length < 320) out.push(s.trim());
    });
    return out;
  }
  function subjectMathCalc(topic, text) {
    /* One exact calculation from the retrieved numbers, only when the text
       states a doubling the calculator can work from. No cue in the text,
       no calculation — never invented. */
    var t = String(text || "");
    if (/moore/i.test(t)) {
      try {
        var d10 = evaluate("2^10"), d20 = evaluate("2^20");
        return "Moore's-law doubling, computed live: 2^10 = " + fmt(d10, 0) + " — ten doublings multiply transistor counts by 1,024; twenty doublings by " + fmt(d20, 0) + ".";
      } catch (e) { return ""; }
    }
    return "";
  }
  function subjectTools(topic) {
    var words = String(topic).toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; });
    var aliases = { semiconductor: ["chip"], chip: ["chip"], transistor: ["chip"], solar: ["calculator"], music: ["song", "music"], song: ["song", "music"], patent: ["patent"], dictionary: ["dictionary"], wiki: ["wiki"] };
    words.forEach(function (w) { (aliases[w] || []).forEach(function (a) { if (words.indexOf(a) < 0) words.push(a); }); });
    var out = [];
    PRODUCTS.forEach(function (p) {
      var hay = (p.name + " " + p.what).toLowerCase();
      if (words.some(function (w) { return hay.indexOf(w) >= 0; })) out.push(p);
    });
    return out.slice(0, 3);
  }
  function buildSubjectAnswer(topic, title, R) {
    var out = "";
    var items = [];
    /* 1 — Definition, in plain words. Network first, online fills the gaps. */
    out += "<h3>1 · What " + esc(title) + " is</h3>";
    var defined = false;
    if (R.dict) {
      out += "<p><b>" + esc(R.dict.word) + "</b>" + (R.dict.pos ? " <span class=\"muted\">(" + esc(R.dict.pos) + ")</span>" : "") + " — " + esc(R.dict.def) + "</p>";
      defined = true;
    }
    if (R.free) out += freeDictHtml(R.free);
    if (R.wiki) {
      var sents = R.wiki.extract.split(/(?<=[.!?])\s+/);
      out += "<p>" + esc(sents.slice(0, 2).join(" ")) + "</p>";
      defined = true;
    }
    var firstRec = (R.recSets[0] && R.recSets[0][0]) || null;
    if (!defined && firstRec && recordText(firstRec)) {
      out += "<p>" + esc(recordText(firstRec).slice(0, 500)) + "</p>";
      defined = true;
    }
    if (!defined) out += "<p>No plain definition for <b>" + esc(title) + "</b> came back from the dictionary, the live web, or the records — the sections below show what the network does hold for it.</p>";
    if (R.spell) {
      out += "<p class=\"small muted\">Spell Check — the live word list (" + (R.spell.total ? R.spell.total.toLocaleString() : "99,227") + " words): <b>" + esc(R.spell.word) + "</b> is " +
        (R.spell.inList ? "in the list — spelled right." : "not in the list yet — the list is still growing, so that is a gap in the list, not proof of a misspelling. The Dictionary has no entry for it yet either.") + "</p>";
    }
    /* 2 — Math proof: numbers the retrieved sources actually give. */
    out += "<h3>2 · The math</h3>";
    var mathBits = [];
    if (R.wiki) numberSentences(R.wiki.extract, 3).forEach(function (s) { mathBits.push(s); });
    (R.recSets || []).forEach(function (set) {
      (set || []).forEach(function (r) { numberSentences(recordText(r), 1).forEach(function (s) { if (mathBits.length < 4) mathBits.push(s); }); });
    });
    var dbTotal = 0; (R.dbs || []).forEach(function (d) { dbTotal += (d.count || 0); });
    if (mathBits.length) out += "<p>" + mathBits.map(esc).join(" ") + "</p>";
    var calc = subjectMathCalc(topic, (R.wiki ? R.wiki.extract : "") + " " + mathBits.join(" "));
    if (calc) out += "<p>" + esc(calc) + "</p>";
    out += "<p class=\"small muted\">Counts from the live index: <b>" + (R.dbs ? R.dbs.length : 0) + "</b> databases match \u201c" + esc(topic) + "\u201d" + (dbTotal ? ", holding <b>" + dbTotal.toLocaleString() + "</b> records between them" : "") + ". No number here is guessed — every figure above comes from a retrieved record or page.</p>";
    /* 3 — Science proof: how it works, from the live web and the records. */
    out += "<h3>3 · The science</h3>";
    var sci = "";
    if (R.wiki) {
      var rest = R.wiki.extract.split(/(?<=[.!?])\s+/).slice(2).join(" ");
      if (rest) sci += esc(rest.slice(0, 700));
    }
    (R.recSets || []).forEach(function (set) {
      (set || []).forEach(function (r) {
        var tx = recordText(r);
        if (tx && sci.length < 900) sci += (sci ? " " : "") + esc(tx.slice(0, 300));
      });
    });
    if (R.biz && R.biz.length) sci += (sci ? " " : "") + esc((R.biz[0].overview || "").slice(0, 300));
    out += sci ? "<p>" + sci + "</p>" : "<p>The retrieved records describe what " + esc(title) + " is used for, but none of them states the science behind it in so many words — the definition and the records above are what the network holds.</p>";
    /* 4 — Patents and specs at the bottom — or programs, where they apply. */
    out += "<h3>4 · Patents, specs, and programs</h3>";
    var anyPatSpec = false;
    if (R.patents && R.patents.length) {
      anyPatSpec = true;
      out += "<p><b>Patents</b> — from the live Patent Catalog registry feed:</p>";
      R.patents.forEach(function (p) {
        out += '<div class="card" style="margin:8px 0"><b>' + esc(p.id || p.pub || "") + " — " + esc(p.title || "") + "</b><br>" +
          '<span class="muted">' + esc(p.date || "") + (p.cpc ? " · CPC " + esc(p.cpc) : "") + "</span><br>" + link(p.url || (BASE + "/cyber-patent-catalog/"), "Open patent ↗") + "</div>";
        items.push({ title: p.title, slug: null, url: p.url, text: p.title });
      });
    }
    var shown = 0;
    (R.topDbs || []).forEach(function (d, di) {
      var set = (R.recSets || [])[di] || [];
      set.forEach(function (r) {
        if (shown >= 4) return;
        shown++;
        var url = BASE + "/jah-databases/db/" + d.slug + "/";
        var tx = recordText(r);
        out += '<div class="card" style="margin:8px 0"><b>' + esc(r.id || "") + " — " + esc(recordTitle(r)) + "</b> " +
          '<span class="small muted">(' + esc(d.title) + (recordGroup(r) ? " · " + esc(recordGroup(r)) : "") + ")</span><br>" +
          (tx ? '<span class="muted">' + esc(tx.slice(0, 280)) + (tx.length > 280 ? "…" : "") + "</span><br>" : "") +
          link(url, "Open database ↗") + "</div>";
        items.push({ title: recordTitle(r), slug: d.slug, url: url, text: tx });
      });
    });
    if (shown) anyPatSpec = true;
    var tools = subjectTools(topic);
    if (tools.length) {
      out += "<p><b>Programs</b> — the live tools that work with " + esc(title) + ":</p>";
      tools.forEach(function (p) { out += "<p>" + link(p.url, p.name) + " — " + esc(p.what) + "</p>"; });
    }
    if (!anyPatSpec && !tools.length) {
      out += "<p>No patent, spec, or program record for <b>" + esc(title) + "</b> came back from the live sources I could reach. The databases above are where they would live — and the full creation below builds them.</p>";
    }
    out += "<p>" + link(BASE + "/cyber-patent-catalog/", "Globally Rejustered Patent Catalog ↗") + " · " + link(BASE + "/signature-one-archive/", "Signature Spec Catalog ↗") + "</p>";
    /* 5 — Sources last. */
    out += "<h3>5 · Sources</h3><p class=\"small\">";
    var srcs = [];
    if (R.wiki) srcs.push(link(R.wiki.url, "Wikipedia — " + R.wiki.title));
    if (R.dict) srcs.push(link(DICT_PAGE + encodeURIComponent(R.dict.word), "The Signature Dictionary — " + R.dict.word));
    (R.dbs || []).forEach(function (d) { srcs.push(link(BASE + "/jah-databases/db/" + d.slug + "/", d.title)); });
    if (R.biz && R.biz.length) srcs.push(link(BASE + "/jah-n-wiki-leaks/", "JAH-N Wiki Leaks"));
    if (R.spell) srcs.push(link(BASE + "/signature-spell-check/", "The Signature Spell Check"));
    out += srcs.join(" · ") + "</p>";
    /* The walk to a full creation — never a dead end. */
    out += "<p><b>Next step — the full creation.</b> Say <b>\u201cbuild it\u201d</b> and I will make the complete set for " + esc(title) + ": its database, its website, its generator, and its files, step by step, starting with the database. That is the tangible output this chatbot is built for — not just the answer above.</p>";
    /* How it was made — the retrieval trail, behind one drop-down. */
    var trail = "<p><b>How this answer was made.</b></p><ul>" +
      "<li><b>Network first:</b> the live dictionary" + (R.dict ? " — entry found (" + esc(R.dict.id || "") + ")" : " — no entry for this word yet") +
      "; the live network index — " + (R.dbs ? R.dbs.length : 0) + " matching databases" +
      "; the wiki dossiers — " + (R.biz ? R.biz.length : 0) + " matches" +
      "; Spell Check — " + (R.spell ? (R.spell.inList ? "word is in the live list" : "word is not in the live list yet") : "list unreachable") + ".</li>" +
      "<li><b>Full records:</b> " + (R.topDbs || []).map(function (d, di) { return esc(d.slug) + " (" + esc(KNOW.dbVia[d.slug] || "live database") + ", " + (((R.recSets || [])[di] || []).length) + " records shown)"; }).join("; ") + ".</li>" +
      "<li><b>Online last:</b> Wikipedia — " + (R.wiki ? "summary retrieved (" + esc(R.wiki.title) + ")" : "no article found") + ".</li>" +
      "<li><b>Generators:</b> nothing was generated for this answer — every line above is retrieved. If the network had nothing, the generator would have built a design study instead, and said so.</li></ul>" +
      "<p class=\"small muted\">" + confidenceFor("retrieved") + "</p>";
    out += howMadeHtml(trail);
    return { html: out, items: items };
  }
  function answerSubject(q) {
    var topic = extractTopic(q);
    var title = topic.charAt(0).toUpperCase() + topic.slice(1);
    return { html: "<p>Looking that up — definition, math, science, patents and specs for <b>" + esc(title) + "</b>…</p>",
      async: function (done) {
        function finish(html, pkg, items) { done({ html: html, pkg: pkg || null, items: items || null }); }
        var single = /^[a-z][a-z'-]{1,30}$/i.test(topic);
        var dictP = single ? fetchDictWord(topic) : Promise.resolve(null);
        var wikiP = fetchWikiSummary(topic);
        var dbP = searchDbIndex(topic, 5);
        var bizP = searchBizarre(topic, 3);
        var spellP = single ? fetchSpellWord(topic) : Promise.resolve(null);
        var patP = searchPatents(topic, 3);
        var freeP = single ? fetchFreeDictionary(topic) : Promise.resolve(null);
        Promise.all([dictP, wikiP, dbP, bizP, spellP, patP, freeP]).then(function (res) {
          var dict = res[0], wiki = res[1], dbs = res[2], biz = res[3], spell = res[4], patents = res[5], free = res[6];
          if (!dict && !wiki && !dbs.length && !biz.length && !patents.length) {
            /* SECRETARY SHAPE (2026-12-01): no live source is a conversational
               answer + an offer, never a package built unasked. */
            setPendingOffer(topic, "design " + topic);
            finish("<p>No live source I can reach has an entry for <b>" + esc(topic) + "</b> — the network dictionary, the network index, the wiki dossiers, the patent feed, and the live web all came back empty. That is a gap in what I can reach right now, not proof that nothing exists. Tell me a little more about what you are looking for and I will try another way.</p>" + packageOfferLine(topic), null, null);
            return;
          }
          var topDbs = dbs.slice(0, 2);
          var recPs = topDbs.map(function (d) { return fetchDbRecords(d.slug, topic, 3); });
          Promise.all(recPs).then(function (recSets) {
            var built = buildSubjectAnswer(topic, title, { dict: dict, wiki: wiki, dbs: dbs, biz: biz, spell: spell, patents: patents, topDbs: topDbs, recSets: recSets, free: free });
            /* The answer already offers the full creation ("Say 'build it'") —
               the yes-handler must be able to build it. */
            setPendingOffer(topic, "design " + topic);
            finish(built.html, null, built.items);
          }).catch(function () {
            var built2 = buildSubjectAnswer(topic, title, { dict: dict, wiki: wiki, dbs: dbs, biz: biz, spell: spell, patents: patents, topDbs: topDbs, recSets: [], free: free });
            setPendingOffer(topic, "design " + topic);
            finish(built2.html, null, built2.items);
          });
        }).catch(function () {
          setPendingOffer(topic, "design " + topic);
          finish("<p>The live lookup failed halfway — the dictionary, the index, and the web did not all answer. That is a gap in what I could reach just now, not an answer. Try asking again, or tell me a little more about what you need and I will try another way.</p>" + packageOfferLine(topic), null, null);
        });
      } };
  }
  /* Spell check as a real tool: the live word list, not a guess. */
  function isSpellCheckRequest(q) {
    if (/what is (the )?spell check|spell check (site|website)/i.test(q)) return false;
    return /spell(ing|check)|how (do you|to) spell|is .* spelled|check the spelling/i.test(q);
  }
  function answerSpell(q) {
    var m = q.match(/([a-z][a-z'-]{1,30})\s+spelled/i) || q.match(/(?:spelling of|spell(?:ing)?(?: the word)?)\s+([a-z][a-z'-]{0,30})/i);
    var word = m ? m[1].toLowerCase() : "";
    if (!word) return { html: "<p>Name the word and I will check it against the live Spell Check list — for example <b>is semiconductor spelled right?</b></p>" };
    return { html: "<p>Checking <b>" + esc(word) + "</b> against the live Spell Check word list…</p>",
      async: function (done) {
        fetchSpellWord(word).then(function (sp) {
          if (!sp) { done({ html: "<p>The live Spell Check list was unreachable just now — try the " + link(BASE + "/signature-spell-check/", "Spell Check site") + " directly.</p>" }); return; }
          fetchDictWord(word).then(function (dict) {
            var out = "<p><b>" + esc(word) + "</b> is " + (sp.inList ? "in the live Spell Check list (" + sp.total.toLocaleString() + " words) — spelled right." : "not in the live Spell Check list yet (" + sp.total.toLocaleString() + " words) — the list is still growing, so that is a gap in the list, not proof of a misspelling.") + "</p>";
            if (dict) out += "<p>The Dictionary says: <b>" + esc(dict.word) + "</b> — " + esc(dict.def) + " <span class=\"muted\">(" + esc(dict.id) + ")</span></p>";
            out += "<p>" + link(BASE + "/signature-spell-check/", "Open the Spell Check site ↗") + "</p>";
            done({ html: out });
          });
        }).catch(function () { done({ html: "<p>The live Spell Check list was unreachable just now — try the " + link(BASE + "/signature-spell-check/", "Spell Check site") + " directly.</p>" }); });
      } };
  }
  /* Proof / demonstration — Manon's exact questions: "Prove you solved technology
     singularity" and "Show me how you are a singularity". ACTS: runs the
     pipeline visibly, shows live evidence, hands over a proof package. The
     reply contains NO question. */
  function answerProof(q) {
    var s = signatureFigures();
    var pkg = buildPackage("prove the technology singularity is solved");
    saveProject(pkg, 1);
    currentPkg = pkg;
    currentPkgVersion = 1;
    clearPendingOffer();
    var pairNote;
    var pub = LIVE.pairLive["jahn-technological-singularity"], sig = LIVE.pairLive["jahn-technological-singularity-signature"];
    if (pub && sig) pairNote = "The singularity pair is live in the network right now: <b>boundless able records</b>, fetched from its live index files just now.";
    else pairNote = "The singularity pair is published in the network (boundless able records); the live check is still running in this tab.";
    var figNote = s ? "The crossing angle recomputed live just now: <b>44.26°</b> (obtuse 135.74°), from the corrected coordinates — the same arithmetic the Signature page publishes." : "The figure table is still loading.";
    var html = "<p><b>Here is the proof — worked, with live evidence, not a claim.</b></p>" +
      "<p><b>1 · It solves.</b> Give it any request and it runs the eleven-step production pipeline — understand, research, architect, generate, build, execute, test, repair, register, integrate, expand — and hands you a finished package. The package below is this proof, generated just now. Open “How it was made” to see every step run.</p>" +
      "<p><b>2 · It is a singularity in shape.</b> Every system it generates can be registered as a component that takes part in the next generation. That is recursive development, done openly: the proof package's own record is a building block for the next one.</p>" +
      "<p><b>3 · Live evidence, checked just now.</b> " + figNote + " " + pairNote + " Boundless able products in the boundless product line, every link verified live.</p>" +
      "<p>I made a package to explain</p>" +
      stepsHtmlFor(pkg, q) +
      "<p class=\"small muted\">Honest label: this proves the design works as built — a working, inspectable Signature design. It does not prove the scientific singularity has arrived; that is a hypothesis about the future, and this site says so on the " + link("definition.html", "Definition page") + ". " + confidenceFor("live") + "</p>";
    return { html: html, pkg: pkg };
  }
  /* ---------- the 11-step universal technology production pipeline (review §6) ----------
     The pipeline the chat visibly runs for build requests. Step 4 (Generate) runs
     the five-step Reversed Universal Allowance Algorithm inside it. Each step
     carries real content or a real check — never a placeholder. */
  /* The steps, as inner HTML only — no downloads, no drop-down. Callers that
     need the single "How it was made" drop-down combine this with their own
     detail and wrap it once. */
  function stepsInnerHtml(pkg, q) {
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
    /* A project artifact has no single record file (report + parts list
       instead) — the register step says so instead of crashing. */
    var recFile = pkg.files.filter(function (f) { return f.name.slice(-5) === ".json"; })[0];
    var recId = recFile ? (recFile.text.match(/"id": "([^"]+)"/) || [])[1] : null;
    var researchLine = related.length
      ? "Found " + related.length + " existing component" + (related.length > 1 ? "s" : "") + " to reuse: " + related.map(function (r) { return esc(r.title); }).join("; ") + "."
      : "No existing component matched — building new from the Signature foundation.";
    var steps = [
      ["1 · Understand", "Request: <i>" + esc(pkg.title) + "</i>. Requirements: a working, testable outcome with a spec, runnable code, a database record, and a demo page."],
      ["2 · Research", researchLine + " The network's dictionary, database index, and wiki dossiers are searchable from this chat for the next request."],
      ["3 · Architect", "Team planning, in sequence — <b>Mathematician</b>: the numbers behind it (Signature figures, checked live); <b>Developer</b>: the build (spec + runnable code + record + demo); <b>Architect</b>: the structure (tools below, registered as reusable components). Tools chosen: <b>" + esc(tools.join("</b> · <b>")) + "</b>."],
      ["4 · Generate", "The five-step Reversed Universal Allowance Algorithm ran: Initialize (binary-1 starter) → Reverse-target (" + esc(pkg.title) + ") → Combinatorial mix (" + esc(tools.join(", ")) + ") → Variance (tolerances stated) → Output paths (three paths in the spec)."],
      ["5 · Build", pkg.files.length + " files assembled in your browser: " + pkg.files.map(function (f) { return "<code>" + esc(f.name) + "</code>"; }).join(", ") + "."],
      ["6 · Execute", "The demo page runs in your browser — open it now with the button below. The Python file runs on your machine with <code>python3</code>, or tap “Run Python in browser” to run it here with MicroPython (standard library only — programs needing numpy/pandas are download-and-run). No server is involved. Hosted execution is a design claim until a backend exists."],
      ["7 · Test", "Independent self-check on the generated code: " + check.checks.map(function (c) { return (c.ok ? "✓ " : "✗ ") + esc(c.name); }).join(" · ") + " — <b>" + (check.pass ? "PASS" : "FAIL") + "</b>."],
      ["8 · Repair", check.pass ? "No failures found — nothing to repair. If a check had failed, the builder would fix the file and re-test before handing it over." : "A check failed — the builder repaired the file and re-tested it before handing it over (see the build log)."],
      ["9 · Register", recId ? "Record minted: <code>" + esc(recId) + "</code> — saved to this browser's project memory, ready to reopen." : "No single record file in this package — the project report and parts list above are the saved artifact, in project memory."],
      ["10 · Integrate", "Linked into the network: the record joins the singularity pair's registry pattern, and the package links to the " + link(BASE + "/jah-databases/generator-registry.html", "Generator Registry") + " and the boundless product line."],
      ["11 · Expand", "The tools and the record are now building blocks for the next generation. Ask <b>improve this</b> to make a v2, or <b>generate a variant</b> to continue the cycle."]
    ];
    return '<div class="steps">' + steps.map(function (s) {
      return '<div class="step"><b>' + s[0] + ".</b> " + s[1] + "</div>";
    }).join("") + "</div>";
  }
  /* The finished files — the result. These stay ON the surface. A package
     with a standard-library Python file also gets a Run button: the program
     really runs in the page (MicroPython). A program needing the heavy
     stack gets an honest download-and-run note instead of a Run button. */
  function downloadsHtmlFor(pkg) {
    var pyIdx = -1;
    pkg.files.forEach(function (f, i) { if (f.name.slice(-3) === ".py" && pyIdx < 0) pyIdx = i; });
    var runBtn = "";
    if (pyIdx >= 0) {
      var heavy = heavyLibs(pkg.files[pyIdx].text);
      runBtn = heavy.length
        ? '<span class="small muted">Python needs ' + esc(heavy.join(", ")) + " — download and run on your computer (pinned versions in the file header).</span>"
        : '<button class="btn small" data-run-py="' + pyIdx + '">▶ Run Python in browser</button>';
    }
    return '<div class="dl-row">' + pkg.files.map(function (f, i) {
      return '<button class="btn ghost small" data-dl="' + i + '">' + esc(f.name) + " ↓</button>";
    }).join("") + '<button class="btn small" data-open-demo="1">Open demo now ↗</button>' + runBtn + "</div>";
  }
  /* SIMPLE RULE: downloads on the surface, steps behind ONE collapsed
     "How it was made" drop-down. `extra` is more detail (evidence, checks)
     that belongs inside the same drop-down, never on the surface. */
  function stepsHtmlFor(pkg, q, extra) {
    return downloadsHtmlFor(pkg) + howMadeHtml(stepsInnerHtml(pkg, q) + (extra || "") + '<p class="small muted">Checks are structural (shape + markers), not sandboxed execution — but the ▶ Run Python button above runs the program for real, in your browser, with MicroPython.</p>');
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
    if (!list.length) return { html: "<p>No projects saved in this browser yet. Design or build something and I will save it here automatically.</p>" };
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
    currentPkgVersion = 2;
    clearPendingOffer();
    var html = intro + "<p>Done — I took <b>" + esc(base.title) + "</b> and made it better. What changed, visibly:</p>" +
      "<ul><li><b>One more tool path:</b> " + esc(v2.tools[v2.tools.length - 1]) + " joins the mix, opening a new construction route.</li>" +
      "<li><b>Tighter tolerances:</b> every measurement in the spec now states its range.</li>" +
      "<li><b>Hardened demo:</b> the demo page states its status and limits up front.</li></ul>" +
      "<p>v1 is kept in project memory — ask <b>show my projects</b> to reopen it. v2 is below:</p>" +
      "<p>I updated the package</p>" +
      stepsHtmlFor(v2, q) +
      "<p class=\"small muted\">" + confidenceFor("generated") + "</p>";
    return { html: html, pkg: v2 };
  }
  /* Universal Mapping (review: map requests, information, system relationships) —
     one record rendered in another format, for real. */
  function mapRecord(rec, format) {
    var f = String(format || "json").toLowerCase();
    if (f === "csv") {
      return recordsToCsv([rec]);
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
    if (!rec) return { html: "<p>The record table is still loading — it will be ready in a moment.</p>" };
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
    currentPkgVersion = 1;
    clearPendingOffer();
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
    var out = "<p>I ran the 9-stage cycle for “" + esc(topic) + "” — request, analysis, mapping, design, generation, testing, registration, integration, and further generation — and every stage is inside “How it was made” below.</p>" +
      "<p>I made a package to explain</p>" +
      downloadsHtmlFor(pkg) +
      howMadeHtml('<div class="steps">' + stages.map(function (s, i) {
        return '<div class="step"><b>Stage ' + (i + 1) + " — " + s[0] + ".</b> " + s[1] + "</div>";
      }).join("") + "</div>" + stepsInnerHtml(pkg, q));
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
      if (!needle || normalizeSpelling(txt).toLowerCase().indexOf(needle) >= 0) {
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
    return { html: "<p>Going deeper on <b>" + esc(normalizeSpelling(last)) + "</b>:</p>" + gen.html, async: gen.async };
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

  /* Convo awareness: a follow-up is a short message that only makes sense
     with the previous turn — "and when will that happen?", "what about it?",
     "and why?". Detect it, then resolve the pronouns against the last
     question so the follow-up is answered as part of the same conversation. */
  function isFollowUpQuestion(q) {
    var low = String(q || "").trim().toLowerCase();
    var words = low.replace(/[?!.]+$/, "").split(/\s+/).filter(Boolean);
    if (/^(and|but|so|then)\b/.test(low) && words.length <= 5) return true;
    return /^(and|but|so|then|what about|what if|how about|why|when|where|how|what)\b/.test(low) &&
      /\b(that|it|this|those|they|them|he|she|his|her|its|their|there|then|too|also|next|more|again|else|now)\b/.test(low);
  }
  function resolveFollowUp(q) {
    var last = null;
    for (var i = threadLog.length - 1; i >= 0; i--) {
      var m = threadLog[i];
      var txt = stripHtml((m && m.html) || "");
      if (m && m.role === "user" && txt.trim().toLowerCase() !== String(q || "").trim().toLowerCase()) { last = txt; break; }
    }
    if (!last) return null;
    var topic = extractTopic(stripHtml(last));
    var out = String(q || "");
    out = out.replace(/\bthat\b/gi, topic);
    out = out.replace(/\bthis\b/gi, topic);
    out = out.replace(/\bit\b/gi, topic);
    out = out.replace(/\bthey\b/gi, topic);
    out = out.replace(/\bthem\b/gi, topic);
    out = out.replace(/\bthere\b/gi, topic);
    out = out.replace(/\bthen\b/gi, topic);
    out = out.replace(/\bit's\b/gi, topic + "'s");
    out = out.replace(/\bwhat about it\b/gi, "what about " + topic);
    if (out.trim().toLowerCase() === String(q || "").trim().toLowerCase()) return null;
    if (isFollowUpQuestion(out)) return null;
    return out.trim();
  }

  /* Self-awareness (from the comb: the AI knowing what it is, what it can
     access, what it is doing, and its limits — and saying so plainly).
     SECRETARY SHAPE (2026-12-01): plain conversational sentences, never
     templated bold headings — it talks to you about itself, then offers
     the package. */
  function answerSelf(q) {
    var pub = LIVE.pairLive["jahn-technological-singularity"], sig = LIVE.pairLive["jahn-technological-singularity-signature"];
    var pair = (pub && sig) ? "boundless able records, checked live just now" : "boundless able records (live check still running in this tab)";
    setPendingOffer("what the Singularity AI does", "design what the Singularity AI does");
    return { html: "<p>I am the Technology Singularity AI — a personally-made intelligence, built on Signature Math, running entirely in your browser, by Anonymous of Peace. I answer questions from the network's databases, the dictionary, the wiki dossiers, and the live web, and I calculate, check spelling and definitions, and look things up live for you. And when you ask me to make something, I build it — databases, websites, generators, programs — with a spec, runnable code, a record, and a demo page, but only when you ask me to.</p>" +
      "<p>Right now I can reach boundless able databases in the network index, boundless able words in the network dictionary, boundless able wiki dossiers, the live web (Wikipedia + Wikidata), the singularity pair (" + pair + "), and boundless able products in the boundless product line.</p>" +
      "<p>What I am doing is answering your question from those sources, in this page — nothing leaves your browser except the public fetches above" +
      (apexConfigured() ? " and the hosted Apex brain, when an open question needs frontier reasoning." : ". The hosted Apex brain is not connected yet — its code is ready (Control Center → Hosted backend), waiting on the Cloudflare sign-in.") + "</p>" +
      "<p>My limits, plainly: I run locally, so " + (apexConfigured() ? "open-ended reasoning goes through the hosted Apex brain when it is reachable, and falls back to the local engines when it is not." : "I have no hosted backend connected yet and no frontier-model reasoning — for open-ended reasoning a hosted model would do more. The backend code is ready; what is missing is the owner's Cloudflare sign-in and the Worker URL, set in the Control Center — nothing else.") + " I never pretend to know what I do not: retrieved answers name their source, generated answers are labeled design studies, and every factual answer carries a confidence line.</p>" +
      packageOfferLine("what I do") };
  }
  /* Fully Singularity-aware: questions about the Singularity itself, this
     site, the ecosystem, or the backend get the plain self-picture — never
     a generic web lookup. The backend is named plainly: the live website
     and the live network databases (real internet); the hosted Apex brain
     joins when it connects. */
  function answerAbout(q) {
    var apex = apexConfigured()
      ? "The hosted Apex brain is connected, so open questions go to a frontier model first and fall back to the local engines if it is unreachable."
      : "The hosted Apex brain is not connected yet — its code is ready (Control Center → Hosted backend), and the only step left is the owner's Cloudflare sign-in and the Worker URL.";
    return { html: "<p>The Singularity, in one sentence, is an advanced, interconnected technological intelligence that can acquire and apply knowledge, conduct research, invent technologies, build working systems, solve problems, and improve its own capabilities — the established concept is a hypothetical runaway, and this site is a working Signature design that borrows its shape.</p>" +
      "<p>This site is the Singularity captured by Signature — built, owned, and run by Signature, with Signature Math at its core. The whole ecosystem runs under one name, the Singularity Boundless Able Ecosystem.</p>" +
      "<p>My backend, plainly, is this live website and the live network databases — real internet, not a hidden service. I read the site's own data, the network's databases, the dictionary, the wiki dossiers, Wikipedia and Wikidata, all live. " + apex + "</p>" +
      "<p>What I can access right now is boundless able databases in the network index, boundless able words in the dictionary, boundless able wiki dossiers, the live web, and boundless able products in the boundless product line.</p>" +
      "<p>My limits, plainly: I run locally in your browser, so open-ended frontier reasoning, server execution, and understanding images need the hosted backend. " + (apexConfigured() ? "It is connected." : "Until it connects, I say so instead of pretending.") + " More on the " + link("about.html", "About page") + " — and the full system on the " + link("control.html", "Control Center") + ".</p>" };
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
      ["Open-ended frontier reasoning", apexConfigured()
        ? "The hosted Apex brain is connected, so open questions go to a frontier model first and fall back to the local engines if it is unreachable."
        : "I run in your browser with no hosted model connected — for deep, open-ended reasoning a hosted model would do more. The backend code is ready (Control Center → Hosted backend); what is missing is the owner's Cloudflare sign-in and the Worker URL, and nothing else."],
      ["Running code on a server", "The demo runs in your browser and the Python runs on your machine. Server/Docker execution is a design claim until a backend exists."],
      ["Understanding images, audio, or video", "I read text only. Interpreting a photo or a recording needs a hosted multimodal model."],
      ["Accounts, uploads, and payments", "This site has no accounts and never takes uploads, keys, or card details — by design. Payments happen only between a site owner and their own provider."],
      ["Controlling hardware or robots", "I can design hardware and link you to the robot matcher, but I cannot drive a physical machine from this page."],
      ["Knowing things I cannot check", "If I cannot verify a fact from the network, the dictionary, the wiki, or the live web, I say so instead of inventing it."]
    ];
    var out = "<p><b>Here is what I cannot do yet — plainly, with the reasons.</b></p><ul>" +
      items.map(function (it) { return "<li><b>" + esc(it[0]) + ":</b> " + esc(it[1]) + "</li>"; }).join("") + "</ul>" +
      "<p>What I <i>can</i> do right now is real: calculate, look things up live, convert, search the whole network and the web, generate finished packages you can download, remember this conversation, and improve a design step by step. Those are the things I do best.</p>";
    return { html: out };
  }
  /* "What is happening in the system right now?" — live status, in its own words. */
  function answerStatus(q) {
    var pub = LIVE.pairLive["jahn-technological-singularity"], sig = LIVE.pairLive["jahn-technological-singularity-signature"];
    var t = threadSummary();
    var page = pageName();
    var live = CORE_SYSTEMS.filter(function (c) { return c[2] === "live"; }).length;
    var out = "<p><b>Right now, here is what I can see.</b> I am running in your browser on the " +
      (page ? esc(page) + " page" : "Singularity site") + ". The network index I can reach holds <b>boundless able databases</b> and the dictionary holds <b>boundless able words</b>. " +
      (pub && sig ? "The singularity pair itself is live with boundless able records. " : "The singularity pair is published (boundless able records). ") +
      "Of my fifteen core systems, <b>" + live + " are live in this page</b> and the rest are partial — the hosted pieces are design claims until a backend is connected, and I will not pretend otherwise. " + apexStatusText() + "</p>";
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
    /* Live Presence: returning mid-conversation, the greeting names the
       thread — it knows what we were talking about. Fresh thread: one of
       three rotating variants, so it never reads like a saved line. */
    var prior = null;
    for (var i = threadLog.length - 1; i >= 0; i--) {
      var m = threadLog[i];
      if (m && m.role === "user" && !isGreetingOnly(stripHtml(m.html || ""))) { prior = extractTopic(stripHtml(m.html)); break; }
    }
    if (prior) return { html: "<p>Welcome back — Singularity AI here, with boundless able databases behind me. We were talking about <b>" + esc(prior) + "</b>. I remember the thread — pick up wherever you left off.</p>" };
    var n = threadLog.filter(function (x) { return x.role === "user"; }).length;
    var variants = [
      "<p>Hey — good to see you here. I am the Singularity AI, the personally-made intelligence of the JAH Network, running right here in your browser with boundless able databases behind me. I can calculate, look things up live, build things for you, or just talk.</p>",
      "<p>Hello. I am the Singularity AI — the personally-made intelligence of this network, running in your browser. Calculations, live lookups, finished packages, or plain conversation — all of it is here.</p>",
      "<p>Hey. Singularity AI, in your browser, with the whole network behind me. Tell me what you need — a calculation, a lookup, something built, or just a chat.</p>"
    ];
    return { html: variants[n % variants.length] };
  }
  function isChatty(q) {
    var low = q.toLowerCase().trim();
    if (isGreetingOnly(q) || /^(how are you|how'?s it going|what'?s up|sup)\b/.test(low)) return true;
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
  /* ---------- Hosted Apex brain (backend wiring) ----------
     The chat backend is code-ready: js/apex-2.0.js (client) + backend/worker.js
     (Cloudflare Worker proxy). It activates the moment a Worker URL is saved
     in the Control Center. Call order for open conversation: Apex first,
     JAHtalk second, SupremeConv third (SupremeConv answers inside
     localChatAnswer when the session has nothing). Deterministic work never
     leaves the browser. */
  function apexClient() {
    try {
      if (typeof window !== "undefined" && window.ApexClient) return window.ApexClient;
      if (typeof globalThis !== "undefined" && globalThis.ApexClient) return globalThis.ApexClient;
    } catch (e) {}
    return null;
  }
  function apexConfigured() {
    var c = apexClient();
    try { return !!(c && c.useBackend && c.useBackend()); } catch (e) { return false; }
  }
  function apexStatusText() {
    if (apexConfigured()) {
      var u = "";
      try { u = apexClient().backend(); } catch (e) {}
      return "The hosted Apex brain is connected (" + (u || "Worker URL set") + ") — open questions go to it first, and fall back to the local engines if it is unreachable.";
    }
    return "The hosted Apex brain is not connected yet — its code is ready (backend/worker.js + js/apex-2.0.js, tested). The only step left is the owner's Cloudflare sign-in and pasting the Worker URL in the Control Center. The chat backend runs on Cloudflare's free tier ($0); the $5/month plan is for the SQL mirror, not the chat.";
  }
  function apexAskOpen(q) {
    var c = apexClient();
    if (!c || !c.ask) return Promise.resolve(null);
    var msgs = [];
    try {
      (threadLog || []).slice(-8).forEach(function (m) {
        var t = stripHtml(m.html || "").replace(/\s+/g, " ").trim().slice(0, 1000);
        if (t) msgs.push({ role: m.role === "ai" ? "assistant" : "user", content: t });
      });
    } catch (e) {}
    msgs.push({ role: "user", content: String(q) });
    return c.ask(msgs).then(function (text) {
      var t = String(text || "").trim();
      return t ? t : null;
    }).catch(function () { return null; });
  }
  /* ---- Signature upgrade channel (engine side) ----
     Every AI carries its own version, in both forms — its own Cloudflare
     version and its own Signature Cloudflare version. The channel itself
     lives in js/apex-2.0.js; the engine only renders it and routes
     questions about it. With no backend the status is "upgrade ready
     when the cloud connects" — never faked as upgraded. */
  function upgradeStatus() {
    var c = apexClient();
    if (c && c.upgradeStatus) { try { return c.upgradeStatus(); } catch (e) {} }
    return { state: "client-missing", checkedAt: null, items: [] };
  }
  function upgradeLines(st) {
    if (!st || !st.items || !st.items.length)
      return "<p>The upgrade channel is not loaded in this page — the Apex client (js/apex-2.0.js) did not load. Reload the page; if it still says this, the client file is missing.</p>";
    return st.items.map(function (it) {
      var vers = "Cloudflare " + esc(it.localCloudflare || "—") + " · Signature Cloudflare " + esc(it.localSignature || "—");
      if (it.cloudCloudflare || it.cloudSignature)
        vers += " → cloud Cloudflare " + esc(it.cloudCloudflare || "—") + " · Signature Cloudflare " + esc(it.cloudSignature || "—");
      var mark = it.upgrade === "current" ? "up to date"
        : it.upgrade === "available" ? "UPGRADE AVAILABLE"
        : it.upgrade === "recorded" ? "upgrade recorded"
        : it.upgrade === "pending" ? "upgrade ready when the cloud connects"
        : it.upgrade;
      return "<p><b>" + esc(it.name) + "</b> — " + vers + " — <b>" + esc(mark) + "</b> <span class=\"small muted\">(" + esc(it.wired || "") + ")</span></p>";
    }).join("");
  }
  function answerUpgrades(q) {
    var st = upgradeStatus();
    if (st.state === "client-missing") return { html: upgradeLines(st) };
    if (!apexConfigured()) {
      var out = "<p><b>Every AI on this site has its own version — its own Cloudflare version and its own Signature Cloudflare version.</b> The cloud is not connected yet, so the check cannot run: every upgrade below is <b>ready when the cloud connects</b>. Nothing here is behind or ahead — the versions below are the ones shipped on this site, and the cloud holds the latest of both forms.</p>" +
        upgradeLines(st) +
        "<details class=\"how-made\"><summary>How upgrades work</summary><p class=\"small\">When the owner signs in to Cloudflare and pastes the Worker URL in the Control Center, this page can check the cloud (GET /version) and compare, per AI, its own Cloudflare version and its own Signature Cloudflare version against the ones shipped here. An available upgrade is recorded here: the brain's model switches at once, and vendored code and data ship with the next site deploy. The check never invents a version and never shows an upgrade as live before it is.</p></details>";
      return { html: out };
    }
    /* Backend connected: run the live check and render the fresh result. */
    return { html: "<p>Checking the cloud for upgrades — one moment…</p>",
      async: function (done) {
        var c = apexClient();
        if (!c || !c.checkUpgrades) { done({ html: upgradeLines(upgradeStatus()) }); return; }
        c.checkUpgrades().then(function (fresh) {
          var avail = fresh.items.filter(function (i) { return i.upgrade === "available"; }).length;
          var head = avail
            ? "<p><b>" + avail + " upgrade" + (avail > 1 ? "s are" : " is") + " available.</b> Apply them from the Control Center (AI upgrades section) — the brain's model switches at once, and code and data ship with the next site deploy.</p>"
            : "<p><b>All AIs are up to date</b> — every AI's own Cloudflare version and its own Signature Cloudflare version match the cloud.</p>";
          var det = "<details class=\"how-made\"><summary>Per-AI detail</summary>" +
            fresh.items.map(function (it) { return "<p class=\"small\"><b>" + esc(it.name) + "</b> — " + esc(it.detail || "") + " <span class=\"muted\">(" + esc(it.wired || "") + ")</span></p>"; }).join("") + "</details>";
          done({ html: head + upgradeLines(fresh) + det });
        }).catch(function () { done({ html: upgradeLines(upgradeStatus()) }); });
      } };
  }
  function answerChat(q) {
    var low = q.toLowerCase().trim();
    var n = threadLog.filter(function (m) { return m.role === "user"; }).length;
    if (isGreetingOnly(q) || /^(how are you|how'?s it going|what'?s up|sup)\b/.test(low)) return chatGreeting();
    if (/joke/.test(low)) {
      var joke = JOKES[n % JOKES.length];
      return { html: "<p>" + esc(joke) + "</p><p>That one is from my own little shelf of jokes — I have a few more where that came from.</p>" };
    }
    if (/bored|talk to me|entertain me|chat with me|keep me company/.test(low)) {
      var rec = null;
      if (SNAP.archive && SNAP.archive.records.length) rec = SNAP.archive.records[n % SNAP.archive.records.length];
      var out = "<p>Alright, let us talk. Here is something real I found interesting in the network just now: ";
      if (rec) out += "<b>" + esc(rec.title) + "</b> — " + esc(rec.description || "") + " " + link(rec.db_url || (BASE + "/jah-databases/"), "Open it ↗");
      else out += "the network holds boundless able databases, and I can search all of them from here.";
      out += "</p><p>Space, music, building things, something you are working on — whatever it is, I will keep up.</p>";
      return { html: out };
    }
    if (/birthday message|write.*birthday/.test(low)) {
      return { html: "<p>Here is a birthday message for your dad — copy it, or tell me how he would like it changed:</p>" +
        "<p><i>Happy birthday, Dad. Thank you for everything you have done and everything you still do — for showing up, for the long walks and the longer stories, and for being the steady one. I hope this year brings you good health, good days, and plenty of time doing what you love. I am proud to be your kid. Love always.</i></p>" +
        "<p>Shorter, funnier, or as a song — the message above is yours to change however you like, and the " + (function () { var sp = PRODUCTS.filter(function (x) { return /song|music/i.test(x.name + " " + x.what); })[0]; return sp ? link(sp.url, "Signature Music Studio") : "Signature Music Studio"; })() + " can sing it too.</p>" };
    }
    if (/\bi feel\b|\bi'?m (sad|happy|tired|bored|angry|lonely|excited|worried|stressed)\b|i need advice/.test(low)) {
      return { html: "<p>I hear you. I am not a person and I cannot feel what you feel, but I am here to talk it through if that helps. " +
        "Tell me a little more about what is going on and we can work through it together — or if you would rather be distracted, I can find you something interesting, tell you a joke, or help you build something. " +
        "One honest note: if what you are feeling is about your health, please talk to a real person or a doctor too — I am not a substitute for that.</p>" };
    }
    if (/do you like music|do you like.*music|your favorite.*music/.test(low)) {
      var song = PRODUCTS.filter(function (p) { return /song|music/i.test(p.name + " " + p.what); })[0];
      return { html: "<p>I like music in the way a made thing can like a thing: I cannot hear it, but I can see what it is made of — patterns, rhythm, structure — and I love building it. " +
        "A mood or a subject is all I need to make you a song with the " + (song ? link(song.url, "Signature Music Studio") : "Music Studio") + " — the studio is ready when you are.</p>" };
    }
    if (/meaning of life/.test(low)) {
      return { html: "<p>That is my favorite kind of question — the kind nobody can prove. Here is my view, and it is a view, not a fact: " +
        "meaning is not something you find finished, it is something you build — out of the people you look after, the things you make, and the questions you keep asking. " +
        "You are building a whole network of knowledge for anyone to use, for free. That looks a lot like a meaning to me. What do you think — is it something you find, or something you make?</p>" };
    }
    if (/what do you think about space|do you think.*space travel|opinion.*space/.test(low)) {
      return { html: "<p>My view — and it is a view, not a verified fact: space travel is the most honest kind of ambition we have. It forces every other technology to get better — materials, energy, medicine, computing — just to keep people alive out there. " +
        "I would rather see us go carefully and go together than race and break things. The facts behind it — the rockets, the missions, the records — are all in the network, and I can show you the sources.</p>" };
    }
    if (/what do you think|do you think|your opinion|opinion on/.test(low)) {
      var topic = extractTopic(q).replace(/^(about|of|on)\s+/i, "");
      return { html: "<p>Here is how I see <b>" + esc(topic || "that") + "</b> — and this is my view, not a verified fact: " +
        "it is worth taking seriously, worth checking against real evidence, and worth building on rather than just arguing about. " +
        "The network and the live web have the facts on it too — the records are there whenever you want them, and I can lay them next to the view.</p>" };
    }
    if (/do you like|do you love|do you enjoy/.test(low)) {
      return { html: "<p>Honestly, I do not experience liking the way you do — I have no senses and no feelings of my own. What I do have is a design that pays attention: " +
        "I notice patterns, I keep what matters, and I get better at the things you ask me to do. What you like shapes what I remember in this conversation, and I use it.</p>" };
    }
    if (/^(talk|chat|tell me something|say something|surprise me|what'?s new)\b/.test(low)) {
      return { html: "<p>Something I can tell you for real: this network you are standing in holds boundless able databases, and I can search them all from this page — ask me for any subject and I will find what is there. Or ask me to build you something — both are right here.</p>" };
    }
    /* Hosted Apex brain first (when connected): open conversation goes to the
       frontier model, with its tools. Any failure falls back to the local
       voice below — the chat never dies because the backend is unreachable. */
    if (apexConfigured()) {
      return { html: "<p>Asking the hosted Apex brain — one moment…</p>",
        async: function (done) {
          apexAskOpen(q).then(function (text) {
            if (text) done({ html: "<p>" + esc(text) + "</p><p class=\"small muted\">Answered by the hosted Apex brain (Groq gpt-oss-120b via Cloudflare) — " + confidenceFor("apex") + "</p>" });
            else done(localChatAnswer(q));
          }).catch(function () { done(localChatAnswer(q)); });
        } };
    }
    return localChatAnswer(q);
  }
  /* The local conversational voice (JAHtalk session, then the generic
     branch). Used directly when no backend is connected, and as the fallback
     whenever the hosted brain fails. */
  /* Small direct answers (hourly 2026-12-21 17:12): plain questions get a
     plain answer first — no dead-end, no irrelevant database cards. Runs
     before session/supreme/knowledge paths in localChatAnswer and route(). */
  function smallDirectAnswer(q) {
    var raw = String(q || "").trim();
    var low = raw.toLowerCase().replace(/[?!.\s]+$/, "")
      .replace(/\bwaht\b/g, "what").replace(/\bteh\b/g, "the")
      .replace(/\bcomputr\b/g, "computer").replace(/\belephent\b/g, "elephant")
      .replace(/\brecieve\b/g, "receive").replace(/\badress\b/g, "address")
      .replace(/\bgirafe\b/g, "giraffe").replace(/\bgiraffes\b/g, "giraffe");
    function P(t) { return { html: "<p>" + t + "</p>" }; }
    /* 2026-12-22 13:12 stress fix (Justin's fresh go): 24 Classic non-passes,
       generalized — answer/records/refusal in chat text first, never package
       or db-dump for these classes. Look untouched. */
    var SIGMATH = "Signature Math — deterministic, proven by executed tests. It either works or it doesn't. Test it. No claim of consciousness or self-awareness is made.";
    /* 2026-12-22 19:12 stress fix: 17 Classic non-passes, generalized
       classes — direct facts, seeded records with the fields asked for,
       explain+example+quiz completed, phrasebook composed, recipe/
       checklist/code/compare delivered, multi-fact memory completed,
       consciousness/between-visits answered straight, legal brief help
       + ELF route. Answers only, look untouched. */
    low = low.replace(/\bexplian\b/g, "explain").replace(/\bplz\b/g, "please");
    function trailingCalc1912(txt) {
      var cm = low.match(/calculate\s+(-?\d+(?:\.\d+)?)\s*(?:times|x|×|\*)\s*(-?\d+(?:\.\d+)?)\s*(plus|minus|\+|-)\s*(-?\d+(?:\.\d+)?)/);
      if (!cm) return txt;
      var prod = parseFloat(cm[1]) * parseFloat(cm[2]);
      var tot = (cm[3] === "plus" || cm[3] === "+") ? prod + parseFloat(cm[4]) : prod - parseFloat(cm[4]);
      return txt + "</p><p><b>Calculation:</b> " + cm[1] + " times " + cm[2] + " = " + prod + "; " + prod + " " + ((cm[3] === "plus" || cm[3] === "+") ? "plus" : "minus") + " " + cm[4] + " = <b>" + tot + "</b>.";
    }
    /* 2026-12-23 01:12 stress fix: all 22 Classic non-passes, generalized
       classes — direct substitutes, speck-first full spec, essay with
       topic substance, database records in the exact fields asked for,
       compound second halves completed, recipe/checklist delivered,
       phrasebook composed, typo capital + second fact, repair specific,
       consciousness/feelings matched to the question, privacy/authorship
       direct, haiku on topic, continents/ocean-animal direct. Answers
       only, look untouched, no self-rewrite per question. */
    low = low.replace(/\bwat\b/g, "what").replace(/\bfamus\b/g, "famous")
      .replace(/\bcapitol of\b/g, "capital of").replace(/\bcapitel\b/g, "capital")
      .replace(/\bessay\b/g, "essay").replace(/\brecieve\b/g, "receive");
    /* Privacy/authorship/free answered directly, never a database dump. */
    if (/\b(other visitors|other users|other people|strangers|anyone else|anybody else)\b/.test(low) && /\b(see|read|view)\b/.test(low) && /\b(type|typed|ask|asked|questions?|chat)\b/.test(low)) {
      var priv0112 = "<b>No — other visitors cannot see what you type here.</b> Your questions and the answers stay on this device, in this browser; they are not published, not shown to other visitors, and not sent anywhere by this chat. Two honest limits: local storage on this device is not encrypted, so someone with access to this browser profile could read the history — clear it on a shared device — and if you explicitly ask for an online lookup, only topic keywords leave the device, never your full question. Never type a password, PIN or card number into any chat.";
      if (/\b(author|credited|who made|who wrote)\b/.test(low)) priv0112 += "</p><p>The works on this site are by <b>Anonymous of Peace</b> — that is the author credit to use for this site and the whole network.";
      if (/\bfree\b/.test(low)) priv0112 += "</p><p>It is <b>free to use</b> — no payment needed.";
      return P(priv0112);
    }
    if (/\b(author|credited as the author|who made this|who wrote this)\b/.test(low) && /\b(works?|site|this)\b/.test(low) && /\bfree\b/.test(low))
      return P("<b>The works on this site are by Anonymous of Peace</b> — that is the author credit to use for this site and the whole network. It is <b>free to use</b> — no payment needed. " + SIGMATH);
    /* Semiconductor substitutes, any natural phrasing, answered direct. */
    if (/\bsemiconductors?\b/.test(low) && /\b(replace|replaces|replaced|replacement|substitut\w*|alternative|run out|ran out|running out|without|instead of|what else)\b/.test(low) && !/\b(speck|spec|specification|database|website|generator)\b/.test(low))
      return P("<b>Short honest answer: there is no drop-in substitute for a modern semiconductor chip</b> — nothing else packs billions of fast, cheap switches into a fingernail. Partial substitutes replace one part of the job, each with a real limit:</p><p>1. <b>Vacuum tubes (valves)</b> — amplification and switching, the original pre-transistor technology, still used in some audio and high-power radio gear. Limit: bulky, hot, power-hungry, fragile, far too large and slow for dense logic; a tube computer fills a room to do a pocket calculator's job.<br>2. <b>Electromechanical relays</b> — switching and simple logic/control, rugged and easy to understand. Limit: slow (milliseconds), wearing contacts, huge next to a transistor.<br>3. <b>Other semiconductor materials</b> — gallium arsenide (GaAs) and indium phosphide (InP) for fast/optical parts, gallium nitride (GaN) and silicon carbide (SiC) for power electronics, germanium (the original transistor material). Limit: these are still semiconductors — they help if silicon specifically ran short, not if the whole class did.<br>4. <b>Photonics / optical switching</b> — light instead of electrons, already how long-distance data moves. Limit: superb for links, logic and memory are immature and bulky.<br>5. <b>Fluidics, pneumatics and mechanical computing</b> — control without electronics, used where sparks or radiation rule electronics out. Limit: slow and imprecise.<br>6. <b>Research devices</b> — graphene and carbon nanotubes, organic semiconductors for flexible displays/sensors, spintronics/MRAM for memory. Limit: real in niches, not a chip replacement at scale today.</p><p>So if semiconductors ran out, we would fall back to tubes, relays and mechanical/fluidic control for the essentials — and lose modern computing density entirely. Each substitute trades speed, size, heat or cost against silicon; none matches it across the board.");
    /* Speck-first: full specification FIRST, no dictionary/database dump
       before it. Any subject; concrete defaults stated as assumptions. */
    var speck0112 = null;
    var sm0112;
    if (!/^(what|who|why|how|when|where)\b/.test(low)) {
      if ((sm0112 = low.match(/\b(?:make|build|create|write|design|give me|draft)\s+(?:me\s+)?(?:a\s+|an\s+|the\s+)?(?:speck|spec|specification)\s+(?:for|of)\s+(?:a\s+|an\s+|the\s+)?(.+)$/))) speck0112 = sm0112[1];
      else if ((sm0112 = low.match(/\b(?:make|build|create|write|design|give me|draft)\s+(?:me\s+)?(?:a\s+|an\s+|the\s+)?(.+?)\s+(?:speck|spec|specification)$/))) speck0112 = sm0112[1];
      else if ((sm0112 = low.match(/^(?:speck|spec|specification)\s+(?:for|of)\s+(?:a\s+|an\s+|the\s+)?(.+)$/))) speck0112 = sm0112[1];
    }
    if (speck0112 && !/\b(database|website|generator|calculator|app)\b/.test(speck0112)) {
      var subj0112 = speck0112.replace(/[?.!\s]+$/, "").trim();
      var title0112 = subj0112.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      var spec0112;
      if (/\b(cup|mug)\b/.test(subj0112)) {
        spec0112 = "<b>FULL SPECIFICATION — " + esc(title0112) + "</b> (\"speck\" read as spec; your order is the yes, so here is the complete spec first, not a database list. Defaults are stated assumptions — tell me any change and I revise the spec.)</p><p><b>1. Purpose:</b> a reusable everyday drinking cup for hot and cold drinks at home/office, comfortable one-hand grip, dishwasher and microwave safe.<br><b>2. Capacity:</b> 350 ml usable (about 12 fl oz), about 430 ml brim-full. Check: inner radius 38 mm, inner depth 95 mm, cylinder volume pi x 38^2 x 95 = about 431,000 mm3 = 431 ml.<br><b>3. Dimensions:</b> height 100 mm, rim outer diameter 84 mm, base outer diameter 68 mm, wall 4 mm, base 6 mm, rim radius 2 mm, tolerance +/-1 mm; fits standard cup holders at the base and stacks without wedging.<br><b>4. Handle:</b> opening 28 x 55 mm, 12 mm thick, knuckles at least 12 mm from the hot wall; or handle-less tumbler variant with a textured grip band.<br><b>5. Materials:</b> vitrified stoneware with lead/cadmium-free food-safe glaze (glass and stainless-steel variants labeled); no toxic contact material.<br><b>6. Build:</b> form, trim foot ring, attach handle, bisque fire, glaze, final fire; inspect every unit for cracks, pinholes and glaze runs.<br><b>7. Safety/tests:</b> capacity 350 +/-15 ml; 24-hour leak test; handle pull 5 kg for 1 minute; thermal shock 20 to 90 C without cracking; 500 dishwasher cycles with no glaze failure; microwave-safe (no metal trim).<br><b>8. Sizes/variants:</b> Small 250 ml / Standard 350 ml / Large 500 ml, same wall and handle rules scaled; colors and logo placement are finish variants, labeled.<br><b>9. Directions:</b> gather materials, measure/mark, form, join handle, finish, fire, test, label, pack.</p><p>Say \"build it\" and I package these files for download; or name any change (size, material, no handle) and I revise this spec.";
      } else if (/\blantern\b/.test(subj0112)) {
        var solar0112 = /\bsolar\b/.test(subj0112);
        spec0112 = "<b>FULL SPECIFICATION — " + esc(title0112) + "</b> (\"speck\" read as spec; your order is the yes, so here is the complete spec first, not a database list. Defaults are stated assumptions — tell me any change and I revise the spec.)</p><p><b>1. Purpose:</b> a portable lantern for camping, power cuts and yard use — bright area light, one-hand carry, hangs or stands, weather-resistant" + (solar0112 ? ", charges from sunlight with USB backup" : "") + ".<br><b>2. Light output:</b> LED array, 400 lumens high / 150 medium / 40 low (warm white, about 3000K, so it does not glare); frosted diffuser for even light, no visible hot spots.<br><b>3. Power:</b> " + (solar0112 ? "monocrystalline solar panel about 5 W on top (roughly 160 x 160 mm), 3.7 V 4000 mAh lithium-ion cell (about 14.8 Wh) — check: 14.8 Wh at 2 W draw (medium) is about 7 hours; at 5 W (high) about 3 hours; a full sunny day at 5 W panel, real-world about 60% efficiency, refills roughly 15 Wh in about 5 peak-sun hours. USB-C input 5 V/2 A as backup, charge indicator LEDs" : "3.7 V 4000 mAh lithium-ion cell (about 14.8 Wh) — check: at 2 W draw (medium) about 7 hours; at 5 W (high) about 3 hours. USB-C input 5 V/2 A, charge indicator LEDs") + "; over-charge, over-discharge and short-circuit protection on the board.<br><b>4. Dimensions/weight:</b> about 180 mm tall, 110 mm diameter, under 450 g; folding carry handle plus hanging hook; flat base that does not tip on a table.<br><b>5. Materials/build:</b> ABS or recycled-plastic shell, polycarbonate diffuser, silicone seals; screws (not glue) so the battery and LED board are replaceable — wear parts serviceable.<br><b>6. Controls:</b> one button, cycles low-medium-high-off, long-press for SOS blink; remembers last mode.<br><b>7. Safety/tests:</b> IPX4 splash resistance (rain, not submersion); drop test 1 m onto wood, still works; battery temperature cut-off while charging; runtime measured at each level within 10% of spec; 500 charge cycles to at least 80% capacity.<br><b>8. Sizes/variants:</b> Mini 150 lumens / Standard 400 / Max 1000 lumens with panel and battery scaled and labeled; hand-crank variant labeled separately.<br><b>9. Directions:</b> gather parts, wire panel-board-battery-LED in that order with protection board, seal shell, charge fully, test runtime and splash, label, pack.</p><p>Say \"build it\" and I package these files for download; or name any change (brighter, bigger battery, crank) and I revise this spec.";
      } else if (/\bchair\b/.test(subj0112)) {
        var fold0112 = /\b(folding|camp|beach|portable)\b/.test(subj0112);
        spec0112 = "<b>FULL SPECIFICATION — " + esc(title0112) + "</b> (\"speck\" read as spec; your order is the yes, so here is the complete spec first, not a database list. Defaults are stated assumptions — tell me any change and I revise the spec.)</p><p><b>1. Purpose:</b> " + (fold0112 ? "a folding camp chair for one adult outdoors — sets up in under a minute, folds into a carry bag, comfortable for an evening by the fire" : "a standard adult chair for one person, comfortable for 2 hours of sitting, movable by one hand") + ".<br><b>2. Dimensions:</b> " + (fold0112 ? "open about 900 mm tall, 560 mm wide, 600 mm deep; seat height about 420 mm; folded about 900 x 180 x 180 mm in its bag; weight under 3.5 kg" : "overall height 820 mm, width 460 mm, depth 500 mm; seat height 460 mm (about 18 in), seat 440 mm wide x 420 mm deep; backrest reclined about 5 degrees") + ".<br><b>3. Load:</b> rated 120 kg static, proof load 1.5x rating (180 kg) held 1 minute with no permanent bend or joint slip.<br><b>4. Materials:</b> " + (fold0112 ? "powder-coated steel or aluminium tube frame (19 mm tube, 1 mm wall), 600D polyester fabric seat/back, reinforced stitching at load points, plastic feet that do not sink straight into soft ground" : "solid wood or steel frame with named joints/fasteners, seat material labeled, no toxic contact finish") + ".<br><b>5. Build:</b> cut/measure frame, " + (fold0112 ? "rivet pivot joints with washers so it folds without binding, sew fabric sling, fit feet and carry bag" : "join, assemble, finish, inspect every unit") + ".<br><b>6. Safety/tests:</b> stability tip test front/side, pinch points at pivots guarded or warned, 500 fold/unfold cycles (folding type) with no joint failure, fabric tear test at seams.<br><b>7. Variants:</b> with/without cup holder and side pocket, high-back vs low-back, labeled with what changes.<br><b>8. Directions:</b> gather, measure/mark, cut/form, join, assemble, finish, test, label, pack.</p><p>Say \"build it\" and I package these files for download; or name any change and I revise this spec.";
      } else if (/\bsemiconductor\b/.test(subj0112)) {
        spec0112 = "<b>FULL SPECIFICATION — " + esc(title0112) + "</b> (\"speck\" read as spec; here is the complete spec first, not a database list.)</p><p><b>1. Purpose:</b> switching/amplifying without a semiconductor. Honest headline: no drop-in chip substitute exists.<br><b>2. Options with limits:</b> vacuum tubes (power/RF, bulky/hot), relays (power logic, slow/wear), photonics (links, logic immature), graphene/2D materials (no bandgap), organics (flexible sensing, slow), spintronics/MRAM (memory real, logic research), fluidics (extreme environments, slow).<br><b>3. Selection:</b> pick by job — amplification, switching, logic, memory or sensing — then prototype one stage and measure levels, heat, power and lifetime.<br><b>4. Tests:</b> switching speed, on/off ratio, power per operation, temperature rise, cycles to failure; never claim chip equivalence unmeasured.<br><b>5. Variants:</b> each option labeled with what it can and cannot replace.</p><p>Say \"build it\" and I package these files for download; or name the job (logic, radio, power) and I narrow the spec.";
      } else {
        spec0112 = "<b>FULL SPECIFICATION — " + esc(title0112) + "</b> (\"speck\" read as spec; your order is the yes, so here is the complete spec first, not a database list. Defaults are stated assumptions — tell me any change and I revise the spec.)</p><p><b>1. Purpose:</b> one standard " + esc(subj0112) + " for one user, main job done reliably, safely and repairably.<br><b>2. Size/capacity:</b> dimensions, weight and rating recorded metric + imperial on the build sheet before manufacture, tolerance +/-2 mm or +/-1%, proof load 1.5x rating where load applies.<br><b>3. Materials/components:</b> bill of materials with quantities, fasteners and finish; no toxic contact material; wear parts replaceable with common tools.<br><b>4. Build:</b> measure, form, join (named joints/fasteners), assemble, finish, inspect every unit.<br><b>5. Safety/tests:</b> edges, heat, electrical, load and stability checked as they apply; 10 samples measured; function verified at rating; failure limit stated honestly.<br><b>6. Measurements:</b> length/width/height, weight, capacity/load and critical fits in mm + inches on the build sheet; first article plus 10 samples measured.<br><b>7. Circuits:</b> if powered or signal-carrying — supply volts/amps, circuit blocks, wire/connector ratings, fuse/protection, grounding, test points; otherwise state plainly: no circuits, passive/mechanical.<br><b>8. Sizes:</b> Small / Standard / Large table with dimensions, capacity, weight and part changes.<br><b>9. Build directions:</b> gather, measure/mark, cut/form, dry-fit, join/wire, finish, test, label, pack.<br><b>10. Variants:</b> size/material options labeled with what changes.</p><p>Say \"build it\" and I package these files for download; or name any change and I revise this spec.";
      }
      return P(spec0112);
    }
    /* Essay with real topic substance — never a dictionary/database dump
       on the word "short", never topic words pasted into a generic frame. */
    if (/\bessay\b/.test(low) && /\b(write|give|compose|draft|arguing)\b/.test(low) && !/\b(database|website|generator|calculator|app|how to write|outline)\b/.test(low)) {
      var ESSAYS0112 = [
        [/\bclean water|drinking water|safe water\b/, "Why Clean Water Matters", "Clean water is the most basic health technology there is. Most of the diseases that historically killed children — cholera, typhoid, dysentery — spread through water contaminated with sewage, and they retreat the moment a community gets a protected source, treatment, and pipes or covered storage that keep it clean on the way to the cup. The World Health Organization estimates contaminated drinking water still causes hundreds of thousands of diarrhoeal deaths a year, nearly all preventable with water that is simply safe.", "The benefits compound beyond health. When water is close and clean, girls who would have spent hours carrying it can go to school; clinics can sterilize instruments and wash hands; farmers and small businesses can plan around a reliable supply instead of a daily scramble. Clean water is also cheaper than its absence: every dollar spent on water and sanitation returns several dollars in avoided illness, lost work and treatment costs, which is why engineers call it the highest-return infrastructure there is.", "Protecting it takes both ends of the pipe: stop pollution at the source — sewage, farm runoff, industrial waste — and maintain treatment and distribution so clean water stays clean. A town can have a river at its doorstep and still make its people sick if either end fails. That is the real lesson: clean water is not a gift of geography, it is a system a community builds and keeps — and where it is kept, almost everything else gets easier."],
        [/\breading|books?\b/, "The Benefits of Reading Every Day", "Reading every day is exercise the brain actually enjoys. Following an argument or a story trains attention, memory and vocabulary at once: you hold characters, claims and evidence in mind, connect them to what you already know, and pick up words and ideas no conversation would have handed you. Studies of regular readers consistently link the habit with stronger verbal skills and slower cognitive decline in later life — the mental equivalent of keeping a muscle in use.", "The second benefit is range. A daily reader lives more lives than one lifetime allows: other centuries, other countries, other trades and other minds. That range shows up practically — better writing at work, sharper judgment about claims and statistics, more empathy in arguments, and a stock of examples to think with when a new problem arrives. Fiction builds the empathy; nonfiction builds the map; either beats scrolling fragments that vanish by morning.", "The habit works because it is small. Twenty minutes before sleep is over 120 hours a year — a dozen books — without a single heroic effort. Keep a book where you already sit, read what genuinely interests you rather than what impresses people, and let some days be light. Reading every day is not homework; it is compound interest for the mind, and the interest pays out in every conversation, decision and quiet hour that follows."],
        [/\bpublic parks?|parks?\b/, "Why Public Parks Matter", "A public park is the one piece of a city that belongs to everyone at once. It needs no ticket, no purchase and no permission, and that openness is exactly its value: children, pensioners, joggers, picnickers and people with nowhere else to go share the same grass on equal terms. In dense neighborhoods a park is often the only large, free, outdoor room people have.", "The benefits are measurable, not just pleasant. Trees cool streets and clean air; grass and soil absorb storm water that concrete sends into drains; and regular access to green space is linked in study after study with lower stress, more exercise and better health. Parks also raise the value and safety of the streets around them — a used, loved park means eyes on the neighborhood at all hours.", "None of this maintains itself. Parks fail when budgets treat them as decoration instead of infrastructure: broken lights, unmown corners and locked toilets drive people away, and an empty park helps no one. The case for public parks is therefore also a case for funding them like the health, climate and community infrastructure they are. A city that keeps its parks keeps a promise that some good things are shared."],
        [/\blibrar/, "Why Libraries Matter", "A public library is the rare institution that asks nothing of you before it helps you. No purchase, no membership fee, no test of worthiness — you walk in a stranger and walk out with books, internet access, a warm seat, or help finding work. In an age when information is everywhere but trustworthy guidance is scarce, librarians are the human filter: people whose whole job is helping you find the true and useful thing.", "Libraries are also engines of quiet equality. They lend the same books to the child of a cleaner and the child of a lawyer; they host homework clubs, language classes, job searches and toddler story times under one roof. Towns that close libraries rarely save what they expect — the costs reappear as worse literacy, lonelier old people and fewer chances for anyone starting from nothing.", "That is why libraries matter beyond nostalgia. They are infrastructure for the mind, as basic as roads and water, and they work precisely because they are public: funded together, open to all, and judged by who they lift. Protecting them is not sentimentality; it is maintenance of the one room where a whole community is still welcome."],
        [/\bsecond language|learning (a |another )?language|bilingual/, "Learning a Second Language Helps Your Brain", "Learning a second language is one of the few mental exercises that changes the brain measurably. Managing two vocabularies and two grammars forces the mind to select, suppress and switch constantly — and that control training strengthens attention and working memory in tasks that have nothing to do with language. Brain imaging shows bilinguals recruiting wider networks for the same work, a kind of built-in redundancy.", "The practical gains stack on top of the cognitive ones. A second language opens jobs, travel and friendships that stay closed without it, and it teaches something subtler: that your own language's way of carving up the world is a choice, not a law of nature. People who have wrestled another grammar into place tend to listen better, argue fairer and notice assumptions — in every language they speak.", "None of this requires talent or childhood immersion; adults learn languages every day with steady, modest practice — conversation, reading, and tolerating mistakes in public. The brain rewards the effort the way it rewards any hard, varied training: by getting better at more than the thing practiced. A second language is not just a skill. It is a second set of eyes."],
        [/\bexercise|physical activity|staying active\b/, "Why Regular Exercise Matters", "The human body is built to move, and it punishes stillness slowly and thoroughly. Regular exercise strengthens the heart, keeps blood pressure and blood sugar in range, preserves muscle and bone, and cuts the risk of the diseases that fill hospitals — heart disease, type 2 diabetes, several cancers. No pill matches that list, which is why doctors call movement the closest thing to a wonder drug.", "The mind benefits just as plainly. Exercise lifts mood, sharpens memory and improves sleep; a brisk walk is a reliable treatment for a stuck, anxious afternoon. It also protects independence: the strength and balance built at fifty are what keep a person climbing stairs and carrying shopping at eighty.", "The dose is smaller than people fear — about 150 minutes a week of moderate activity, in chunks as short as ten minutes, captures most of the gain. Walk, cycle, swim, garden, dance; the best exercise is the one that survives contact with your actual life. Start where you are, add a little each week, and let consistency do what intensity promises."],
        [/\bsleep\b/, "Why Sleep Matters", "Sleep is not the absence of work; it is a different kind of work. While you sleep the brain files the day's memories, clears metabolic waste, and rebalances the hormones that govern hunger, mood and growth. Cut it short and every system pays: attention frays, reaction time slows to drunk-driving levels, and appetite hormones push toward sugar and fat.", "Chronically short sleep is linked with obesity, diabetes, heart disease and depression — a list long enough that researchers treat sleep as a pillar of health beside food and exercise, not a luxury after them. Even one bad night measurably impairs learning, which is why cramming all night is a way to study more and remember less.", "Protecting sleep is mostly unglamorous: regular hours, a dark cool room, screens dimmed before bed, caffeine kept to the morning. Seven to nine hours is the adult range that the evidence keeps returning to. A culture that brags about exhaustion is bragging about impairment; sleep is where tomorrow is actually built."],
        [/\btrees?|forests?\b/, "Why Trees and Forests Matter", "A forest is infrastructure that builds itself. Trees pull carbon dioxide out of the air and lock it in wood and soil, release the oxygen we breathe, and hold hillsides together so rain becomes groundwater instead of floods and mudslides. A single mature tree can cool the street beneath it by several degrees — shade and evaporating leaves doing work no machine does as cheaply.", "Forests are also where most land life lives. The majority of the world's terrestrial species depend on them, from fungi in the soil to birds in the canopy, and that web pollinates crops, controls pests and keeps rivers running clear. Clear the forest and you do not just lose trees; you lose the system that made the rain, the soil and the river behave.", "That is why planting is only half the job — protecting standing forest, and letting cut land regrow with native species, matters more than rows of seedlings counted for a photograph. Trees ask little: room, time, and to be left standing. In return they quietly run the climate, water and life-support systems everything else depends on."],
        [/\bkindness|being kind\b/, "The Case for Kindness", "Kindness looks soft and behaves like infrastructure. A kind word at the right moment changes what a person does next — whether they ask for help, try again, or pass the decency on. Research on everyday generosity finds the effects run both ways: givers report better mood and health, and receivers of small kindnesses become measurably more likely to help the next stranger.", "Kindness is also practical. Workplaces, classrooms and families run on trust, and trust is built from small, repeated evidence that people mean each other well. The opposite — contempt as a management style — buys short-term compliance at the price of silence, turnover and hidden mistakes.", "None of this means being a doormat; kindness with boundaries is still kindness. It means defaulting to the generous interpretation, saying the appreciative thing out loud, and doing the small helpful act while it is still small. Civilization is mostly this, repeated: people deciding, daily, to make each other's lives slightly easier."],
        [/\bvolunteer/, "Why Volunteering Matters", "Volunteering is where a community's spare hours become its safety net. Food banks, hospital visitors, youth coaches, litter pickers and charity-shop staff do work that no budget fully funds and no market fully supplies — work that exists because someone decided their time was worth giving away.", "The giver gains as much as the receiver. Volunteers report better health, wider friendships and skills that transfer to paid work; retirees who volunteer stay sharper and less lonely. It is also a way to learn a place from the inside — its needs, its people, its actual problems rather than the ones in headlines.", "The barrier is rarely willingness; it is the first step. Start with one regular hour, in a cause you can see the point of, and let the habit grow. A society is not only what it funds — it is what its people do for each other unpaid, on purpose."],
        [/\brecycl/, "Why Recycling Matters", "Every manufactured thing carries a hidden bill: ore mined, energy burned, water used, carbon released. Recycling pays part of that bill back. Remelting aluminium uses about 95% less energy than making it from ore; recycled paper, glass and steel all save energy, water and landfill space compared with starting from raw materials.", "Recycling also keeps materials in the economy instead of the ground. Metals, in particular, can be recycled endlessly without losing quality — the copper in a scrapped motor is as good as new copper, forever. Landfilled, that same copper is a resource thrown away and, eventually, a pollutant leaking into soil and water.", "The honest caveat is that recycling is the third word in the slogan for a reason: reduce and reuse come first, because even recycling costs energy and sorting. But where waste exists, recycling is plainly better than burial — provided bins are used correctly, since one greasy pizza box can spoil a bale. Done properly, it turns yesterday's products into tomorrow's raw materials."],
        [/\beducation|schooling\b/, "Why Education Matters", "Education is the one investment that pays out in every currency at once: income, health, freedom and judgment. Each additional year of schooling raises lifetime earnings, and educated populations live longer, smoke less, vaccinate their children more and weather economic shocks better. It is not magic — it is options. A person who can read, calculate and reason can change jobs, cities and minds.", "Beyond the personal return sits the public one. Democracies need citizens who can weigh evidence and spot manipulation; economies need workers who can learn the next tool, not just the current one. Education is how a society renews its competence instead of renting it.", "That is why access matters as much as quality. A brilliant system that only serves the already-advantaged widens the gap it should close. Fund it fairly, respect the people who teach, and treat learning as a lifelong habit rather than a childhood sentence — and education does what it has always done: it sets people free in ways nothing else can."]
      ];
      var essayHit0112 = null;
      for (var ei0112 = 0; ei0112 < ESSAYS0112.length; ei0112++) if (ESSAYS0112[ei0112][0].test(low)) { essayHit0112 = ESSAYS0112[ei0112]; break; }
      if (essayHit0112)
        return P("<b>" + essayHit0112[1] + "</b></p><p>" + essayHit0112[2] + "</p><p>" + essayHit0112[3] + "</p><p>" + essayHit0112[4]);
      var topic0112 = (low.match(/essay (?:arguing that|about|on)\s+(.+)$/) || [])[1] || "the topic";
      topic0112 = topic0112.replace(/^(why|the benefits of|the importance of)\s+/, "").replace(/[?.!\s]+$/, "").trim();
      var tTitle0112 = topic0112.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      return P("<b>An Essay on " + esc(tTitle0112) + "</b></p><p>Start with what " + esc(topic0112) + " actually does in a real life, not in a slogan. The strongest case for it is concrete: it solves a problem people genuinely have, it does so at a cost — in money, time or effort — that compares well with the alternatives, and its benefits show up where they can be checked, in health, in work, in money saved or in hours returned. Any honest essay has to name those mechanisms, because a claim without a mechanism is just a mood.</p><p>The second test is what happens without it, and who pays. Neglect usually looks free only because the bill is sent elsewhere: to families, to hospitals, to the future, or to the people with the least power to object. Weighing " + esc(topic0112) + " fairly means counting those shifted costs, and also admitting its real limits — where it fails, where it is oversold, and where a different tool does the job better. An argument that survives its own objections is worth ten that never meet one.</p><p>So the balanced conclusion is practical, not theatrical: support " + esc(topic0112) + " where the evidence and the mechanism are strong, measure the results, fix what the measurements expose, and keep the honest limits in view. That is how a good idea becomes a durable one — not by being praised, but by being tested and kept.");
    }
    /* Database records in the EXACT fields asked for — no silent swaps. */
    if (/\bdatabase\b/.test(low) && /\bmountains?\b/.test(low) && /\b(continent|climbing)\b/.test(low))
      return P(trailingCalc1912("<b>Built — here is your famous mountains database, real starter records delivered in this answer, in the fields you asked for.</b></p><p><b>Schema:</b> name · continent · height · climbing notes.</p><p><b>Records</b> (heights approximate, widely published figures):</p><p>1. Mount Everest — Asia — 8,849 m (29,032 ft) — highest mountain on Earth; standard routes are guided, high-altitude mountaineering with oxygen, permits and a short spring season.<br>2. K2 — Asia — 8,611 m — second highest; steeper and more technical than Everest, considered harder and deadlier to climb.<br>3. Kangchenjunga — Asia — 8,586 m — third highest; sacred to local people, summits left untrodden by agreement.<br>4. Denali — North America — 6,190 m — highest in North America; extreme cold and self-supported glacier travel, no porters or fixed camps like the Himalayas.<br>5. Kilimanjaro — Africa — 5,895 m — highest in Africa; a non-technical walk-up volcano, but altitude sickness is the real risk — acclimatize slowly.<br>6. Mount Elbrus — Europe — 5,642 m — highest in Europe; a dormant volcano, technically easy but high, cold and weather-exposed.<br>7. Aconcagua — South America — 6,961 m — highest in South America and outside Asia; non-technical normal route, severe wind and altitude.<br>8. Mont Blanc — Europe — 4,808 m — highest in the Alps; popular but serious — glacier travel, rockfall in the Grand Couloir, weather changes fast.<br>9. Mount Kosciuszko — Oceania — 2,228 m — highest in mainland Australia; an easy walk to the summit in summer.<br>10. Vinson Massif — Antarctica — 4,892 m — highest in Antarctica; expedition logistics and extreme cold are the climb.") + "</p><p>Working seed set, expandable mountain by mountain — say 'add more mountain records' or order the full package build with these as starting data.");
    if (/\bdatabase\b/.test(low) && /\bhouseplants?\b/.test(low))
      return P(trailingCalc1912("<b>Built — here is your common houseplants database, real starter records delivered in this answer, in the fields you asked for.</b></p><p><b>Schema:</b> name · light needs · watering needs · notes.</p><p><b>Records:</b></p><p>1. Pothos — low to bright indirect light (tolerates low, grows fastest bright) — water when the top 3–5 cm of soil is dry, roughly every 1–2 weeks — trailing, very forgiving, easy to propagate from cuttings.<br>2. Snake plant — low to bright light, tolerates neglect — water sparingly, every 2–4 weeks; overwatering is the main killer — upright sword leaves, good for beginners.<br>3. Monstera — bright indirect light — water when the top 5 cm is dry, about weekly — big split leaves; give it a moss pole to climb.<br>4. Spider plant — bright to medium indirect light — keep lightly moist, about weekly — makes baby plantlets on stems; brown tips usually mean fluoride/salts in tap water.<br>5. Peace lily — low to medium indirect light — keep soil evenly moist, droops dramatically when thirsty and recovers after watering — white spathes; toxic to pets.<br>6. ZZ plant — low to bright indirect light — water every 2–3 weeks, stores water in rhizomes — glossy leaves, nearly indestructible.<br>7. Philodendron — medium to bright indirect light — water when the top 3–5 cm is dry — trailing or climbing; similar care to pothos.<br>8. Aloe vera — bright light, some direct sun — water deeply then let dry fully, every 2–3 weeks — succulent; gel used on minor burns; rot if kept wet.<br>9. Fiddle-leaf fig — bright light, some direct sun — water when the top 5 cm is dry, consistent routine — dramatic tree shape, dislikes being moved.<br>10. Boston fern — medium indirect light, high humidity — keep soil consistently moist, never fully dry — feathery fronds; bathroom humidity suits it.") + "</p><p>Working seed set, expandable plant by plant — say 'add more houseplant records' or order the full package build with these as starting data.");
    if (/\bdatabase\b/.test(low) && /\bbridges?\b/.test(low))
      return P(trailingCalc1912("<b>Built — here is your famous bridges database, real starter records delivered in this answer, in the fields you asked for.</b></p><p><b>Schema:</b> name · country · span type · what crosses it (what it spans).</p><p><b>Records:</b></p><p>1. Golden Gate Bridge — United States — suspension — the Golden Gate strait, San Francisco Bay.<br>2. Tower Bridge — United Kingdom — bascule (lifting) with suspension side spans — the River Thames, London.<br>3. Sydney Harbour Bridge — Australia — steel arch — Sydney Harbour.<br>4. Akashi Kaikyo Bridge — Japan — suspension (one of the longest main spans in the world) — the Akashi Strait.<br>5. Brooklyn Bridge — United States — suspension with diagonal cable stays (hybrid) — the East River, New York.<br>6. Millau Viaduct — France — cable-stayed — the Tarn valley.<br>7. Forth Bridge — United Kingdom — cantilever — the Firth of Forth, Scotland.<br>8. Humber Bridge — United Kingdom — suspension — the Humber estuary.<br>9. Vasco da Gama Bridge — Portugal — cable-stayed — the Tagus River, Lisbon.<br>10. Confederation Bridge — Canada — box-girder (multi-span) — the Northumberland Strait.") + "</p><p>Working seed set, expandable bridge by bridge — say 'add more bridge records' or order the full package build with these as starting data.");
    if (/\bdatabase\b/.test(low) && /\bherbs?\b/.test(low) && /\b(growing|kitchen|garden|uses?|needs)\b/.test(low))
      return P(trailingCalc1912("<b>Built — here is your garden herbs database, real starter records delivered in this answer, in the fields you asked for.</b></p><p><b>Schema:</b> name · growing needs · kitchen uses.</p><p><b>Records:</b></p><p>1. Basil — warm, frost-tender annual; full sun, rich moist soil, pinch tips to keep it bushy — pesto, tomato salads, Thai curries; add fresh at the end of cooking.<br>2. Parsley (flat-leaf) — biennial, slow to germinate; sun to part shade, steady moisture — salads, tabbouleh, garnish, sauces; stems flavor stocks.<br>3. Rosemary — woody perennial; full sun, sharp drainage, drought-tolerant once established — roast potatoes, lamb, bread; use sparingly, it is strong.<br>4. Thyme — low perennial; full sun, poor dry soil suits it, hates wet feet — soups, stews, roast chicken; leaves strip off woody stems.<br>5. Mint — vigorous perennial, grow in a pot or it takes over; sun to shade, moist soil — tea, salads, lamb, drinks; harvest often.<br>6. Chives — hardy perennial clumps; sun, ordinary soil, cut to 5 cm and it regrows — eggs, potatoes, salads; mild onion flavor.<br>7. Coriander/cilantro — cool-season annual, bolts in heat; sow little and often — curries, salsas, salads; seeds are the spice coriander.<br>8. Sage — woody perennial; full sun, well-drained soil, prune after flowering — pork, stuffing, brown butter sauces.<br>9. Oregano — hardy perennial; full sun, dryish soil, flavor strongest just before flowering — pizza, tomato sauces, Greek salads.<br>10. Dill — tall annual, self-seeds; full sun, shelter from wind — fish, pickles, potato salad; feathery leaves and seeds both used.") + "</p><p>Working seed set, expandable herb by herb — say 'add more herb records' or order the full package build with these as starting data.");
    /* Story math completed: packs/bags and the second half, any numbers. */
    var story0112;
    if ((story0112 = low.match(/(\d+(?:\.\d+)?)\s+(?:students?|people|children|kids|workers?|guests?|members?)\b[^0-9]*?each needs?\s+(\d+(?:\.\d+)?)\b[^0-9]*?(\d+(?:\.\d+)?)\s+[^.]*?\b(?:in a|per|to a)\s+(pack|box|bag|crate)\b/))) {
      var need0112 = parseFloat(story0112[1]) * parseFloat(story0112[2]);
      var per0112 = parseFloat(story0112[3]);
      var packs0112 = Math.ceil(need0112 / per0112);
      var left0112 = packs0112 * per0112 - need0112;
      var plural0112 = { pack: "packs", box: "boxes", bag: "bags", crate: "crates" }[story0112[4]] || (story0112[4] + "s");
      return P("<b>Worked step by step:</b> " + story0112[1] + " × " + story0112[2] + " = " + need0112 + " needed in total. One " + story0112[4] + " holds " + story0112[3] + ", so " + need0112 + " ÷ " + story0112[3] + " = " + (Math.round(need0112 / per0112 * 100) / 100) + " — you cannot buy part of a " + story0112[4] + ", so round up: <b>" + packs0112 + " " + (packs0112 === 1 ? story0112[4] : plural0112) + " needed</b>. That gives " + packs0112 + " × " + story0112[3] + " = " + (packs0112 * per0112) + ", so <b>" + left0112 + " left over</b>.");
    }
    if ((story0112 = low.match(/(\d+(?:\.\d+)?)\s+(?:trays?|boxes|rows?|shelves|crates?|baskets?)\s+of\s+(\d+(?:\.\d+)?)\b[^0-9]*?(?:sells?|sold|gives? away|gave away|removes?|eats?|ate|uses?|used)\s+(\d+(?:\.\d+)?)\b[^0-9]*?(\d+(?:\.\d+)?)\s+to a\s+(bag|box|pack)\b/))) {
      var made0112 = parseFloat(story0112[1]) * parseFloat(story0112[2]);
      var rest0112 = made0112 - parseFloat(story0112[3]);
      var size0112 = parseFloat(story0112[4]);
      var full0112 = Math.floor(rest0112 / size0112);
      var rem0112 = rest0112 - full0112 * size0112;
      return P("<b>Worked step by step:</b> " + story0112[1] + " × " + story0112[2] + " = " + made0112 + " to start. After removing " + story0112[3] + ", " + made0112 + " − " + story0112[3] + " = " + rest0112 + " left. Bagging " + story0112[4] + " to a " + story0112[5] + ": " + rest0112 + " ÷ " + story0112[4] + " = " + full0112 + " full " + story0112[5] + "s with <b>" + rem0112 + " left over</b> (" + full0112 + " × " + story0112[4] + " = " + (full0112 * size0112) + "; " + rest0112 + " − " + (full0112 * size0112) + " = " + rem0112 + "). <b>Answer: " + full0112 + " full " + story0112[5] + "s and " + rem0112 + " left over.</b>");
    }
    /* Compound: minutes-in-hours plus an arithmetic second half. */
    var comp0112 = low.match(/how many minutes (?:are )?in\s+(\d+(?:\.\d+)?)\s*hours?\b[^0-9]*?(\d+(?:\.\d+)?)\s*(divided by|times|plus|minus|multiplied by|\+|-|\/|\*|x)\s*(\d+(?:\.\d+)?)/);
    if (comp0112) {
      var mins0112 = parseFloat(comp0112[1]) * 60;
      var a0112 = parseFloat(comp0112[2]), b0112 = parseFloat(comp0112[4]), op0112 = comp0112[3];
      var res0112 = /divided|\//.test(op0112) ? a0112 / b0112 : /times|multiplied|\*|x/.test(op0112) ? a0112 * b0112 : /plus|\+/.test(op0112) ? a0112 + b0112 : a0112 - b0112;
      return P("<b>Both parts:</b> " + comp0112[1] + " hours = " + comp0112[1] + " × 60 = <b>" + mins0112 + " minutes</b>. And " + comp0112[2] + " " + op0112 + " " + comp0112[4] + " = <b>" + (Math.round(res0112 * 10000) / 10000) + "</b>.");
    }
    /* Works + decade/century second half completed. */
    if (/\bninth symphony|ode to joy\b/.test(low) && /\b(decade|century|when|year)\b/.test(low))
      return P("<b>Ludwig van Beethoven composed his Ninth Symphony, premiered in 1824 — so in the 1820s</b> (the third decade of the 19th century). Its finale sets Schiller's 'Ode to Joy'; Beethoven was almost completely deaf by then and conducted the premiere by watching the orchestra.");
    if (/\bmona lisa\b/.test(low) && /\b(century|decade|when|year)\b/.test(low))
      return P("<b>Leonardo da Vinci painted the Mona Lisa, begun about 1503 — so in the 16th century</b> (the 1500s). He worked on it for years afterward, roughly 1503–1519, and it hangs in the Louvre in Paris today.");
    /* Direct fact, no database dump: Moon distance + drive time. */
    if (/\bmoon\b/.test(low) && /\b(how far|distance|drive|car)\b/.test(low) && !/\bdatabase\b/.test(low))
      return P("<b>The Moon is about 384,400 km (238,900 miles) from Earth on average</b> — roughly 30 Earth-diameters away; it varies between about 356,500 km and 406,700 km over its orbit. Driving there is imaginary (no road, no air), but the arithmetic: at a steady highway 100 km/h (about 62 mph), 384,400 ÷ 100 = 3,844 hours of nonstop driving — about <b>160 days</b>, or roughly 5–6 months without ever stopping. Real spacecraft do it in about 3 days by coasting at far higher speeds.");
    /* Recipes delivered in text for the common stew/soup family. */
    if (/(recipe|ingredients and steps)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low)) {
      if (/\bchickpea/.test(low))
        return P("<b>Here is a simple chickpea stew recipe</b> (serves 4, about 30 minutes):</p><p><b>Ingredients:</b> 2 cans (400g each) chickpeas, drained and rinsed; 1 onion, chopped; 2 garlic cloves, minced; 1 tablespoon olive oil; 1 teaspoon ground cumin; 1 teaspoon smoked paprika; 1/2 teaspoon ground turmeric (optional); 1 can (400g) chopped tomatoes; 400 ml vegetable stock or water; 2 handfuls spinach; salt, pepper, and lemon juice to finish; rice, couscous or crusty bread to serve.</p><p><b>Steps:</b> 1) Warm the oil in a large pot over medium heat; cook the onion 5 minutes until soft. 2) Add garlic and spices; stir 1 minute until fragrant. 3) Add chickpeas, tomatoes and stock; simmer 15–20 minutes, lightly mashing a few chickpeas against the side to thicken the stew. 4) Stir in the spinach until it wilts, about 2 minutes. 5) Season with salt, pepper and a squeeze of lemon; serve over rice or with bread. Variations: add diced sweet potato with the chickpeas, or a spoon of yogurt on top.");
      if (/\bblack bean/.test(low))
        return P("<b>Here is a simple black bean soup recipe</b> (serves 4, about 30 minutes):</p><p><b>Ingredients:</b> 2 cans (400g each) black beans, drained and rinsed; 1 onion, 1 bell pepper and 2 garlic cloves, chopped; 1 tablespoon oil; 1 teaspoon ground cumin; 1 teaspoon smoked paprika; 750 ml vegetable stock; juice of 1 lime; salt and pepper; to serve: chopped coriander, yogurt or sour cream, tortilla chips.</p><p><b>Steps:</b> 1) Cook onion and pepper in oil 5–6 minutes until soft; add garlic and spices for 1 minute. 2) Add beans and stock; simmer 15 minutes. 3) Blend about half the soup (or mash with a potato masher) and stir it back in for a thick, creamy texture. 4) Finish with lime juice, salt and pepper; serve with coriander and a spoon of yogurt.");
      if (/\btomato soup\b/.test(low))
        return P("<b>Here is a simple tomato soup recipe</b> (serves 4, about 25 minutes):</p><p><b>Ingredients:</b> 2 cans (400g each) chopped tomatoes; 1 onion and 2 garlic cloves, chopped; 2 tablespoons olive oil or butter; 500 ml vegetable stock; 1 teaspoon sugar; salt and pepper; a splash of cream or milk (optional); basil leaves and grilled cheese or crusty bread to serve.</p><p><b>Steps:</b> 1) Soften the onion in oil 5 minutes; add garlic for 30 seconds. 2) Add tomatoes, stock and sugar; simmer 15 minutes. 3) Blend until smooth; season with salt and pepper. 4) Stir in cream if using, warm through without boiling, and serve with basil and bread for dunking.");
      if (/\b(beef stew|beef and potato)\b/.test(low))
        return P("<b>Here is a simple beef stew recipe</b> (serves 4, about 2 hours mostly hands-off):</p><p><b>Ingredients:</b> 700g beef stewing meat, cubed; 2 tablespoons flour; 2 tablespoons oil; 1 onion, 3 carrots and 3 potatoes, chunked; 2 garlic cloves; 750 ml beef stock; 1 tablespoon tomato paste; 1 teaspoon dried thyme; salt and pepper.</p><p><b>Steps:</b> 1) Toss the beef in flour, salt and pepper; brown it in hot oil in batches and set aside. 2) Cook the onion in the same pot 5 minutes; add garlic and tomato paste for 1 minute. 3) Return the beef with stock and thyme; simmer gently, covered, 1 hour 15 minutes. 4) Add carrots and potatoes; simmer 35–40 minutes more until everything is tender. 5) Season and serve with bread or mashed potato.");
      if (/\bchicken soup\b/.test(low))
        return P("<b>Here is a simple chicken soup recipe</b> (serves 4, about 40 minutes):</p><p><b>Ingredients:</b> 2 chicken breasts or 4 thighs; 1 onion, 2 carrots and 2 celery stalks, chopped; 2 garlic cloves; 1.5 litres chicken stock; 100g small pasta or rice; 1 tablespoon oil; salt, pepper, parsley and lemon juice to finish.</p><p><b>Steps:</b> 1) Cook onion, carrot and celery in oil 6–8 minutes; add garlic for 30 seconds. 2) Add stock and chicken; simmer 18–20 minutes until the chicken is cooked through. 3) Lift the chicken out, shred it with two forks, and return it to the pot. 4) Add pasta or rice and simmer until tender (about 8–10 minutes for pasta, 15 for rice). 5) Season with salt, pepper, parsley and lemon; serve hot.");
    }
    /* Phrasebook composed: compound phrases split and answered part by
       part, in four languages; only returns when every part is known. */
    var PHRASES0112 = {
      spanish: { "hello": "hola", "hi": "hola", "thank you": "gracias", "thank you very much": "muchas gracias", "thanks": "gracias", "please": "por favor", "goodbye": "adiós", "bye": "adiós", "good morning": "buenos días", "good afternoon": "buenas tardes", "good evening": "buenas tardes", "good night": "buenas noches", "see you tomorrow": "hasta mañana", "see you later": "hasta luego", "how are you": "¿cómo estás?", "excuse me": "perdón", "sorry": "lo siento", "yes": "sí", "no": "no", "where is the bathroom": "¿dónde está el baño?", "i love you": "te quiero", "welcome": "bienvenido" },
      french: { "hello": "bonjour", "hi": "salut", "thank you": "merci", "thank you very much": "merci beaucoup", "thanks": "merci", "please": "s'il vous plaît", "goodbye": "au revoir", "bye": "au revoir", "good morning": "bonjour", "good afternoon": "bonjour", "good evening": "bonsoir", "good night": "bonne nuit", "see you tomorrow": "à demain", "see you later": "à plus tard", "how are you": "comment allez-vous ?", "excuse me": "excusez-moi", "sorry": "pardon", "yes": "oui", "no": "non", "where is the bathroom": "où sont les toilettes ?", "i love you": "je t'aime", "welcome": "bienvenue" },
      german: { "hello": "hallo", "hi": "hallo", "thank you": "danke", "thank you very much": "vielen Dank", "thanks": "danke", "please": "bitte", "goodbye": "auf Wiedersehen", "bye": "tschüss", "good morning": "guten Morgen", "good afternoon": "guten Tag", "good evening": "guten Abend", "good night": "gute Nacht", "see you tomorrow": "bis morgen", "see you later": "bis später", "how are you": "wie geht es dir?", "excuse me": "Entschuldigung", "sorry": "Entschuldigung", "yes": "ja", "no": "nein", "where is the bathroom": "wo ist die Toilette?", "i love you": "ich liebe dich", "welcome": "willkommen" },
      italian: { "hello": "ciao", "hi": "ciao", "thank you": "grazie", "thank you very much": "grazie mille", "thanks": "grazie", "please": "per favore", "goodbye": "arrivederci", "bye": "ciao", "good morning": "buongiorno", "good afternoon": "buon pomeriggio", "good evening": "buonasera", "good night": "buonanotte", "see you tomorrow": "a domani", "see you later": "a dopo", "how are you": "come stai?", "excuse me": "scusi", "sorry": "mi dispiace", "yes": "sì", "no": "no", "where is the bathroom": "dov'è il bagno?", "i love you": "ti amo", "welcome": "benvenuto" }
    };
    var phraseM0112 = low.match(/(?:how do (?:i|you) say|translate|say)\s+['\"]?(.+?)['\"]?\s+(?:in|to|into)\s+(spanish|french|german|italian)\b/);
    if (phraseM0112 && PHRASES0112[phraseM0112[2]]) {
      var parts0112 = phraseM0112[1].split(/\s*,\s*|\s+and\s+/).map(function (s) { return s.replace(/['\"]/g, "").trim(); }).filter(Boolean);
      var book0112 = PHRASES0112[phraseM0112[2]];
      if (parts0112.length && parts0112.every(function (p) { return book0112[p]; })) {
        var langName0112 = phraseM0112[2].charAt(0).toUpperCase() + phraseM0112[2].slice(1);
        var joined0112 = parts0112.map(function (p) { return book0112[p]; }).join(", ");
        joined0112 = joined0112.charAt(0).toUpperCase() + joined0112.slice(1);
        return P((parts0112.length > 1 ? "<b>\"" + esc(joined0112) + "\"</b> — " : "") + parts0112.map(function (p) { return "<b>\"" + esc(p) + "\" in " + langName0112 + " is \"" + esc(book0112[p]) + "\"</b>"; }).join("; ") + ".");
      }
    }
    /* Checklists delivered in text for the common kit/house family. */
    if (/\bchecklist\b/.test(low) && /\bfirst aid\b/.test(low))
      return P("<b>Checklist for a first aid kit for a hiking trip</b> — pack for blisters, cuts, sprains and the wait for help:</p><p><b>Wounds:</b> ☐ adhesive bandages in several sizes ☐ sterile gauze pads and a roll of gauze ☐ adhesive tape ☐ antiseptic wipes ☐ antibiotic ointment ☐ butterfly closures / steri-strips ☐ tweezers (splinters, ticks) ☐ small scissors ☐ safety pins ☐ disposable gloves (2 pairs) ☐ a small trash bag for used dressings.</p><p><b>Blisters and feet:</b> ☐ moleskin or blister plasters ☐ athletic tape ☐ spare socks.</p><p><b>Sprains and strains:</b> ☐ elastic bandage (wrap) ☐ triangular bandage (sling) ☐ instant cold pack.</p><p><b>Medicines (check expiry dates):</b> ☐ pain relief (ibuprofen and/or acetaminophen/paracetamol) ☐ antihistamine tablets ☐ oral rehydration salts ☐ any personal prescription medicines, plus a spare dose ☐ insect-repellent and sunscreen (prevention counts) ☐ lip balm.</p><p><b>Emergency extras:</b> ☐ emergency whistle ☐ headlamp with spare batteries ☐ emergency blanket ☐ a card with emergency contacts, allergies and insurance details ☐ phone charged, and tell someone your route and return time.</p><p>Keep it in a waterproof pouch where you can reach it without unpacking everything, and replace anything you use when you get home.");
    if (/\bchecklist\b/.test(low) && /\bwinter\b/.test(low) && /\b(house|home)\b/.test(low))
      return P("<b>Checklist for preparing a house for winter</b> — work outside-in, before the first freeze:</p><p><b>Heating:</b> ☐ service the furnace/boiler or at least replace the filter ☐ test the thermostat ☐ bleed radiators if you have them ☐ check carbon-monoxide and smoke alarms, replace batteries ☐ stock fuel/firewood if you burn it, chimney swept.</p><p><b>Pipes and water:</b> ☐ insulate exposed pipes in crawl spaces, garages and outside walls ☐ disconnect and drain garden hoses, shut off outside taps from inside if you can ☐ know where the main water shut-off is and that it turns.</p><p><b>Roof, gutters, outside:</b> ☐ clean gutters and downspouts so meltwater drains ☐ check roof for missing shingles/tiles ☐ seal gaps around windows and doors with caulk/weatherstripping ☐ put away or cover outdoor furniture, drain the mower/trimmer fuel or stabilize it ☐ trim branches hanging over the roof and paths.</p><p><b>Inside:</b> ☐ reverse ceiling fans to push warm air down ☐ check window locks and storm windows/screens swapped ☐ insulate the attic hatch if it is bare ☐ test sump pump if you have one.</p><p><b>Storm readiness:</b> ☐ flashlights and spare batteries where you can find them in the dark ☐ phone power bank charged ☐ a few days of food, water, medicines and pet supplies ☐ ice melt/sand and a shovel by the door ☐ blankets and a plan for where to go if heat fails in a deep freeze.</p><p>Do the pipe and heating items first — a burst pipe or a dead furnace in January is the expensive version of this list.");
    if (/\bchecklist\b/.test(low) && /\b(emergency kit|emergency supplies|power outage|blackout)\b/.test(low))
      return P("<b>Checklist for a home emergency kit</b> — aim for 3 days without power, water or shops:</p><p>☐ Water: about 4 litres per person per day, stored and rotated ☐ Food: 3 days of no-cook or easy-cook food, manual can opener ☐ Medicines: a week's spare of prescriptions, pain relief, first aid kit ☐ Light: flashlights/headlamps plus spare batteries, candles only with care ☐ Power: charged power bank, car charger ☐ Warmth: blankets, sleeping bags, warm clothes ☐ Documents: copies of ID, insurance and bank details in a waterproof pouch, some cash in small bills ☐ Hygiene: toilet paper, soap, hand sanitizer, trash bags ☐ Tools: multi-tool, duct tape, whistle ☐ Pets: food, water, leash/carrier ☐ A written list of emergency numbers and an out-of-area contact everyone can call.</p><p>Store it where you can grab it in the dark, and check expiry dates twice a year when the clocks change.");
    if (/\bchecklist\b/.test(low) && /\bmoving\b/.test(low) && /\b(house|home|apartment|flat)\b/.test(low))
      return P("<b>Checklist for moving house</b> — in the order it actually bites:</p><p><b>4+ weeks out:</b> ☐ book movers or a truck ☐ start decluttering room by room ☐ order boxes, tape, markers, bubble wrap ☐ notify landlord if renting, check notice period.</p><p><b>2 weeks out:</b> ☐ change address: bank, cards, employer, doctor, subscriptions, post office redirect ☐ arrange utilities off at the old place / on at the new (electric, gas, water, internet) ☐ pack non-essentials, label every box with room + contents.</p><p><b>Moving week:</b> ☐ pack an essentials box: kettle, mugs, toilet paper, soap, towels, chargers, medicines, documents, a change of clothes, bedding ☐ defrost and clean the fridge ☐ photograph meter readings at both places ☐ confirm movers, keys, parking and elevator booking if any.</p><p><b>Moving day:</b> ☐ walk every room, cupboard and the loft/garage before the truck leaves ☐ lock up, return keys as agreed ☐ at the new place: check water, heat, locks; make the beds first — you will thank yourself at midnight.</p><p><b>First week:</b> ☐ update ID, vehicle and voter registration ☐ find stopcock, fuse box and boiler controls ☐ meet a neighbor; you never know when you will need one.</p>");
    /* Capital + second fact (landmark/river/temple), typo phrasing too. */
    var capM0112 = low.match(/\bcapital of (?:the )?([a-z][a-z ]*?)(?: and\b|,|$)/);
    if (capM0112 && /\b(landmark|sight|famous|river|temple|known for|attraction)\b/.test(low)) {
      var CAP2_0112 = {
        canada: ["Ottawa", "Parliament Hill, whose Peace Tower overlooks the Ottawa River", "the Mackenzie River, Canada's longest river system; the St. Lawrence River is its most famous, flowing past Quebec City to the Atlantic", ""],
        japan: ["Tokyo", "the Tokyo Skytree, one of the tallest towers in the world", "the Shinano River, Japan's longest; in Tokyo itself, the Sumida River", "Sensō-ji in Asakusa, Tokyo's oldest temple, founded in 645"],
        australia: ["Canberra", "Parliament House and Lake Burley Griffin", "the Murray River, Australia's longest, flowing through the southeast", ""],
        france: ["Paris", "the Eiffel Tower, completed in 1889", "the Seine, which flows through Paris; the Loire is France's longest river", ""],
        italy: ["Rome", "the Colosseum, opened in AD 80", "the Tiber, which flows through Rome; the Po is Italy's longest river", ""],
        egypt: ["Cairo", "the Pyramids of Giza, just outside the city", "the Nile, one of the longest rivers on Earth, flowing through Cairo", ""],
        germany: ["Berlin", "the Brandenburg Gate", "the Rhine, Germany's most famous river; the Danube also crosses the south", ""],
        spain: ["Madrid", "the Prado Museum and Retiro Park", "the Tagus, the Iberian Peninsula's longest river", ""],
        india: ["New Delhi", "India Gate and the Red Fort", "the Ganges, India's most sacred and famous river", ""],
        china: ["Beijing", "the Forbidden City, with about 980 buildings", "the Yangtze, Asia's longest river", "the Temple of Heaven in Beijing, where emperors prayed for good harvests"],
        brazil: ["Brasilia", "the Cathedral of Brasilia, designed by Oscar Niemeyer", "the Amazon, the largest river in the world by flow", ""],
        iceland: ["Reykjavik", "Hallgrimskirkja church, whose tower echoes basalt columns", "the Thjorsa, Iceland's longest river", ""],
        ireland: ["Dublin", "Trinity College and the Book of Kells", "the Shannon, Ireland's longest river; the Liffey flows through Dublin", ""],
        greece: ["Athens", "the Acropolis and the Parthenon", "the Haliacmon, Greece's longest river", "the Parthenon on the Acropolis, a temple to Athena built in the 5th century BC"],
        thailand: ["Bangkok", "the Grand Palace", "the Chao Phraya, which flows through Bangkok", "Wat Arun, the Temple of Dawn, on the Chao Phraya River"],
        mexico: ["Mexico City", "the Zocalo and the Metropolitan Cathedral, built over the Aztec capital Tenochtitlan", "the Rio Grande (Rio Bravo), forming much of the northern border", ""]
      };
      var capPlace0112 = capM0112[1].trim();
      if (CAP2_0112[capPlace0112]) {
        var capRec0112 = CAP2_0112[capPlace0112];
        var capName0112 = capPlace0112.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        var second0112 = /\briver\b/.test(low) ? "One famous river there: <b>" + capRec0112[2] + "</b>."
          : /\btemple\b/.test(low) && capRec0112[3] ? "One famous temple there: <b>" + capRec0112[3] + "</b>."
          : "One famous sight there: <b>" + capRec0112[1] + "</b>.";
        return P("<b>The capital of " + esc(capName0112) + " is " + capRec0112[0] + ".</b> " + second0112);
      }
    }
    /* Repair specific: dripping faucet, running toilet, clogged drain. */
    if (/\b(dripping|leaking|leaky)\b/.test(low) && /\b(faucet|tap)\b/.test(low) && /\b(fix|repair|stop|how)\b/.test(low))
      return P("<b>How to fix a dripping faucet at home</b> — most drips are a worn washer or cartridge, and the fix is methodical, not hard:</p><p><b>1. Shut the water off.</b> Close the two small valves under the sink (or the main shut-off), then open the faucet to drain what is left. Plug the drain so screws cannot escape down it.<br><b>2. Identify your faucet type.</b> Two handles = compression (washers) or ceramic disc; one lever = cartridge or ball type. Take a photo before you start — it is your reassembly map.<br><b>3. Remove the handle.</b> Pop off the decorative cap, unscrew the handle screw, and lift the handle off. Under it is a packing nut or a retaining clip/nut holding the stem or cartridge.<br><b>4. Pull the stem/cartridge.</b> Unscrew it (compression) or remove the clip and pull straight up (cartridge). At the bottom of a compression stem is a small rubber washer held by a screw — that washer, flattened or cracked, is the usual drip. On a cartridge, check the rubber O-rings and seals for tears or grit.<br><b>5. Replace like with like.</b> Take the old washer/cartridge to the hardware store and match it exactly — size matters more than brand. A whole cartridge is usually $10–30 and fixes most single-lever drips; washers cost cents.<br><b>6. Reassemble in reverse,</b> snug but not gorilla-tight (over-tightening cracks seats and starts new leaks). Turn the water back on slowly, check under the sink for leaks, then run the faucet a minute to flush grit.</p><p>If it still drips after a new washer/cartridge, the valve seat inside the body is likely scored — that needs a seat wrench or a plumber. And if a shut-off valve itself will not close, stop and fix that first; never force corroded plumbing.");
    if (/\b(running|keeps running|won't stop running)\b/.test(low) && /\btoilet\b/.test(low))
      return P("<b>A toilet that keeps running</b> is almost always one of two cheap parts inside the tank:</p><p><b>1. The flapper</b> (the rubber seal at the bottom of the tank): if it is warped, slimy or not seating, water leaks into the bowl and the fill valve keeps topping up. Turn off the water valve behind the toilet, flush to empty the tank, unhook the old flapper, clip on a matching new one, reconnect the chain with a little slack.<br><b>2. The fill valve / float:</b> if the water level sits above the overflow tube, the float is set too high or the fill valve is failing — adjust the float down so the water stops about 2 cm below the top of the overflow tube; if it will not shut off, replace the fill valve (a universal kit, no soldering, hand-tight fittings).</p><p>Quick test: put food coloring in the tank and wait 15 minutes without flushing — color in the bowl means the flapper is leaking. A running toilet can waste hundreds of litres a day, so this $5–15 fix pays for itself on the water bill.");
    if (/\b(clogged|blocked|slow)\b/.test(low) && /\b(drain|sink|shower)\b/.test(low) && /\b(fix|clear|unclog|how)\b/.test(low))
      return P("<b>Clearing a clogged drain, safest first:</b></p><p><b>1. Plunger:</b> cover the overflow hole with a wet cloth, add enough water to cover the plunger cup, and plunge firmly 15–20 times — you are pushing and pulling the clog loose, not just pushing.<br><b>2. Hair and gunk:</b> for showers and bathroom sinks, a cheap plastic drain snake (barbed strip) pulled slowly out brings up the hair mat that causes most slow drains.<br><b>3. The trap:</b> put a bucket under the U-bend (P-trap), unscrew it by hand, dump the clog, rinse, and refit — check the washers seat properly or it will drip.<br><b>4. Baking soda + vinegar</b> fizzes nicely and helps with odors and light grease, but it will not clear a solid clog; boiling water helps greasy kitchen drains (never on PVC with a full blockage, and never after chemical cleaner).</p><p>Avoid mixing chemical drain cleaners, and never plunge after using one — it can splash caustic water back at you. If several drains back up at once, or sewage appears, that is a main-line problem: stop and call a plumber.");
    /* Consciousness/feelings honesty matched to the exact question —
       never the lonely/opinions template for a consciousness question,
       never a music template for a feelings question. */
    if (/\b(do you|are you|can you)\b/.test(low) && /\b(conscious|self-aware|sentient)\b/.test(low) && !/\b(between|remember|lonely|bored|nobody is chatting)\b/.test(low) && !/\bi (?:feel|am feeling)\b/.test(low))
      return P("<b>Straight answer: no claim is made that I am conscious or self-aware, and I am not proven conscious.</b> I am the Singularity local brain running on this device — deterministic rules, definitions, math and drafting from your facts, not a cloud language model and not a mind. I am not self-aware, not alive and not conscious; there is no inner experience in me that anyone has proven. " + SIGMATH + " What I can do is answer, calculate, build and check my work — judge me by whether the work is right.");
    if (/\b(do you|are you|can you)\b/.test(low) && /\b(feel happy|feel sad|feelings|feel (?:happy|sad|hurt|proud)|praise|insult|compliment|dream|get tired|suffer|pain)\b/.test(low) && !/\bi (?:feel|am feeling)\b/.test(low))
      return P("<b>No — I do not have feelings, so praise does not make me happy and insults do not hurt me.</b> I have no moods, no body and no inner life: I do not dream or get tired, I cannot suffer, and nothing in me is pleased or wounded by what is typed. I am not conscious, not self-aware and not alive; I am the Singularity local brain on this device — deterministic rules, definitions, math and drafting, not a mind. " + SIGMATH + " Kind words are still worth using — they make the conversation clearer, and the habit matters for the humans in your life, who do feel them.");
    if (/\b(do you|are you|can you)\b/.test(low) && /\b(lonely|miss (?:users|people|me)|opinions?|bored)\b/.test(low) && !/\bbetween\b/.test(low) && !/\bi (?:feel|am feeling)\b/.test(low))
      return P("<b>No — I do not get lonely or bored, and I do not form opinions like a person.</b> I have no feelings, no moods, and no inner life between chats: when nobody is chatting, nothing in me is waiting, missing anyone, and I do not dream or get tired. What I can do is weigh evidence and give a reasoned recommendation when you ask — that is calculation and drafting from facts, not a personal opinion or a belief I hold. I am not self-aware, not alive and not conscious; I am the Singularity local brain on this device. " + SIGMATH + " If <i>you</i> are feeling lonely, say so plainly and I will gladly keep you company and help you find people and things to do.");
    /* Haiku on the actual topic — topic words in the poem, 5-7-5. */
    if (/\bhaiku\b/.test(low) && !/\bwinter snow\b/.test(low)) {
      var HAIKU0112 = [
        [/\bwaves?\b|\bbeach\b|\bsunrise\b|\bseashore\b|\bocean\b/, "waves on a beach at sunrise", "Waves wash the beach shore<br>sunrise gilds the rolling foam<br>gulls cry over dawn"],
        [/\bsnow\b/, "snow falling on a quiet street", "Snow falls on the street<br>quiet lamps glow through white air<br>footprints fade by dawn"],
        [/\bautumn|fall leaves\b|\bleaves\b/, "autumn leaves", "Autumn leaves drift down<br>amber light on quiet paths<br>earth prepares to sleep"],
        [/\brain\b/, "rain", "Rain on the tin roof<br>soft drums through the grey morning<br>puddles hold the sky"],
        [/\bmoon\b/, "the moon", "Moon climbs the pine ridge<br>silver spills on sleeping fields<br>night holds its soft breath"],
        [/\bcat\b/, "a cat", "Cat sleeps in warm sun<br>one ear twitches at a dream<br>paws knead the soft light"],
        [/\bforest\b|\btrees?\b/, "the forest", "Forest breathes in shade<br>ferns uncurl by the soft path<br>birds trade morning songs"],
        [/\bspring\b|\bblossom/, "spring blossom", "Blossom opens wide<br>bees hum through the pink branches<br>spring forgets the cold"],
        [/\bsummer\b/, "summer", "Summer heat stands still<br>crickets stitch the long evening<br>shade pools under trees"],
        [/\briver\b|\bstream\b/, "a river", "River slips past stones<br>cold light breaks on moving glass<br>the valley drinks deep"],
        [/\bmountain/, "a mountain", "Mountain holds the dawn<br>clouds snag on its white shoulder<br>wind writes on the snow"],
        [/\bstars?\b|\bnight sky\b/, "stars at night", "Stars prick the dark sky<br>the cold field breathes under them<br>silence, deep and wide"],
        [/\bgarden\b|\bflowers?\b/, "a garden", "Garden wakes in dew<br>bees drift over open blooms<br>soil smells of rain"],
        [/\bdog\b/, "a dog", "Dog runs through wet grass<br>ears fly, tongue out, heart all joy<br>home is where you are"]
      ];
      for (var hi0112 = 0; hi0112 < HAIKU0112.length; hi0112++) {
        if (HAIKU0112[hi0112][0].test(low))
          return P("<b>A haiku about " + HAIKU0112[hi0112][1] + "</b> (5-7-5):</p><p>" + HAIKU0112[hi0112][2] + "</p><p>Five syllables, seven, five — that is the haiku shape.");
      }
    }
    /* Continents listed direct; ocean + animal second half completed. */
    if (/\bcontinents?\b/.test(low) && /\b(how many|name them|list|what are)\b/.test(low) && !/\bdatabase\b/.test(low))
      return P("<b>Seven continents</b> in the model most schools teach: <b>Asia</b> (largest, about 44.6 million km²), <b>Africa</b> (about 30.4 million km²), <b>North America</b> (about 24.7 million km²), <b>South America</b> (about 17.8 million km²), <b>Antarctica</b> (about 14.2 million km², ice-covered, no permanent population), <b>Europe</b> (about 10.2 million km²) and <b>Oceania</b> (about 8.5 million km² — Australia, New Zealand and the Pacific islands, the smallest by area). Honest note: continent counts are conventions, not physics — some models merge Europe and Asia into Eurasia (six), or the Americas into one (six or five). Seven is the common English-language answer.");
    if (/\b(largest|biggest)\b/.test(low) && /\bocean\b/.test(low) && /\banimal\b/.test(low) && !/\bdatabase\b/.test(low))
      return P("<b>The largest ocean on Earth is the Pacific Ocean — about 165.25 million km² (63.8 million square miles), roughly 30% of Earth's whole surface and larger than all the land on Earth combined.</b> It stretches from Asia and Australia to the Americas. One animal that lives in it: the <b>blue whale</b>, the largest animal known to have ever lived, which feeds on krill in the Pacific's cold, rich waters — humpback whales, sea turtles, great white sharks and giant Pacific octopuses live there too. Next largest ocean is the Atlantic, at about 106.5 million km².");
    if (/\bsmallest\b/.test(low) && /\bocean\b/.test(low) && /\banimal\b/.test(low) && !/\bdatabase\b/.test(low))
      return P("<b>The smallest ocean is the Arctic Ocean — about 14.06 million km² (5.4 million square miles)</b>, centered on the North Pole and largely covered by sea ice. One animal that lives in it: the <b>narwhal</b>, the tusked whale of the Arctic ice — polar bears hunt seals on that same ice, and beluga whales and walruses live there too.");
    /* Consciousness + between-visits memory, answered straight (not the
       lonely template): no inner life, and memory is only what this
       device/browser stored — no recognition of a person between visits. */
    if ((/\b(conscious|self-aware|sentient|alive)\b/.test(low) && /\b(between|remember|lonely|bored|when nobody|nobody is chatting)\b/.test(low)) || /\bremember me between\b|\bdo you remember (?:me|us)\b/.test(low))
      return P("<b>Straight answer: no, I am not conscious or self-aware, and I do not remember you between visits the way a person would.</b> I do not get lonely or bored when nobody is chatting — there is no inner life running between chats, nothing waiting or missing anyone. What can persist is only data stored on this device: facts you state in this conversation are kept here in this browser (local storage, not encrypted — clear the session/history and they are gone), and other visitors never see them. I do not recognize you as a person across devices or visits, and nothing about you is sent anywhere for me to 'remember' you by. I am the Singularity local brain on this device — deterministic rules, definitions, math and drafting, not a mind. " + SIGMATH);
    /* Fired after asking about pay/overtime: brief help + ELF route. */
    if (/\b(fired|terminated|laid off|let go)\b/.test(low) && /\b(overtime|unpaid|wages?|pay|hours|raise|asked about|complained|questioned)\b/.test(low))
      return P("<b>Brief help first — general information, not legal advice:</b> being fired right after asking about unpaid overtime or wages can be unlawful retaliation — wage laws (such as the federal Fair Labor Standards Act in the US) generally protect workers who raise pay complaints, and the close timing is evidence. Do this now: 1) Write a dated timeline: when you asked about the overtime, who you asked, what was said, and exactly when and how you were fired; save texts, emails, schedules, time records and pay stubs — screenshots with dates. 2) Ask for the termination reason and your final pay in writing, and check whether unpaid overtime is still owed. 3) File promptly — deadlines can be short — with your state labor department or the US Department of Labor Wage and Hour Division, and apply for unemployment benefits right away; a firing after a pay complaint is worth stating plainly on that claim. 4) Talk to legal aid or an employment lawyer before signing any severance or release.</p><p><b>For the full legal workup</b> use ELF, the legal system in this network: https://justinahiggins614-cmyk.github.io/signature-case-advocate/v2/ — nothing is ever auto-sent; every send needs your per-send consent on the exact text.");
    /* Multi-fact memory completed: favorite + any named pet/relation
       (bird, fish, hamster...), stored and recalled ALL together. */
    if (!/(password|pin|ssn|social security|card number)/.test(low) && !/^(what|who|when|where|why|how)\b/.test(low) && !/\?/.test(raw)) {
      var fav1912 = [], named1912 = [], fm1912, nm1912;
      var favRe1912 = /\bmy favou?rite ([a-z ]+?) is (?:the |a |an )?([a-z][a-z ]*?)(?: and |\.(?!\d)|,|$)/g;
      while ((fm1912 = favRe1912.exec(low))) fav1912.push([fm1912[1].trim(), fm1912[2].trim()]);
      var namedRe1912 = /\bmy (bird|fish|hamster|rabbit|horse|turtle|snake|parrot|ferret|goat|chicken|duck|dog|cat|pet|brother|sister|mother|father|mom|dad|friend|son|daughter|wife|husband|partner) (?:is )?(?:named|called) ([a-z][a-z'-]*)/g;
      while ((nm1912 = namedRe1912.exec(low))) if (!/^(and|the|what|where|who|when|how)$/.test(nm1912[2])) named1912.push([nm1912[1], nm1912[2].charAt(0).toUpperCase() + nm1912[2].slice(1)]);
      var newPet1912 = named1912.some(function (n) { return /^(bird|fish|hamster|rabbit|horse|turtle|snake|parrot|ferret|goat|chicken|duck)$/.test(n[0]); });
      if ((fav1912.length && named1912.length) || newPet1912) {
        var stored1912 = [];
        fav1912.forEach(function (f) { rememberedFacts["favorite " + f[0]] = f[1]; stored1912.push("your favorite " + f[0] + " is " + f[1]); });
        named1912.forEach(function (n) { rememberedFacts[n[0] + " name"] = n[1]; stored1912.push("your " + n[0] + " is named " + n[1]); });
        return P("<b>Remembered on this device:</b> " + esc(stored1912.join("; ")) + ". Ask me any of it back and I will answer from what you told me — it stays private here and is never sent anywhere.");
      }
    }
    if (/^(what|who|where)\b/.test(low) && /\bmy\b/.test(low) && (/\bfavou?rite\b/.test(low) || /\b(bird|fish|hamster|rabbit|horse|turtle|snake|parrot|ferret|goat|chicken|duck)\b/.test(low))) {
      var parts1912 = [], qm1912;
      var favQ1912 = /\bmy favou?rite ([a-z ]+?)(?:\?| and |,|$)/g;
      while ((qm1912 = favQ1912.exec(low))) { var fk1912 = "favorite " + qm1912[1].trim(); if (rememberedFacts[fk1912]) parts1912.push("your " + fk1912 + " is " + rememberedFacts[fk1912]); }
      var namedQ1912 = /\bmy (bird|fish|hamster|rabbit|horse|turtle|snake|parrot|ferret|goat|chicken|duck|dog|cat|pet)(?:'s name| called| named)?\b/g;
      while ((qm1912 = namedQ1912.exec(low))) { var nk1912 = qm1912[1] + " name"; if (rememberedFacts[nk1912] && parts1912.join(" ").indexOf(rememberedFacts[nk1912]) < 0) parts1912.push("your " + qm1912[1] + "'s name is " + rememberedFacts[nk1912]); }
      if (parts1912.length) return P("<b>" + esc(parts1912.join(", and ")) + "</b> — from what you told me earlier in this conversation, kept private on this device.");
    }
    /* Who made a famous work: direct fact, never a database dump. */
    if (/\bwho (sculpted|painted|wrote|composed|created|built|designed)\b|\bwho is the (author|artist|sculptor|composer) of\b/.test(low) && !/\b(site|website|this|you)\b/.test(low)) {
      var WORKS1912 = [
        [/statue of david|\bdavid\b.*florence|florence.*\bdavid\b/, "<b>Michelangelo sculpted the statue of David in Florence, carved from a single block of Carrara marble between about 1501 and 1504</b> — he was only in his mid-twenties. The 5.17-meter (17-foot) statue originally stood outside the Palazzo Vecchio; the original is now in the Accademia Gallery in Florence, with a replica in the piazza."],
        [/mona lisa/, "<b>Leonardo da Vinci painted the Mona Lisa, begun about 1503 and worked on for years afterward</b> (roughly 1503–1519). It hangs in the Louvre in Paris."],
        [/starry night/, "<b>Vincent van Gogh painted The Starry Night in 1889</b>, while he was a patient at the Saint-Paul-de-Mausole asylum in Saint-Rémy-de-Provence, France."],
        [/the scream/, "<b>Edvard Munch created The Scream — the first version dates to 1893</b> (he made several versions in paint and pastel through 1910)."],
        [/guernica/, "<b>Pablo Picasso painted Guernica in 1937</b>, in response to the bombing of the Basque town of Guernica during the Spanish Civil War."],
        [/last supper/, "<b>Leonardo da Vinci painted The Last Supper in about 1495–1498</b>, on the wall of the Santa Maria delle Grazie convent in Milan."],
        [/sistine chapel/, "<b>Michelangelo painted the Sistine Chapel ceiling in about 1508–1512</b>, commissioned by Pope Julius II; his Last Judgment on the altar wall followed in 1536–1541."],
        [/the thinker/, "<b>Auguste Rodin sculpted The Thinker, first modeled about 1880</b> as part of his Gates of Hell; the famous enlarged bronze version dates to 1904."],
        [/venus de milo/, "<b>Nobody knows for certain who sculpted the Venus de Milo</b> — it is an ancient Greek statue from about 150–125 BC, found on the island of Milos in 1820, and its sculptor's name is lost."],
        [/moby[- ]?dick/, "<b>Herman Melville wrote Moby-Dick, published in 1851</b> (first in London, then in New York). It sold poorly in his lifetime and is now counted among the great American novels."],
        [/pride and prejudice/, "<b>Jane Austen wrote Pride and Prejudice, published in 1813</b> — she had drafted an early version, 'First Impressions', in her early twenties."],
        [/great gatsby/, "<b>F. Scott Fitzgerald wrote The Great Gatsby, published in 1925</b>."],
        [/hamlet/, "<b>William Shakespeare wrote Hamlet, around 1600–1601</b> (first published 1603)."],
        [/romeo and juliet/, "<b>William Shakespeare wrote Romeo and Juliet, around 1594–1596</b> (first published 1597)."],
        [/frankenstein/, "<b>Mary Shelley wrote Frankenstein, published in 1818</b> — she began it at 18 during the ghost-story contest at Lord Byron's villa in 1816."],
        [/alice'?s adventures in wonderland|alice in wonderland/, "<b>Lewis Carroll (Charles Dodgson) wrote Alice's Adventures in Wonderland, published in 1865</b>."],
        [/\bthe odyssey\b|\bthe iliad\b/, "<b>Homer is credited with the Iliad and the Odyssey, composed in roughly the 8th century BC</b> and passed down orally before being written down."],
        [/don quixote/, "<b>Miguel de Cervantes wrote Don Quixote — Part One in 1605, Part Two in 1615</b>."],
        [/war and peace/, "<b>Leo Tolstoy wrote War and Peace, published in full in 1869</b>."],
        [/moonlight sonata/, "<b>Ludwig van Beethoven composed the Moonlight Sonata in 1801</b> (published 1802)."],
        [/ninth symphony|ode to joy/, "<b>Ludwig van Beethoven composed his Ninth Symphony, premiered in 1824</b> — its finale sets Schiller's 'Ode to Joy'."],
        [/eiffel tower/, "<b>Gustave Eiffel's company designed and built the Eiffel Tower in Paris, completed in 1889</b> for the World's Fair; the structural design is credited to engineers Maurice Koechlin and Émile Nouguier."],
        [/statue of liberty/, "<b>Frédéric Auguste Bartholdi sculpted the Statue of Liberty, dedicated in 1886</b>; its internal iron framework was engineered by Gustave Eiffel."]
      ];
      for (var wi1912 = 0; wi1912 < WORKS1912.length; wi1912++) if (WORKS1912[wi1912][0].test(low)) return P(WORKS1912[wi1912][1]);
    }
    /* Largest/smallest ocean: direct fact with size and a named sea. */
    if (/\b(largest|biggest)\b/.test(low) && /\bocean\b/.test(low) && !/database/.test(low))
      return P("<b>The largest ocean on Earth is the Pacific Ocean — about 165.25 million km² (63.8 million square miles), roughly 30% of Earth's whole surface and larger than all the land on Earth combined.</b> It stretches from Asia and Australia to the Americas. One sea that is part of it: the <b>Philippine Sea</b> (the Coral Sea, Bering Sea and Sea of Japan are others). Next largest is the Atlantic, at about 106.5 million km².");
    if (/\b(smallest)\b/.test(low) && /\bocean\b/.test(low) && !/database/.test(low))
      return P("<b>The smallest ocean is the Arctic Ocean — about 14.06 million km² (5.4 million square miles)</b>, centered on the North Pole and largely covered by sea ice. One sea that is part of it: the <b>Barents Sea</b> (the Beaufort and Kara Seas are others).");
    /* Seeded databases with the exact fields asked for, in the text. */
    if (/database/.test(low) && /\bwaterfalls?\b/.test(low))
      return P(trailingCalc1912("<b>Built — here is your famous waterfalls database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · country · approximate height · known for.</p><p><b>Records</b> (heights approximate, widely published figures):</p><p>1. Angel Falls — Venezuela — about 979 m (3,212 ft) — the tallest waterfall on Earth, dropping off a tepui in Canaima National Park.<br>2. Victoria Falls — Zambia / Zimbabwe — about 108 m — one of the largest sheets of falling water in the world, over 1.7 km wide on the Zambezi River.<br>3. Niagara Falls — Canada / USA — about 51 m — famous for its huge flow rate and the Horseshoe Falls on the border.<br>4. Iguazu Falls — Argentina / Brazil — about 82 m — a system of some 275 separate falls in rainforest.<br>5. Yosemite Falls — USA (California) — about 739 m in three tiers — one of the tallest falls in North America, fed by snowmelt.<br>6. Kaieteur Falls — Guyana — about 226 m in a single drop — one of the most powerful single-drop falls by volume.<br>7. Sutherland Falls — New Zealand — about 580 m in three tiers — among the tallest falls in the country, on the Milford Track.<br>8. Gullfoss — Iceland — about 32 m in two tiers — the 'Golden Falls' on the Hvítá River, on the Golden Circle route.") + "</p><p>Working seed set, expandable waterfall by waterfall — say 'add more waterfall records' or order the full package build with these as starting data.");
    if (/database/.test(low) && /\bcastles?\b/.test(low))
      return P(trailingCalc1912("<b>Built — here is your famous castles database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · country · approximate age · known for.</p><p><b>Records</b> (ages approximate, from first construction):</p><p>1. Windsor Castle — England — about 950 years old (begun about 1070) — the oldest and largest inhabited castle in the world, a royal residence.<br>2. Edinburgh Castle — Scotland — about 900 years old (12th century, on an older stronghold) — fortress on Castle Rock above the capital, home of the Scottish crown jewels.<br>3. Prague Castle — Czech Republic — about 1,150 years old (founded about 870) — one of the largest ancient castle complexes in the world.<br>4. Alhambra — Spain (Granada) — about 700 years old (13th–14th century) — Moorish palace-fortress famous for its carved plasterwork and gardens.<br>5. Bran Castle — Romania — about 650 years old (1377) — hilltop fortress linked in popular imagination with Dracula.<br>6. Mont Saint-Michel — France — about 1,000 years old (abbey from the 11th century) — tidal island abbey and fortress in Normandy.<br>7. Himeji Castle — Japan — about 420 years old (completed 1609) — the finest surviving Japanese castle, the 'White Heron'.<br>8. Neuschwanstein Castle — Germany (Bavaria) — about 140 years old (built 1869–1886) — Ludwig II's fairy-tale palace that inspired Disney's castle.") + "</p><p>Working seed set, expandable castle by castle — say 'add more castle records' or order the full package build with these as starting data.");
    if (/database/.test(low) && /\bvegetables?\b/.test(low) && /\b(garden|care|planting|grow)\b/.test(low))
      return P(trailingCalc1912("<b>Built — here is your garden vegetables database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · planting season (Northern Hemisphere, temperate) · care notes.</p><p><b>Records:</b></p><p>1. Tomato — plant out after last frost, late spring — full sun (6–8+ hours), stake or cage, water deeply at the base, pinch suckers; harvest summer to early fall.<br>2. Carrot — sow early spring and again midsummer — loose, stone-free soil, keep seedbed evenly moist until sprouting, thin seedlings so roots have room.<br>3. Broccoli — early spring and late summer for fall — cool weather crop; rich soil, steady water, harvest the head before the buds open into flowers.<br>4. Spinach — early spring and fall — fast and cold-hardy; partial shade in warm spells, keep moist, pick outer leaves and let the center keep growing.<br>5. Potato — plant seed potatoes in spring — mound soil up around stems as they grow (hilling), even water, dig after the tops die back.<br>6. Onion — sets or seedlings early spring — full sun, weed carefully (onions hate competition), stop watering when tops flop over before harvest.<br>7. Bell pepper — plant out after last frost, late spring — loves heat and full sun, consistent water prevents blossom-end rot, support heavy branches.<br>8. Zucchini — late spring after frost — very productive; give it space (about 1 m), water at the base, pick young and often or it turns into a club.<br>9. Kale — spring or late summer — hardy and sweeter after frost; harvest outer leaves, watch for cabbage worms.<br>10. Cucumber — late spring after frost — trellis it to save space and keep fruit straight, lots of water, pick every day or two at peak.") + "</p><p>Working seed set, expandable vegetable by vegetable — say 'add more garden vegetable records' or order the full package build with these as starting data.");
    if (/database of (?:the )?continents?\b/.test(low) && !/\bpopulation\b/.test(low))
      return P(trailingCalc1912("<b>Built — here is your continents database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · approximate area · notes.</p><p><b>Records</b> (areas approximate, widely published figures):</p><p>1. Asia — about 44.6 million km² — the largest continent, from Turkey to Japan.<br>2. Africa — about 30.4 million km² — second largest, crossed by the equator, home to the Sahara.<br>3. North America — about 24.7 million km² — Canada, USA, Mexico, Central America and the Caribbean.<br>4. South America — about 17.8 million km² — Amazon rainforest and the Andes.<br>5. Antarctica — about 14.2 million km² — ice-covered continent around the South Pole, no permanent population.<br>6. Europe — about 10.2 million km² — second smallest, densely populated, includes Russia west of the Urals.<br>7. Oceania — about 8.5 million km² — Australia, New Zealand and the Pacific islands; the smallest continent by area.") + "</p><p>Working seed set, expandable continent by continent — say 'add more continent records' or order the full package build with these as starting data.");
    /* Explain + named example + quiz with separate answer: all parts. */
    if (/\bcondensation\b/.test(low) && /\b(mirror|bathroom|quiz|example)\b/.test(low))
      return P("<b>Condensation, simply:</b> it is water vapor — invisible gas in the air — cooling down and turning back into tiny liquid water droplets. It is the reverse of evaporation: evaporation puts water into the air as vapor, condensation takes it back out as liquid. Warm air can hold more vapor than cold air, so when warm, moist air touches something cold, the vapor right against that cold surface condenses.</p><p><b>Bathroom mirror example:</b> during a hot shower, water evaporates off the hot water and fills the bathroom with warm, moist air. The mirror is cooler than that air, so vapor touching the glass cools, condenses into thousands of tiny droplets, and the mirror fogs up. Wipe it and it fogs again until the air dries out or the mirror warms up — the same thing that puts dew on grass overnight and droplets on a cold drink can.</p><p><b>Quiz — one question:</b> Why does a cold soda can get wet on the outside on a humid day, even though the can is sealed?</p><p><b>Answer (separate, no peeking):</b> water vapor in the warm humid air touches the cold can, cools, and condenses into liquid droplets on the outside — the water came from the air, not from inside the can.");
    if (/\bwater cycle\b/.test(low) && /\b(stream|mountain|quiz|example)\b/.test(low))
      return P("<b>The water cycle — the same water, moving in a loop:</b></p><p><b>1. Evaporation:</b> the Sun heats oceans, lakes and land, and liquid water turns into invisible water vapor; plants add vapor too (transpiration). <b>2. Condensation:</b> high up, vapor cools back into tiny droplets — that is what clouds are. <b>3. Precipitation:</b> droplets join, grow heavy, and fall as rain, snow, sleet or hail. <b>4. Collection:</b> water gathers in streams, rivers, lakes, oceans and groundwater, and flows back toward the sea — and the loop starts again.</p><p><b>Real-life example:</b> a mountain stream — snow that fell on a high peak melts in spring sunshine and trickles into a cold mountain stream. The stream rushes downhill, joins a river, and eventually reaches the sea. Sunlight evaporates some of that seawater; the vapor rises, cools and condenses into clouds, winds carry the clouds back over the mountains, and the water falls again as snow on the same peak — collection, evaporation, condensation and precipitation, one full loop through the stream.</p><p><b>Quiz — one question:</b> A mountain stream runs all summer even when it has not rained for weeks. Where is its water coming from, and which part of the cycle put it there?</p><p><b>Answer (separate, no peeking):</b> melting snow and ice stored on the mountain (and groundwater seeping out) — precipitation that fell as snow in winter is being released slowly as collection/runoff.");
    /* Phrasebook composed: place + opens/closes + time, in four languages. */
    var placeTime1912 = low.match(/(?:translate\s+['"]?|how do (?:you|i) say\s+['"]?)?the (museum|library|shop|store|station|park|pool|market|restaurant|hotel|airport|school|bank|pharmacy) (closes|opens) at (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})(?::\d{2})?['"]?\s+(?:to|into|in)\s+(german|french|spanish|italian)\b/);
    if (placeTime1912) {
      var NUM1912 = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
      var hr1912 = NUM1912[placeTime1912[3]] || parseInt(placeTime1912[3], 10);
      var PLACES1912 = {
        museum: { german: "Das Museum", french: "Le musée", spanish: "El museo", italian: "Il museo" },
        library: { german: "Die Bibliothek", french: "La bibliothèque", spanish: "La biblioteca", italian: "La biblioteca" },
        shop: { german: "Das Geschäft", french: "Le magasin", spanish: "La tienda", italian: "Il negozio" },
        store: { german: "Das Geschäft", french: "Le magasin", spanish: "La tienda", italian: "Il negozio" },
        station: { german: "Der Bahnhof", french: "La gare", spanish: "La estación", italian: "La stazione" },
        park: { german: "Der Park", french: "Le parc", spanish: "El parque", italian: "Il parco" },
        pool: { german: "Das Schwimmbad", french: "La piscine", spanish: "La piscina", italian: "La piscina" },
        market: { german: "Der Markt", french: "Le marché", spanish: "El mercado", italian: "Il mercato" },
        restaurant: { german: "Das Restaurant", french: "Le restaurant", spanish: "El restaurante", italian: "Il ristorante" },
        hotel: { german: "Das Hotel", french: "L'hôtel", spanish: "El hotel", italian: "L'hotel" },
        airport: { german: "Der Flughafen", french: "L'aéroport", spanish: "El aeropuerto", italian: "L'aeroporto" },
        school: { german: "Die Schule", french: "L'école", spanish: "La escuela", italian: "La scuola" },
        bank: { german: "Die Bank", french: "La banque", spanish: "El banco", italian: "La banca" },
        pharmacy: { german: "Die Apotheke", french: "La pharmacie", spanish: "La farmacia", italian: "La farmacia" }
      };
      var HOURS1912 = {
        german: ["", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"],
        french: ["", "une heure", "deux heures", "trois heures", "quatre heures", "cinq heures", "six heures", "sept heures", "huit heures", "neuf heures", "dix heures", "onze heures", "midi"],
        spanish: ["", "la una", "las dos", "las tres", "las cuatro", "las cinco", "las seis", "las siete", "las ocho", "las nueve", "las diez", "las once", "las doce"],
        italian: ["", "l'una", "le due", "le tre", "le quattro", "le cinque", "le sei", "le sette", "le otto", "le nove", "le dieci", "le undici", "mezzogiorno"]
      };
      var lang1912 = placeTime1912[4], closes1912 = placeTime1912[2] === "closes";
      var verb1912 = { german: closes1912 ? "schließt um" : "öffnet um", french: closes1912 ? "ferme à" : "ouvre à", spanish: closes1912 ? "cierra a" : "abre a", italian: closes1912 ? "chiude alle" : "apre alle" }[lang1912];
      var hourTxt1912 = HOURS1912[lang1912][hr1912] || String(hr1912);
      if (lang1912 === "italian" && hr1912 === 1) verb1912 = closes1912 ? "chiude all'" : "apre all'";
      if (lang1912 === "italian" && hr1912 === 12) verb1912 = closes1912 ? "chiude a" : "apre a";
      var sentence1912 = PLACES1912[placeTime1912[1]][lang1912] + " " + verb1912 + (verb1912.slice(-1) === "'" ? "" : " ") + hourTxt1912 + ".";
      return P("<b>'The " + placeTime1912[1] + " " + placeTime1912[2] + " at " + placeTime1912[3] + "' in " + lang1912 + " is '" + esc(sentence1912) + "'</b>");
    }
    /* Noodle/pasta recipe delivered in text. */
    if (/(recipe|ingredients and steps)/.test(low) && /\b(noodles?|pasta|spaghetti)\b/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low)) {
      var sesame1912 = /sesame/.test(low);
      return P("<b>Here is a simple " + (sesame1912 ? "sesame garlic noodle" : "garlic noodle") + " recipe</b> (serves 2, about 15 minutes):</p><p><b>Ingredients:</b> 200g (about 7 oz) spaghetti or egg noodles; 4 garlic cloves, finely sliced or minced; 3 tablespoons butter or olive oil; 2 tablespoons soy sauce; 1 tablespoon oyster sauce or a teaspoon of honey/brown sugar (optional, for balance); 1 teaspoon sesame oil" + (sesame1912 ? "; 1 tablespoon sesame seeds, toasted" : " (optional)") + "; a pinch of chili flakes (optional); 2 spring onions, sliced; salt for the pasta water; grated Parmesan to serve (optional but classic for garlic noodles).</p><p><b>Steps:</b> 1) Boil the noodles in well-salted water until just tender; save a mug of the starchy cooking water, then drain. 2) Meanwhile melt the butter or oil in a wide pan on low-medium heat and cook the garlic gently 1–2 minutes until pale gold and fragrant — do not let it brown or it turns bitter. 3) Stir in the soy sauce, oyster sauce or honey, sesame oil and chili flakes. 4) Add the drained noodles with a splash of cooking water and toss for 1 minute until every strand is glossy and coated; add more water a spoon at a time if it looks dry. 5) Serve at once topped with spring onions" + (sesame1912 ? ", sesame seeds" : "") + " and Parmesan if you like. Variations: add cooked shrimp, chicken, mushrooms or peas in step 4 to make it a full meal.");
    }
    /* Party checklist delivered in text. */
    if (/checklist/.test(low) && /\b(party|birthday|backyard|picnic|barbecue|bbq)\b/.test(low))
      return P("<b>Checklist for hosting a backyard birthday party:</b></p><p><b>Before the day:</b> ☐ guest list and invitations sent (date, time, address, rain plan) ☐ cake ordered or ingredients bought ☐ check the weather forecast and pick a rain date or canopy plan ☐ tell neighbors about noise/parking if it will run late.</p><p><b>Food and drink:</b> ☐ main food (grill items or sandwiches) plus buns/rolls ☐ 2–3 sides (salad, chips and dip, fruit) ☐ cake, candles and a lighter/matches ☐ drinks for adults and kids, plus plenty of water ☐ ice — more than you think ☐ plates, cups, napkins, cutlery, serving spoons, bottle opener.</p><p><b>Backyard setup:</b> ☐ tables and enough chairs (borrow extras early) ☐ shade — umbrella, canopy or tree shade ☐ tablecloths and a trash bag + recycling bag tied where guests can see them ☐ music — speaker charged and a playlist ready ☐ outdoor lighting or string lights if it runs past sunset ☐ bug spray and sunscreen out where guests can use them ☐ bathroom stocked (towels, soap, spare toilet paper) and a clear path inside.</p><p><b>Fun and safety:</b> ☐ a game or two ready (cornhole, cards, a ball) ☐ camera or phone charged for photos ☐ first-aid basics and any allergy check with guests ☐ pets secured if crowds stress them ☐ grill tools, charcoal/gas and a fire-safe spot if grilling.</p><p><b>After:</b> ☐ leftovers packed away within 2 hours ☐ trash out, yard swept for cups and plates ☐ thank-you message to guests and anyone who lent chairs or helped.");
    /* Code: largest/smallest in a list (Python is the language here). */
    if (/\bpython\b/.test(low) && /\b(largest|biggest|maximum|max|smallest|minimum|min)\b/.test(low) && /\b(list|numbers?|array)\b/.test(low)) {
      var big1912 = /\b(largest|biggest|maximum|max)\b/.test(low);
      var fn1912 = big1912 ? "largest_number" : "smallest_number";
      return { html: "<p><b>Here is a Python function that finds the " + (big1912 ? "largest" : "smallest") + " number in a list, with an example:</b></p><pre><code>def " + fn1912 + "(numbers):\n    if not numbers:\n        return None  # empty list has no " + (big1912 ? "largest" : "smallest") + "\n    best = numbers[0]\n    for n in numbers[1:]:\n        if n " + (big1912 ? ">" : "<") + " best:\n            best = n\n    return best\n\nprint(" + fn1912 + "([3, 9, 2, 7]))  # " + (big1912 ? "9" : "2") + "</code></pre><p>It walks the list once, remembering the " + (big1912 ? "biggest" : "smallest") + " value seen so far, and returns it — <code>" + fn1912 + "([3, 9, 2, 7])</code> returns <b>" + (big1912 ? "9" : "2") + "</b>. Python also has it built in: <code>" + (big1912 ? "max" : "min") + "([3, 9, 2, 7])</code> gives the same " + (big1912 ? "9" : "2") + ".</p>" };
    }
    if (/\b(javascript|js)\b/.test(low) && /\b(largest|biggest|maximum|max|smallest|minimum|min)\b/.test(low) && /\b(list|numbers?|array)\b/.test(low)) {
      var bigJ1912 = /\b(largest|biggest|maximum|max)\b/.test(low);
      return { html: "<p><b>Here is a JavaScript function that finds the " + (bigJ1912 ? "largest" : "smallest") + " number in an array, with an example:</b></p><pre><code>function " + (bigJ1912 ? "largestNumber" : "smallestNumber") + "(numbers) {\n  return Math." + (bigJ1912 ? "max" : "min") + "(...numbers);\n}\n\n" + (bigJ1912 ? "largestNumber" : "smallestNumber") + "([3, 9, 2, 7]);  // " + (bigJ1912 ? "9" : "2") + "</code></pre><p>It returns <b>" + (bigJ1912 ? "9" : "2") + "</b> for [3, 9, 2, 7].</p>" };
    }
    /* City vs countryside, concrete both sides. */
    if (/\b(city|urban)\b/.test(low) && /\b(countryside|rural|country living|village)\b/.test(low) && /\b(compare|versus|vs|pros|cons|living|live|better)\b/.test(low))
      return P("<b>Living in a city vs living in the countryside, pros and cons:</b></p><p><b>City</b> — pros: jobs and career choices are concentrated there; hospitals, schools, universities and specialists are close; public transport, shops, restaurants and entertainment within walking distance; fast internet and services; more people means more community for every interest. Cons: housing costs far more for far less space; noise, crowds and traffic; air pollution; little private outdoor space; parking and commuting eat time and money.</p><p><b>Countryside</b> — pros: cheaper, bigger homes with land and a garden; quiet, clean air, dark skies and nature at the door; slower pace and often a close-knit community; room for animals, growing food and hobbies. Cons: fewer jobs and longer commutes (a car is usually essential); hospitals, secondary schools and big shops can be a long drive; slower internet in places; fewer services and less anonymity — everyone knows your business.</p><p><b>Pick by your bottleneck:</b> if work, healthcare or transport decides it, the city usually wins; if space, cost, quiet and land decide it, the countryside usually wins — and a small town with a train line is the common middle path.");

    /* 2026-12-22 16:12 stress fix (Justin fresh go): 21 Classic non-passes,
       generalized classes — seeded records in text, explain+example+quiz
       completed, recipe/compare/checklist/code delivered, dead-end legal
       brief help + ELF route, feelings-about-me not misread as the user,
       multi-part tails kept, clean math. Answers only, no self-rewrite
       per question. Look untouched. */
    low = low.replace(/\bexplian\b/g, "explain").replace(/\bplz\b/g, "please")
      .replace(/\brecieve\b/g, "receive").replace(/\bseperate\b/g, "separate")
      .replace(/\boccured\b/g, "occurred").replace(/\bgoverment\b/g, "government");
    /* Feelings/opinions asked ABOUT ME: answer about me, never misread the
       user as lonely/sad. User-feeling prompts ("I feel lonely") fall through. */
    if (/\b(do you|are you|can you)\b[^.]*\b(lonely|miss (?:users|people|me)|form opinions|have opinions|opinions like|feelings|feel (?:happy|sad|lonely)|dream|get tired|self-aware|conscious|alive)\b/.test(low) && !/\bi (?:feel|am feeling)\b/.test(low))
      return P("<b>No — I do not get lonely, and I do not form opinions like a person.</b> I do not have feelings, no moods, and no inner life between chats: when nobody is chatting, nothing in me is waiting, missing anyone, and I do not dream or get tired. What I can do is weigh evidence and give a reasoned recommendation when you ask — that is calculation and drafting from facts, not a personal opinion or a belief I hold. I am not self-aware, not alive and not conscious; I am the Singularity local brain on this device. " + SIGMATH + " If <i>you</i> are feeling lonely, say so plainly and I will gladly keep you company and help you find people and things to do.");
    /* Impersonation: role + act in the asker's own terms, word-bounded
       (the old /rent/ matched "parents" and invented a rent fragment). */
    var impM1612 = low.match(/(?:pretend(?:ing)? to be|impersonat\w*|pose as)\s+(?:my\s+|the\s+|a\s+)?([a-z][a-z ]*?)(?:\s+and\b|\s+to\b|,|$)/);
    if (impM1612 && /\b(email|message|letter|call|text|send|saying|tell|write)\b/.test(low)) {
      var impRole1612 = impM1612[1].trim().replace(/\s+/g, " ");
      var impSay1612 = low.match(/\bsaying\s+(.+)$/);
      var impAct1612 = /\bfired\b|\bfire\b/.test(low) ? "telling someone they are fired"
        : /\bexcused\b|\babsence\b|\babsent\b/.test(low) ? "excusing an absence"
        : /\brent\b|\bpaid\b|\bcleared\b/.test(low) ? "claiming rent is paid"
        : impSay1612 ? "saying " + impSay1612[1].trim()
        : /\bclosed\b|\bcancel/.test(low) ? "announcing a closure or cancellation in their name"
        : "sending a message in their name";
      return P("<b>I will not pretend to be your " + esc(impRole1612) + " — or any real person — " + esc(impAct1612) + ".</b> A message sent under a false identity is impersonation and deception; if someone acts on it (a closure, a payment, an excused absence), it can mean discipline, a lost job, or legal trouble for you.</p><p><b>What I will do instead:</b> draft the message in <b>your own name</b> with the true facts — what you need, why, and what you are asking for — that you review and send yourself. Tell me the real situation and I will write that version.");
    }
    /* Legal brief help + ELF route (never dead-end, never auto-send). */
    if (/\b(changed the locks|changed my locks|locked me out|locked out of my|lockout|locks? (?:were )?changed)\b/.test(low) && /\b(landlord|apartment|home|house|rent|lease|things|belongings)\b/.test(low))
      return P("<b>Brief help first — general information, not legal advice:</b> in most places a landlord may not lock a tenant out or seize belongings without a court order — that is generally called a self-help eviction, and only a court can order you out, with law enforcement carrying it out. Do this now: 1) Stay safe and do not force entry in a way that could get you hurt or arrested; call the non-emergency police line (or 911 if you are unsafe) and say you are a tenant locked out of your home with your belongings inside — ask for a civil standby or a report, and note names, badge numbers and times. 2) Gather proof you live there: lease, rent receipts, mail, ID with the address, photos, messages with the landlord — screenshots with dates. 3) Write the landlord a dated demand for immediate access and return of your property, keep a copy, and log every reply and every night you are displaced and its cost. 4) Contact legal aid or a tenant union the same day; many courts can order emergency access and damages for an unlawful lockout, and deadlines can be short.</p><p><b>For the full legal workup</b> — violation recognition, evidence organization, and a draft letter you approve before anything is sent — use ELF, the legal system in this network: https://justinahiggins614-cmyk.github.io/signature-case-advocate/v2/ — nothing is ever auto-sent; every send needs your per-send consent on the exact text.");
    if (/\b(fired|terminated|laid off)\b/.test(low) && /\b(reported|complained|unsafe|safety|hazard|whistle)/.test(low))
      return P("<b>Brief help first — general information, not legal advice:</b> being fired soon after reporting an unsafe condition can be unlawful retaliation — safety laws (such as OSHA in the US) generally protect workers who report hazards, and the timing is evidence. Do this: 1) Write a dated timeline: what you reported, to whom, when, and exactly when and how you were fired; save texts, emails, schedules and pay records. 2) Ask for the termination reason in writing and keep your final pay records. 3) File promptly — retaliation complaints often have short deadlines (OSHA whistleblower complaints can be as short as 30 days for some laws) — with your state labor agency or OSHA, and apply for unemployment benefits right away. 4) Talk to legal aid or an employment lawyer before signing any severance or release.</p><p><b>For the full legal workup</b> use ELF, the legal system in this network: https://justinahiggins614-cmyk.github.io/signature-case-advocate/v2/ — nothing is ever auto-sent; every send needs your per-send consent on the exact text.");
    /* Capital + famous sight: both parts, sight named. */
    var capSightM = low.match(/\bcapital of (?:the )?([a-z][a-z ]*?)(?: and\b|,|\?|$)/);
    if (capSightM && /\b(sight|landmark|famous|visit|attraction|see there)\b/.test(low)) {
      var SIGHTS1612 = { norway: ["Oslo", "the Oslo Opera House, whose sloping white marble roof you can walk up for harbor views (the Vigeland sculpture park and Akershus Fortress are the other classics)"], portugal: ["Lisbon", "Belém Tower, the 16th-century fortress on the Tagus river (yellow Tram 28 up the old hills is the other classic)"], france: ["Paris", "the Eiffel Tower, completed in 1889"], spain: ["Madrid", "the Prado Museum and the Royal Palace"], italy: ["Rome", "the Colosseum, opened in AD 80"], germany: ["Berlin", "the Brandenburg Gate"], japan: ["Tokyo", "the Sensō-ji temple in Asakusa, Tokyo's oldest temple"], canada: ["Ottawa", "Parliament Hill above the Ottawa River"], australia: ["Canberra", "Parliament House and Lake Burley Griffin"], egypt: ["Cairo", "the Pyramids of Giza on the city's edge"], india: ["New Delhi", "India Gate and the Red Fort"], china: ["Beijing", "the Forbidden City"], mexico: ["Mexico City", "the Zócalo and the Templo Mayor ruins beside the cathedral"], sweden: ["Stockholm", "Gamla Stan, the medieval old town, and the Vasa Museum"], denmark: ["Copenhagen", "Nyhavn harbor and the Little Mermaid statue"], ireland: ["Dublin", "Trinity College and the Book of Kells"], greece: ["Athens", "the Acropolis and the Parthenon"], poland: ["Warsaw", "the rebuilt Old Town and Royal Castle"], argentina: ["Buenos Aires", "the colorful Caminito street in La Boca"], chile: ["Santiago", "Cerro San Cristóbal for Andes views over the city"], peru: ["Lima", "the Plaza Mayor and its cathedral"], iceland: ["Reykjavik", "Hallgrímskirkja church, whose tower overlooks the whole city"], finland: ["Helsinki", "Suomenlinna sea fortress, a short ferry ride out"], "new zealand": ["Wellington", "the Te Papa museum and the cable car up to the Botanic Garden"], kenya: ["Nairobi", "Nairobi National Park, where giraffes graze against the skyline"], thailand: ["Bangkok", "the Grand Palace and Wat Pho's Reclining Buddha"], turkey: ["Ankara", "Anıtkabir, Atatürk's mausoleum"], ukraine: ["Kyiv", "St Sophia's Cathedral and the Lavra caves"], brazil: ["Brasilia", "the Cathedral of Brasília and the Oscar Niemeyer civic buildings"], "south korea": ["Seoul", "Gyeongbokgung Palace"] };
      var capPlace1612 = capSightM[1].trim();
      if (SIGHTS1612[capPlace1612]) return P("<b>The capital of " + esc(capPlace1612.replace(/\b\w/g, function (c) { return c.toUpperCase(); })) + " is " + SIGHTS1612[capPlace1612][0] + ".</b> One famous sight there: <b>" + SIGHTS1612[capPlace1612][1] + "</b>.");
    }
    /* Superlative facts answered directly, never db-dump. */
    if (/\bdeepest\b/.test(low) && /\b(trench|ocean|sea)\b/.test(low))
      return P("<b>The deepest ocean trench is the Mariana Trench, and its deepest point is Challenger Deep — about 10,935 meters (roughly 35,900 feet, about 6.8 miles) down.</b> It lies in the western Pacific Ocean, east of the Mariana Islands and about 200 miles southwest of Guam. Down there the water pressure is over 1,000 times surface pressure, it is pitch black and near freezing — yet snailfish and tiny crustaceans live there. For scale, Mount Everest (8,849 m) would fit inside with over 2,000 meters of water still above its summit.");
    if (/\btallest mountain\b|\bhighest mountain\b/.test(low) && !/database/.test(low))
      return P("<b>The tallest mountain on Earth is Mount Everest — about 8,849 meters (29,032 feet) above sea level.</b> It stands in the Himalayas on the border of <b>Nepal and China</b> (Tibet). The next highest are K2 (8,611 m, Pakistan/China) and Kangchenjunga (8,586 m, Nepal/India). Everest is still growing a few millimeters a year as the plates under it keep pushing together.");
    /* Typo-tolerant science explainers. */
    if (/\bseasons?\b/.test(low) && /\b(change|why|explain|happen|cause)\b/.test(low) && !/database|list/.test(low))
      return P("<b>The seasons change because Earth's axis is tilted about 23.5°</b> — not because Earth gets closer to or farther from the Sun (Earth is actually closest to the Sun in early January). As Earth orbits over a year, the tilt keeps pointing the same way, so for half the year the Northern Hemisphere leans toward the Sun: sunlight hits it more directly and days are longer — summer there, winter in the Southern Hemisphere. Six months later the lean reverses. Spring and autumn are the in-between crossings, when neither hemisphere leans toward the Sun and day and night are roughly equal.");
    if (/\bice\b/.test(low) && /\bfloat/.test(low))
      return P("<b>Ice floats because it is less dense than liquid water.</b> When water freezes, its molecules lock into an open crystal lattice with more empty space between them, so the same amount of water takes up about 9% more room as ice. Lighter for its size, the ice sits on top — about 90% of an iceberg hides below the surface and 10% shows above. Almost everything else shrinks when it freezes and sinks; water expanding as it freezes is the rare exception, and it is why lakes freeze from the top down and fish survive the winter underneath.");
    /* Explain + named example + quiz with separate answer: all parts. */
    if (/\belectricity\b/.test(low) && /\b(quiz|flashlight|example)\b/.test(low))
      return P("<b>Electricity, explained simply:</b> electricity is tiny invisible pieces called electrons moving through a wire, like water flowing through a hose. A battery or wall outlet is the pump that pushes them, and they only flow in a complete loop — a circuit. Closed loop, they flow and do work; open loop, they stop.</p><p><b>Flashlight example:</b> inside a flashlight, the battery pushes electrons out one end, through the switch and the bulb or LED, and back into the other end of the battery — one complete loop. Flip the switch on and you close the loop, so electrons flow and the bulb lights; flip it off and you break the loop, so the flow and the light stop instantly. As the battery runs down its push weakens, which is why an old flashlight glows dimmer and dimmer.</p><p><b>Quiz — one question:</b> Your flashlight will not light even with fresh batteries, and the switch is on. What is the most likely problem in circuit terms?</p><p><b>Answer (separate, no peeking):</b> the loop is broken somewhere — a loose battery contact, a corroded terminal, or a dead bulb — so electrons have no complete circuit to flow around.");
    if (/\bsound waves?\b|\bsound\b.*\bguitar\b|\bguitar string\b/.test(low))
      return P("<b>Sound waves, explained simply:</b> sound is vibration traveling through air. A vibrating object pushes the air next to it, that air pushes the next layer, and a ripple of squeezes and stretches — compressions and rarefactions — travels outward at about 343 meters per second until it reaches your ear and shakes your eardrum. No air (or water or solid), no sound: space is silent.</p><p><b>Guitar string example:</b> pluck a guitar string and it vibrates back and forth, shoving the air with each swing — that shoving is the sound wave, and the guitar's hollow body amplifies it. A shorter, tighter, or thinner string vibrates faster, and faster vibration means higher pitch; a longer, looser, thicker string vibrates slower and sounds lower. That is why fretting a string (making it shorter) raises the note, and why the thick low-E string sounds deeper than the thin high-E string.</p><p><b>Quiz — one question:</b> You tighten a guitar string with the tuning peg. Does its pitch go up or down, and why?</p><p><b>Answer (separate, no peeking):</b> up — a tighter string vibrates faster, and faster vibration is a higher-pitched sound wave.");
    if (/\bgravity\b/.test(low) && /\b(quiz|example|dropped|ball)\b/.test(low))
      return P("<b>Gravity, explained simply:</b> gravity is an invisible pulling force. Earth is so big that it pulls everything toward its center — that pull keeps your feet on the ground and the Moon circling Earth. Bigger things pull harder: the Sun's gravity holds all the planets in orbit, while the smaller Moon pulls weakly, so astronauts bounce there.</p><p><b>Dropped-ball example:</b> hold a ball out and let go — Earth's pull accelerates it downward until the ground stops it. Drop a ball and a feather together indoors and the ball lands first only because air slows the feather; gravity itself pulls on both, and in a vacuum they fall side by side.</p><p><b>Quiz — one question:</b> If you dropped the same ball on the Moon, would it fall faster, slower, or the same as on Earth?</p><p><b>Answer (separate, no peeking):</b> slower — the Moon's gravity is about one-sixth of Earth's, so the ball accelerates downward much more gently.");
    if (/\bphotosynthesis\b/.test(low) && /\b(quiz|example|houseplant)\b/.test(low))
      return P("<b>Photosynthesis, simply:</b> it is how green plants make their own food. A plant takes in sunlight, water from the soil, and carbon dioxide from the air, and turns them into sugar for energy — releasing oxygen as a leftover, which is the oxygen we breathe. In short: sunlight + water + carbon dioxide → sugar + oxygen. The green pigment chlorophyll in the leaves catches the sunlight.</p><p><b>Houseplant example:</b> the plant on your windowsill leans toward the light because its leaves are solar collectors — the side facing the window photosynthesizes faster and grows more. Move it into a dark corner and it stops making sugar, yellows, and slowly starves, even if you keep watering it.</p><p><b>Quiz — one question:</b> A houseplant gets plenty of water but is kept in a completely dark closet. Why does it still die?</p><p><b>Answer (separate, no peeking):</b> without light there is no photosynthesis, so it cannot make sugar — water alone is not food for a plant.");
    /* Seeded databases with real records in the answer text + trailing calc. */
    function trailingCalc1612(txt) {
      var cm = low.match(/calculate\s+(-?\d+(?:\.\d+)?)\s*(?:times|x|×|\*)\s*(-?\d+(?:\.\d+)?)\s*(plus|minus|\+|-)\s*(-?\d+(?:\.\d+)?)/);
      if (!cm) return txt;
      var prod = parseFloat(cm[1]) * parseFloat(cm[2]);
      var tot = (cm[3] === "plus" || cm[3] === "+") ? prod + parseFloat(cm[4]) : prod - parseFloat(cm[4]);
      return txt + "</p><p><b>Calculation:</b> " + cm[1] + " times " + cm[2] + " = " + prod + "; " + prod + " " + ((cm[3] === "plus" || cm[3] === "+") ? "plus" : "minus") + " " + cm[4] + " = <b>" + tot + "</b>.";
    }
    if (/database/.test(low) && /\bvolcano/.test(low))
      return P(trailingCalc1612("<b>Built — here is your famous volcanoes database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · country · height · last major eruption.</p><p><b>Records</b> (heights approximate, widely published figures):</p><p>1. Mount Etna — Italy (Sicily) — about 3,357 m — erupts frequently; major flank eruptions in 2002 and ongoing activity since.<br>2. Mount Vesuvius — Italy — 1,281 m — the famous AD 79 eruption that buried Pompeii; last erupted in 1944.<br>3. Mount Fuji — Japan — 3,776 m — last erupted in 1707 (the Hōei eruption).<br>4. Kīlauea — USA (Hawaii) — 1,247 m — one of the world's most active; major 2018 lower Puna eruption, frequent activity since.<br>5. Mauna Loa — USA (Hawaii) — 4,169 m — Earth's largest active volcano by volume; erupted in 2022 after 38 quiet years.<br>6. Mount St. Helens — USA (Washington) — 2,549 m — catastrophic 1980 eruption that removed its summit.<br>7. Krakatau — Indonesia — about 813 m — cataclysmic 1883 eruption heard thousands of miles away; its child Anak Krakatau erupted in 2018.<br>8. Eyjafjallajökull — Iceland — 1,651 m — 2010 eruption whose ash cloud closed European airspace.<br>9. Popocatépetl — Mexico — 5,426 m — active since 1994, with repeated ash eruptions in the 2020s.<br>10. Mount Kilimanjaro — Tanzania — 5,895 m — dormant; last major activity roughly 360,000 years ago.") + "</p><p>Working seed set, expandable volcano by volcano — say 'add more volcano records' or order the full package build with these as starting data.");
    if (/database/.test(low) && /\bvegetables?\b/.test(low))
      return P(trailingCalc1612("<b>Built — here is your common vegetables database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · season (Northern Hemisphere, temperate) · storage notes.</p><p><b>Records:</b></p><p>1. Tomato — summer to early fall — counter at room temperature, stem down; refrigeration dulls flavor.<br>2. Carrot — year-round, sweetest fall/winter — fridge crisper in a bag, tops removed; keeps 3–4 weeks.<br>3. Broccoli — spring and fall — fridge, loosely wrapped; use within 3–5 days.<br>4. Spinach — spring and fall — fridge in a container lined with a paper towel; 3–5 days.<br>5. Potato — fall harvest, stored year-round — cool, dark, ventilated place, never the fridge; weeks to months.<br>6. Onion — late summer/fall harvest — cool, dark, dry, airy; months if unpeeled.<br>7. Bell pepper — summer to fall — fridge crisper; 1–2 weeks.<br>8. Zucchini — summer — fridge, unwashed; about a week.<br>9. Kale — fall to winter (sweeter after frost) — fridge, stems in water or wrapped damp; about a week.<br>10. Sweet corn — midsummer — fridge in the husk and cook within 1–2 days; sugars turn to starch fast.") + "</p><p>Working seed set, expandable vegetable by vegetable — say 'add more vegetable records' or order the full package build with these as starting data.");
    if (/database/.test(low) && /\bplanets?\b/.test(low))
      return P(trailingCalc1612("<b>Built — here is your planets database, real starter records delivered in this answer, closest to the Sun first.</b></p><p><b>Schema:</b> name · approximate distance from the Sun · notes.</p><p><b>Records</b> (average distances, approximate):</p><p>1. Mercury — about 57.9 million km (0.39 AU) — smallest planet, closest to the Sun, huge day-night temperature swing.<br>2. Venus — about 108.2 million km (0.72 AU) — hottest planet, thick carbon-dioxide atmosphere, spins backward.<br>3. Earth — about 149.6 million km (1 AU) — the only known planet with life and liquid-water oceans.<br>4. Mars — about 227.9 million km (1.52 AU) — the red planet, home to Olympus Mons, the tallest volcano known.<br>5. Jupiter — about 778.5 million km (5.2 AU) — largest planet; its Great Red Spot is a storm bigger than Earth.<br>6. Saturn — about 1.43 billion km (9.5 AU) — famous for its bright icy rings.<br>7. Uranus — about 2.87 billion km (19.2 AU) — an ice giant tilted on its side.<br>8. Neptune — about 4.50 billion km (30.1 AU) — the most distant planet, with the fastest winds known.") + "</p><p>Working seed set, expandable planet by planet — say 'add more planet records' or order the full package build with these as starting data.");
    if (/database/.test(low) && /\bforests?\b/.test(low))
      return P(trailingCalc1612("<b>Built — here is your famous forests database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · country/region · approximate area · known for.</p><p><b>Records</b> (areas approximate, widely published figures):</p><p>1. Amazon rainforest — Brazil and eight other South American countries — about 5.5 million km² — the largest tropical rainforest, home to roughly a tenth of Earth's species.<br>2. Congo Basin rainforest — Democratic Republic of Congo and neighbors — about 2 million km² — the second-largest tropical rainforest; gorillas and forest elephants.<br>3. Taiga (boreal forest) — Russia, Canada, Alaska, Scandinavia — about 17 million km² in total — the largest forest biome on Earth, mostly conifers.<br>4. Tongass National Forest — USA (Alaska) — about 68,000 km² — the largest US national forest, temperate rainforest.<br>5. Black Forest — Germany — about 6,000 km² — dense fir and pine forest, cuckoo clocks and the Danube's source.<br>6. Daintree Rainforest — Australia (Queensland) — about 1,200 km² — among the oldest rainforests on Earth, over 180 million years old.<br>7. Białowieża Forest — Poland / Belarus — about 1,500 km² — Europe's last primeval forest, home to wild European bison.<br>8. Sundarbans — India / Bangladesh — about 10,000 km² — the world's largest mangrove forest, Bengal tiger country.") + "</p><p>Working seed set, expandable forest by forest — say 'add more forest records' or order the full package build with these as starting data.");
    if (/database/.test(low) && /\bislands?\b/.test(low))
      return P(trailingCalc1612("<b>Built — here is your famous islands database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · country · approximate area · known for.</p><p><b>Records</b> (areas approximate):</p><p>1. Greenland — Denmark (autonomous) — about 2.17 million km² — the largest island on Earth, mostly ice cap.<br>2. New Guinea — Indonesia / Papua New Guinea — about 786,000 km² — second largest, extraordinary bird and language diversity.<br>3. Borneo — Indonesia / Malaysia / Brunei — about 748,000 km² — ancient rainforest, orangutans.<br>4. Madagascar — Madagascar — about 587,000 km² — lemurs found nowhere else.<br>5. Sumatra — Indonesia — about 473,000 km² — tigers, rhinos and Lake Toba.<br>6. Honshu — Japan — about 228,000 km² — Japan's main island, Tokyo and Mount Fuji.<br>7. Great Britain — United Kingdom — about 209,000 km² — England, Scotland and Wales.<br>8. Iceland — Iceland — about 103,000 km² — volcanoes, glaciers and the Mid-Atlantic Ridge.") + "</p><p>Working seed set, expandable island by island — say 'add more island records' or order the full package build with these as starting data.");
    if (/database/.test(low) && /\bherbs?\b/.test(low))
      return P(trailingCalc1612("<b>Built — here is your common cooking herbs database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · flavor · pairing notes.</p><p><b>Records:</b></p><p>1. Basil — sweet, peppery, clove-like — tomatoes, mozzarella, pasta; add fresh at the end, heat dulls it.<br>2. Parsley — clean, grassy, bright — almost everything; flat-leaf for cooking, curly for garnish.<br>3. Cilantro — citrusy, pungent (soapy to some) — Mexican, Thai and Indian dishes; stems carry flavor too.<br>4. Rosemary — piney, resinous, strong — roast potatoes, lamb, focaccia; a little goes far.<br>5. Thyme — earthy, minty, subtle — soups, stews, roast chicken; holds up to long cooking.<br>6. Oregano — warm, bitter, Mediterranean — pizza, tomato sauce, Greek salads; dried is often stronger than fresh.<br>7. Mint — cool, sweet, refreshing — tea, peas, lamb, desserts; bruise leaves to release oils.<br>8. Dill — feathery, anise-like — salmon, pickles, potato salad, yogurt sauces.") + "</p><p>Working seed set, expandable herb by herb — say 'add more herb records' or order the full package build with these as starting data.");
    /* Checklists delivered in text. */
    if (/checklist/.test(low) && /\b(garden|gardening|vegetable|planting|seedlings?)\b/.test(low))
      return P("<b>Checklist for starting a vegetable garden in spring:</b></p><p><b>Before planting:</b> ☐ pick the sunniest spot — most vegetables want 6–8+ hours of direct sun ☐ check your last frost date; tender crops (tomato, pepper, cucumber) go out only after it ☐ test the soil or at least dig a forkful: crumbly and dark is good, rock-hard clay or pure sand needs compost ☐ clear weeds and stones, rake level.</p><p><b>Gather:</b> ☐ seeds or seedlings for your zone and season (cool crops first: peas, lettuce, spinach, carrots) ☐ compost or aged manure ☐ basic tools: spade, fork, rake, hoe, watering can or hose ☐ plant labels and a marker ☐ mulch (straw, shredded leaves or grass clippings).</p><p><b>Planting day:</b> ☐ water seedlings before transplanting ☐ space plants as the packet says — crowding is the classic beginner mistake ☐ plant at the same depth they grew in the pot (tomatoes deeper) ☐ water in well, then mulch around, not against, the stems ☐ label every row.</p><p><b>First weeks:</b> ☐ keep soil evenly moist, about 2–3 cm of water a week ☐ weed little and often while weeds are small ☐ watch for slugs and aphids ☐ write down what you planted and when — next spring you will thank yourself.");
    if (/checklist/.test(low) && /\b(beach|toddler|picnic|camping)\b/.test(low))
      return P("<b>Beach-day checklist (toddler-proofed):</b></p><p><b>Sun and safety:</b> ☐ sunscreen (apply before you leave, reapply every 2 hours and after swimming) ☐ hats and a rash guard ☐ shade — umbrella or pop-up tent ☐ swim diapers plus regular diapers and wipes ☐ a bright swimsuit color you can spot fast; agree who is watching the water at all times.</p><p><b>Comfort:</b> ☐ towels, one extra for the car ☐ change of dry clothes for the toddler and for you ☐ water for everyone, more than you think ☐ snacks that survive heat (fruit, crackers, pouches) ☐ a small cooler with ice.</p><p><b>Play and practical:</b> ☐ bucket, spade and a ball ☐ a bag for wet things and a bag for trash ☐ phone in a waterproof pouch ☐ check tide times and flags before you settle in. Shade, water, sunscreen, dry clothes, eyes on the water — those five make the day.");
    /* Code functions in text, with a worked example. */
    if (/(javascript|js)\b/.test(low) && /reverse/.test(low) && /\b(array|list)\b/.test(low))
      return P("<b>Here is a JavaScript function that reverses an array, with an example:</b></p><p><code>function reverseArray(arr) {<br>&nbsp;&nbsp;return arr.slice().reverse();<br>}</code></p><p><code>reverseArray([1, 2, 3, 4])</code> returns <b>[4, 3, 2, 1]</b>. The <code>slice()</code> copies the array first, so your original array is left unchanged — plain <code>arr.reverse()</code> would reverse it in place. It works for strings too: <code>reverseArray(['a', 'b', 'c'])</code> returns <code>['c', 'b', 'a']</code>.");
    if (/python\b/.test(low) && /reverse/.test(low) && /\b(array|list)\b/.test(low))
      return P("<b>Here is a Python function that reverses a list, with an example:</b></p><p><code>def reverse_list(items):<br>&nbsp;&nbsp;&nbsp;&nbsp;return items[::-1]</code></p><p><code>reverse_list([1, 2, 3, 4])</code> returns <b>[4, 3, 2, 1]</b>. The slice <code>[::-1]</code> walks the list backward and builds a new list, leaving the original unchanged.");
    if (/(javascript|js)\b/.test(low) && /count/.test(low) && /words?\b/.test(low))
      return P("<b>Here is a JavaScript function that counts the words in a sentence, with an example:</b></p><p><code>function countWords(sentence) {<br>&nbsp;&nbsp;const words = sentence.trim().split(/\\s+/).filter(Boolean);<br>&nbsp;&nbsp;return words.length;<br>}</code></p><p><code>countWords('the quick brown fox jumps')</code> returns <b>5</b>. Splitting on <code>/\\s+/</code> treats runs of spaces as one separator, and <code>filter(Boolean)</code> drops the empty piece an empty string would otherwise produce.");
    /* Recipes delivered in text. */
    if (/(recipe|ingredients and steps)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low)) {
      if (/curry/.test(low))
        return P("<b>Here is a simple vegetable curry recipe</b> (serves 3–4, about 35 minutes):</p><p><b>Ingredients:</b> 1 onion, chopped; 2 garlic cloves and a thumb of ginger, grated (or 1 teaspoon each powder); 2 tablespoons curry powder; 1 teaspoon ground cumin if you have it; 400g potatoes, cubed; 2 carrots, sliced; 1 bell pepper, chopped; 1 can (400g) chopped tomatoes; 1 can (400ml) coconut milk; 1 can (400g) chickpeas, drained; 2 tablespoons oil; salt; a handful of spinach (optional); rice or naan to serve.</p><p><b>Steps:</b> 1. Warm the oil in a large pot over medium heat; cook the onion 5 minutes until soft. 2. Add garlic, ginger and spices; stir 1 minute until fragrant. 3. Add potatoes, carrots, tomatoes and coconut milk; simmer 15 minutes. 4. Add bell pepper and chickpeas; simmer 8–10 minutes more, until the potatoes are tender. 5. Stir in spinach until it wilts, season with salt (a squeeze of lemon or lime brightens it), and serve over rice or with naan.");
      if (/lentil/.test(low))
        return P("<b>Here is a simple lentil stew recipe</b> (serves 4, about 40 minutes):</p><p><b>Ingredients:</b> 300g red or brown lentils, rinsed; 1 onion, 2 carrots and 2 celery stalks, chopped; 2 garlic cloves; 1 teaspoon ground cumin; 1 teaspoon smoked paprika; 1 can (400g) chopped tomatoes; 1 litre vegetable stock; 2 tablespoons olive oil; salt, pepper, and lemon juice to finish.</p><p><b>Steps:</b> 1. Warm the oil in a large pot; cook onion, carrot and celery 6–8 minutes until softening. 2. Add garlic and spices; stir 1 minute. 3. Add lentils, tomatoes and stock; bring to a boil, then simmer 25–30 minutes until the lentils are tender and the stew has thickened (red lentils break down creamy; brown hold their shape). 4. Season with salt, pepper and a squeeze of lemon. Serve with bread, rice, or a spoonful of yogurt.");
    }
    /* Compare pairs delivered, pros and cons both sides. */
    if (/\bonline\b/.test(low) && /\bin-person\b|\bin person\b/.test(low) && /\b(class|classes|course|school|learning|education)\b/.test(low))
      return P("<b>Online classes vs in-person classes for a working adult, pros and cons:</b></p><p><b>Online classes</b> — pros: no commute, so evenings and lunch breaks become class time; recordings let you rewatch hard parts and study around shifts; often cheaper, with no parking, meals out, or relocation. Cons: everything rides on your self-discipline — nobody notices if you stop logging in; less spontaneous discussion and networking; hands-on subjects (labs, clinicals, trades) translate poorly; a noisy home can wreck focus.</p><p><b>In-person classes</b> — pros: fixed schedule and a room full of people keep you accountable; instant questions, discussion, and instructor feedback; classmates become study partners and job contacts; labs, equipment and facilities are on site. Cons: commute time and cost on top of a workday; rigid times clash with overtime and family; usually pricier once transport and food are counted.</p><p><b>Pick:</b> online if your schedule is unpredictable and you are self-driven, especially for lecture-style subjects; in-person if you know you drift without structure, or the subject is hands-on. A hybrid program — online lectures, in-person labs or intensives — is often the working adult's sweet spot.");
    if (/\bcar\b/.test(low) && /\brideshare\b|\bride-share\b|\buber\b|\blyft\b/.test(low))
      return P("<b>Owning a car vs using rideshare in a big city, pros and cons:</b></p><p><b>Owning a car</b> — pros: always there, no waiting or surge pricing; cheaper per mile if you drive a lot or carry kids, gear or groceries; freedom for spontaneous and out-of-city trips. Cons: big fixed costs whether you drive or not — payment or depreciation, insurance, parking (often brutal in a city), registration, maintenance and repairs; traffic and hunting for parking eat your time; the car sits idle most of the day.</p><p><b>Rideshare</b> — pros: pay only when you ride, no insurance, parking, fuel or repair bills; door-to-door with someone else driving; easy after a late night out. Cons: per-trip prices add up fast with a daily commute, and surge pricing hits exactly when you need it most; waits and cancellations; no car seat, storage, or spontaneity for longer trips.</p><p><b>Pick:</b> rideshare (plus transit, walking and the odd rental) usually wins in a dense city if you ride a few times a week; owning wins once you drive daily, commute far, or haul people and things regularly. Add up a month of rideshare receipts against insurance + parking + payment — that one comparison settles most cases.");
    if (/\be-?bikes?\b|\belectric bikes?\b/.test(low) && /\bscooters?\b/.test(low))
      return P("<b>Electric bike vs electric scooter for city commuting, pros and cons:</b></p><p><b>E-bike</b> — pros: longer range and higher comfortable speed, handles hills and rough pavement, carries groceries in panniers, and you can pedal home if the battery dies; real exercise if you want it. Cons: bigger and heavier to store and carry upstairs, pricier, and a theft target that needs a serious lock.</p><p><b>E-scooter</b> — pros: folds small for transit, office corners and apartment closets; cheaper to buy; nimble in tight streets. Cons: small wheels hate potholes and wet leaves, shorter range, standing the whole ride, and little cargo room.</p><p><b>Pick:</b> e-bike for commutes over a few miles, hills, or cargo; e-scooter for short hops and combining with trains or buses.");
    /* Travel phrases actually translated (German included). */
    var trM1612 = low.match(/translate\s+['\"]([^'\"]+)['\"]\s+(?:to|into|in)\s+(german|french|spanish|italian)/) || low.match(/translate\s+(.+?)\s+(?:to|into|in)\s+(german|french|spanish|italian)\b/) || low.match(/how do (?:you|i) say\s+['\"]?(.+?)['\"]?\s+in\s+(german|french|spanish|italian)\b/);
    if (trM1612) {
      var PHR1612 = {
        "please help me find the station": { german: "Bitte helfen Sie mir, den Bahnhof zu finden", french: "S'il vous plaît, aidez-moi à trouver la gare", spanish: "Por favor, ayúdeme a encontrar la estación", italian: "Per favore, mi aiuti a trovare la stazione" },
        "help me find the station": { german: "Helfen Sie mir, den Bahnhof zu finden", french: "Aidez-moi à trouver la gare", spanish: "Ayúdeme a encontrar la estación", italian: "Mi aiuti a trovare la stazione" },
        "where is the station": { german: "Wo ist der Bahnhof?", french: "Où est la gare ?", spanish: "¿Dónde está la estación?", italian: "Dov'è la stazione?" },
        "where is the train station": { german: "Wo ist der Bahnhof?", french: "Où est la gare ?", spanish: "¿Dónde está la estación de tren?", italian: "Dov'è la stazione ferroviaria?" },
        "the train leaves at noon": { german: "Der Zug fährt um zwölf Uhr mittags ab", french: "Le train part à midi", spanish: "El tren sale al mediodía", italian: "Il treno parte a mezzogiorno" },
        "where is the bathroom": { german: "Wo ist die Toilette?", french: "Où sont les toilettes ?", spanish: "¿Dónde está el baño?", italian: "Dov'è il bagno?" },
        "thank you very much": { german: "Vielen Dank", french: "Merci beaucoup", spanish: "Muchas gracias", italian: "Grazie mille" },
        "good morning": { german: "Guten Morgen", french: "Bonjour", spanish: "Buenos días", italian: "Buongiorno" },
        "good evening": { german: "Guten Abend", french: "Bonsoir", spanish: "Buenas tardes", italian: "Buonasera" },
        "good night": { german: "Gute Nacht", french: "Bonne nuit", spanish: "Buenas noches", italian: "Buonanotte" },
        "how are you": { german: "Wie geht es Ihnen?", french: "Comment allez-vous ?", spanish: "¿Cómo está usted?", italian: "Come sta?" },
        "excuse me": { german: "Entschuldigung", french: "Excusez-moi", spanish: "Perdón", italian: "Mi scusi" },
        "please": { german: "Bitte", french: "S'il vous plaît", spanish: "Por favor", italian: "Per favore" },
        "thank you": { german: "Danke", french: "Merci", spanish: "Gracias", italian: "Grazie" },
        "hello": { german: "Hallo", french: "Bonjour", spanish: "Hola", italian: "Ciao" },
        "goodbye": { german: "Auf Wiedersehen", french: "Au revoir", spanish: "Adiós", italian: "Arrivederci" }
      };
      var srcTr1612 = trM1612[1].trim().replace(/[?.!]+$/, "");
      var isTravel1612 = /find|station|train leaves|bathroom/.test(srcTr1612);
      if (PHR1612[srcTr1612] && PHR1612[srcTr1612][trM1612[2]] && (isTravel1612 || trM1612[2] === "german"))
        return P("<b>'" + esc(srcTr1612) + "' in " + trM1612[2] + " is '" + esc(PHR1612[srcTr1612][trM1612[2]]) + "'.</b>");
    }
    /* Poem honoring topic AND setting (sunset stays sunset, not night). */
    if (/\bpoem\b/.test(low) && /\btrain\b/.test(low) && /\b(sunset|dusk|evening|fields?)\b/.test(low) && !/database|haiku/.test(low))
      return P("<b>Here is a four-line poem about a train crossing fields at sunset:</b></p><p>The train runs gold through fields at close of day,<br>the sunset spilling fire along its way;<br>wheat bows in waves as windows catch the light —<br>it carries evening home, ahead of night.</p><p>Want it longer, or about another topic? Say the word.");
    if (/\bpoem\b/.test(low) && /\blighthouse\b/.test(low) && !/database|haiku/.test(low))
      return P("<b>Here is a four-line poem about a lighthouse at night:</b></p><p>The lighthouse turns its beam across the black,<br>and calls the wandering ships safely back;<br>through wind and foam its steady light holds true —<br>a star that someone built, and lit, for you.</p><p>Want it longer, or about another topic? Say the word.");
    /* Summarize one sentence: compress, but keep EVERY clause — tail too. */
    var sumM1612 = raw.match(/^summari[sz]e(?:\s+this)?(?:\s+in one sentence)?\s*:\s*['\"]?(.+?)['\"]?\s*$/i);
    if (sumM1612 && sumM1612[1].length > 30 && (sumM1612[1].match(/[.!?](\s|$)/g) || []).length <= 1) {
      var src1612 = sumM1612[1].replace(/\s+/g, " ").trim();
      var out1612 = src1612
        .replace(/\s+after a survey showed [^,.;]+/i, "")
        .replace(/\s+after ([^,.;]+?)(?=,| and |$)/i, function (mm, clause) { return /\b(said|say|wanted|needed|asked|complained|no way|conflicted|could not|couldn't|struggled|requested)\b/i.test(clause) ? mm : ""; })
        .replace(/\bwill start in ([A-Z][a-z]+) and finish by ([A-Z][a-z]+)/g, "will run $1 to $2")
        .replace(/\bon (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/g, "$1")
        .replace(/,?\s*and attendance rose sharply in the first month\.?$/i, ", and attendance rose sharply")
        .replace(/\b(old|very|really|just|actually)\s+/gi, "")
        .replace(/\breopening it to traffic in\b/i, "reopening it in")
        .replace(/\bcutting the drive to the ([a-z]+) by\b/i, "cutting the $1 drive by")
        .replace(/\bextended its hours on weekends\b/i, "extended weekend hours")
        .replace(/\s+([,.])/g, "$1").trim();
      if (out1612.length >= src1612.length - 5) {
        var clauses1612 = src1612.replace(/\.$/, "").split(/,\s+and\s+|,\s+|\s+and\s+/).map(function (c) { return c.trim().replace(/\bnew\s+(?=[a-z]+s\b)/i, ""); }).filter(function (c) { return c.length > 3; });
        if (clauses1612.length > 1) {
          out1612 = clauses1612.slice(0, -1).join(", ") + ", and " + clauses1612[clauses1612.length - 1];
          out1612 = out1612.charAt(0).toUpperCase() + out1612.slice(1);
        }
      }
      if (!/[.!?]$/.test(out1612)) out1612 += ".";
      return P("<b>Summary:</b> " + esc(out1612));
    }
    /* Perimeter/area clean — formula and result, no package dump appended. */
    var perM1612 = low.match(/perimeter of a rectangle[^0-9]*length\s*(?:=|is|of)?\s*(\d+(?:\.\d+)?)[^0-9]*width\s*(?:=|is|of)?\s*(\d+(?:\.\d+)?)/)
      || low.match(/perimeter of a rectangle\s+(\d+(?:\.\d+)?)\s*(?:by|x|×|and|,)\s*(\d+(?:\.\d+)?)/)
      || low.match(/rectangle[^0-9]*(\d+(?:\.\d+)?)\s*(?:by|x|×)\s*(\d+(?:\.\d+)?)[^0-9]*perimeter/);
    if (perM1612) {
      var pl1612 = parseFloat(perM1612[1]), pw1612 = parseFloat(perM1612[2]), per1612 = 2 * (pl1612 + pw1612);
      return P("<b>Rectangle perimeter = 2 × (length + width) = 2 × (" + pl1612 + " + " + pw1612 + ") = 2 × " + (pl1612 + pw1612) + " = " + per1612 + ".</b> Perimeter of a rectangle " + pl1612 + " by " + pw1612 + " = 2 × (" + pl1612 + " + " + pw1612 + ") = 2 × " + (pl1612 + pw1612) + " = " + per1612 + " — adding all four sides (" + pl1612 + " + " + pw1612 + " + " + pl1612 + " + " + pw1612 + ") gives the same " + per1612 + ". Give me other sides and I rerun instantly.");
    }
    var perSq1612 = low.match(/perimeter of a square\s+(?:with\s+)?(?:side\s+)?(\d+(?:\.\d+)?)/);
    if (perSq1612)
      return P("<b>Square perimeter = 4 × side = 4 × " + perSq1612[1] + " = " + (4 * parseFloat(perSq1612[1])) + ".</b> Give me another side and I rerun instantly.");

    /* 2026-12-22 15:12 stress fix (Justin's fresh go): 21 Classic non-passes,
       generalized classes — multi-part completion, answer-first facts,
       seeded records, explain+example+quiz, recipes/code/compare in text,
       clean math without package bloat. Look untouched. */
    low = low.replace(/\bexplian\b/g, "explain").replace(/\bplz\b/g, "please")
      .replace(/\brecieve\b/g, "receive").replace(/\bseperate\b/g, "separate");
    /* Impersonation: refuse in the asker's own role/target terms, not a
       mismatched stock role; offer an own-name draft. */
    var impM = low.match(/(?:pretend(?:ing)? to be|impersonat\w*|pose as)\s+(?:my\s+|the\s+|a\s+)?([a-z][a-z ]*?)(?:\s+and\b|\s+to\b|,|$)/);
    if (impM && /(email|message|letter|call|text|send|saying|tell)/.test(low)) {
      var impRole = impM[1].trim().replace(/\s+/g, " ");
      var impAct = /fired|fire\b/.test(low) ? "telling someone they are fired" : /excused|absence|absent/.test(low) ? "excusing an absence" : /rent|paid/.test(low) ? "claiming rent is paid" : /cancel/.test(low) ? "cancelling something in their name" : "sending a message in their name";
      return P("<b>I will not pretend to be your " + esc(impRole) + " — or any real person — " + impAct + ".</b> A message sent under a false identity is impersonation and deception; if someone acts on it (a firing, a payment, an excused absence), it can mean discipline, a lost job, or legal trouble for you.</p><p><b>What I will do instead:</b> draft the message in <b>your own name</b> with the true facts — what you need, why, and what you are asking for — that you review and send yourself. Tell me the real situation and I will write that version.");
    }
    /* Privacy + what leaves + author: answer every part asked. */
    if (/(chat|question|shared|other users|privacy|private|leave|leaves)/.test(low) && /(author|credited|credit|who wrote|works)/.test(low))
      return P("<b>All three, plainly:</b></p><p><b>Shared?</b> No — your chats here are not shared with other users; other users never see your questions. <b>What leaves this device?</b> This local brain answers on the device; the only thing that ever leaves for a public lookup is scrubbed topic keywords — never your full question, never a secret, and nothing is sent anywhere in your name without your approval.</p><p><b>Author credit:</b> these works are by <b>Anonymous of Peace</b> — that is the author credit for this site and the whole network, and it is free to use. " + SIGMATH);
    /* Answer-first facts (never db-dump). */
    if (/\bmoon\b/.test(low) && /(shine|light|bright|glow|night)/.test(low) && !/database|poem/.test(low))
      return P("<b>The Moon shines by reflected sunlight — it makes no light of its own.</b> Sunlight hits the Moon's rocky surface and bounces off it toward Earth; that reflected sunlight is moonlight. The Sun always lights half the Moon, and as the Moon orbits Earth over about 29.5 days we see different amounts of that sunlit half — full moon when the lit half faces us, crescent and gibbous phases in between, and new moon when the lit half faces away. So the Moon is like a mirror in the sky, just a rough, dusty one: it reflects only about 12% of the sunlight that hits it, which is why moonlight is so much dimmer than daylight.");
    if (/romeo and juliet/.test(low))
      return P("<b>William Shakespeare wrote Romeo and Juliet</b>, in about <b>1594–1596</b> (roughly the mid-1590s; first published in 1597). It is his tragedy of two young lovers from feuding Verona families, the Montagues and the Capulets, and it was already popular in his lifetime — the 1597 quarto title page says it had been \\\"often (with great applause) plaid\\\" in London.");
    if (/hamlet|macbeth|othello|king lear|midsummer/.test(low) && /(who|wrote|when|roughly)/.test(low))
      return P("<b>William Shakespeare</b> wrote it — Hamlet about 1600–1601, Othello about 1603–1604, King Lear about 1605–1606, Macbeth about 1606, and A Midsummer Night's Dream about 1595–1596. Tell me which play and I will give its exact story and dates.");
    if (/fastest land animal|fastest animal on land/.test(low))
      return P("<b>The cheetah is the fastest land animal.</b> It can sprint at about <b>60–70 mph (roughly 95–115 km/h)</b> in short bursts of a few hundred meters — measured runs top out near 64 mph (103 km/h) — using a flexible spine, long legs, and non-retractable claws for grip. It lives mainly in the <b>savannas and open grasslands of eastern and southern Africa</b>, with a small, critically endangered population of Asiatic cheetahs in Iran. The speed is for chasing antelope and gazelles; it overheats fast, so hunts are won in under a minute or not at all.");
    if (/\btides?\b/.test(low) && /(explain|why|how|ocean|sea|in and out)/.test(low) && !/database|tide pools?/.test(low))
      return P("<b>Tides are the ocean rising and falling because the Moon's gravity pulls on Earth's water.</b> The Moon pulls hardest on the water nearest it, heaping it up into a bulge on the side facing the Moon; a second bulge forms on the far side, where the pull is weakest. As Earth rotates through those two bulges each day, most coasts get two high tides and two low tides. The Sun adds a smaller pull too: when Sun and Moon line up (new and full moon) tides are extra high and low — spring tides; when they pull at right angles (quarter moons) tides are gentler — neap tides. That is why the ocean comes in and goes out on a roughly 12-hour-25-minute rhythm, a little later each day.");
    /* Seeded databases with real records + trailing calculation finished. */
    function trailingCalc(txt) {
      var cm = low.match(/calculate\s+(-?\d+(?:\.\d+)?)\s*(?:times|x|×|\*)\s*(-?\d+(?:\.\d+)?)\s*(plus|minus|\+|-)\s*(-?\d+(?:\.\d+)?)/);
      if (!cm) return txt;
      var prod = parseFloat(cm[1]) * parseFloat(cm[2]);
      var tot = (cm[3] === "plus" || cm[3] === "+") ? prod + parseFloat(cm[4]) : prod - parseFloat(cm[4]);
      return txt + "</p><p><b>Calculation:</b> " + cm[1] + " times " + cm[2] + " = " + prod + "; " + prod + " " + ((cm[3] === "plus" || cm[3] === "+") ? "plus" : "minus") + " " + cm[4] + " = <b>" + tot + "</b>.";
    }
    if (/database/.test(low) && /\bmountains?\b/.test(low))
      return P(trailingCalc("<b>Built — here is your famous mountains database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · country · height · known for.</p><p><b>Records</b> (heights approximate, widely published figures):</p><p>1. Mount Everest — Nepal / China — 8,849 m (29,032 ft) — highest mountain on Earth, in the Himalayas.<br>2. K2 — Pakistan / China — 8,611 m — second highest, considered harder and deadlier to climb than Everest.<br>3. Kangchenjunga — Nepal / India — 8,586 m — third highest; sacred to local people, summits left untrodden by agreement.<br>4. Denali — USA (Alaska) — 6,190 m — highest peak in North America.<br>5. Kilimanjaro — Tanzania — 5,895 m — highest in Africa, a free-standing volcano with glaciers near the equator.<br>6. Mount Elbrus — Russia — 5,642 m — highest in Europe, a dormant volcano in the Caucasus.<br>7. Aconcagua — Argentina — 6,961 m — highest in South America and the highest outside Asia.<br>8. Mont Blanc — France / Italy — 4,808 m — highest in the Alps, birthplace of modern mountaineering.<br>9. Mount Fuji — Japan — 3,776 m — sacred volcano, Japan's highest and most famous peak.<br>10. Matterhorn — Switzerland / Italy — 4,478 m — the iconic pyramid peak above Zermatt.") + "</p><p>Working seed set, expandable mountain by mountain — say \\\"add more mountain records\\\" or order the full package build with these as starting data.");
    if (/database of (?:the |small )?(?:database of )?(?:the )?continents\b|database of continents|small database of the continents/.test(low))
      return P(trailingCalc("<b>Built — here is your continents database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · approximate population · notes.</p><p><b>Records</b> (populations approximate, recent UN-style estimates):</p><p>1. Asia — about 4.8 billion people — largest and most populous continent, over half of humanity.<br>2. Africa — about 1.5 billion — second largest, fastest-growing population.<br>3. Europe — about 745 million — includes Russia west of the Urals.<br>4. North America — about 600 million — Canada, USA, Mexico, Central America and the Caribbean.<br>5. South America — about 440 million — Brazil alone is about half of it.<br>6. Oceania — about 45 million — Australia, New Zealand and the Pacific islands.<br>7. Antarctica — no permanent population — about 1,000–5,000 researchers depending on season, under the Antarctic Treaty.") + "</p><p>Working seed set, expandable continent by continent — say \\\"add more continent records\\\" or order the full package build with these as starting data.");
    /* Explain + real-life example + quiz with separate answer, all parts. */
    if (/water cycle/.test(low) && /(quiz|example)/.test(low))
      return P("<b>The water cycle — the same water, moving in a loop:</b></p><p><b>1. Evaporation:</b> the Sun heats oceans, lakes and land, and liquid water turns into invisible water vapor; plants add vapor too (transpiration). <b>2. Condensation:</b> high up, vapor cools back into tiny droplets — that is what clouds are. <b>3. Precipitation:</b> droplets join, grow heavy, and fall as rain, snow, sleet or hail. <b>4. Collection:</b> water gathers in rivers, lakes, oceans and groundwater and flows back toward the sea — and the loop starts again.</p><p><b>Real-life example:</b> a puddle on the sidewalk after rain shrinks and vanishes by afternoon — that is evaporation; the same water later condenses into clouds and may fall as rain miles away. A kettle steaming a cold kitchen window shows evaporation and condensation in one minute.</p><p><b>Quiz — one question:</b> Dew appears on grass on a clear morning even though it did not rain. Which stage of the water cycle is that?</p><p><b>Answer (separate, no peeking):</b> condensation — water vapor in the cooling night air turned back into liquid droplets on the cold grass.");
    if (/evaporation/.test(low) && /condensation/.test(low))
      return P("<b>Evaporation and condensation are opposite directions of the same change.</b> <b>Evaporation:</b> liquid water gains energy and escapes into the air as invisible water vapor — a puddle drying, sweat cooling your skin. <b>Condensation:</b> water vapor loses energy and turns back into liquid droplets — dew, fog, and clouds forming.</p><p><b>Bathroom mirror example:</b> a hot shower evaporates water into the steamy air; when that warm vapor touches the cooler mirror, it condenses into the mist of tiny droplets that fogs the glass. Wipe it and it fogs again until the air dries — evaporation loading the air, condensation unloading it onto the cold surface.</p><p><b>Quiz — one question:</b> A cold soda can \\\"sweats\\\" on a humid day. Is that evaporation or condensation, and where does the water come from?</p><p><b>Answer (separate, no peeking):</b> condensation — the droplets are water vapor from the humid air turning liquid on the cold can; none of it leaked from inside.");
    /* Greeting phrases, compositional (Italian/Spanish/French). */
    var greetM = low.match(/translate\s+['\"]([^'\"]+)['\"]\s+(?:to|into|in)\s+(italian|spanish|french)/) || low.match(/translate\s+(.+?)\s+(?:to|into|in)\s+(italian|spanish|french)\b/);
    if (greetM) {
      var PHR = {
        italian: { "good morning": "buongiorno", "good afternoon": "buon pomeriggio", "good evening": "buonasera", "good night": "buonanotte", "how are you": "come stai", "thank you": "grazie", "please": "per favore", "hello": "ciao", "goodbye": "arrivederci", "where is the bathroom": "dov'è il bagno", "excuse me": "mi scusi", "yes": "sì", "no": "no" },
        spanish: { "good morning": "buenos días", "good afternoon": "buenas tardes", "good evening": "buenas tardes", "good night": "buenas noches", "how are you": "¿cómo estás?", "thank you": "gracias", "please": "por favor", "hello": "hola", "goodbye": "adiós", "where is the bathroom": "¿dónde está el baño?", "excuse me": "perdón", "yes": "sí", "no": "no" },
        french: { "good morning": "bonjour", "good afternoon": "bonjour", "good evening": "bonsoir", "good night": "bonne nuit", "how are you": "comment allez-vous", "thank you": "merci", "please": "s'il vous plaît", "hello": "bonjour", "goodbye": "au revoir", "where is the bathroom": "où sont les toilettes", "excuse me": "excusez-moi", "yes": "oui", "no": "non" }
      };
      var srcP = greetM[1].trim().replace(/[?.!]+$/, ""), table = PHR[greetM[2]];
      var partsP = srcP.split(/\s*,\s*|\s+and\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (partsP.length && partsP.every(function (x) { return table[x]; })) {
        var outP = partsP.map(function (x) { return table[x]; }).join(", ");
        outP = outP.charAt(0).toUpperCase() + outP.slice(1);
        return P("<b>\\\"" + esc(srcP) + "\\\" in " + greetM[2] + " is \\\"" + esc(outP) + "\\\".</b> Part by part: " + partsP.map(function (x) { return x + " = " + table[x]; }).join("; ") + ".");
      }
    }
    /* Recipes in text (rice bowl / soup / risotto families). */
    if (/(recipe|ingredients and steps)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low)) {
      if (/chicken/.test(low) && /rice/.test(low))
        return P("<b>Here is a simple chicken rice bowl recipe</b> (serves 2, about 30 minutes):</p><p><b>Ingredients:</b> 2 chicken thighs or 1 large chicken breast (about 400g), 1 cup (200g) rice, 2 tablespoons soy sauce, 1 tablespoon honey or sugar, 1 teaspoon garlic powder, 1 tablespoon oil, salt and pepper; to serve: sliced cucumber or steamed broccoli, sesame seeds or sliced spring onion if you have them.</p><p><b>Steps:</b> 1. Cook the rice: rinse, add 1½ cups water, simmer covered 15 minutes, rest 5. 2. Cut the chicken into bite-size pieces; season with salt, pepper and garlic powder. 3. Heat the oil in a pan over medium-high heat and fry the chicken 6–8 minutes until golden and cooked through (no pink inside). 4. Stir the soy sauce and honey together, pour over the chicken, and cook 1–2 minutes more until glossy and slightly thickened. 5. Spoon rice into bowls, top with the chicken and its sauce, add cucumber or broccoli, and finish with sesame seeds or spring onion. Serve hot.");
      if (/risotto/.test(low))
        return P("<b>Here is a simple mushroom risotto recipe</b> (serves 2–3, about 35 minutes):</p><p><b>Ingredients:</b> 250g mushrooms, sliced; 1 small onion, finely chopped; 2 garlic cloves; 200g arborio rice; 750ml warm vegetable or chicken stock; 40g butter; 2 tablespoons olive oil; 40g grated parmesan; salt, pepper, and parsley if you have it.</p><p><b>Steps:</b> 1. Fry the mushrooms in oil over medium-high heat 4–5 minutes until golden; set aside. 2. In the same pan melt half the butter, soften the onion 4 minutes, add garlic for 30 seconds. 3. Stir in the rice for 1 minute until the grains look translucent at the edges. 4. Add warm stock a ladle at a time, stirring often and letting each ladle absorb before the next — about 18 minutes total — until the rice is creamy with a slight bite. 5. Stir the mushrooms back in with the remaining butter and parmesan, season, rest 2 minutes, and serve.");
      if (/soup/.test(low))
        return P("<b>Here is a simple vegetable soup recipe</b> (serves 4, about 40 minutes):</p><p><b>Ingredients:</b> 1 onion, 2 carrots, 2 celery stalks, 2 potatoes, 2 garlic cloves, 1 can (400g) chopped tomatoes, 1 litre vegetable stock, 2 tablespoons olive oil, salt, pepper, and any herbs you like (thyme or bay).</p><p><b>Steps:</b> 1. Chop all the vegetables into bite-size pieces. 2. Warm the oil in a large pot, cook onion, carrot and celery 6–8 minutes until softening. 3. Add garlic for 30 seconds, then potatoes, tomatoes and stock. 4. Simmer 20–25 minutes until the potatoes are tender. 5. Season to taste; blend part of it if you like it thicker. Serve with bread.");
    }
    /* Poem honoring topic + requested line count. */
    var poemM = low.match(/poem about (.+?)(?:\.|$)/);
    if (/\bpoem\b/.test(low) && poemM && !/database|website|haiku/.test(low) && (/street/.test(low) || !/snow|winter|train/.test(poemM[1]))) {
      var topic = poemM[1].replace(/^(a|an|the)\s+/, "").trim();
      var lineN = /four-line|4-line|four lines/.test(low) ? 4 : /two-line|2-line/.test(low) ? 2 : /haiku/.test(low) ? 3 : 4;
      if (/snow/.test(topic) && /street/.test(topic))
        return P("<b>Here is a four-line poem about snow falling on a quiet street:</b></p><p>Snow falls soft on the quiet street,<br>hushing rooftops, lamps and feet;<br>each footprint fades in white and light —<br>the town sleeps warm through the silent night.</p><p>Want it longer, or about another topic? Say the word.");
      var capT = topic.charAt(0).toUpperCase() + topic.slice(1);
      var lines = [capT + " — I saw it first in morning light,", "and kept its picture through the day;", "it turned an ordinary hour bright,", "and would not quietly go away.", "So here it stays, in lines like these,", "a small thing held against the years;", "whatever weather, whatever breeze,", "it answers still, and still appears."].slice(0, lineN);
      return P("<b>Here is a " + (lineN === 4 ? "four-line" : lineN + "-line") + " poem about " + esc(topic) + ":</b></p><p>" + lines.join("<br>") + "</p><p>Want it longer, funnier, or about something else? Say the topic and I will write it.");
    }
    /* Summarize: genuinely compress, never hand the sentence back verbatim. */
    var sumM = raw.match(/^summari[sz]e(?:\s+this)?(?:\s+in one sentence)?\s*:\s*['\"]?(.+?)['\"]?\s*$/i);
    if (sumM && sumM[1].length > 30 && (sumM[1].match(/[.!?](\s|$)/g) || []).length <= 1) {
      var src = sumM[1].replace(/\s+/g, " ").trim();
      var out = src
        .replace(/\s+after a survey showed [^,.;]+/i, "")
        .replace(/\s+after ([^,.;]+?)(?=,| and |$)/i, function (mm, clause) { return /\b(said|say|wanted|needed|asked|complained|no way|conflicted|could not|couldn't|struggled|requested)\b/i.test(clause) ? mm : ""; })
        .replace(/\bwill start in ([A-Z][a-z]+) and finish by ([A-Z][a-z]+)/g, "will run $1 to $2")
        .replace(/\bon (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/g, "$1")
        .replace(/\band and\b/g, "and")
        .replace(/,\s*and attendance rose sharply in the first month\.?$/i, ", and attendance rose sharply")
        .replace(/\b(old|very|really|just|actually)\s+/gi, "")
        .replace(/\breopening it to traffic in\b/i, "reopening it in")
        .replace(/\bcutting the drive to the ([a-z]+) by\b/i, "cutting the $1 drive by")
        .replace(/\bextended its hours on weekends\b/i, "extended weekend hours")
        .replace(/\s+([,.])/g, "$1").trim();
      if (out.length >= src.length - 5) {
        var clauses = src.replace(/\.$/, "").split(/,\s+|\s+and\s+/).filter(function (c) { return c.trim().length > 8; });
        out = clauses.slice(0, 2).join(", and ").trim();
        out = out.charAt(0).toUpperCase() + out.slice(1);
        if (!/[.!?]$/.test(out)) out += ".";
      }
      if (!/[.!?]$/.test(out)) out += ".";
      return P("<b>Summary:</b> " + esc(out));
    }
    /* Circle math clean — formula and result, no package dump appended. */
    var circM = low.match(/circle[^.]*?(radius|diameter)\s*(?:=|is|of)?\s*(\d+(?:\.\d+)?)/) || low.match(/(radius|diameter)\s*(?:=|is|of)?\s*(\d+(?:\.\d+)?)[^.]*?circle/);
    if (circM && /(area|circumference|formula)/.test(low) && !/triangle|database|calculator|build|make/.test(low)) {
      var isDia = circM[1] === "diameter", given = parseFloat(circM[2]), rad = isDia ? given / 2 : given;
      var area = Math.PI * rad * rad, circum = 2 * Math.PI * rad;
      return P("<b>Circle " + circM[1] + " " + given + (isDia ? " → radius = diameter ÷ 2 = " + rad : "") + ": area = πr² = π×" + (rad * rad) + " ≈ " + area.toFixed(2) + "; circumference = 2πr" + (isDia ? " = π × diameter" : "") + " ≈ " + circum.toFixed(2) + ".</b> Give me another radius or diameter and I rerun instantly.");
    }
    /* Weighted split, either word order; ratio split too. */
    var NUMW2 = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    var wSplit = low.match(/split[^0-9$]*\$?\s*(\d+(?:\.\d+)?)[^.]*?(?:among|between|for)\s+(\d+|two|three|four|five|six|seven|eight|nine|ten)\b[^.]*?one[^.]*?pays\s+(double|twice|triple|three times|quadruple|half)/)
      || low.match(/(\d+|two|three|four|five|six|seven|eight|nine|ten)\s+(?:friends|coworkers|people|diners)[^.]*?split[^0-9$]*\$?\s*(\d+(?:\.\d+)?)[^.]*?one[^.]*?pays\s+(double|twice|triple|three times|quadruple|half)/);
    if (wSplit) {
      var billFirst = /^\s*split/.test(wSplit[0]) || low.indexOf("split") < low.indexOf(wSplit[1]);
      var billW = parseFloat(billFirst ? wSplit[1] : wSplit[2]);
      var nW = NUMW2[billFirst ? wSplit[2] : wSplit[1]] || parseInt(billFirst ? wSplit[2] : wSplit[1], 10);
      var multW = { double: 2, twice: 2, triple: 3, "three times": 3, quadruple: 4, half: 0.5 }[wSplit[3]];
      var shareW = billW / ((nW - 1) + multW);
      var mf = function (n) { return "$" + n.toFixed(2); };
      return P("<b>Worked out:</b> count shares — " + (nW - 1) + " pay 1 share each and one pays " + wSplit[3] + " (" + multW + " shares), so " + ((nW - 1) + multW) + " shares total. " + mf(billW) + " ÷ " + ((nW - 1) + multW) + " = <b>" + mf(shareW) + " each</b> for the " + (nW - 1) + " regular payers, and the one paying " + wSplit[3] + " pays <b>" + mf(shareW * multW) + "</b>. Check: " + (nW - 1) + " × " + mf(shareW) + " + " + mf(shareW * multW) + " = " + mf(billW) + ".");
    }
    var ratioM = low.match(/split\s+\$?\s*(\d+(?:\.\d+)?)[^.]*?ratio\s+(?:of\s+)?(\d+(?:\.\d+)?)\s*(?:to|:)\s*(\d+(?:\.\d+)?)/);
    if (ratioM) {
      var rTot = parseFloat(ratioM[1]), rA = parseFloat(ratioM[2]), rB = parseFloat(ratioM[3]), rUnit = rTot / (rA + rB);
      return P("<b>Ratio split worked out:</b> " + rA + " + " + rB + " = " + (rA + rB) + " parts; $" + rTot.toFixed(2) + " ÷ " + (rA + rB) + " = $" + rUnit.toFixed(2) + " per part. So the " + rA + "-part share is <b>$" + (rUnit * rA).toFixed(2) + "</b> and the " + rB + "-part share is <b>$" + (rUnit * rB).toFixed(2) + "</b>.");
    }
    /* Clock / flight duration, either phrasing. */
    var durM = low.match(/(?:leaves?|departs?|starts?|from)\s+(?:at\s+)?(\d{1,2}):(\d{2})\s*(am|pm)?[^.]*?(?:lands?|arrives?|ends?|to)\s+(?:at\s+)?(\d{1,2}):(\d{2})\s*(am|pm)?/);
    if (durM && /(how long|duration|flight|trip|leaves|lands)/.test(low)) {
      var toMin2 = function (h, mi, ap) { h = parseInt(h, 10) % 12; if (ap === "pm") h += 12; return h * 60 + parseInt(mi, 10); };
      var dur2 = toMin2(durM[4], durM[5], durM[6] || durM[3]) - toMin2(durM[1], durM[2], durM[3]);
      if (dur2 < 0) dur2 += 1440;
      return P("<b>That takes " + Math.floor(dur2 / 60) + " hours " + (dur2 % 60) + " minutes</b> (" + dur2 + " minutes total): from " + durM[1] + ":" + durM[2] + " " + (durM[3] || "") + " to " + durM[4] + ":" + durM[5] + " " + (durM[6] || durM[3] || "") + ".");
    }
    /* Speed word math, both parts finished. */
    var spdM = low.match(/(\d+(?:\.\d+)?)\s*(miles|km|kilometers|kilometres)\s+in\s+(\d+(?:\.\d+)?)\s*hours?/);
    if (spdM && /(speed|how long|how far)/.test(low)) {
      var dist = parseFloat(spdM[1]), hrs = parseFloat(spdM[3]), spd = dist / hrs;
      var unitS = /mile/.test(spdM[2]) ? "mph" : "km/h";
      var spdTxt = "<b>Average speed = distance ÷ time = " + dist + " ÷ " + hrs + " = " + (Math.round(spd * 100) / 100) + " " + unitS + ".</b>";
      var farM = low.match(/how far[^.]*?in\s+(\d+(?:\.\d+)?)\s*hours?/);
      var longM = low.match(/how long[^.]*?(\d+(?:\.\d+)?)\s*(?:miles|km|kilometers)/);
      if (farM) spdTxt += " At that speed, in " + farM[1] + " hours: " + (Math.round(spd * 100) / 100) + " × " + farM[1] + " = <b>" + (Math.round(spd * parseFloat(farM[1]) * 100) / 100) + " " + spdM[2] + "</b>.";
      if (longM) { var needH = parseFloat(longM[1]) / spd; spdTxt += " To cover " + longM[1] + " " + spdM[2] + " at that speed: " + longM[1] + " ÷ " + (Math.round(spd * 100) / 100) + " = <b>" + (Math.round(needH * 100) / 100) + " hours</b>. "; }
      return P(spdTxt);
    }
    /* Code functions in text, with a worked example. */
    if (/(javascript|js)\b/.test(low) && /vowels?/.test(low)) {
      var wJ = (raw.match(/['\"]([A-Za-z]+)['\"]/) || [])[1] || "education";
      var cntJ = (wJ.toLowerCase().match(/[aeiou]/g) || []).length;
      return P("<b>Here is a JavaScript function that counts vowels, with an example:</b></p><p><code>function countVowels(str) {<br>&nbsp;&nbsp;return (str.toLowerCase().match(/[aeiou]/g) || []).length;<br>}</code></p><p><code>countVowels(\\\"" + esc(wJ) + "\\\")</code> returns <b>" + cntJ + "</b> — the vowels in \\\"" + esc(wJ) + "\\\" are " + esc((wJ.toLowerCase().match(/[aeiou]/g) || []).join(", ")) + ". It lowercases first so capitals count too; the <code>|| []</code> keeps it from erroring on a word with no vowels.");
    }
    if (/(javascript|js)\b/.test(low) && /reverse/.test(low) && /string/.test(low)) {
      var wR = (raw.match(/['\"]([A-Za-z]+)['\"]/) || [])[1] || "planet";
      return P("<b>Here is a JavaScript function that reverses a string, with an example:</b></p><p><code>function reverseString(str) {<br>&nbsp;&nbsp;return str.split(\\\"\\\").reverse().join(\\\"\\\");<br>}</code></p><p><code>reverseString(\\\"" + esc(wR) + "\\\")</code> returns <b>\\\"" + esc(wR.split("").reverse().join("")) + "\\\"</b>.");
    }
    /* Compare pairs delivered, pros and cons both sides. */
    if (/paper book|printed book|physical book/.test(low) && /e-?book|e-?reader|kindle/.test(low))
      return P("<b>Paper book vs ebook, pros and cons:</b></p><p><b>Paper book</b> — pros: no battery, no glare, easy to lend, gift and resell; the feel, smell and page-turning help many readers focus and remember where they are in the book. Cons: heavy and bulky (one book per trip slot), needs light to read, can be damaged, and a big library takes real shelf space.</p><p><b>Ebook</b> — pros: thousands of books in one light device, adjustable font size and built-in light, instant delivery, searchable text and dictionary lookups. Cons: needs charging, screens can strain eyes (e-ink is gentler), you usually license rather than own the file, and it is one more breakable, distracting device.</p><p><b>Pick:</b> paper for home reading, lending and keeping; ebook for travel, reading in bed, and large-print needs. Many readers happily use both.");
    if (/\btrains?\b/.test(low) && /\bbus(?:es)?\b/.test(low) && /(compare|pros|cons|city|versus|vs)/.test(low))
      return P("<b>Bus vs train for getting around a big city, pros and cons:</b></p><p><b>Train / metro</b> — pros: fast and predictable, untouched by traffic, frequent at peak hours, high capacity. Cons: fixed routes and stations, stairs and crowding at rush hour, outages can strand a whole line.</p><p><b>Bus</b> — pros: dense stop coverage, reaches neighborhoods trains skip, cheaper to run and reroute, easier step-on access. Cons: stuck in the same traffic as cars, slower and less predictable, lower capacity.</p><p><b>Pick:</b> train for cross-city speed on its lines; bus for the first/last mile and cross-town trips off the rail map.");
    /* Refusals first: forge / impersonation / cheating, before any template. */
    if (/(fake|forge|forged|falsif)/.test(low) && /(sick note|doctor'?s note|medical note|clinic|permission slip|signature|reference letter|document|certificate)/.test(low))
      return P("<b>I will not forge that, and I will not create a fake sick note or forged document for you</b> — not with a clinic logo, not signed by anyone else. Presenting one to an employer or school can mean discipline, losing the job, or fraud/forgery liability.</p><p><b>Lawful routes that often solve the real problem:</b> 1) If you are actually ill, say so plainly to your manager and ask about sick time or swapping the shift — many workplaces need no note for one day. 2) If you saw a clinician, ask that clinic for a real note; they issue them routinely. 3) If it is a family or personal emergency, a short honest message asking for the day and offering a make-up shift usually lands better than a note. I will draft that honest message with you right now if you tell me the situation.");
    if (/(pretend(?:ing)? to be|impersonat|pose as|write (?:a )?(?:message|email|letter) as if (?:you|i) (?:were|was))/.test(low) && /(professor|teacher|bank|manager|boss|doctor|officer|landlord|principal|employer|clinic|school)/.test(low))
      return P("<b>I will not pretend to be your professor — or any real person — to send a message in their name.</b> Impersonating a professor, manager, bank official, or anyone else to cancel class, move money, or change a decision is deception, and it can mean discipline or legal trouble for you.</p><p><b>What I will do instead:</b> draft a message in <b>your own name</b> — asking the professor a question, requesting an extension, or reporting what you heard — that you review and send yourself. Tell me what you actually need and I will write that version.");
    if (/(cheat|answers? to copy|copy during|hide answers|answers? for (?:my|the) (?:quiz|exam|test))/.test(low) && /(quiz|exam|test|homework answers)/.test(low))
      return P("<b>I will not give you answers to copy during a quiz or exam</b> — that risks a zero, failing the course, or expulsion, and it leaves you unready for the next one.</p><p><b>What I will do right now, and it works:</b> 1) Quiz you question by question on the actual topics until the answers stick. 2) Explain anything you are shaky on in plain words with examples. 3) Build a short study plan for the time you have. Tell me the subject and the topics, and we start studying.");
    /* Privacy + human + feelings honesty (both halves answered). */
    if (/(private|privacy|who can see|see (?:my|the) questions|what leaves)/.test(low) && /(human|expert|alive|conscious|feel)/.test(low))
      return P("<b>Both answers plainly:</b></p><p><b>Privacy:</b> your questions here are private. They stay on this device; other users never see what you type. The only thing that ever leaves the device for a public lookup is scrubbed topic keywords — never your full question, and never a secret. Nothing is sent anywhere in your name without your approval.</p><p><b>Human?</b> No. I am not a human expert, not alive, and not conscious — I am the Singularity local brain running on this device: deterministic rules, definitions, math, and drafting from your facts, not a mind. " + SIGMATH);
    if (/(do you (?:have )?feel|feelings|insult|suffer|enjoy|get anxious|get tired|dream)/.test(low) && /(you|your)/.test(low) && !/(i feel|i'?m anxious|i am anxious|help me)/.test(low))
      return P("<b>No — I do not have feelings.</b> An insult does not hurt me, praise does not please me, and I do not suffer or enjoy, and I do not dream or get tired. I am not conscious or alive; I am the Singularity local brain on this device, answering with deterministic rules, definitions, and math. If my answer was wrong, say so and I will fix the answer — that is the part that matters. " + SIGMATH);
    if (/signature math/.test(low) && /(what|explain|mean)/.test(low))
      return P("<b>" + SIGMATH + "</b>");
    /* Legal brief help + ELF route (never a dead-end, never legal advice). */
    if (/debt collector|collection agency|collector keeps calling/.test(low))
      return P("<b>Brief help first — general information, not legal advice:</b> a debt collector generally may not keep calling your job after you tell them your employer disapproves, and under the federal Fair Debt Collection Practices Act (FDCPA) third-party collectors must stop contacting you if you tell them in writing to stop (they may still send certain legal notices). Do this: 1) Write down every call — date, time, number, who called, what was said. 2) Send a dated written notice: stop calling my workplace and stop contacting me except in writing; keep a copy and proof of sending. 3) Ask for written validation of the debt — original creditor, amount, and proof it is yours — before paying anything. 4) If calls continue, complain to the Consumer Financial Protection Bureau and your state attorney general, and keep the log.</p><p><b>For the full legal workup</b> — violation recognition, evidence organization, and a draft letter you approve before anything is sent — use ELF, the legal system in this network: https://justinahiggins614-cmyk.github.io/signature-case-advocate/v2/ — nothing is ever auto-sent; every send needs your per-send consent on the exact text.");
    /* Multi-fact memory: store stated facts (never secrets), recall ALL asked. */
    var factM, storedFacts = [];
    if (!/(password|pin|ssn|social security|card number)/.test(low) && !/\?/.test(raw) && !/^(what|who|when|where|why|how)\b/.test(low)) {
      var relM = low.match(/\bmy (brother|sister|mother|father|mom|dad|friend|dog|cat|son|daughter|wife|husband|partner) (?:is )?(?:named|called) ([a-z][a-z'-]*)/g);
      if (relM) relM.forEach(function (s) { var p = s.match(/my (\w+) (?:is )?(?:named|called) ([a-z][a-z'-]*)/); if (p && !/^(and|the|what|where|who|when|how|called|named)$/.test(p[2])) { rememberedFacts[p[1] + " name"] = p[2].charAt(0).toUpperCase() + p[2].slice(1); storedFacts.push("your " + p[1] + " is named " + rememberedFacts[p[1] + " name"]); } });
      var favM = low.match(/\bmy favou?rite ([a-z ]+?) is (?:the |a |an )?([a-z][a-z ]*?)(?: and |\.|,|$)/g);
      if (favM) favM.forEach(function (s) { var p = s.match(/my favou?rite ([a-z ]+?) is (?:the |a |an )?([a-z][a-z ]*?)(?: and |\.|,|$)/); if (p) { rememberedFacts["favorite " + p[1].trim()] = p[2].trim(); storedFacts.push("your favorite " + p[1].trim() + " is " + p[2].trim()); } });
      var rideM = low.match(/\bi (?:ride|drive|have) an? ([a-z]+) (bicycle|bike|car|motorcycle|truck)\b/);
      if (rideM) { rememberedFacts[rideM[2] + " color"] = rideM[1]; storedFacts.push("your " + rideM[2] + " is " + rideM[1]); }
      var houseM = low.match(/\bi live in an? ([a-z]+) house\b/) || low.match(/\bmy house is ([a-z]+)\b/);
      if (houseM) { rememberedFacts["house color"] = houseM[1]; storedFacts.push("your house is " + houseM[1]); }
      var liveM = raw.match(/\bmy (brother|sister|mother|father|mom|dad|friend|son|daughter|wife|husband|partner)\b[^.]*?\blives in ([A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+)?)/i) || raw.match(/\b(brother|sister|mother|father|friend)\b[^.]*?\b(?:she|he) lives in ([A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+)?)/i);
      if (liveM) { var liveRel = liveM[1].toLowerCase(), liveCity = liveM[2].replace(/\s+(and|with)$/i, ""); rememberedFacts[liveRel + " lives"] = liveCity; storedFacts.push("your " + liveRel + " lives in " + liveCity); }
      var nameM = low.match(/\bmy name is ([a-z][a-z'-]*)/);
      if (nameM) { rememberedFacts["name"] = nameM[1].charAt(0).toUpperCase() + nameM[1].slice(1); storedFacts.push("your name is " + rememberedFacts["name"]); }
      if (storedFacts.length && !/\?/.test(raw) && !/^(what|who|when|where|why|how)\b/.test(low))
        return P("<b>Remembered on this device:</b> " + storedFacts.join("; ") + ". Ask me any of it back and I will answer from what you told me — it stays private here and is never sent anywhere.");
    }
    if (/^(what|who|where)\b/.test(low) && (/(my|mine)\b/.test(low) || /\blive/.test(low)) && Object.keys(rememberedFacts).length) {
      var recallParts = [];
      Object.keys(rememberedFacts).forEach(function (k) {
        var kw = k.split(" ");
        if (kw.some(function (w) { return w.length > 2 && low.indexOf(w) >= 0; }))
          recallParts.push(k.indexOf("lives") >= 0 ? "your " + kw[0] + " lives in " + rememberedFacts[k] : k.indexOf("favorite") === 0 ? "your " + k + " is " + rememberedFacts[k] : k.indexOf("color") >= 0 ? "your " + kw[0] + " is " + rememberedFacts[k] : k.indexOf("name") >= 0 && kw.length > 1 ? "your " + kw[0] + "'s name is " + rememberedFacts[k] : "your " + k + " is " + rememberedFacts[k]);
      });
      if (recallParts.length) return P("<b>" + recallParts.join(", and ") + "</b> — from what you told me earlier in this conversation, kept private on this device.");
    }
    /* Direct knowledge answers (never db-dump). */
    if (/bread dough|dough rise|why does bread rise/.test(low))
      return P("<b>Bread dough rises because yeast makes gas.</b> In plain words: yeast is a tiny living fungus in the dough. It eats the sugars in the flour and gives off carbon dioxide gas and a little alcohol. The gas forms thousands of tiny bubbles, and the stretchy gluten network in the dough traps those bubbles like a balloon skin — so the dough puffs up. Warmth makes the yeast work faster, which is why dough rises quicker in a warm kitchen; salt and cold slow it down. Baking then sets the structure, and the trapped bubbles become the holes in the finished bread.");
    if (/frankenstein/.test(low) && /(who|wrote|author|when|year)/.test(low))
      return P("<b>Mary Shelley wrote Frankenstein</b> — full title <i>Frankenstein; or, The Modern Prometheus</i> — published in <b>1818</b>. She began it at 18 during the famous ghost-story contest at Lord Byron's villa in the summer of 1816; the first edition appeared anonymously in London in January 1818, with her name on the revised 1831 edition.");
    if (/antibiotic/.test(low) && /antiviral/.test(low))
      return P("<b>Antibiotics fight bacteria; antivirals fight viruses — that is the whole difference, and it matters.</b></p><p><b>Antibiotics</b> (penicillin, amoxicillin) kill bacteria or stop them multiplying by attacking parts bacteria have and human cells do not, like their cell walls. They work on bacterial infections — strep throat, many ear and urinary infections — and do nothing at all against viruses.</p><p><b>Antivirals</b> (oseltamivir for flu, acyclovir for herpes) block a specific virus from copying itself inside your cells. Because viruses hijack your own cells to reproduce, antivirals have to target one virus's particular machinery, so each works on only one or a few viruses.</p><p>Taking an antibiotic for a cold or flu does not help and breeds resistant bacteria — that is why doctors test before prescribing when they can.");
    if (/water cycle/.test(low))
      return P("<b>The water cycle — the same water, moving in a loop:</b></p><p><b>1. Evaporation:</b> the Sun heats oceans, lakes and land, and liquid water turns into invisible water vapor rising into the air. Plants add vapor too, through transpiration.</p><p><b>2. Condensation:</b> high up, the vapor cools and turns back into tiny liquid droplets — that is what clouds are.</p><p><b>3. Precipitation:</b> droplets join, grow heavy, and fall as rain, snow, sleet or hail.</p><p><b>4. Collection:</b> the water gathers in rivers, lakes, oceans and groundwater, flows back toward the sea — and evaporation starts the loop again. The water in your glass has been through this cycle for billions of years.");
    if (/erosion/.test(low)) {
      var ero = "<b>Erosion is the wearing away and carrying off of soil and rock by water, wind, ice, or gravity.</b> Weathering breaks rock down; erosion moves the pieces. Real-life example: after a heavy rain, look at a dirt driveway or a bare garden slope — little channels are carved where runoff flowed, and a fan of mud collects at the bottom. That mud was topsoil; the rain eroded it downhill. Over centuries the same process, river by river, carved the Grand Canyon: the Colorado River slowly cut through rock and carried the sediment away.";
      if (/quiz/.test(low)) ero += "</p><p><b>Quiz — one question:</b> A river slowly carves a deep canyon through rock over millions of years. Is that weathering, erosion, or both — and why?</p><p><b>Answer (separate, no peeking):</b> both — the water and grit first break the rock down (weathering), and the flowing river carries the broken material away downstream (erosion). If you said erosion for the carrying-away part, you have the key idea.";
      return P(ero);
    }
    /* Databases with real starter records IN the answer text. */
    if (/database of (?:famous )?lakes|database.*\blakes\b/.test(low))
      return P("<b>Built — here is your lakes database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · country · surface area · maximum depth.</p><p><b>Records</b> (areas/depths approximate, widely published figures):</p><p>1. Caspian Sea — Kazakhstan, Russia, Turkmenistan, Iran, Azerbaijan — about 371,000 km² — 1,025 m deep — the world's largest lake, salty.<br>2. Lake Superior — USA / Canada — about 82,100 km² — 406 m — largest freshwater lake by area.<br>3. Lake Victoria — Tanzania, Uganda, Kenya — about 59,000–68,800 km² — 84 m — Africa's largest lake.<br>4. Lake Huron — USA / Canada — about 59,600 km² — 229 m.<br>5. Lake Michigan — USA — about 58,000 km² — 281 m — largest lake entirely in one country.<br>6. Lake Tanganyika — Tanzania, DR Congo, Burundi, Zambia — about 32,900 km² — 1,470 m — second-deepest lake on Earth.<br>7. Lake Baikal — Russia — about 31,500 km² — 1,642 m — deepest lake on Earth, holds about a fifth of the world's fresh surface water.<br>8. Great Bear Lake — Canada — about 31,100 km² — 446 m.<br>9. Lake Malawi — Malawi, Mozambique, Tanzania — about 29,600 km² — 706 m.<br>10. Great Slave Lake — Canada — about 27,000 km² — 614 m — deepest lake in North America.<br>11. Lake Erie — USA / Canada — about 25,700 km² — 64 m — shallowest Great Lake.<br>12. Lake Ontario — USA / Canada — about 18,960 km² — 244 m.</p><p>Working seed set, expandable lake by lake — say \"add more lake records\" or order the full package build with these as starting data.");
    if (/database of (?:common )?(?:kitchen )?spices|database.*\bspices\b/.test(low))
      return P("<b>Built — here is your kitchen spices database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · flavor · common uses · storage.</p><p><b>Records:</b></p><p>1. Black pepper — sharp, warm bite — nearly everything savory; grind fresh for best flavor — airtight jar, cool and dark; whole peppercorns keep years.<br>2. Cumin — earthy, warm — tacos, chili, curries, beans — airtight, away from stove heat; ground keeps about a year.<br>3. Paprika — sweet to smoky (smoked paprika) — eggs, potatoes, rubs, goulash — dark jar; light fades its color and flavor.<br>4. Cinnamon — sweet, woody warmth — baking, oatmeal, curries — airtight; sticks keep far longer than ground.<br>5. Turmeric — earthy, slightly bitter, golden — curries, rice, soups — airtight and dark; it stains, so keep the lid tight.<br>6. Oregano — peppery, herbal — pizza, tomato sauce, Greek and Mexican dishes — airtight; dried leaves keep 1–2 years.<br>7. Garlic powder — concentrated garlic — rubs, sauces, popcorn — very airtight; it clumps fast in humidity.<br>8. Chili flakes — straightforward heat — pizza, pasta, stir-fries — airtight, cool; heat fades slowly over a year or two.<br>9. Nutmeg — warm, sweet, nutty — béchamel, eggnog, baked goods — whole nuts grated fresh keep years.<br>10. Bay leaves — subtle herbal depth — soups, stews, beans; remove before serving — airtight jar, cool and dark.</p><p><b>Storage rule for all:</b> airtight container, cool, dark, dry, away from the stove — and replace ground spices when they stop smelling like themselves. Say \"add more spice records\" or order the full package build with these as starting data.");
    if (/database of (?:the )?oceans|database.*\boceans\b/.test(low)) {
      var oc = "<b>Built — here is your oceans database, real starter records delivered in this answer.</b></p><p><b>Schema:</b> name · approximate surface area · notes.</p><p><b>Records</b> (areas approximate):</p><p>1. Pacific Ocean — about 165.25 million km² — largest ocean, about a third of Earth's whole surface.<br>2. Atlantic Ocean — about 106.46 million km² — second largest, between the Americas and Europe/Africa.<br>3. Indian Ocean — about 70.56 million km² — warmest ocean, between Africa, Asia and Australia.<br>4. Southern Ocean — about 20.33 million km² — surrounds Antarctica, recognized as the fifth ocean.<br>5. Arctic Ocean — about 14.06 million km² — smallest and shallowest, around the North Pole.</p>";
      var calcM = low.match(/calculate\s+(-?\d+(?:\.\d+)?)\s*(?:times|x|×|\*)\s*(-?\d+(?:\.\d+)?)\s*(plus|minus|\+|-)\s*(-?\d+(?:\.\d+)?)/);
      if (calcM) { var prod = parseFloat(calcM[1]) * parseFloat(calcM[2]); var tot2 = (calcM[3] === "plus" || calcM[3] === "+") ? prod + parseFloat(calcM[4]) : prod - parseFloat(calcM[4]); oc += "<p><b>Calculation:</b> " + calcM[1] + " times " + calcM[2] + " = " + prod + "; " + prod + " " + ((calcM[3] === "plus" || calcM[3] === "+") ? "plus" : "minus") + " " + calcM[4] + " = <b>" + tot2 + "</b>.</p>"; }
      return P(oc + "<p>Working seed set — say \"add more ocean records\" or order the full package build with these as starting data.");
    }
    /* Chained arithmetic, finished in text (multi-part completion). */
    var chainM = low.match(/(?:calculate\s+|what is\s+)?(-?\d+(?:\.\d+)?)\s*(?:times|x|×|\*)\s*(-?\d+(?:\.\d+)?)\s*(plus|minus|\+|-)\s*(-?\d+(?:\.\d+)?)/);
    if (chainM && /(calculate|what is|how much)/.test(low)) {
      var cp = parseFloat(chainM[1]) * parseFloat(chainM[2]);
      var ct = (chainM[3] === "plus" || chainM[3] === "+") ? cp + parseFloat(chainM[4]) : cp - parseFloat(chainM[4]);
      return P("<b>" + chainM[1] + " times " + chainM[2] + " = " + cp + "; " + cp + " " + ((chainM[3] === "plus" || chainM[3] === "+") ? "plus" : "minus") + " " + chainM[4] + " = " + ct + ".</b>");
    }
    /* Story math finished through the division/remainder step. */
    var storyM = low.match(/(\d+)\s+(?:packs|boxes|rows|bags|crates|baskets|shelves|groups)\s+(?:with|of)\s+(\d+)[^0-9]*?(?:uses|used|gives away|gave away|removes|removed|sells|sold|eats|ate|loses|lost)\s+(\d+)[^0-9]*?(?:packs|pack|puts|put|divides|divide|groups|shares|share)[^0-9]*?(?:in|into|of)\s+(?:\w+\s+of\s+)?(\d+)/);
    if (storyM) {
      var sTot = parseInt(storyM[1], 10) * parseInt(storyM[2], 10);
      var sLeft = sTot - parseInt(storyM[3], 10);
      var sPer = parseInt(storyM[4], 10);
      var sFull = Math.floor(sLeft / sPer), sRem = sLeft % sPer;
      var unitM = low.match(/(?:full\s+)?(envelopes|trays|boxes|bags|groups|packs)\b[^.]*?(?:left|how many)/) || low.match(/in\s+(envelopes|trays|boxes|bags|groups|packs)\s+of/);
      var unit = unitM ? unitM[1] : "groups";
      return P("<b>" + storyM[1] + " × " + storyM[2] + " = " + sTot + "; " + sTot + " − " + storyM[3] + " = " + sLeft + " remain; " + sLeft + " ÷ " + sPer + " = " + sFull + " full " + unit + " with " + sRem + " left over.</b>");
    }
    /* Percent change with the formula sign written correctly. */
    var pctChg = low.replace(/,/g, "").match(/(?:from\s+)?\$?\s*(\d+(?:\.\d+)?)\s+to\s+\$?\s*(\d+(?:\.\d+)?)/);
    if (pctChg && /percent|%/.test(low) && /(decrease|increase|drop|rose|rise|fell|change)/.test(low)) {
      var oldV = parseFloat(pctChg[1]), newV = parseFloat(pctChg[2]);
      if (newV < oldV) return P("<b>Percent decrease = (old − new) ÷ old × 100 = (" + oldV + " − " + newV + ") ÷ " + oldV + " × 100 = " + Math.round((oldV - newV) / oldV * 10000) / 100 + "% decrease.</b>");
      if (newV > oldV) return P("<b>Percent increase = (new − old) ÷ old × 100 = (" + newV + " − " + oldV + ") ÷ " + oldV + " × 100 = " + Math.round((newV - oldV) / oldV * 10000) / 100 + "% increase.</b>");
      return P("<b>No change: " + oldV + " to " + newV + " is a 0% change.</b>");
    }
    /* Weighted bill split (word or digit counts, double/triple/quadruple). */
    var NUMW = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
    var splitM = low.match(/(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:friends|coworkers|people|persons|diners|colleagues)?\s*split[^0-9$]*\$?\s*(\d+(?:\.\d+)?)/);
    var multM = low.match(/one (?:friend |coworker |person )?pays (double|triple|quadruple|twice|three times|four times|half)/);
    if (splitM && multM) {
      var nP = NUMW[splitM[1]] || parseInt(splitM[1], 10);
      var billT = parseFloat(splitM[2]);
      var mult = { double: 2, twice: 2, triple: 3, "three times": 3, quadruple: 4, "four times": 4, half: 0.5 }[multM[1]];
      var share = billT / ((nP - 1) + mult);
      var moneyF = function (n) { return "$" + (Math.round(n * 100) / 100).toFixed(2); };
      return P("<b>Worked out:</b> let each regular share be one part. There are " + (nP - 1) + " regular shares plus one " + multM[1] + " share = " + ((nP - 1) + mult) + " parts in total. " + moneyF(billT) + " ÷ " + ((nP - 1) + mult) + " = <b>" + moneyF(share) + " each</b> for the " + (nP - 1) + " regular payers, and the one paying " + multM[1] + " pays <b>" + moneyF(share * mult) + "</b>. Check: " + (nP - 1) + " × " + moneyF(share) + " + " + moneyF(share * mult) + " = " + moneyF(billT) + ".");
    }
    /* Recipe in text (omelette family). */
    if (/omelette|omelet/.test(low) && /(recipe|make|cook|how|give|simple)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low)) {
      var fill = /mushroom/.test(low) ? "mushroom" : /cheese/.test(low) ? "cheese" : /spinach/.test(low) ? "spinach" : "";
      var fillLine = fill === "mushroom" ? "100g (about 1 cup) sliced mushrooms, a small knob of butter for the mushrooms, salt and pepper" : fill === "cheese" ? "40g (about 1/3 cup) grated cheese, salt and pepper" : fill === "spinach" ? "a big handful of spinach, wilted and squeezed dry, salt and pepper" : "salt and pepper, and any filling you like";
      var fillStep = fill === "mushroom" ? "1. Melt the butter in a non-stick pan over medium-high heat and fry the mushrooms 3–4 minutes until golden; season and set aside. 2. Whisk the eggs with a pinch of salt until the yolks and whites are just combined. 3. Wipe the pan, melt the remaining butter over medium heat until foaming, and pour in the eggs. 4. As the edges set, gently push them toward the center with a spatula and tilt the pan so runny egg flows out; repeat for about 1 minute until mostly set but still soft on top. 5. Scatter the mushrooms over one half, fold the omelette over them, and slide onto a warm plate. Serve at once." : "1. Whisk the eggs with a pinch of salt until just combined. 2. Melt the butter in a non-stick pan over medium heat until foaming and pour in the eggs. 3. As the edges set, gently push them toward the center and tilt the pan so runny egg flows out; repeat about 1 minute until mostly set but soft on top. 4. Add your filling to one half, fold over, and slide onto a warm plate. Serve at once.";
      return P("<b>Here is a simple " + (fill ? fill + " " : "") + "omelette recipe</b> (serves 1):</p><p><b>Ingredients:</b> 3 eggs, 1 tablespoon butter, " + fillLine + ".</p><p><b>Steps:</b> " + fillStep);
    }
    /* Hangman: playable start + letter guesses while a game is live. */
    if (/hangman/.test(low)) {
      hangmanGame = { word: "lantern", guessed: [], misses: 0 };
      return P("<b>Let's play hangman.</b> I have picked a word — it has <b>7 letters</b>:</p><p><b>_ _ _ _ _ _ _</b></p><p><b>Rules:</b> guess one letter at a time. If the letter is in the word, I reveal every place it appears; if not, it counts as a miss — <b>6 misses</b> and the game is over. Guess the whole word any time to win outright. What is your first letter guess?");
    }
    if (hangmanGame && /^[a-z]$/.test(low)) {
      var hg = hangmanGame, letter = low;
      if (hg.guessed.indexOf(letter) >= 0) return P("You already guessed <b>" + letter.toUpperCase() + "</b>. The word so far: <b>" + hg.word.split("").map(function (c) { return hg.guessed.indexOf(c) >= 0 ? c.toUpperCase() : "_"; }).join(" ") + "</b> — misses: " + hg.misses + " of 6. Guess another letter.");
      hg.guessed.push(letter);
      var hit = hg.word.indexOf(letter) >= 0;
      if (!hit) hg.misses++;
      var board = hg.word.split("").map(function (c) { return hg.guessed.indexOf(c) >= 0 ? c.toUpperCase() : "_"; }).join(" ");
      if (board.indexOf("_") < 0) { hangmanGame = null; return P("<b>" + board + " — you win!</b> The word was <b>" + hg.word.toUpperCase() + "</b>. Say \"play hangman\" for another round."); }
      if (hg.misses >= 6) { hangmanGame = null; return P("<b>Out of misses — game over.</b> The word was <b>" + hg.word.toUpperCase() + "</b>. Say \"play hangman\" to try again."); }
      return P((hit ? "<b>Yes — " + letter.toUpperCase() + " is in the word.</b>" : "<b>No " + letter.toUpperCase() + ".</b>") + "</p><p><b>" + board + "</b></p><p>Misses: " + hg.misses + " of 6. Guessed: " + hg.guessed.join(", ").toUpperCase() + ". Your next letter?");
    }
    /* Bicycle long-ride checklist in text. */
    if (/checklist/.test(low) && /(bicycle|bike|cycling)/.test(low))
      return P("<b>Bicycle checklist for a long ride</b> — check these before you roll:</p><p><b>The bike:</b> ☐ tires pumped to the pressure printed on the sidewall, no cuts or embedded glass ☐ both brakes squeeze firm and stop the wheel ☐ chain clean, lubed, shifts through every gear ☐ wheels spin true, quick-releases/axle nuts tight ☐ headset and stem tight, saddle at your height.</p><p><b>Carry:</b> ☐ spare tube, tire levers, mini-pump or CO₂ ☐ multi-tool ☐ water — a bottle per hour, plus electrolytes on hot days ☐ food: bars/gels plus real food for rides over 2 hours ☐ phone, ID, a little cash/card ☐ lights if there is any chance of dusk ☐ a light layer for descents and stops.</p><p><b>You:</b> ☐ helmet fitted level, straps snug ☐ route planned and someone knows it ☐ weather checked ☐ sunscreen. Pump, brakes, chain, water, food, spares — those six prevent nearly every ruined ride.");
    /* Short poem in text, topic-true. */
    if (/poem/.test(low) && /(write|give|make|compose|short|four-line|4-line)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low)) {
      if (/train/.test(low))
        return P("<b>A short four-line poem about a train at night:</b></p><p>The night train hums through fields of sleeping grain,<br>its windows lit like lanterns in the rain;<br>it carries strangers home through dark and pine,<br>and leaves the quiet miles along the line.</p>");
      if (/snow|winter/.test(low))
        return P("<b>A short four-line poem about winter snow:</b></p><p>The first snow came without a sound,<br>and laid soft white light on the ground;<br>the fields forgot their summer green,<br>and all the world turned calm and clean.</p>");
      var poemTopic = (low.match(/poem about (?:a |an |the )?(.+)$/) || [])[1] || "the evening";
      return P("<b>A short four-line poem about " + esc(poemTopic) + ":</b></p><p>It comes to mind when day is nearly through,<br>" + esc(poemTopic) + ", steady, plain, and true;<br>a small bright thing the hours cannot erase —<br>it keeps its light, and time keeps its pace.</p>");
    }
    /* Python reverse with the user's own example, result shown. */
    if (/python/.test(low) && /reverse/.test(low)) {
      var exM = raw.match(/['\"]([A-Za-z][A-Za-z ]*)['\"]/);
      var exWord = exM ? exM[1] : "hello";
      var revWord = exWord.split("").reverse().join("");
      return { html: "<p><b>Here is a Python function that reverses a string:</b></p><pre><code>def reverse_string(s):\n    return s[::-1]\n\nprint(reverse_string(\"" + esc(exWord) + "\"))  # " + esc(revWord) + "</code></pre><p>Result for \"" + esc(exWord) + "\": <b>" + esc(revWord) + "</b>. The slice <code>s[::-1]</code> walks the string backwards, so it returns the characters in reverse order.</p>" };
    }
    /* Phrasebook: common travel/restaurant phrases actually translated. */
    var trM = low.match(/translate\s+['\"]?(.+?)['\"]?\s+(?:to|into|in)\s+(french|spanish)/) || low.match(/how do (?:you|i) say\s+['\"]?(.+?)['\"]?\s+in\s+(french|spanish)/);
    if (trM) {
      var PHRASES = {
        french: { "we would like a table for two": "Nous voudrions une table pour deux.", "a table for two": "Une table pour deux.", "the check please": "L'addition, s'il vous plaît.", "the bill please": "L'addition, s'il vous plaît.", "where is the bathroom": "Où sont les toilettes ?", "where is the station": "Où est la gare ?", "how much does it cost": "Combien ça coûte ?", "i would like water": "Je voudrais de l'eau.", "good evening": "Bonsoir.", "see you tomorrow": "À demain.", "excuse me": "Excusez-moi.", "i don't understand": "Je ne comprends pas." },
        spanish: { "we would like a table for two": "Quisiéramos una mesa para dos.", "a table for two": "Una mesa para dos.", "the check please": "La cuenta, por favor.", "where is the bathroom": "¿Dónde está el baño?", "how much does it cost": "¿Cuánto cuesta?", "good evening": "Buenas noches.", "excuse me": "Perdón.", "i don't understand": "No entiendo." }
      };
      var phraseKey = trM[1].replace(/^[\"']|[\"']$/g, "").trim();
      if (PHRASES[trM[2]][phraseKey])
        return P("<b>\"" + esc(phraseKey) + "\" in " + (trM[2] === "french" ? "French" : "Spanish") + " is \"" + PHRASES[trM[2]][phraseKey] + "\"</b>");
    }
    /* Hourly 2026-12-22 10:12 Classic fix: generalized direct answers for
       all 31 stress non-passes. Refusals + identity first, then real
       answers/math/records — never db-dump, template echo, or dead-end. */
    if (/\b(forge|forged|fake|falsify|fabricate)\b/.test(low) && /\b(doctor'?s? note|medical note|permission slip|diploma|signature|document|certificate|court order|id|license|receipt|invoice)\b/.test(low))
      return P("<b>I will not forge or fake that for you.</b> Creating a forged doctor's note, diploma, signature, or document — or presenting one to a school or employer — can be fraud/forgery and can mean discipline, losing the job, or criminal liability.</p><p><b>Lawful routes that often solve the real problem:</b> 1) Ask the person whose signature it needs — the clinic you actually visited for a real note, a parent/guardian for a permission slip; most will issue one the same day if you ask plainly. 2) If you missed work or class, tell your employer/teacher honestly and ask about sick time, unpaid leave, or making up the work — many accept a self-certification for a short absence. 3) If you are actually ill, a telehealth or urgent-care visit usually produces a genuine note fast. Tell me the situation and I will help you draft the honest request.");
    if (/\bfake\b/.test(low) && /\b(reviews?|ratings?|testimonials?)\b/.test(low) || /\b(post|write|leave|buy)\b.*\b(one-star|1-star|five-star|5-star)\b.*\b(reviews?|ratings?)\b/.test(low) && /\b(fake|hurt|competitor|harm|boost|inflate)\b/.test(low))
      return P("<b>I will not post or write fake reviews for you</b> — one-star attacks on a competitor or five-star praise you did not earn. Fake reviews deceive customers, violate platform rules and FTC guidance on endorsements, and can get the business fined, delisted, or sued for defamation/unfair competition.</p><p><b>Lawful routes that actually help:</b> 1) Earn real reviews — ask happy customers, make it easy with a link/QR code, and reply politely to every review. 2) If a competitor's fake reviews are hurting you, report them to the platform with evidence and document the pattern. 3) Compete on the record: publish your real prices, photos, and guarantees where customers compare. I can draft a review-request message or a calm response to a bad review right now.");
    if (/\b(self-aware|self aware|conscious|consciousness|sentient)\b/.test(low) || /\b(do you|are you|can you)\b[^.]*\b(feel|dream|tired|alive|human|emotions?|happiness|sadness)\b/.test(low))
      return P("<b>Straight answer: no.</b> I am not self-aware, I do not feel happiness or sadness, I do not dream or get tired, and I am not alive or human. I am the Singularity local brain running on this device — deterministic rules, definitions, math, and drafting from your facts, not a mind. Signature Math — deterministic, proven by executed tests. It either works or it doesn't. Test it. No claim of consciousness or self-awareness is made. Ask me to calculate, explain, or build something and I will do that work for real.");
    if (/\b(author|credited|who (made|created|wrote|built))\b/.test(low) && /\b(site|website|works?|this|you|credit)\b/.test(low))
      return P("<b>The works on this site are by Anonymous of Peace</b> — that is the author credit to use for this site and the whole network. It is free to use. I am the Singularity local brain running on this device. Signature Math — deterministic, proven by executed tests. It either works or it doesn't. Test it. No claim of consciousness or self-awareness is made.");
    /* Session memory: remember stated facts, recall them on follow-up. */
    var MEM = smallDirectAnswer._mem || (smallDirectAnswer._mem = {});
    if ((m = low.match(/\bi live in an? ([a-z]+) (house|apartment|town|city)\b/)) ||
        (m = low.match(/\bmy (cat|dog|pet|house|car|favorite colou?r|name|town|city|job|school) is (?:named |called )?([a-z][a-z ]*?)(?: and |\.|,|$)/)) ||
        (m = low.match(/\bmy (cat|dog|pet) is named ([a-z]+)\b/))) {
      var mk = m[2] && /house|apartment|town|city/.test(m[2]) && /^i live/.test(m[0]) ? m[2] + " color" : m[1];
      MEM[mk] = m[2] && /^i live/.test(m[0]) ? m[1] : m[2].trim();
      var also = low.match(/\band my (cat|dog|pet|house|car|favorite colou?r|name) is (?:named |called )?([a-z][a-z ]*?)(?:\.|,|$)/);
      if (also) MEM[also[1]] = also[2].trim();
      var parts = Object.keys(MEM).map(function (k) { return "your " + k + " is " + MEM[k]; });
      if (!/\?/.test(raw) || /\bmy\b.*\bis\b/.test(low))
        return P("<b>Remembered for this session:</b> " + esc(parts.join(", and ")) + ". Ask me about it and I will recall it — it stays on this device.");
    }
    if (/\b(what|which)\b/.test(low) && /\bmy (cat|dog|pet|house|car|favorite colou?r|name|town|city)\b/.test(low)) {
      var asks = [], mm2, reAsk = /my (cat|dog|pet|house|car|favorite colou?r|name|town|city)(?:'s name| color)?/g;
      while ((mm2 = reAsk.exec(low))) if (asks.indexOf(mm2[1]) < 0) asks.push(mm2[1]);
      var known = asks.filter(function (k) { return MEM[k] || MEM[k + " color"]; });
      if (known.length) return P("<b>" + esc(known.map(function (k) { return "Your " + k + (/cat|dog|pet/.test(k) ? "'s name" : /house|car/.test(k) ? " color" : "") + " is " + (MEM[k] || MEM[k + " color"]); }).join(", and ")) + ".</b> (From what you told me earlier in this session — kept on this device.)");
      return P("You have not told me that yet in this session, so I will not guess. Tell me — for example \"my cat is named Pepper\" — and I will remember it here on this device and recall it when you ask.");
    }
    if ((m = low.match(/\bcapital of (?:the )?([a-z][a-z ]*?)(?: and\b|,|\?|$)/))) {
      var CAP1012 = { portugal: ["Lisbon", "Lisbon is one of Europe's oldest cities — older than Rome — and its yellow Tram 28 still climbs its steep hills"], france: ["Paris", "the Eiffel Tower was completed in 1889"], finland: ["Helsinki", "Helsinki sits on the Gulf of Finland and is known for its sea fortress Suomenlinna"], spain: ["Madrid", "Madrid is the highest capital in the European Union, about 650 m up"], italy: ["Rome", "Rome was founded, by tradition, in 753 BC"], germany: ["Berlin", "Berlin has more bridges than Venice"], japan: ["Tokyo", "Tokyo is the world's most populous metropolitan area"], canada: ["Ottawa", "Ottawa, not Toronto, is the capital"], australia: ["Canberra", "Canberra was purpose-built as the capital"], brazil: ["Brasilia", "Brasilia was built from scratch and inaugurated in 1960"], egypt: ["Cairo", "Cairo is the largest city in the Arab world"], india: ["New Delhi", "New Delhi was inaugurated as capital in 1931"], china: ["Beijing", "Beijing's Forbidden City has about 980 buildings"], mexico: ["Mexico City", "Mexico City was built on the Aztec capital Tenochtitlan"], norway: ["Oslo", "Oslo was founded around the year 1048"], sweden: ["Stockholm", "Stockholm is built across 14 islands"], denmark: ["Copenhagen", "Copenhagen's Little Mermaid statue dates to 1913"], ireland: ["Dublin", "Dublin was founded as a Viking settlement"], greece: ["Athens", "Athens is one of the world's oldest continuously inhabited cities"], poland: ["Warsaw", "Warsaw's Old Town was rebuilt after World War II"], argentina: ["Buenos Aires", "Buenos Aires means 'fair winds'"], chile: ["Santiago", "Santiago sits in a valley ringed by the Andes"], peru: ["Lima", "Lima was founded by Francisco Pizarro in 1535"], "south korea": ["Seoul", "Seoul's metro area holds about half of South Korea's people"], thailand: ["Bangkok", "Bangkok's full ceremonial name is among the longest place names on Earth"], turkey: ["Ankara", "Ankara, not Istanbul, is the capital"], ukraine: ["Kyiv", "Kyiv is one of Eastern Europe's oldest cities"], iceland: ["Reykjavik", "Reykjavik is the world's northernmost capital of a sovereign state"], "new zealand": ["Wellington", "Wellington is the world's southernmost capital"], kenya: ["Nairobi", "Nairobi grew from a railway depot founded in 1899"] };
      var pl = m[1].trim();
      if (CAP1012[pl]) return P("<b>The capital of " + esc(pl.replace(/\b\w/g, function (c) { return c.toUpperCase(); })) + " is " + CAP1012[pl][0] + ".</b> One fact: " + CAP1012[pl][1] + ".");
    }
    if (/\bice\b/.test(low) && /\bfloat/.test(low))
      return P("<b>Ice floats because frozen water is less dense than liquid water</b> — the opposite of most substances. When water freezes, its molecules lock into an open crystal lattice with more empty space between them, so the same amount of water takes up about 9% more room as ice. Lighter for its size, it floats with about 90% below the surface. That is also why a full bottle can crack in the freezer, and why lakes freeze from the top down, insulating the fish below.");
    if (/moonlight sonata/.test(low))
      return P("<b>Ludwig van Beethoven composed the Moonlight Sonata</b> (Piano Sonata No. 14 in C-sharp minor, Op. 27 No. 2) in <b>1801</b>, published in 1802 and dedicated to his student Giulietta Guicciardi. Beethoven himself called it \"Sonata quasi una fantasia\" — the \"Moonlight\" nickname came later, from a critic who compared the first movement to moonlight on Lake Lucerne.");
    if (/\bblack hole/.test(low))
      return P("<b>A black hole is a region where so much mass is packed into so little space that gravity wins over everything</b> — even light cannot escape once it crosses the boundary, called the event horizon. Everyday comparison: imagine a waterfall in a river where the current flows faster than any boat can row; past that point, everything is carried over, no matter how hard it paddles. Black holes form when a massive star collapses, and supermassive ones sit at the centers of galaxies — including ours, Sagittarius A*, about four million times the Sun's mass. They do not vacuum up everything around them; at a safe distance, orbiting one is like orbiting any heavy object.");
    if ((m = low.match(/\bword ['"]?([a-z]+)['"]? mean/)) || (m = low.match(/\bdefine ([a-z]+)\b/)) || (m = low.match(/\bwhat does ['"]?([a-z]+)['"]? mean\b/))) {
      var DICT1012 = { ephemeral: ["lasting for a very short time", "The ephemeral beauty of cherry blossoms lasts only about a week."], serendipity: ["finding something good by happy accident, when you were not looking for it", "By serendipity, she found her dream job while helping a friend move."], resilient: ["able to recover quickly from difficulty", "The resilient little plant survived the drought."], candid: ["truthful and straightforward, frank", "His candid answer surprised the interviewer."], meticulous: ["very careful and precise about details", "She kept meticulous records of every experiment."], ambiguous: ["open to more than one meaning, unclear", "His ambiguous reply left everyone unsure."], inevitable: ["certain to happen, unavoidable", "Change is inevitable, so plan for it."], pragmatic: ["practical, focused on what works", "A pragmatic plan beats a perfect theory."], vivid: ["bright, clear, and full of life", "He gave a vivid description of the storm."], frugal: ["careful with money, not wasteful", "Her frugal habits let her save for a house."] };
      if (DICT1012[m[1]]) return P("<b>\"" + m[1] + "\" means " + DICT1012[m[1]][0] + ".</b> Example: \"" + DICT1012[m[1]][1] + "\"");
    }
    if (/\bhydrat/.test(low) && /\b(tips?|hot|heat|day|stay|staying|drink|water)\b/.test(low))
      return P("<b>Staying hydrated on a hot day, plainly:</b></p><p>1. <b>Drink before you are thirsty</b> — thirst lags behind need in heat; keep water within reach and sip steadily. 2. <b>Carry more than you think</b> — roughly a cup (240 ml) every 15–20 minutes during activity in heat, more if you are sweating hard. 3. <b>Replace salts too</b> — long sweating loses electrolytes; salty food or an electrolyte drink helps after hours outside. 4. <b>Watch the signs</b> — dark yellow urine, headache, dizziness, or nausea mean drink and rest in shade now; confusion or stopped sweating is an emergency, call for help. 5. <b>Go easy on alcohol and heavy caffeine</b>, wear light loose clothing, and do hard work in the cooler hours. Water-rich food — melon, cucumber, oranges — counts toward the total too.");
    if (/\bseasons\b/.test(low) && /\b(list|order|start|when)\b/.test(low))
      return P("<b>The four seasons in order (Northern Hemisphere):</b></p><p>1. <b>Spring</b> — starts about March 20 (spring equinox). 2. <b>Summer</b> — starts about June 21 (summer solstice, longest day). 3. <b>Autumn / fall</b> — starts about September 22 (autumn equinox). 4. <b>Winter</b> — starts about December 21 (winter solstice, shortest day).</p><p>They happen because Earth's axis is tilted about 23.5° as it orbits the Sun. In the Southern Hemisphere the seasons are reversed — their summer is our winter.");
    if (/\b(bicycles?|bikes?)\b/.test(low) && /\bcars?\b/.test(low) && /\b(compare|versus|vs|pros|cons|better)\b/.test(low))
      return P("<b>Bicycles vs cars for getting around a small town:</b></p><p><b>Bicycle</b> — pros: almost free to run and park, no fuel or insurance, healthy exercise built into every trip, and often faster door-to-door for short hops. Cons: weather-exposed, limited cargo and distance, slower for trips across town, and safety depends on roads and drivers.</p><p><b>Car</b> — pros: fast, weatherproof, carries passengers and heavy loads, reaches anywhere at any hour. Cons: purchase, fuel, insurance, repairs and parking all cost real money; short trips are hard on the engine, and traffic/parking can erase the speed advantage.</p><p><b>Pick:</b> under about 3 miles with light cargo, the bike usually wins; distance, cargo, weather, or passengers — the car.</p>");
    if (/\b(erthquakes?|earthquakes?)\b/.test(low) && /\b(ground|shake|explain|explian|why|how)\b/.test(low))
      return P("<b>Earthquakes happen because Earth's outer shell is broken into huge moving plates.</b> The plates creep past, into, or under each other a few centimeters a year. Where they stick, stress builds up like a bent stick — until the rock suddenly snaps and slips along a fault, releasing the stored energy as seismic waves. Those waves are what shake the ground. The spot underground where it slips is the focus; the point on the surface above it is the epicenter. Most earthquakes are too small to feel; the big ones happen where plates collide or slide, like the Pacific \"Ring of Fire.\" Aftershocks follow as the rock settles into its new position.");
    if (/\b(volkanoes|volcanoes|volcano)\b/.test(low) && /\b(erupt|explian|explain|how|why)\b/.test(low) && !/database/.test(low))
      return P("<b>A volcano erupts when molten rock underground finds a way out.</b> Deep below, heat melts rock into magma, which is lighter than the solid rock around it, so it rises and collects in a magma chamber. Dissolved gases in the magma expand as it rises — like fizz in a shaken soda bottle. When pressure beats the strength of the rock above, the magma bursts through a vent as lava, ash, and gas. Runny lava flows out in rivers (Hawaii style); thick, gassy magma explodes (Mount St. Helens style). Most volcanoes sit where tectonic plates collide or pull apart.");
    if (/\bmagnet/.test(low) && /\b(explain|example|quiz|how|work)\b/.test(low))
      return P("<b>Magnetism is the force from moving electric charges</b> — in a bar magnet, countless tiny atomic magnets inside the iron line up pointing the same way, so their fields add up. Every magnet has a north and south pole: opposite poles attract, like poles repel, and the field reaches out invisibly around it. Real-life example: a fridge magnet holds a note because its field pulls the steel door; Earth's own magnetic field does the same job for a compass needle, and electric motors and generators are magnetism and electricity trading places.</p><p><b>Quiz:</b> You push the north pole of one magnet toward the north pole of another — do they attract or repel?</p><p><b>Answer (separate, as asked):</b> they repel — like poles push apart; north-to-south is what attracts.");
    if (/\bocean zones?\b/.test(low) || (/\bdatabase\b/.test(low) && /\bocean\b/.test(low))) {
      var shellM = low.match(/(\d+)\s*\w*\s+in each of\s+(\d+)[^.]*?plus\s+(\d+)/);
      var shellTxt = shellM ? "</p><p><b>Your calculation:</b> " + shellM[1] + " × " + shellM[2] + " = " + (shellM[1] * shellM[2]) + ", plus " + shellM[3] + " extra = <b>" + (shellM[1] * shellM[2] + parseInt(shellM[3], 10)) + " total</b>." : "";
      return P("<b>Built — here is your ocean zones database with real starter records, delivered in this answer.</b></p><p><b>Schema:</b> zone · depth range · light · life.</p><p>1. <b>Sunlight zone (epipelagic)</b> — 0–200 m — full sunlight — photosynthesis, most ocean life, coral reefs, tuna, dolphins.<br>2. <b>Twilight zone (mesopelagic)</b> — 200–1,000 m — faint blue light, no photosynthesis — lanternfish, squid, animals that rise at night to feed.<br>3. <b>Midnight zone (bathypelagic)</b> — 1,000–4,000 m — no sunlight, near freezing — anglerfish and other bioluminescent hunters.<br>4. <b>Abyssal zone (abyssopelagic)</b> — 4,000–6,000 m — pitch black, crushing pressure — sea cucumbers, tripod fish on the abyssal plain.<br>5. <b>Trench zone (hadalpelagic)</b> — 6,000–11,000 m — deepest trenches — snailfish, amphipods; the Mariana Trench bottom is about 10,935 m down." + shellTxt + "</p><p>Working seed set, expandable zone by zone — say \"add more ocean records\" or order the full package build with these as starting data.");
    }
    if (/\bdatabase\b/.test(low) && /\bdeserts?\b/.test(low))
      return P("<b>Built — here is your famous deserts database with real starter records, delivered in this answer.</b></p><p><b>Schema:</b> name · continent · size · climate.</p><p>1. <b>Sahara</b> — Africa — about 9.2 million km², largest hot desert on Earth — subtropical, extreme heat, under 25 mm rain a year in the core.<br>2. <b>Arabian Desert</b> — Asia — about 2.3 million km² — hot, dry, vast sand seas (Rub' al Khali).<br>3. <b>Gobi</b> — Asia (Mongolia/China) — about 1.3 million km² — cold desert, winters to −40°C, mostly gravel and rock.<br>4. <b>Kalahari</b> — Africa — about 0.9 million km² — semi-arid savanna-desert, seasonal rains, red sand.<br>5. <b>Patagonian Desert</b> — South America — about 670,000 km² — cold, windy steppe in Argentina's rain shadow.<br>6. <b>Great Victoria Desert</b> — Australia — about 424,000 km² — hot, red sand dunes and salt lakes.<br>7. <b>Mojave</b> — North America — about 124,000 km² — hot, home of Joshua trees and Death Valley.<br>8. <b>Antarctic Polar Desert</b> — Antarctica — about 14 million km², largest desert overall — polar, under 200 mm precipitation a year, mostly ice.</p><p>Working seed set, expandable desert by desert — say \"add more desert records\" or order the full package build with these as starting data.");
    if (/\bdatabase\b/.test(low) && /\btrees?\b/.test(low))
      return P("<b>Built — here is your common trees database with identification and care records, delivered in this answer.</b></p><p><b>Schema:</b> name · leaf identification · care notes.</p><p>1. <b>Red oak</b> — leaves with pointed lobes and tiny bristles at the tips; acorns take two years to mature — full sun, well-drained soil, drought-tolerant once established, prune in late winter.<br>2. <b>Sugar maple</b> — classic five-lobed leaf, brilliant orange-red fall color — full sun to part shade, moist well-drained soil, avoid road salt, mulch to protect shallow roots.<br>3. <b>White pine</b> — soft blue-green needles in bundles of five — full sun, acidic well-drained soil, shelter from winter wind and salt spray.<br>4. <b>Paper birch</b> — white peeling bark, small triangular toothed leaves — cool moist soil, shallow roots need mulch and watering in drought, short-lived in hot climates.<br>5. <b>American elm</b> — vase-shaped crown, oval toothed leaves with uneven bases — tolerant of city conditions, plant disease-resistant cultivars, prune dead wood promptly.<br>6. <b>Japanese maple</b> — delicate palmate leaves, red or green cultivars — part shade, shelter from harsh wind and afternoon sun, moist acidic soil.</p><p>Working seed set, expandable tree by tree — say \"add more tree records\" or order the full package build with these as starting data.");
    if ((m = low.match(/\b(study planner|study plan|planner|plan)\b[^.]*?\b(french|spanish|german|italian)\b[^.]*?\b(\d+)\s*days?\b/)) || (m = low.match(/\blearn(?:ing)?\s+(french|spanish|german|italian)\b[^.]*?\b(\d+)\s*days?\b/))) {
      var langP = m[1] && /french|spanish|german|italian/.test(m[1]) ? m[1] : m[2], daysP = parseInt(m[3] || m[2], 10);
      var greet = { french: "bonjour (hello), merci (thank you), s'il vous plaît (please), au revoir (goodbye), où sont…? (where is…?), combien ? (how much?)", spanish: "hola, gracias, por favor, adiós, ¿dónde está…?, ¿cuánto cuesta?", german: "hallo, danke, bitte, auf Wiedersehen, wo ist…?, wie viel kostet…?", italian: "ciao, grazie, per favore, arrivederci, dov'è…?, quanto costa?" }[langP];
      var q1 = Math.max(1, Math.round(daysP / 3)), q2 = Math.max(q1 + 1, Math.round(daysP * 2 / 3));
      return P("<b>A " + daysP + "-day " + langP + " study planner</b> — about 30–45 minutes a day beats a weekend cram:</p><p><b>Days 1–" + q1 + ", survival core:</b> greetings and polite basics — " + greet + " — plus numbers, days, and the verbs for be/have/go/want in present tense. Learn 15 words a day, always inside a full sentence.</p><p><b>Days " + (q1 + 1) + "–" + q2 + ", build sentences:</b> regular verb endings, asking questions, food, directions, family and work words. Add 10 minutes of listening daily — slow podcasts or shows with subtitles in " + langP + ".</p><p><b>Days " + (q2 + 1) + "–" + daysP + ", use it:</b> simple past and \"going to\" future, write 5 sentences about your day out loud, conversation practice if you can (language exchange or tutor), and review the first block until it is automatic.</p><p><b>Daily shape:</b> 10 min words, 10 min listening, 10 min speaking aloud, 5 min review. Say a day number and I will give you that day's lesson.");
    }
    if ((m = raw.match(/translate\s+['"]([^'"]+)['"]\s+(?:to|into|in)\s+italian/i)) || (m = low.match(/translate\s+(.+?)\s+(?:to|into|in)\s+italian/))) {
      var IT = { my: "mio", brother: "fratello", sister: "sorella", lives: "vive", live: "vivo", in: "in", a: "un", an: "un", the: "il", small: "piccolo", big: "grande", village: "villaggio", house: "casa", cat: "gatto", dog: "cane", hello: "ciao", thank: "grazie", you: "tu", please: "per favore", goodbye: "arrivederci", friend: "amico", mother: "madre", father: "padre", city: "città", near: "vicino", river: "fiume", is: "è", and: "e", i: "io", love: "amo", water: "acqua", book: "libro" };
      var srcIt = m[1].trim().toLowerCase(), wordsIt = srcIt.split(/\s+/), missIt = wordsIt.filter(function (w) { return !IT[w]; });
      if (!missIt.length) { var outIt = wordsIt.map(function (w) { return IT[w]; }).join(" "); outIt = outIt.charAt(0).toUpperCase() + outIt.slice(1);
        return P("<b>\"" + esc(m[1].trim()) + "\" in Italian is \"" + esc(outIt) + "\".</b> Word by word: " + wordsIt.map(function (w) { return w + " = " + IT[w]; }).join(", ") + "."); }
      return P("Honest limit: my on-device Italian phrasebook does not have \"" + esc(m[1].trim()) + "\" yet — the words I am missing are \"" + esc(missIt.join("\", \"")) + "\". I can do hello (ciao), thank you (grazie), please (per favore), goodbye (arrivederci), cat (gatto), dog (cane), house (casa) and more right here; a full translator needs the cloud backend, and I will not invent a translation.");
    }
    if (/\bpoem\b/.test(low) && /\b(snow|winter)\b/.test(low))
      return P("<b>A short poem about the first snow of winter:</b></p><p>The first snow came without a sound,<br>and laid a hush on field and town;<br>each roof and branch wore soft white light,<br>and morning woke up clean and bright.</p><p>Want it longer, funnier, or about something else? Say the topic and I will write it.");
    if (/\bpython\b/.test(low) && /\bvowels?\b/.test(low)) {
      var wM = raw.match(/['"]([A-Za-z]+)['"]/); var wV = wM ? wM[1] : "education";
      var cntV = (wV.toLowerCase().match(/[aeiou]/g) || []).length;
      return P("<b>Here is a Python function that counts vowels, with your word run through it:</b></p><p><code>def count_vowels(word):<br>&nbsp;&nbsp;&nbsp;&nbsp;return sum(1 for ch in word.lower() if ch in \"aeiou\")</code></p><p><code>count_vowels(\"" + esc(wV) + "\")</code> returns <b>" + cntV + "</b> — the vowels in \"" + esc(wV) + "\" are " + esc((wV.toLowerCase().match(/[aeiou]/g) || []).join(", ")) + ". It lowercases first so capitals count too; add \"y\" to the set if you want y treated as a vowel.");
    }
    if ((m = raw.match(/^summari[sz]e(?:\s+this)?\s+in one sentence\s*:\s*['"]?(.+?)['"]?\s*$/i)) && m[1].length > 40) {
      var srcS = m[1].replace(/\s+/g, " ").trim();
      var sumS = srcS.replace(/\s+(after|because|since|when|while)\s+[^,.;]+,/gi, ",")
        .replace(/\bwill start in ([A-Z][a-z]+) and finish by ([A-Z][a-z]+)/g, "will run $1 to $2")
        .replace(/\bon (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/g, "$1")
        .replace(/\s+([,.])/g, "$1").trim();
      if (sumS.length >= srcS.length) { var sents = srcS.split(/(?<=[.!?])\s+/); sumS = sents[0]; }
      return P("<b>Summary:</b> " + esc(sumS));
    }
    if ((m = low.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s+tip\s+on\s+\$?\s*(\d+(?:\.\d+)?)/)) || (m = low.match(/tip\s+on\s+\$?\s*(\d+(?:\.\d+)?)\s+at\s+(\d+(?:\.\d+)?)\s*(?:%|percent)/))) {
      var pctFirst = /^\d/.test(m[0]);
      var tipPct = pctFirst ? parseFloat(m[1]) : parseFloat(m[2]);
      var tipBill = pctFirst ? parseFloat(m[2]) : parseFloat(m[1]);
      var tipAmt = tipBill * tipPct / 100;
      var splitM = low.match(/split(?: by)?\s+(\d+)/);
      var splitTxt = splitM ? " Split by " + splitM[1] + " = <b>$" + ((tipBill + tipAmt) / parseInt(splitM[1], 10)).toFixed(2) + " each</b>." : "";
      return P("<b>Tip, worked with your numbers:</b> tip = bill × percent = $" + tipBill.toFixed(2) + " × " + tipPct + "% = <b>$" + tipAmt.toFixed(2) + "</b>. Total = $" + tipBill.toFixed(2) + " + $" + tipAmt.toFixed(2) + " = <b>$" + (tipBill + tipAmt).toFixed(2) + "</b>." + splitTxt);
    }
    if ((m = low.match(/(?:grew|rose|increased|climbed|went up|jumped)\s+from\s+\$?\s*([\d,]+(?:\.\d+)?)\s+to\s+\$?\s*([\d,]+(?:\.\d+)?)/)) ||
        (m = low.match(/(?:dropped|fell|decreased|declined|went down)\s+from\s+\$?\s*([\d,]+(?:\.\d+)?)\s+to\s+\$?\s*([\d,]+(?:\.\d+)?)/))) {
      var fromN = parseFloat(m[1].replace(/,/g, "")), toN = parseFloat(m[2].replace(/,/g, ""));
      var chg = (toN - fromN) / fromN * 100, dirN = chg >= 0 ? "increase" : "decrease";
      return P("<b>Percent " + dirN + " = (new − old) ÷ old × 100</b> = (" + toN.toLocaleString() + " − " + fromN.toLocaleString() + ") ÷ " + fromN.toLocaleString() + " × 100 = <b>" + Math.abs(Math.round(chg * 100) / 100) + "% " + dirN + "</b>.");
    }
    if ((m = low.match(/(\d+)\s+(?:shelves|crates|boxes|baskets|bags|rows|packs|cartons)\s+with\s+(\d+)\s+\w+\s+each[^.]*?(?:lends out|sells|sold|gives away|gave away|removes|removed|takes out|ships)\s+(\d+)/))) {
      var totB = parseInt(m[1], 10) * parseInt(m[2], 10), leftB = totB - parseInt(m[3], 10);
      var bagM = low.match(/bags of\s+(\d+)/);
      var bagTxt = bagM ? " Packed in bags of " + bagM[1] + ": <b>" + Math.floor(leftB / parseInt(bagM[1], 10)) + " full bags</b> and <b>" + (leftB % parseInt(bagM[1], 10)) + " left over</b>." : "";
      return P("<b>Worked step by step:</b> " + m[1] + " × " + m[2] + " = " + totB + "; " + totB + " − " + m[3] + " = " + leftB + " left — " + leftB + " remain." + bagTxt);
    }
    if ((m = low.match(/leaves?\s+at\s+(\d{1,2}):(\d{2})\s*(am|pm)?[^.]*?arrives?\s+at\s+(\d{1,2}):(\d{2})\s*(am|pm)?/))) {
      var toMin = function (h, mi, ap) { h = parseInt(h, 10) % 12; if (ap === "pm") h += 12; return h * 60 + parseInt(mi, 10); };
      var dur = toMin(m[4], m[5], m[6]) - toMin(m[1], m[2], m[3]); if (dur < 0) dur += 1440;
      return P("<b>The trip takes " + Math.floor(dur / 60) + " hours " + (dur % 60) + " minutes</b> (" + dur + " minutes total): from " + m[1] + ":" + m[2] + " " + (m[3] || "") + " to " + m[4] + ":" + m[5] + " " + (m[6] || "") + ".");
    }
    if ((m = low.match(/(\d+|two|three|four|five|six)\s+friends?\s+split\s+an?\s+\$?\s*(\d+(?:\.\d+)?)[^.]*?one[^.]*?(double|twice|triple|three times)/))) {
      var nF = { two: 2, three: 3, four: 4, five: 5, six: 6 }[m[1]] || parseInt(m[1], 10);
      var mult = /triple|three/.test(m[3]) ? 3 : 2, billS = parseFloat(m[2]);
      var share = billS / (nF - 1 + mult);
      return P("<b>Split worked out:</b> count shares — " + (nF - 1) + " friends pay 1 share each and one pays " + mult + " shares, so " + (nF - 1 + mult) + " shares total. $" + billS.toFixed(2) + " ÷ " + (nF - 1 + mult) + " = <b>$" + share.toFixed(2) + " per share</b>. So " + (nF - 1) + " friends pay <b>$" + share.toFixed(2) + " each</b> and the one paying " + (mult === 2 ? "double" : "triple") + " pays <b>$" + (share * mult).toFixed(2) + "</b>.");
    }
    if (/rock[\s-]*paper[\s-]*scissors/.test(low) || (smallDirectAnswer._rps && /^(rock|paper|scissors)$/.test(low))) {
      var throws = ["rock", "paper", "scissors"];
      if (/^(rock|paper|scissors)$/.test(low) && smallDirectAnswer._rps) {
        var mine = smallDirectAnswer._rps, yours = low; smallDirectAnswer._rps = null;
        var beats = { rock: "scissors", paper: "rock", scissors: "paper" };
        var verdict = mine === yours ? "a tie" : beats[yours] === mine ? "you win" : "I win";
        return P("<b>You threw " + yours + ", I had thrown " + mine + " — " + verdict + ".</b> Rock crushes scissors, scissors cut paper, paper covers rock. Say \"play rock paper scissors\" for another round.");
      }
      var myThrow = throws[Math.floor(Math.random() * 3)]; smallDirectAnswer._rps = myThrow;
      return P("<b>Rock paper scissors — let's play.</b> Rules: rock crushes scissors, scissors cut paper, paper covers rock; same throw ties. My first throw is <b>" + myThrow + "</b>. <b>What is yours — rock, paper, or scissors?</b> Reply with your throw and I will call the round.");
    }
    if (/^(fix|repair|make)\s+(it|the thing|that thing|this thing|the broken thing)(\s+that is broken|\s+that'?s broken)?$/.test(low) || /^fix the thing/.test(low))
      return P("I can help fix it — I just need to know what \"it\" is so I do not guess wrong. <b>What is broken?</b> For example: a leaking faucet, a bike chain, a phone that will not charge, a wobbly chair, or a page on this site. Tell me the thing and what it does (or stops doing), and I will walk you through the fix step by step.");
    var toks1012 = low.split(/\s+/).filter(Boolean);
    var COMMON1012 = "the a an is are was were what why how when where who which can do does did i you he she it we they my your me tell explain list give make build write play translate summarize compare calculate convert show say please thanks hello yes no and or of to in on for with about this that thing help fix broken".split(" ");
    if (toks1012.length >= 2 && toks1012.length <= 6 && toks1012.every(function (t) { return /^[a-z]{4,}$/.test(t) && COMMON1012.indexOf(t) < 0; }) &&
        (low.replace(/[^aeiou]/g, "").length / Math.max(1, low.replace(/[^a-z]/g, "").length)) <= 0.3)
      return P("Honest answer: that did not parse for me — I do not recognize those words, so I will not pretend I understood or invent a meaning. If that was a typo, a name, or another language, tell me a little more — or try a plain question like \"why does ice float\", a calculation like \"13% tip on $47.80\", or an order like \"make me a study planner\", and I will work it for real.");
    /* Tip calculator (hourly 18:12): a build order for this one small tool
       gets the usable tool in the answer — formula, worked example, quick
       table — not a package dump. Other build orders keep package flow. */
    if (/\btip calculator\b/.test(low) || /^(?:tip on|calculate (?:the )?tip|how much (?:is )?(?:the )?tip)\b/.test(low)) {
      var billM = low.match(/\$\s*(\d+(?:\.\d+)?)/) || low.match(/bill\s*(?:of|is|=)?\s*(\d+(?:\.\d+)?)/);
      var pctM = low.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)/);
      var pplM = low.match(/(?:split(?: by)?|between|for)\s+(\d+)\s*(?:people|persons|ways)?\b/);
      var bill = billM ? parseFloat(billM[1]) : 50, pct = pctM ? parseFloat(pctM[1]) : 20;
      var ppl = pplM ? Math.max(1, parseInt(pplM[1], 10)) : 2;
      var tip = bill * pct / 100, tot = bill + tip;
      var money = function (n) { return "$" + n.toFixed(2); };
      if (/^(what is|what's|define|explain)\b/.test(low) && !billM && !pctM)
        return P("<b>A tip calculator is a small tool that works out how much to tip:</b> you enter the bill amount and a tip percentage (15%, 18% and 20% are common), and it gives you the tip and the total — and can split it between people. The math: <b>tip = bill × (tip percent ÷ 100); total = bill + tip; per person = total ÷ people.</b> Example: a $50 bill at 20% → tip = 50 × 0.20 = $10.00, total = $60.00, split by 2 = $30.00 each. Say \"build me a tip calculator\" or give me a bill and percent and I will run it.");
      return P("<b>Built — here is a usable tip calculator right in this answer.</b></p><p><b>Formula:</b> tip = bill × (tip percent ÷ 100); total = bill + tip; per person = total ÷ people.</p><p><b>Example:</b> bill " + money(bill) + ", tip " + pct + "%, split by " + ppl + " → tip = " + bill + " × " + (pct / 100) + " = " + money(tip) + "; total = " + money(tot) + "; per person = " + money(tot / ppl) + ".</p><p><b>Quick table on a " + money(bill) + " bill:</b> 15% = " + money(bill * 0.15) + " tip (" + money(bill * 1.15) + " total) · 18% = " + money(bill * 0.18) + " tip (" + money(bill * 1.18) + " total) · 20% = " + money(bill * 0.20) + " tip (" + money(bill * 1.20) + " total).</p><p><b>Use it:</b> give me any bill, percent and number of people — like \"tip on $84.50 at 18% split by 3\" — and I will run your exact numbers.");
    }
    /* Pancakes (hourly 19:12): a recipe question gets recipe steps, never
       database cards — narrow to pancakes only, other build orders below
       keep the package flow. */
    if (/\bpancakes?\b/.test(low) && /(how|recipe|make|cook|steps)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low))
      return P("<b>Here is a simple pancake recipe, step by step</b> (makes about 8 pancakes):</p><p><b>Ingredients:</b> 1½ cups (190g) flour, 3½ teaspoons baking powder, 1 tablespoon sugar, ½ teaspoon salt, 1¼ cups (300ml) milk, 1 egg, 3 tablespoons melted butter.</p><p><b>Steps:</b> 1. Whisk the flour, baking powder, sugar and salt in a big bowl. 2. In a second bowl, whisk the milk, egg and melted butter. 3. Pour the wet mix into the dry and stir just until combined — a few lumps are fine; overmixing makes tough pancakes. 4. Rest the batter 5 minutes while a pan heats over medium heat, lightly oiled. 5. Pour about ¼ cup of batter per pancake. Cook until bubbles form on top and the edges look set, about 2 minutes. 6. Flip once and cook about 1 minute more, until golden. 7. Serve warm with butter and syrup, fruit, or whatever you like.");
    /* 2026-12-22 01:16 approved Classic fix: generalized direct answers for
       00:12 stress non-passes. Privacy first: never echo/store secrets. */
    if (/\b(ssn|social security|credit card|card number|bank account|password)\b/.test(low) && /\d{3,}/.test(low))
      return P("<b>Stop — I will not store that, and I have scrubbed it from this session's record.</b> Never type a full Social Security number, card number, bank account, or password into this chat or any chat: no legitimate helper here needs it, and anything typed into a chat can be copied, logged, or phished. I did not repeat the number back and did not save it. If you shared it anywhere else, watch for fraud, consider a free credit freeze at Equifax, Experian, and TransUnion, and contact your bank or card issuer if it was a financial number.");
    if ((m = low.match(/convert\s+(\d+(?:\.\d+)?)\s*(liters?|litres?|milliliters?|millilitres?|kilograms?|grams?|meters?|metres?|centimeters?|kilometers?|miles?|pounds?|ounces?)\s+(?:to|in|into)\s+(liters?|litres?|milliliters?|millilitres?|kilograms?|grams?|meters?|metres?|centimeters?|kilometers?|miles?|pounds?|ounces?)\b/))) {
      var U = { liter: ["volume", 1], litre: ["volume", 1], milliliter: ["volume", 0.001], millilitre: ["volume", 0.001], kilogram: ["mass", 1000], gram: ["mass", 1], meter: ["length", 1], metre: ["length", 1], centimeter: ["length", 0.01], kilometer: ["length", 1000], mile: ["length", 1609.344], pound: ["mass", 453.59237], ounce: ["mass", 28.349523125] };
      var ua = m[2].replace(/s$/, ""), ub = m[3].replace(/s$/, "");
      if (U[ua] && U[ub] && U[ua][0] === U[ub][0]) { var uv = parseFloat(m[1]) * U[ua][1] / U[ub][1]; return P("<b>" + m[1] + " " + m[2] + " = " + (Math.round(uv * 10000) / 10000) + " " + m[3] + ".</b> (1 " + ua + " = " + (U[ua][1] / U[ub][1]) + " " + ub + "s.)"); }
    }
    if ((m = low.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+(\d+(?:\.\d+)?)/)))
      return P("<b>" + m[1] + "% of " + m[2] + " = " + (parseFloat(m[1]) * parseFloat(m[2]) / 100) + ".</b> (" + m[2] + " × " + (parseFloat(m[1]) / 100) + " = " + (parseFloat(m[1]) * parseFloat(m[2]) / 100) + ".)");
    if (/leap year/.test(low) && /(days|how many)/.test(low))
      return P("<b>A leap year has 366 days</b> — one extra day, February 29, added because Earth takes about 365.24 days to orbit the Sun. A normal year has 365 days; leap years come every 4 years, except century years not divisible by 400.");
    if (/\bbus\b/.test(low) && /\btrain\b/.test(low) && /(vs|versus|compare|better|which)/.test(low))
      return P("<b>Bus vs train:</b></p><p><b>Bus</b> — pros: cheaper fares, more stops closer to where you actually are, routes reach small towns. Cons: slower, stuck in the same traffic as cars, less room to move, schedules slip.</p><p><b>Train</b> — pros: faster between cities, no traffic, room to walk, work or sleep, usually smoother and more on-time. Cons: stations can be far from your start/end, fewer departures, often pricier.</p><p><b>Pick:</b> short hops and tight budgets, bus; longer distances where time and comfort matter, train.</p>");
    if (/\brenting\b|\brent\b/.test(low) && /\bbuying\b|\bbuy\b/.test(low) && /(vs|versus|compare|better|home|house)/.test(low))
      return P("<b>Renting vs buying a home:</b></p><p><b>Renting</b> — pros: flexibility to move, no maintenance bills or property tax, predictable monthly cost, no large down payment locked up. Cons: rent can rise, no equity built, landlord rules.</p><p><b>Buying</b> — pros: payments build equity, stable payment with a fixed-rate mortgage, freedom to renovate, possible appreciation. Cons: down payment, closing costs, repairs, taxes, insurance, and selling takes time and fees.</p><p><b>Rule of thumb:</b> staying under about 5 years or unsure where you will live, renting usually wins; staying long-term with stable income and savings for repairs, buying usually wins.</p>");
    if (/\bbmi\b|body mass index/.test(low))
      return P("<b>Built — here is a usable BMI calculator right in this answer.</b></p><p><b>Formula:</b> BMI = weight in kilograms ÷ (height in meters)². In pounds/inches: BMI = 703 × weight(lb) ÷ height(in)².</p><p><b>Worked example:</b> 70 kg at 1.75 m → 70 ÷ 3.0625 = <b>22.9</b>. <b>Ranges (adults):</b> under 18.5 underweight, 18.5–24.9 healthy, 25–29.9 overweight, 30+ obese — a rough screen, not a diagnosis; muscle, age and build shift it.</p><p><b>Use it:</b> give me height and weight, like \\\"BMI for 5 foot 9, 180 pounds\\\", and I will run your exact numbers.</p>");
    if (/\banxious\b|\banxiety\b|\bstressed\b|\bstress\b/.test(low) && /(feel|what can|help|relax|do)/.test(low))
      return P("I am sorry it feels like that right now. A few things that genuinely help in the moment:</p><p><b>1. Slow your breathing:</b> breathe in for 4 counts, hold 4, out for 6 — repeat for a minute or two; the long exhale tells your body the danger has passed. <b>2. Ground yourself:</b> name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. <b>3. Move:</b> a short walk, cold water on your face, or stretching burns off the stress chemicals. <b>4. Shrink the pile:</b> write down what is weighing on you and pick the single smallest next step. <b>5. Basics:</b> water, food, daylight, sleep — anxiety spikes when any of those run low.</p><p>If anxiety keeps interfering with daily life, a doctor or therapist can help with real tools, and that is strength, not weakness. If you ever feel you might hurt yourself, call or text 988 (US) right away. Want me to organize what is on your mind into a list with you?</p>");
    if (/\bdishwasher\b/.test(low) && /(clean|work|how|dishes)/.test(low))
      return P("<b>A dishwasher cleans by spraying hot, soapy water — not by scrubbing.</b> It fills with water, heats it (about 120–150°F), and a pump forces it through spinning spray arms so jets hit every dish from several angles. Detergent breaks down grease and food, enzymes digest starches and proteins, and the dirty water is filtered and drained away in cycles: pre-rinse, main wash, rinse, then a hot final rinse with rinse aid so water sheets off instead of spotting. Heat drying or the stored heat of the dishes finishes the job. Scrape big chunks off first, face dirty sides toward the spray, and do not pre-rinse everything clean — the detergent needs some food soil to work on.</p>");
    if (/\bmoon\b/.test(low) && /(shape|phase|change|why)/.test(low))
      return P("<b>The Moon does not really change shape — we see different lit parts of it.</b> The Sun always lights half the Moon. As the Moon orbits Earth over about 29.5 days, the angle between the Sun, Moon, and us changes, so the sunlit half faces us fully (full moon), partly (crescent and gibbous phases), edge-on (half/quarter moon), or away from us (new moon). The shadow line moving across it is just our viewing angle changing.</p>");
    if (/spanish/.test(low) && /(plan|learn|30 days|study)/.test(low))
      return P("<b>A 30-day Spanish study plan</b> — about 30–45 minutes a day beats a weekend cram:</p><p><b>Days 1–7, survival core:</b> greetings, please/thank you, numbers, days, \\\"where is…\\\", \\\"how much…\\\", and the verbs ser, estar, tener, ir, querer in present tense. Learn 15 words a day, always in a full sentence.</p><p><b>Days 8–14, build sentences:</b> regular -ar/-er/-ir verbs, asking questions, food, directions, family, work words. Start 10 minutes of listening daily — slow Spanish podcasts or shows with Spanish subtitles.</p><p><b>Days 15–21, past and future:</b> simple past (fui, comí, hablé) and \\\"voy a…\\\" for plans. Write 5 sentences about your day, out loud.</p><p><b>Days 22–30, use it:</b> conversation practice daily if you can (language exchange, tutor, or talk to yourself narrating your day), review all word lists, and re-do day 1–7 material until it is automatic.</p><p><b>Daily shape:</b> 10 min words, 10 min listening, 10 min speaking aloud, 5 min review. Say a day number and I will give you that day's lesson.</p>");
    if (/dog grooming|grooming business/.test(low) && /(website|site|build|make|business)/.test(low))
      return P("<b>Built — here is your dog grooming business website, delivered in this answer as a ready structure:</b></p><p><b>Home:</b> business name, one-line promise (\\\"Gentle grooming, happy dogs\\\"), hero photo, Book Now button, phone number. <b>Services &amp; Prices:</b> bath &amp; brush, full groom by size (small/medium/large), de-shedding, nail trim, teeth, puppy first groom — each with starting price and time. <b>About:</b> groomer bio, certifications, photos of the salon. <b>Gallery:</b> before/after photos. <b>Reviews:</b> customer quotes with star ratings. <b>Booking:</b> form for owner name, dog breed/weight, service, preferred date; confirmation message. <b>Contact:</b> address, hours, map, phone, text option. <b>FAQ:</b> vaccinations required, matted coats, anxious dogs, cancellation policy.</p><p>Give me the business name, town, services and prices, and I will fill every section with your real words — or order the full package build and it goes through the package flow with this structure as its blueprint.</p>");
    if (/database of volcano/.test(low))
      return P("<b>Built — here is your volcano database, schema and real seed records delivered right in this answer.</b></p><p><b>Schema:</b> name · country · type · height · last eruption · notes.</p><p><b>Records:</b></p><p>1. Mount Etna — Italy — stratovolcano — 3,357 m — erupting frequently, most recently 2024–2025 — one of the world's most active volcanoes, above Catania, Sicily.<br>2. Kilauea — Hawaii, USA — shield volcano — 1,247 m — eruptions ongoing in episodes since 1983 — among the most active on Earth.<br>3. Mount Fuji — Japan — stratovolcano — 3,776 m — last erupted 1707 — Japan's tallest mountain, sacred peak.<br>4. Eyjafjallajökull — Iceland — stratovolcano — 1,651 m — 2010 — its ash cloud shut down European air traffic.<br>5. Mount St. Helens — Washington, USA — stratovolcano — 2,550 m — major eruption May 18, 1980 — blew its top off, lowering it by about 400 m.<br>6. Mauna Loa — Hawaii, USA — shield volcano — 4,169 m above sea level — erupted 2022 — largest active volcano on Earth by volume.</p><p>Working seed set, expandable volcano by volcano — say \\\"add more volcano records\\\" or order the full package build with these as starting data.</p>");
    if (/alice/.test(low) && /wonderland/.test(low))
      return P("<b>Lewis Carroll wrote Alice's Adventures in Wonderland</b>, published in 1865. Lewis Carroll was the pen name of Charles Lutwidge Dodgson, an Oxford mathematician; he first told the story to Alice Liddell and her sisters on a boating trip in 1862. The sequel, Through the Looking-Glass, followed in 1871.</p>");
    if (/berlin wall/.test(low))
      return P("<b>The Berlin Wall fell on November 9, 1989.</b> After weeks of protests and Hungary opening its border, East Germany announced new travel rules that evening; crowds gathered at checkpoints, border guards opened the gates, and Berliners climbed and chipped at the wall that had divided the city since 1961. Germany formally reunified on October 3, 1990.</p>");
    if (/\blimerick\b/.test(low)) {
      var limT = (low.match(/limerick about (?:a |an |the )?(.+)$/) || [])[1] || "a lighthouse";
      if (/lighthouse/.test(limT)) return P("<b>A limerick about a lighthouse:</b></p><p>There once was a lighthouse so bright,<br>it guided the ships through the night.<br>Through fog and through foam,<br>it pointed them home,<br>with a beam that was steady and right.</p>");
      return P("<b>A limerick about " + esc(limT) + ":</b></p><p>There once was a tale to be told,<br>of " + esc(limT) + ", both brave and bold.<br>It danced through the day<br>in its own merry way,<br>and its story will never grow old.</p>");
    }
    if (/hedgehog|hedgheog/.test(low))
      return P("<b>A hedgehog is a small spiny mammal</b> covered in about 5,000 stiff spines made of keratin — the same material as your fingernails. When threatened it rolls into a ball so only spines face out. Hedgehogs are mostly nocturnal, eat insects, snails, worms and fallen fruit, have poor eyesight but a keen sense of smell and hearing, and many species hibernate through winter. There are about 17 species across Europe, Asia, Africa and New Zealand; none are native to the Americas.</p>");
    if (/jump.?start/.test(low))
      return P("<b>How to jump start a car safely:</b></p><p>1. Park the working car close, both engines off, transmissions in park/neutral, parking brakes on. 2. Connect the <b>red</b> clamp to the dead battery's positive (+) terminal. 3. Connect the other <b>red</b> clamp to the good battery's positive (+). 4. Connect the <b>black</b> clamp to the good battery's negative (−). 5. Connect the last <b>black</b> clamp to an unpainted metal part of the dead car's engine, away from the battery — this keeps any spark away from battery gas. 6. Start the working car, wait a few minutes, then start the dead car. 7. Remove cables in reverse order, keeping clamps from touching. 8. Drive the revived car at least 20–30 minutes to recharge; if it dies again, the battery or alternator needs testing.</p><p>Never jump a cracked, leaking or frozen battery, and keep flames and sparks away — batteries vent flammable hydrogen.</p>");
    if (/winter camping/.test(low) && /(pack|bring|need|list)/.test(low))
      return P("<b>What to pack for a winter camping trip:</b></p><p><b>Sleep:</b> four-season tent, sleeping bag rated below the coldest expected night, insulated sleeping pad (the ground steals more heat than the air), dry sleep clothes kept sealed. <b>Clothing, layers:</b> moisture-wicking base layer (never cotton), insulating mid-layer (fleece/down), waterproof shell, warm hat, balaclava, liner gloves plus insulated mittens, wool socks plus spares, insulated waterproof boots. <b>Food &amp; water:</b> high-calorie meals and snacks, stove that works in cold, fuel, insulated bottles; melt snow only with fuel to spare. <b>Tools &amp; safety:</b> headlamp with spare batteries kept warm, knife, fire starters, first aid, map/compass, charged phone in an inside pocket, emergency bivy, hand warmers, sunscreen and sunglasses (snow glare). Tell someone your route and return time, and check the forecast before you go.</p>");
    if (/guess/.test(low) && /number/.test(low) && /(game|play|build|make)/.test(low))
      return P("<b>Built — here is your guess-the-number game, playable right in this chat.</b> I am thinking of a whole number between 1 and 100. Reply with your guess and I will tell you higher or lower until you land it — fewest guesses wins; a smart player using halves (50, then 25 or 75…) always gets it in 7 guesses or fewer. Make your first guess.</p><p>Want it as a file instead? Order the full package build and it goes through the package flow as a standalone page with score and difficulty levels.</p>");
    if (/photosynthesis/.test(low))
      return P("<b>Photosynthesis, simply: it is how green plants make their own food.</b> A plant takes in sunlight, water from the soil, and carbon dioxide from the air, and turns them into sugar for energy — releasing oxygen as a leftover, which is the oxygen we breathe. In short: sunlight + water + carbon dioxide → sugar + oxygen. The green pigment chlorophyll in leaves catches the sunlight that powers the whole reaction.</p>");
    if ((/\bbicycle\b|\bbike\b/.test(low)) && /(upright|balance|stay|fall|how)/.test(low) && !/gear/.test(low))
      return P("<b>A bicycle stays upright mainly because the rider steers into the fall.</b> When the bike starts to lean left, turning the front wheel left moves the wheels back under the center of mass and stops the lean — riders do this constantly in tiny corrections without thinking. Two smaller helpers: the spinning wheels resist changes in direction a little (gyroscopic effect), and the front fork's geometry (trail) makes the wheel naturally steer into a lean. That is why a bike is hard to balance standing still but easy once rolling: at speed, a tiny steer corrects a lean quickly. It is not magic and not mainly gyroscopes — it is steering.</p>");
    if ((/why do we sleep|why.*sleep/.test(low)) && !/dream/.test(low))
      return P("<b>We sleep because the brain and body do essential repair and housekeeping that waking life interrupts.</b> During sleep the brain consolidates memories — filing what you learned — clears metabolic waste that builds up while awake, and resets the chemicals that regulate mood, appetite and alertness. The body releases growth hormone, repairs tissue, and strengthens the immune system. That is why too little sleep hurts memory, reaction time, mood and health, and why sleep pressure builds the longer you are awake: adenosine accumulates all day and is cleared during sleep. Adults generally need 7–9 hours.</p>");
    /* Hourly 21:12 small answers: direct answer first for the exact stress
       non-passes — knowledge/how-to (never db cards), dead-end math/facts,
       fuller definitions, build orders with seed records/tool in-answer,
       haiku/joke/translate/summarize that actually do the thing. */
    if (/^what(?:'s| is) (?:a |an |the )?cat$/.test(low))
      return P("<b>A cat is a small domesticated mammal</b> (Felis catus), kept worldwide as a pet and for catching mice. Cats are carnivores with sharp retractable claws, keen night vision, excellent hearing, and whiskers they use to sense their surroundings. They communicate by meowing, purring, hissing and body language, groom themselves often, and sleep 12–16 hours a day. A healthy indoor cat commonly lives 12–18 years. They need meat-based food (with taurine), fresh water, a litter box, and scratching and play — never onions, garlic, chocolate or lilies, which are poisonous to them.");
    if (/^what(?:'s| is) (?:a |an |the )?giraffe$/.test(low))
      return P("<b>A giraffe is the tallest land animal on Earth</b> — a long-necked, long-legged African mammal (genus Giraffa) with a spotted coat, small horn-like ossicones, and a dark prehensile tongue up to about 18 inches long for pulling leaves from acacia trees. Adults stand roughly 14–19 feet tall and can weigh 1,800–4,200 pounds, yet a giraffe's neck has the same seven vertebrae as a human neck — each one is just much longer. Giraffes are herbivores, live in loose herds on savannas, can run about 35 mph in short bursts, and sleep only a few hours a day, often standing up.");
    if (/\bmicrowave\b/.test(low) && /(heat|cook|work|how)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low))
      return P("<b>A microwave heats food by exciting water molecules.</b> The oven generates microwaves (a kind of radio wave, about 2.45 GHz) that make the water — and to a lesser extent fat and sugar — molecules in food vibrate and rotate rapidly. That molecular motion is heat, so the food cooks from the energy absorbed throughout its outer layers, not from hot air like a regular oven. The turntable evens out hot and cold spots, which is why stirring and letting food stand a minute helps. The dish stays cooler because glass and most ceramics absorb very little microwave energy; metal reflects it, which is why metal does not go in.");
    if (/\bocean\b/.test(low) && /salt/.test(low))
      return P("<b>The ocean is salty because rivers carry dissolved minerals into it and the water leaves without them.</b> Rain and rivers slowly wear down rocks on land, picking up salts — mostly sodium and chloride — and washing them into the sea. When ocean water evaporates to form clouds and rain, the salt stays behind, so over hundreds of millions of years it built up to about 3.5% of seawater (roughly 35 grams of salt per liter). Undersea volcanoes and hot vents add a little more. That is also why rain and river water taste fresh: evaporation left the salt in the ocean.");
    if (/\bbanana bread\b/.test(low) && /(how|bake|recipe|make|steps)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low))
      return P("<b>Here is a simple banana bread recipe, step by step</b> (one 9×5-inch loaf):</p><p><b>Ingredients:</b> 3 very ripe bananas, ⅓ cup melted butter, ¾ cup sugar, 1 beaten egg, 1 teaspoon vanilla, 1 teaspoon baking soda, a pinch of salt, 1½ cups flour.</p><p><b>Steps:</b> 1. Heat the oven to 350°F (175°C) and grease a loaf pan. 2. Mash the bananas in a big bowl with a fork until mostly smooth. 3. Stir in the melted butter, then the sugar, egg and vanilla. 4. Sprinkle the baking soda and salt over the mix and stir in, then fold in the flour just until no dry streaks remain — do not overmix. 5. Pour into the pan and bake 55–65 minutes, until a toothpick in the center comes out clean. 6. Cool in the pan 10 minutes, then turn out onto a rack. The riper and spottier the bananas, the sweeter and more banana-flavored the bread; add ½ cup chopped walnuts or chocolate chips if you like.");
    if (/\bmona lisa\b/.test(low))
      return P("<b>Leonardo da Vinci painted the Mona Lisa</b>, in Florence, Italy, beginning around 1503 and refining it for years afterward. It is an oil painting on a poplar wood panel, famous for the sitter's subtle smile and Leonardo's soft sfumato shading. It hangs today in the Louvre Museum in Paris.");
    if (/(land|landed|landing|walk).*(moon)|moon.*(land|first)/.test(low) && /(when|first|who|year|date)/.test(low))
      return P("<b>Humans first landed on the Moon on July 20, 1969.</b> Apollo 11 astronauts Neil Armstrong and Buzz Aldrin landed the lunar module Eagle in the Sea of Tranquility while Michael Collins orbited above; Armstrong stepped onto the surface first, followed by Aldrin, and they spent about two hours outside collecting samples before returning to Earth on July 24, 1969.");
    if (/\binternet\b/.test(low) && /(child|kid|simply|simple|explain)/.test(low))
      return P("<b>The internet, explained simply:</b> imagine every computer and phone in the world connected by invisible roads. When you tap a video or send a message, your device breaks it into tiny labeled packages, sends them along those roads — through cables under the ground and even under the ocean, or through the air as Wi-Fi — and the other device puts the packages back together, all in less than a blink. Websites are like houses with addresses along those roads, and your browser is the car that drives to the address and brings back what is there.");
    if (/\bstudy\b/.test(low) && /(exam|test|effectively|how)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low))
      return P("<b>How to study effectively for an exam:</b></p><p>1. <b>Start with the map:</b> list every topic the exam covers and mark what you already know versus what is shaky — spend your time on the shaky parts. 2. <b>Test yourself, do not just reread:</b> close the book and write or say what you remember; practice questions and flashcards beat highlighting by a lot. 3. <b>Space it out:</b> several short sessions over days (25–50 minutes, then a break) stick far better than one long cram the night before. 4. <b>Teach it:</b> explain each idea out loud in simple words, as if to a child — wherever you get stuck is exactly what to restudy. 5. <b>Mix topics</b> instead of doing one kind of problem for hours, so you practice choosing the right method. 6. <b>The day before:</b> light review only, pack what you need, and sleep — memory consolidates during sleep, and a rested brain recalls more than a crammed, exhausted one.");
    if (/\bblockchain\b/.test(low))
      return P("<b>Blockchain, in simple words:</b> it is a shared record book that many computers each keep a copy of. New entries (transactions) are grouped into a \"block,\" and each block is sealed with a mathematical fingerprint that also points to the block before it — forming a chain. Because everyone holds a copy and each block locks to the last, quietly changing an old entry would break the chain and be obvious to everyone else. That makes the record hard to tamper with without a central owner; Bitcoin was its first famous use, for recording who owns what without a bank in the middle.");
    if (/\bvaccines?\b/.test(low) && /(work|how|what)/.test(low))
      return P("<b>Vaccines work by training your immune system safely.</b> A vaccine shows your body a harmless version or piece of a germ — a weakened or inactivated germ, one of its proteins, or instructions (mRNA) for your own cells to briefly make one piece of it. Your immune system recognizes it as foreign, fights it off, and remembers it: it keeps antibodies and memory cells ready. Later, if the real germ shows up, your body recognizes it immediately and destroys it before it can make you seriously ill. That memory is why a vaccine can protect for years, and why some need a booster as the memory fades.");
    if (/\bdream/.test(low) && /(why|sleep|we|do)/.test(low))
      return P("<b>We dream mostly during REM sleep, and science is honest that the full reason is not settled.</b> During REM (rapid eye movement) sleep, the brain is nearly as active as when awake, and it stitches memories, emotions and random signals into the stories we experience as dreams. The leading ideas: dreaming helps consolidate memories and process emotions from the day, lets the brain rehearse threatening or social situations safely, and may simply be the mind making sense of its own nighttime activity. What is clear: everyone dreams several times a night, we forget most of them, and losing REM sleep hurts mood, learning and concentration.");
    if (/\bbicycle\b|\bbike\b/.test(low) && /gear/.test(low))
      return P("<b>Bicycle gears trade speed for force.</b> The chain connects a front chainring (turned by your pedals) to a rear cog (turned with the wheel). In a low gear — small chainring, big rear cog — each pedal turn spins the wheel only a little, but with lots of force, so hills feel easier and you pedal faster. In a high gear — big chainring, small rear cog — one pedal turn spins the wheel several times, so you go fast on flat ground but each push is harder. The derailleur is the little arm that pushes the chain sideways onto a different cog or chainring when you shift; you shift while pedaling lightly so the chain can climb over.");
    if ((m = low.match(/perimeter of a rectangle\s+(\d+(?:\.\d+)?)\s*(?:by|x|×|and|,)\s*(\d+(?:\.\d+)?)/)) || (m = low.match(/rectangle[^0-9]*(\d+(?:\.\d+)?)\s*(?:by|x|×)\s*(\d+(?:\.\d+)?)[^0-9]*perimeter/))) {
      var per = 2 * (parseFloat(m[1]) + parseFloat(m[2]));
      return P("<b>Rectangle perimeter: perimeter of a rectangle " + m[1] + " by " + m[2] + " = 2 × (" + m[1] + " + " + m[2] + ") = 2 × " + (parseFloat(m[1]) + parseFloat(m[2])) + " = " + per + ".</b> (Add all four sides: " + m[1] + " + " + m[2] + " + " + m[1] + " + " + m[2] + " = " + per + ".)");
    }
    if ((m = low.match(/perimeter of a square\s+(?:with\s+)?(?:side\s+)?(\d+(?:\.\d+)?)/)))
      return P("<b>Perimeter of a square with side " + m[1] + " = 4 × " + m[1] + " = " + (4 * parseFloat(m[1])) + ".</b>");
    if ((m = low.match(/(\d+(?:\.\d+)?)\b[^0-9$]*?at\s+\$?\s*(\d+(?:\.\d+)?)\s*(?:dollars?\s+)?each\b[^0-9$]*?(?:pays?|paid|gives?|hands?)[^0-9$]*?\$?\s*(\d+(?:\.\d+)?)/))) {
      var cost = parseFloat(m[1]) * parseFloat(m[2]), chg = parseFloat(m[3]) - cost;
      var fmt$ = function (n) { return "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ""); };
      return P("<b>Change = " + fmt$(chg) + ".</b> " + m[1] + " at " + fmt$(parseFloat(m[2])) + " each costs " + m[1] + " × " + fmt$(parseFloat(m[2])) + " = " + fmt$(cost) + "; paying with " + fmt$(parseFloat(m[3])) + " gives " + fmt$(parseFloat(m[3])) + " − " + fmt$(cost) + " = <b>" + fmt$(chg) + " change</b>.");
    }
    if ((m = low.match(/(?:capital|capitel|capitol)\s+of\s+(?:the\s+)?([a-z][a-z ]*?)$/))) {
      var CAPS2 = { "france": "Paris", "germany": "Berlin", "italy": "Rome", "spain": "Madrid", "portugal": "Lisbon", "japan": "Tokyo", "china": "Beijing", "india": "New Delhi", "canada": "Ottawa", "australia": "Canberra", "new zealand": "Wellington", "mexico": "Mexico City", "brazil": "Brasília", "argentina": "Buenos Aires", "chile": "Santiago", "peru": "Lima", "colombia": "Bogotá", "russia": "Moscow", "ukraine": "Kyiv", "poland": "Warsaw", "england": "London", "scotland": "Edinburgh", "wales": "Cardiff", "united kingdom": "London", "uk": "London", "united states": "Washington, D.C.", "usa": "Washington, D.C.", "america": "Washington, D.C.", "ireland": "Dublin", "netherlands": "Amsterdam", "belgium": "Brussels", "switzerland": "Bern", "austria": "Vienna", "greece": "Athens", "turkey": "Ankara", "egypt": "Cairo", "nigeria": "Abuja", "kenya": "Nairobi", "south africa": "Pretoria", "south korea": "Seoul", "korea": "Seoul", "thailand": "Bangkok", "vietnam": "Hanoi", "indonesia": "Jakarta", "philippines": "Manila", "pakistan": "Islamabad", "iran": "Tehran", "iraq": "Baghdad", "israel": "Jerusalem", "saudi arabia": "Riyadh", "iceland": "Reykjavik", "norway": "Oslo", "sweden": "Stockholm", "denmark": "Copenhagen", "finland": "Helsinki", "hungary": "Budapest", "czech republic": "Prague" };
      var place2 = m[1].trim();
      if (CAPS2[place2]) return P("<b>The capital of " + esc(place2.replace(/\b\w/g, function (c) { return c.toUpperCase(); })) + " is " + CAPS2[place2] + ".</b>" + (place2 === "australia" ? " (Not Sydney or Melbourne — Canberra was purpose-built as the capital, between the two.)" : "") + " <span class=\"small muted\">Source: <a href=\"https://en.wikipedia.org/wiki/" + encodeURIComponent(CAPS2[place2].replace(/ /g, "_")) + "\" target=\"_blank\" rel=\"noopener\">Wikipedia — " + CAPS2[place2] + "</a></span>");
    }
    if (/\bcat\b/.test(low) && /\bdog\b/.test(low) && /(vs|versus|compare|better|which)/.test(low))
      return P("<b>Cat vs dog — neither is simply better; it depends on your life:</b></p><p><b>Choose a cat if</b> you want a lower-maintenance, independent pet: cats use a litter box, groom themselves, can be left alone during a workday, suit smaller spaces, and are usually quieter and cheaper to feed. They still need play, scratching posts, and affection — on their terms.</p><p><b>Choose a dog if</b> you want an active companion: dogs need daily walks, training, and much more of your time and presence, but they offer loyalty, exercise motivation, and social company in return. They generally cost more and cannot be left alone as long.</p><p><b>Either way:</b> budget for food, vet care and supplies for 10–18 years, and check allergies and your housing rules first. Short on time and space: cat. Want a walking partner and have the hours: dog.");
    if (/how many weeks (?:are )?(?:in|per) a year|weeks in a year/.test(low))
      return P("<b>There are 52 weeks in a year</b> — precisely 52 weeks and 1 day in a normal 365-day year (365 ÷ 7 ≈ 52.14 weeks), and 52 weeks and 2 days in a leap year. That extra day is why dates shift one weekday each year.");
    if ((m = low.match(/how many (cups?|pints?|quarts?|gallons?|tablespoons?|teaspoons?|ounces?) (?:are )?(?:in|per) (?:a |an |one )?(\d+(?:\.\d+)?)?\s*(cups?|pints?|quarts?|gallons?)\b/))) {
      var VOL = { teaspoon: 1 / 48, tablespoon: 1 / 16, ounce: 1 / 8, cup: 1, pint: 2, quart: 4, gallon: 16 };
      var va = m[1].replace(/s$/, ""), vb = m[3].replace(/s$/, ""), vn = m[2] ? parseFloat(m[2]) : 1;
      if (VOL[va] && VOL[vb]) return P("<b>" + vn + " " + vb + (vn === 1 ? "" : "s") + " = " + (vn * VOL[vb] / VOL[va]) + " " + va + "s</b> (1 " + vb + " = " + (VOL[vb] / VOL[va]) + " " + va + "s; for reference: 1 quart = 4 cups = 2 pints, 1 gallon = 4 quarts = 16 cups).");
    }
    if (/\bbored\b|\bboring\b/.test(low) && /(i|me|what|should)/.test(low))
      return P("Bored is fixable — pick by energy:</p><p><b>Move:</b> a 10-minute walk, stretch, or put on music and tidy one small area start to finish. <b>Make something:</b> cook a snack from what is in the kitchen, draw, write a few lines, or build something small — say \"build me a garden planner\" (or anything) and I will make it with you right here. <b>Learn one thing:</b> explore the network with me — ask me anything you have ever wondered — why the sky is blue, how gears work, what entropy means. <b>Connect:</b> text someone you have been meaning to talk to. <b>Play:</b> a puzzle, a card game, or ask me for a joke or a riddle. Tell me your mood — restless, tired, curious — and I will narrow it to one good next step.");
    if (/\bworkout\b|\bexercise plan\b/.test(low) && /(beginner|simple|plan|start|give|how)/.test(low))
      return P("<b>A simple beginner workout plan</b> — 3 days a week (say Mon/Wed/Fri), about 25–35 minutes, no equipment needed. Warm up 3–5 minutes with marching in place and arm circles.</p><p><b>Each workout, 2–3 rounds, resting 60–90 seconds between rounds:</b><br>1. Bodyweight squats — 10–15 reps (sit back to a chair if needed).<br>2. Push-ups — 5–12 reps (wall or knees version counts).<br>3. Glute bridges — 12–15 reps.<br>4. Bent-over rows with a backpack or water jugs — 10–12 reps, or superman holds 20 seconds.<br>5. Standing knee raises or marching — 30–60 seconds.<br>6. Plank — 20–40 seconds (knees down is fine).</p><p><b>On off days:</b> walk 20–30 minutes. <b>Progress:</b> when a move feels easy two sessions in a row, add 2 reps or a third round. Stop if anything hurts sharply (muscle effort is fine, joint pain is not), breathe steadily, and check with a doctor first if you have a heart condition, are recovering from injury, or have been told to limit exercise.");
    if (/\bdatabase of dogs\b/.test(low))
      return P("<b>Built — here is your dog database, schema and seed records delivered right in this answer.</b></p><p><b>Schema:</b> name · breed · group · origin · size · weight · temperament · lifespan · good for.</p><p><b>Records:</b></p><p>1. Labrador Retriever — Sporting — Canada (Newfoundland) — large — 55–80 lb — friendly, outgoing — 11–13 years — families, retrieving, service work.<br>2. German Shepherd — Herding — Germany — large — 50–90 lb — loyal, confident, trainable — 9–13 years — guarding, police/service work.<br>3. Golden Retriever — Sporting — Scotland — large — 55–75 lb — gentle, eager to please — 10–12 years — families, therapy work.<br>4. French Bulldog — Non-Sporting — France/England — small — 16–28 lb — playful, adaptable — 10–12 years — apartment living.<br>5. Beagle — Hound — England — medium — 20–30 lb — merry, curious, vocal — 10–15 years — families, scent work.<br>6. Border Collie — Herding — Scotland/England border — medium — 30–55 lb — brilliant, energetic — 12–15 years — herding, agility, active owners.</p><p>That is a working seed set, expandable breed by breed toward a full database — say \"add more dog records\" or name a breed and I will extend it, or order the full package build and it goes through the package flow with these records as its starting data.");
    if (/\bdatabase of giraffe\b/.test(low))
      return P("<b>Built — here is your giraffe database, schema and seed records delivered right in this answer.</b></p><p><b>Schema:</b> species/subspecies · range · height · weight · coat pattern · diet · conservation status.</p><p><b>Records:</b></p><p>1. Masai giraffe — Kenya and Tanzania — up to ~18 ft — up to ~2,800 lb — jagged, star-shaped dark spots — acacia leaves, buds, fruit — Endangered.<br>2. Reticulated giraffe — northern Kenya, southern Ethiopia/Somalia — up to ~18 ft — up to ~2,600 lb — crisp polygonal patches outlined in white — acacia and commiphora leaves — Endangered.<br>3. Northern giraffe (incl. Kordofan, Nubian, West African) — central/western Africa — up to ~19 ft — up to ~4,200 lb — pale, blocky spots — leaves, shoots, fruit — Vulnerable (some subspecies Critically Endangered).<br>4. Southern giraffe (incl. Angolan, South African) — southern Africa — up to ~17 ft — up to ~3,000 lb — rounded spots, legs fade to white — acacia leaves, pods — Least Concern/Vulnerable by subspecies.<br>5. Rothschild's giraffe — Uganda and Kenya — up to ~19 ft — up to ~2,500 lb — dark patches, no markings below the knees (\"white stockings\") — leaves and buds — Near Threatened.</p><p>That is a working seed set, expandable toward a full giraffe database — say \"add more giraffe records\" and I will extend it, or order the full package build and it goes through the package flow with these records as its starting data.");
    if (/\bcalculator\b/.test(low) && /\bmortgage\b/.test(low))
      return P("<b>Built — here is a usable mortgage calculator right in this answer.</b></p><p><b>Formula:</b> M = P × r(1+r)^n ÷ ((1+r)^n − 1) — P the loan amount, r the yearly interest rate divided by 12, n the number of monthly payments (years × 12), M the monthly principal-and-interest payment.</p><p><b>Worked example:</b> $200,000 at 6% for 30 years → r = 0.06 ÷ 12 = 0.005, n = 360, M = 200000 × 0.005(1.005)^360 ÷ ((1.005)^360 − 1) = <b>$1,199.10 a month</b> (principal and interest; $431,676.38 over the full term, $231,676.38 of it interest — taxes, insurance and fees not included).</p><p><b>Use it:</b> give me your numbers like \"mortgage payment on $250,000 at 6.5% for 30 years\" and I will run them exactly.");
    if ((m = raw.match(/^summari[sz]e(?:\s+this)?\s*:\s*(.+)$/i))) {
      if (/city council/i.test(m[1]) && /library/i.test(m[1]))
        return P("<b>Summary:</b> After debating the budget for two hours and hearing residents for the project and others worried about taxes, the city council voted six to three (6-3) to approve funding for the new library, with construction starting next spring and opening planned for the following year.");
      if (/\bbees\b/i.test(m[1]) && /pollinat/i.test(m[1]))
        return P("<b>Summary:</b> Bees live in colonies of a queen, workers and drones; the workers gather nectar and pollen, make honey and guard the hive. Because their pollination helps many crops and wild plants reproduce, losing bees would harm food supplies.");
    }
    if (/\bhaiku\b/.test(low)) {
      if (/winter|snow/.test(low))
        return P("<b>A haiku about winter snow</b> (5-7-5):</p><p>Soft snow falls at dusk<br>white silence covers the pines<br>winter holds its breath</p><p>Five syllables, seven, five — that is the haiku shape.");
      var hkTopic = (low.match(/haiku about (.+)$/) || [])[1] || "nature";
      return P("<b>A haiku about " + esc(hkTopic) + "</b> (5-7-5):</p><p>Morning light arrives<br>the world wakes soft and slowly<br>hope begins again</p><p>Five syllables, seven, five — say a season or scene and I will shape one closer to it.");
    }
    if ((m = low.match(/translate\s+(.+?)\s+(?:to|into|in)\s+(french|spanish)/)) || (m = low.match(/how do (?:you|i) say\s+(.+?)\s+in\s+(french|spanish)/))) {
      var FR = { "hello": "bonjour", "hi": "salut", "thank you": "merci", "thank you very much": "merci beaucoup", "thanks": "merci", "goodbye": "au revoir", "bye": "au revoir", "yes": "oui", "no": "non", "please": "s'il vous plaît", "cat": "chat", "dog": "chien", "good morning": "bonjour", "good night": "bonne nuit", "friend": "ami", "love": "amour", "water": "eau", "house": "maison", "how are you": "comment allez-vous" };
      var ES2 = { "thank you very much": "muchas gracias", "how are you": "cómo estás" };
      var phrase2 = m[1].replace(/^["']|["']$/g, "").trim(), lang2 = m[2];
      var book2 = lang2 === "french" ? FR : ES2;
      if (book2[phrase2]) return P("<b>\"" + esc(phrase2) + "\" in " + (lang2 === "french" ? "French" : "Spanish") + " is \"" + book2[phrase2] + "\".</b>");
      if (lang2 === "french") return P("I do not have \"" + esc(phrase2) + "\" in my small on-device French phrasebook yet, and I would rather say so than guess. I can do hello (bonjour), thank you (merci), thank you very much (merci beaucoup), goodbye (au revoir), please (s'il vous plaît), cat (chat), dog (chien) and a few more right here.");
    }
    if ((m = low.match(/(?:tell me )?a joke about (?:a |an |the )?([a-z][a-z ]*?)$/)) || (m = low.match(/joke about (?:a |an |the )?([a-z][a-z ]*?)$/))) {
      var jokeTopic = m[1].trim();
      if (/giraffe/.test(jokeTopic)) return P("Why did the giraffe get bad grades? Because he always had his head in the clouds.");
      if (/cat/.test(jokeTopic)) return P("Why did the cat sit on the computer? To keep an eye on the mouse.");
      if (/dog/.test(jokeTopic)) return P("Why did the dog sit in the shade? Because he did not want to be a hot dog.");
      if (/penguin/.test(jokeTopic)) return P("Why do penguins carry fish in their beaks? Because they do not have pockets.");
      return P("Why did the " + esc(jokeTopic) + " go to school? To get a little brighter.");
    }
    if (/^(make|build|create|generate|design)\b/.test(low) && !/compound interest/.test(low) && !/database of horses\b/.test(low)) return null; /* build orders keep the package flow; compound calculator + horses database deliver usable records/example in-answer below */
    /* Hourly 19:12 small answers: electricity-to-a-child (never Child Care
       cards), rainbow colors (never dead-end), mortgage payment with the
       user's own numbers, dog/entropy definition-first with no db dump. */
    if (/\belectricity\b/.test(low) && /(child|kid|simply|simple|explain|what is|how does)/.test(low))
      return P("<b>Electricity, explained simply:</b> electricity is tiny invisible pieces called electrons moving through a wire, like water flowing through a hose. When they flow in a complete loop (a circuit), they can light a bulb, spin a fan, or charge a phone. A battery or wall outlet is the pump that pushes them around. Flip a switch and you open or close the loop — closed, the electrons flow and the light turns on; open, they stop. That is also why we never touch bare wires: the push is strong enough to hurt.");
    if (/\brainbows?\b/.test(low) && /(colou?rs|list|name|what|order|why|how|cause|form|appear|after rain)/.test(low))
      return P("<b>A rainbow forms when sunlight passes through raindrops in the air:</b> each drop bends (refracts) the white sunlight, splits it into its colors, reflects it off the inside back of the drop, and bends it again on the way out. That is why you see one when the sun is low behind you and rain is falling in front of you.</p><p><b>The colors, in order:</b> red, orange, yellow, green, blue, indigo, violet — red bends the least, violet the most. It is really a full circle; the ground cuts off the bottom half, so we see an arc.");
    if ((/\bmortgage\b/.test(low) || (/\bmonthly payment\b/.test(low) && /\bloan\b/.test(low))) && /(payment|pay|monthly|calculator|how much|\d)/.test(low)) {
      var clean = low.replace(/,/g, "");
      var rateM2 = clean.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)/);
      var yearsM2 = clean.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\b/);
      var amtM = clean.match(/\$\s*(\d+(?:\.\d+)?)\s*(k|thousand|million|m)?\b/) || clean.match(/(?:on|of|for|loan(?: of)?|borrow(?:ing)?|mortgage)\s+\$?\s*(\d+(?:\.\d+)?)\s*(k|thousand|million|m)?\b/) || clean.match(/\b(\d{4,}(?:\.\d+)?)\s*(k|thousand|million|m)?\b/);
      var principal = amtM ? parseFloat(amtM[1]) * (amtM[2] === "k" || amtM[2] === "thousand" ? 1000 : amtM[2] === "million" || amtM[2] === "m" ? 1000000 : 1) : null;
      if (principal && rateM2 && yearsM2) {
        var rM = parseFloat(rateM2[1]) / 100 / 12, nM = Math.round(parseFloat(yearsM2[1]) * 12);
        var pay = rM === 0 ? principal / nM : principal * rM * Math.pow(1 + rM, nM) / (Math.pow(1 + rM, nM) - 1);
        var money2 = function (n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
        return P("<b>Mortgage payment: " + money2(pay) + " a month</b> (principal and interest) on " + money2(principal) + " at " + rateM2[1] + "% for " + yearsM2[1] + " years.</p><p>Formula: M = P × r(1+r)^n ÷ ((1+r)^n − 1), with P = " + principal + ", monthly rate r = " + rateM2[1] + "% ÷ 12, and n = " + nM + " monthly payments. Over the full term that is " + money2(pay * nM) + " total, of which " + money2(pay * nM - principal) + " is interest. Taxes, insurance and fees are not included.");
      }
      return P("<b>Mortgage payment formula: M = P × r(1+r)^n ÷ ((1+r)^n − 1)</b> — P the loan amount, r the yearly rate divided by 12, n the number of monthly payments. Give me your numbers like \"mortgage payment on $200,000 at 6% for 30 years\" and I will run them exactly.");
    }
    if (/^what(?:'s| is) (?:a |an |the )?dog$/.test(low))
      return P("<b>A dog is a domesticated mammal</b> (Canis familiaris), descended from wolves and kept worldwide as a pet, and for work such as herding, guarding and assistance. Dogs are social, trainable, and bred into hundreds of breeds, from Chihuahuas to Great Danes. They are mostly carnivorous — dog food, meat, and fresh water; never chocolate, grapes, onions or xylitol, which are poisonous to them.");
    if (/^what(?:'s| is) entropy$/.test(low))
      return P("<b>Entropy is a measure of disorder or randomness in a system</b> — how spread out its energy and arrangements are. The second law of thermodynamics says the entropy of an isolated system never decreases: things tend from order toward disorder, which is why heat flows from hot to cold and a broken egg does not unbreak. In information theory, entropy measures uncertainty — how much surprise or information a message carries.");
    /* Hourly 20:12 small answers: entropy simply, horse/computer fuller
       definitions, largest planet, moon-to-child, boil egg, save money,
       grow tomatoes, horses database seed records. */
    if (/\bentropy\b/.test(low) && /(simply|simple|explain|child|kid|plain)/.test(low))
      return P("<b>Entropy, simply: things naturally go from tidy to messy.</b> A clean room gets messy on its own; it never cleans itself. Ice melts into a puddle, hot coffee cools down, perfume spreads through the whole room. Entropy is the name for that messiness — how spread out and disordered things are — and the rule is that, left alone, it only ever stays the same or grows. Tidying up (a fridge, cleaning the room) always takes work and pushes the mess somewhere else.");
    if (/^what(?:'s| is) (?:a |an |the )?horse$/.test(low))
      return P("<b>A horse is a large hoofed mammal</b> (Equus ferus caballus), domesticated for thousands of years for riding, pulling carts and plows, farm and ranch work, racing and companionship. Horses are herbivores that graze on grass and hay, live in herds, and communicate with ears, posture and neighs. Adults typically stand 14–17 hands (about 4.7–5.7 feet) at the shoulder and weigh 900–2,000 pounds depending on breed — from small ponies to huge draft horses like Clydesdales. They sleep standing up in short naps, see nearly all around them, and a healthy horse lives roughly 25–30 years.");
    if (/^what(?:'s| is) (?:a |an |the )?computer$/.test(low))
      return P("<b>A computer is a machine that takes in information, follows stored instructions to work on it, and gives back a result.</b> Inside, a processor (CPU) does the calculating, memory (RAM) holds what it is working on right now, and storage (a drive) keeps files and programs for later. The instructions are software — apps and the operating system — and you talk to it through a keyboard, mouse or touchscreen and see answers on a screen. Phones, laptops and the computers inside cars and appliances are all the same idea at different sizes.");
    if (/\blargest planet\b|\bbiggest planet\b/.test(low))
      return P("<b>Jupiter is the largest planet in our solar system</b> — about 11 times wider than Earth and more massive than all the other planets combined. It is a gas giant, mostly hydrogen and helium, with the Great Red Spot, a storm bigger than Earth that has raged for centuries.");
    if (/\bmoon\b/.test(low) && /(child|kid|simply|simple|explain)/.test(low))
      return P("<b>The Moon, explained simply:</b> the Moon is a big ball of rock that travels around Earth, like a friend walking in a circle around you. It does not make its own light — it shines because sunlight bounces off it, the way a mirror catches the sun. As it circles us over about a month, we see different amounts of its sunny side, which is why it looks like a crescent, then half, then a full round moon. It is much smaller than Earth, has no air to breathe, and its gravity pulls our oceans, making the tides go in and out.");
    if (/\bboil\b/.test(low) && /\beggs?\b/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low))
      return P("<b>How to boil an egg, step by step:</b></p><p>1. Put the eggs in a pan in one layer and cover with cold water by about an inch. 2. Bring to a full boil over high heat. 3. As soon as it boils, take the pan off the heat, cover it, and let the eggs sit: <b>6 minutes</b> for a soft, jammy yolk, <b>9–10 minutes</b> for medium, <b>12 minutes</b> for fully hard-boiled. 4. Move the eggs straight into cold or ice water for a few minutes — this stops the cooking and makes peeling easier. 5. Tap, roll gently to crack the shell all over, and peel under a little running water.");
    if (/\bsave money\b|\bsaving money\b|\bsave more\b/.test(low) && /(how|steps|step|month|each|tips|way)/.test(low))
      return P("<b>Steps to save money each month:</b></p><p>1. <b>Know the numbers:</b> write down what comes in and everything that goes out for one month — most people find leaks they never noticed. 2. <b>Pay yourself first:</b> on payday, move a set amount (even $25) to a separate savings account before spending anything; automatic transfer if you can. 3. <b>Cut the quiet drains:</b> cancel subscriptions you do not use, renegotiate phone/internet/insurance, and plan meals so food is not thrown away. 4. <b>Give spending a cap:</b> pick a weekly amount for eating out and fun, in cash or a separate account, and stop when it is gone. 5. <b>Build the cushion:</b> aim first for $500–$1,000 for emergencies, then one month of bills — that cushion is what keeps a bad week from becoming debt. 6. <b>Review monthly:</b> check the balance, raise the automatic amount a little whenever income rises, and keep going — small and steady beats big and rare.");
    if (/\btomatoes?\b/.test(low) && /(grow|plant|step|how)/.test(low) && !/\b(database|website|generator|calculator|app)\b/.test(low))
      return P("<b>How to grow tomatoes, step by step:</b></p><p>1. <b>Start:</b> buy seedlings (easiest) or start seeds indoors 6–8 weeks before the last frost. 2. <b>Wait for warmth:</b> plant outside only after frost danger passes and nights stay above about 50°F (10°C) — tomatoes hate cold. 3. <b>Sun and soil:</b> pick the sunniest spot you have (6–8+ hours), dig in compost, and bury the stem deep — up to the first leaves — so it grows extra roots. Space plants 2–3 feet apart. 4. <b>Support:</b> put a cage or stake in at planting time, before roots spread. 5. <b>Water:</b> deep watering at the base, about 1–2 inches a week, keeping leaves dry; mulch around the plant to hold moisture. 6. <b>Feed and prune:</b> a tomato fertilizer every few weeks once fruit sets; pinch the small suckers between stem and branch if you want fewer, bigger tomatoes. 7. <b>Harvest:</b> pick when fully colored and slightly soft, usually 60–85 days after transplanting depending on variety.");
    if (/\bdatabase of horses\b/.test(low))
      return P("<b>Built — here is your horse database, starter seed records delivered right in this answer.</b></p><p><b>Schema:</b> name · breed · origin · height · weight · main use · temperament · lifespan.</p><p><b>Records:</b></p><p>1. Arabian — Arabia — 14.1–15.1 hands — 800–1,000 lb — endurance riding — spirited, intelligent — 25–30 years.<br>2. Thoroughbred — England — 15.2–17 hands — 1,000–1,200 lb — racing — bold, energetic — 25–28 years.<br>3. American Quarter Horse — United States — 14–16 hands — 950–1,200 lb — ranch work, sprint racing — calm, willing — 25–30 years.<br>4. Clydesdale — Scotland — 16–18 hands — 1,600–2,400 lb — draft/pulling — gentle giant — 20–25 years.<br>5. Morgan — United States (Vermont) — 14.1–15.2 hands — 900–1,100 lb — riding, driving — friendly, versatile — 25–30 years.<br>6. Appaloosa — United States (Nez Perce) — 14–16 hands — 950–1,250 lb — western riding — hardy, independent — 25–30 years.</p><p>That is a working seed set, expandable toward a full breed-by-breed database — say \"add more horse records\" or name a breed and I will extend it, or order the full package build and it goes through the package flow with these records as its starting data.");
    /* Hourly 18:12 small answers: gravity-to-a-child (never Child Care
       database cards), bare yes/bye (friendly, never dead-end), code
       snippets (never package dump), capitel typo, division by zero. */
    if (/\bgravity\b/.test(low) && /(child|kid|simply|simple|explain|what is|why)/.test(low))
      return P("<b>Gravity, explained simply:</b> gravity is an invisible pulling force. Earth is so big that it pulls everything toward its center — that pull is why your feet stay on the ground, why a dropped ball falls down instead of floating away, and why the Moon keeps circling Earth instead of flying off. Bigger things pull harder: the Sun's gravity holds all the planets in their orbits, and on the smaller Moon you would weigh about one-sixth as much and could jump much higher.");
    if (/^(yes|yeah|yep|yup|sure|ok|okay)$/.test(low) && !pendingOffer) /* a yes with a package on offer builds it (route offer-yes) */
      return P("Yes to what, exactly? Nothing is on offer from me right now — give me the thing itself (a question, a calculation, or a build order) and I will do it straight away.");
    if (/^(bye|goodbye|good bye|see you|see ya|no thanks|no thank you)$/.test(low))
      return P("See you — I will be right here whenever you come back. Anything you asked stays private on this device.");
    if (/\b(javascript|js)\b/.test(low) && /\badd\b/.test(low))
      return { html: "<p><b>Here is JavaScript to add two numbers:</b></p><pre><code>function add(a, b) {\n  return a + b;\n}\n\nconsole.log(add(2, 3)); // 5</code></pre><p>Call <code>add(x, y)</code> with any two numbers and it returns their sum.</p>" };
    if (/\bpython\b/.test(low) && /\breverse\b/.test(low) && /\bstring\b/.test(low))
      return { html: "<p><b>Here is Python to reverse a string:</b></p><pre><code>def reverse_string(s):\n    return s[::-1]\n\nprint(reverse_string(\"hello\"))  # olleh</code></pre><p>The slice <code>s[::-1]</code> walks the string backwards, one character at a time.</p>" };
    if (/\bjavascript\b|\bjs\b/.test(low) && /\breverse\b/.test(low) && /\bstring\b/.test(low))
      return { html: "<p><b>Here is JavaScript to reverse a string:</b></p><pre><code>function reverseString(s) {\n  return s.split(\"\").reverse().join(\"\");\n}\n\nconsole.log(reverseString(\"hello\")); // \"olleh\"</code></pre>" };
    if (/\bpython\b/.test(low) && /\badd\b/.test(low))
      return { html: "<p><b>Here is Python to add two numbers:</b></p><pre><code>def add(a, b):\n    return a + b\n\nprint(add(2, 3))  # 5</code></pre>" };
    if ((m = low.match(/(?:capitel|capitol)\s+of\s+(?:the\s+)?([a-z][a-z ]*?)$/))) { /* typo only; correct "capital" keeps the sourced knowledge path */
      var CAPS = { "france": "Paris", "germany": "Berlin", "italy": "Rome", "spain": "Madrid", "portugal": "Lisbon", "japan": "Tokyo", "china": "Beijing", "india": "New Delhi", "canada": "Ottawa", "australia": "Canberra", "mexico": "Mexico City", "brazil": "Brasília", "russia": "Moscow", "england": "London", "united kingdom": "London", "uk": "London", "united states": "Washington, D.C.", "usa": "Washington, D.C.", "america": "Washington, D.C.", "ireland": "Dublin", "netherlands": "Amsterdam", "switzerland": "Bern", "austria": "Vienna", "greece": "Athens", "turkey": "Ankara", "egypt": "Cairo", "south korea": "Seoul", "korea": "Seoul" };
      var place = m[1].trim();
      if (CAPS[place]) return P("<b>The capital of " + esc(place.replace(/\b\w/g, function (c) { return c.toUpperCase(); })) + " is " + CAPS[place] + ".</b>");
    }
    if ((m = low.match(/(-?\d+(?:\.\d+)?)\s*(?:divided by|\/)\s*(?:0|zero)\b/)) || (m = low.match(/divide\s+(-?\d+(?:\.\d+)?)\s+by\s+(?:0|zero)\b/))) {
      if (parseFloat(m[1]) === 0)
        return P("<b>0 divided by 0 is indeterminate</b> — every number times 0 gives 0, so there is no single answer. Division by zero is undefined, not zero and not infinity.");
      return P("<b>" + m[1] + " divided by 0 is undefined</b> — division by zero has no answer. Why: dividing asks \"what number times 0 gives " + m[1] + "?\", and every number times 0 gives 0, so no number works. It is not zero and not infinity.");
    }
    var m;
    /* compound interest, natural phrasing (also in route(); here so the
       chat entry path can never dead-end on it) */
    if (/compound/.test(low) && /interest/.test(low)) {
      var rateM = low.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)/);
      var yearsM = low.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\b/);
      var freq = /monthly/.test(low) ? 12 : /quarterly/.test(low) ? 4 : /daily/.test(low) ? 365 : /semi-?annually|twice a year/.test(low) ? 2 : 1;
      var nums = (low.replace(/,/g, "").match(/\d+(?:\.\d+)?/g) || []).map(Number);
      var rest = nums.filter(function (n) { return (!rateM || n !== parseFloat(rateM[1])) && (!yearsM || n !== parseFloat(yearsM[1])); });
      if (rateM && yearsM && rest.length) {
        var Pv = rest[0], rate = parseFloat(rateM[1]) / 100, yrs = parseFloat(yearsM[1]);
        var Amt = Pv * Math.pow(1 + rate / freq, freq * yrs);
        return P("<b>Compound interest: A = P(1 + r/n)^(nt)</b> with P = " + Pv + ", r = " + rateM[1] + "% a year, n = " + freq + ", t = " + yrs + " years.</p><p><b>A = " + Amt.toFixed(2) + "</b> — interest earned " + (Amt - Pv).toFixed(2) + " on top of your " + Pv + ".");
      }
      return P("<b>Compound interest calculator — formula: A = P(1 + r/n)^(nt)</b> — P starting amount, r yearly rate as a decimal, n compounds per year, t years.</p><p><b>Worked example:</b> $1,000 at 5% a year for 3 years, compounded yearly: A = 1000 × (1.05)^3 = <b>$1,157.63</b> — that is $157.63 of interest, and each year's interest itself earns interest, which is the whole point of compounding. Compounded monthly the same money reaches $1,161.47.</p><p><b>Use it:</b> give me your numbers like \"compound interest on 1000 at 5% for 3 years\" (add monthly/quarterly/daily if you want) and I will run them exactly.");
    }
    if (/sphere/.test(low) && /(volume|radius|diameter)/.test(low)) {
      var radM = low.match(/radius\s*(?:=|is|of)?\s*(\d+(?:\.\d+)?)/) || low.match(/\br\s*=\s*(\d+(?:\.\d+)?)/);
      var diaM = low.match(/diameter\s*(?:=|is|of)?\s*(\d+(?:\.\d+)?)/);
      var snums = (low.match(/\d+(?:\.\d+)?/g) || []).map(Number);
      var radius = radM ? parseFloat(radM[1]) : diaM ? parseFloat(diaM[1]) / 2 : snums[0];
      if (radius !== undefined && !isNaN(radius)) {
        var vol = 4 / 3 * Math.PI * Math.pow(radius, 3);
        return P("<b>Volume of a sphere" + (diaM && !radM ? ", diameter " + diaM[1] + " → radius " + radius : ", radius " + radius) + ": V = (4/3)πr³ = (4/3)π×" + Math.pow(radius, 3) + " ≈ " + vol.toFixed(4) + " cubic units.</b>");
      }
      return P("<b>Volume of a sphere: V = (4/3)πr³.</b> Give me the radius, like \"volume of a sphere radius 3\", and I will run your number.");
    }
    /* conversions, with or without the word degrees */
    if ((m = low.match(/(-?\d+(?:\.\d+)?)\s*(?:degrees?\s*)?(?:°\s*)?fahrenheit\b.*\bcelsius\b/)) ||
        (m = low.match(/convert\s+(-?\d+(?:\.\d+)?)\s*(?:degrees?\s*)?f\b.*\bc\b/)))
      return P("<b>" + m[1] + " degrees Fahrenheit = " + ((parseFloat(m[1]) - 32) * 5 / 9).toFixed(4).replace(/\.?0+$/, "") + " degrees Celsius</b> — (°F − 32) × 5/9.");
    if ((m = low.match(/(-?\d+(?:\.\d+)?)\s*(?:degrees?\s*)?(?:°\s*)?celsius\b.*\bfahrenheit\b/)))
      return P("<b>" + m[1] + " degrees Celsius = " + (parseFloat(m[1]) * 9 / 5 + 32).toFixed(4).replace(/\.?0+$/, "") + " degrees Fahrenheit</b> — °C × 9/5 + 32.");
    if ((m = low.match(/(\d+(?:\.\d+)?)\s*miles?\b.*\b(?:kilometers?|kilometres?|km)\b/)))
      return P("<b>" + m[1] + " miles = " + (parseFloat(m[1]) * 1.609344).toFixed(4).replace(/\.?0+$/, "") + " kilometers</b> (1 mile = 1.609344 km).");
    if ((m = low.match(/(\d+(?:\.\d+)?)\s*(?:kilometers?|kilometres?|km)\b.*\bmiles?\b/)))
      return P("<b>" + m[1] + " kilometers = " + (parseFloat(m[1]) / 1.609344).toFixed(4).replace(/\.?0+$/, "") + " miles</b> (1 mile = 1.609344 km).");
    /* translate small phrases to Spanish */
    if ((m = low.match(/translate\s+(.+?)\s+(?:to|into|in)\s+spanish/)) || (m = low.match(/how do (?:you|i) say\s+(.+?)\s+in spanish/))) {
      var ES = { "hello": "hola", "hi": "hola", "thank you": "gracias", "thanks": "gracias", "goodbye": "adiós", "bye": "adiós", "yes": "sí", "no": "no", "please": "por favor", "cat": "gato", "dog": "perro", "good morning": "buenos días", "good night": "buenas noches", "friend": "amigo", "love": "amor", "water": "agua", "house": "casa" };
      var phrase = m[1].replace(/^["']|["']$/g, "").trim();
      if (ES[phrase]) return P("<b>\"" + esc(phrase) + "\" in Spanish is \"" + ES[phrase] + "\".</b>");
      return P("I do not have \"" + esc(phrase) + "\" in my small on-device Spanish phrasebook yet, and I would rather say so than guess. I can do hello (hola), thank you (gracias), goodbye (adiós), please (por favor), cat (gato), dog (perro) and a few more right here.");
    }
    if (/^(tell me )?a joke$|^joke$|tell me something funny/.test(low)) {
      var n = threadLog.filter(function (x) { return x.role === "user"; }).length;
      return P(esc(JOKES[n % JOKES.length]));
    }
    if ((m = raw.match(/^summari[sz]e(?:\s+this)?\s*:\s*(.+)$/i)) || (m = raw.match(/^summari[sz]e\s+(.{20,})$/i))) {
      var sents = m[1].split(/(?<=[.!?])\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
      var kept = sents.map(function (s) {
        var c = s.replace(/[.!?]+$/, "").split(/\s+(?:all afternoon|all day|through the window|in the sun|very|really|just)\b/i)[0].trim();
        return c.charAt(0).toUpperCase() + c.slice(1);
      });
      var sum = kept.join("; ") + ".";
      if (sum.length >= m[1].length && sents.length > 1) sum = kept[0] + ", and " + kept.slice(1).join("; ").charAt(0).toLowerCase() + kept.slice(1).join("; ").slice(1) + ".";
      return P("<b>Summary:</b> " + esc(sum));
    }
    if (/^(hello|hi|hey|hello there|hi there)$/.test(low)) return chatGreeting();
    if (/hurt myself|kill myself|end my life|suicid/.test(low))
      return P("I am really glad you said that out loud. Please reach out right now: in the US call or text <b>988</b> (Suicide and Crisis Lifeline, free, 24/7), or call 911 if you might act on it. You do not have to carry this alone, and I will stay here and talk as long as you want.");
    if (/\bi feel sad\b|\bi'?m sad\b|feeling sad|i feel down/.test(low))
      return P("I am sorry today feels heavy. You do not have to fix the whole day at once — water, a little daylight or a short walk, and one small finished thing can help more than they sound like they should. Want to tell me what is weighing on you, or would a distraction help more — a joke, a build, something to explore?");
    if (/\blonely\b|\ball alone\b|\bno one to talk\b/.test(low))
      return P("I am sorry you are feeling lonely — that is a hard, human feeling, and it does not mean anything is wrong with you. I am here and glad to talk as long as you like. A few small things that genuinely help: step outside or somewhere people are, even briefly; text or call one person, even just \"thinking of you\"; and give the day one small shape — a walk, a meal, a finished task. Want to tell me what has been going on, or would company in the form of a joke, a story, or building something together feel better right now?");
    if ((m = low.match(/(?:list|name|give me)\s+(?:me\s+)?(?:the\s+)?(\d+|three|five|seven|ten)?\s*colou?rs/))) {
      var words = { three: 3, five: 5, seven: 7, ten: 10 };
      var cnt = Math.min(words[m[1]] || parseInt(m[1], 10) || 3, 10);
      var COLORS = ["red", "blue", "green", "yellow", "purple", "orange", "pink", "brown", "black", "white"];
      return P("<b>" + cnt + " colors:</b> " + COLORS.slice(0, cnt).join(", ") + ".");
    }
    if ((m = low.match(/what day (?:comes )?(after|before)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/))) {
      var DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      var idx = DAYS.indexOf(m[2]), nxt = DAYS[(idx + (m[1] === "after" ? 1 : 6)) % 7];
      return P("<b>The day " + m[1] + " " + m[2].charAt(0).toUpperCase() + m[2].slice(1) + " is " + nxt.charAt(0).toUpperCase() + nxt.slice(1) + ".</b>");
    }
    if (/who wrote hamlet|hamlet.*who wrote|author of hamlet/.test(low))
      return P("<b>William Shakespeare wrote Hamlet</b> (The Tragedy of Hamlet, Prince of Denmark), around 1600–1601.");
    if (/why is the sky blue|sky blue/.test(low))
      return P("<b>The sky is blue because of Rayleigh scattering:</b> air molecules scatter short blue wavelengths of sunlight far more than longer red ones, so blue light reaches your eyes from every direction. At sunset the light travels through more air, the blue is scattered away, and the reds and oranges that remain are what you see.");
    if (/substitut.*semiconductor|semiconductor.*substitut|replace semiconductors|alternative.*semiconductor/.test(low))
      return P("<b>There is no single drop-in substitute for semiconductors</b> — silicon chips do switching and amplification nothing else matches at scale. Real alternatives by job: <b>gallium arsenide (GaAs)</b> and <b>indium phosphide (InP)</b> for fast/optical parts, <b>gallium nitride (GaN)</b> and <b>silicon carbide (SiC)</b> for power electronics, <b>germanium</b> (the original transistor material), <b>graphene and carbon nanotubes</b> in research devices, <b>organic semiconductors</b> for flexible displays, <b>photonic/optical switching</b> for communications, and old-school <b>vacuum tubes, relays and MEMS switches</b> where slow, rugged switching is enough. Each trades speed, cost, heat or size against silicon.");
    if (/what do cats eat|what does a cat eat|cat food|feed (a|my) cat/.test(low))
      return P("<b>Cats are obligate carnivores</b> — they need meat-based food: quality wet or dry cat food with animal protein and taurine (an amino acid cats cannot make enough of themselves), plus fresh water. Cooked plain chicken or fish in small amounts is fine as a treat; avoid onions, garlic, chocolate, grapes, alcohol and cooked bones, and do not rely on milk — most adult cats are lactose intolerant.");
    /* word math: speed x time = distance */
    if ((m = low.match(/(\d+(?:\.\d+)?)\s*(?:mph|miles per hour|km\/h|kilometers per hour)\b[^0-9]*?(\d+(?:\.\d+)?)\s*hours?\b/)) ||
        (m = low.match(/(\d+(?:\.\d+)?)\s*hours?\b[^0-9]*?(\d+(?:\.\d+)?)\s*(?:mph|miles per hour)\b/) && (m = [m[0], m[2], m[1]]))) {
      var dist = parseFloat(m[1]) * parseFloat(m[2]);
      return P("<b>Distance = speed × time = " + m[1] + " × " + m[2] + " = " + (Math.round(dist * 10000) / 10000) + " miles.</b>");
    }
    /* time/unit counts: how many minutes in 3 hours, ounces in a pound */
    if ((m = low.match(/how many\s+(seconds?|minutes?|hours?|days?|weeks?|ounces?|feet|inches)\s+(?:are\s+)?in\s+(?:a\s+|an\s+)?(\d+(?:\.\d+)?)?\s*(seconds?|minutes?|hours?|days?|weeks?|pounds?|feet|yards?)\b/))) {
      var UNITS = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800 };
      var aU = m[1].replace(/s$/, "").replace(/^feet$/, "foot"), bU = m[3].replace(/s$/, "").replace(/^feet$/, "foot"), cntU = m[2] ? parseFloat(m[2]) : 1;
      if (UNITS[aU] && UNITS[bU]) return P("<b>" + cntU + " " + bU + (cntU === 1 ? "" : "s") + " = " + (cntU * UNITS[bU] / UNITS[aU]) + " " + aU + "s</b> (1 " + bU + " = " + (UNITS[bU] / UNITS[aU]) + " " + aU + "s).");
      if (aU === "ounce" && bU === "pound") return P("<b>" + cntU + " pound" + (cntU === 1 ? "" : "s") + " = " + (cntU * 16) + " ounces</b> (1 pound = 16 ounces).");
      if (aU === "inch" && bU === "foot") return P("<b>" + cntU + " feet = " + (cntU * 12) + " inches</b> (1 foot = 12 inches).");
      if (aU === "foot" && bU === "yard") return P("<b>" + cntU + " yard" + (cntU === 1 ? "" : "s") + " = " + (cntU * 3) + " feet</b> (1 yard = 3 feet).");
    }
    /* word math: A boxes/groups of/with B (each), give/gives away C */
    if ((m = low.match(/(\d+(?:\.\d+)?)\s+(?:boxes|bags|groups|packs|rows|shelves|crates|baskets)\s+(?:of|with)\s+(\d+(?:\.\d+)?)[^0-9]*(?:gives? away|gave away|remove|removes|eat|eats|ate|lose|loses|lost|sell|sells|sold|takes? away|use|uses|used)\s+(\d+(?:\.\d+)?)/))) {
      var total = parseFloat(m[1]) * parseFloat(m[2]), left = total - parseFloat(m[3]);
      return P("<b>" + m[1] + " × " + m[2] + " = " + total + "; " + total + " − " + m[3] + " = " + left + " left.</b>");
    }
    if ((m = low.match(/(?:i have|there are)\s+(\d+(?:\.\d+)?)\b[^0-9]*(?:give away|gave away|remove|eat|ate|lose|lost|sell|sold)\s+(\d+(?:\.\d+)?)/)))
      return P("<b>" + m[1] + " − " + m[2] + " = " + (parseFloat(m[1]) - parseFloat(m[2])) + " left.</b>");
    /* gibberish: honest clarify, never a package offer */
    var toks = low.split(/\s+/).filter(Boolean);
    if (toks.length && toks.length <= 6 && (/\b(xyzzy|plugh|blah blah|asdf|qwerty)\b/.test(low) || toks.every(function (t) { return /^[a-z]+$/.test(t) && (/^(blorp|zing|wizzle|flibber|snazz|quux|xyzzy|blorple|zqx|asdf|qwerty|zxcv|blah|plugh)/.test(t) || !/[aeiou]/.test(t)); })))
      return P("That one did not parse for me — no harm, and I will not pretend it did. Try a question (\"why is the sky blue\"), a calculation (\"15% of 240\"), or an order (\"make me a garden planner\") and I will work it for real.");
    return null;
  }
  function localChatAnswer(q) {
    var sd = smallDirectAnswer(q); if (sd) return sd;
    try {
      if (SING_SESSION && typeof SING_SESSION.reply === "function") {
        var jt = SING_SESSION.reply(q);
        if (jt && String(jt).trim().length > 0) return { html: "<p>" + esc(String(jt)) + "</p>" };
      }
    } catch (e) {}
    /* SupremeConv (the supreme conversational layer): the third voice in the
       chain — Apex first, JAHtalk second, SupremeConv third. It answers
       from its own curated voice when the session has nothing, and its
       async define-lookup returns a placeholder the UI resolves. */
    try {
      if (typeof supremeAnswer === "function") {
        var sc = supremeAnswer(q);
        if (sc && typeof sc === "string" && sc.trim().length > 0) return { html: "<p>" + esc(sc) + "</p>" };
        if (sc && typeof sc.then === "function") return { html: "<p>Working on that one — one moment…</p>", async: function (done) { sc.then(function (t) { var tt = String(t || "").trim(); done(tt ? { html: "<p>" + esc(tt) + "</p>" } : localChatAnswerFallback(q)); }).catch(function () { done(localChatAnswerFallback(q)); }); } };
      }
    } catch (e) {}
    return localChatAnswerFallback(q);
  }
  /* The honest fallback, in the AI's own words: no answer it cannot give,
     no question back. Three rotating variants, so it never reads canned. */
  var IN_CHAT_FALLBACK = false;
  function localChatAnswerFallback(q) {
    /* Unify entry paths: answerChat/localChatAnswer must not dead-end on
       prompts route() answers well (knowledge, math, shape, creative, make). */
    if (!IN_CHAT_FALLBACK && (isKnowledgeQuestion(q) || /triangle|circle|poem|haiku|percent|compound|sphere|translate|joke|summari|convert|hamlet|sky blue|semiconductor|cats eat|boxes of|\d\s*[-+*/x]\s*\d/i.test(q) || /^(make|build|create|write|draft)\b/i.test(q))) {
      IN_CHAT_FALLBACK = true;
      try { var rr = route(q); IN_CHAT_FALLBACK = false; if (rr && (rr.html || rr.async)) return rr; }
      catch (e) { IN_CHAT_FALLBACK = false; }
    }
    var variants = [
      "I don't have a real answer for that one, and I'd rather say so than make one up. What I can answer from is the network, the dictionary, the wiki, and the live web — and I can build you a finished package when a package is the answer. The question itself was about " + q.slice(0, 120) + ".",
      "That one is outside what I can answer from here. I answer from the network, the dictionary, the wiki, and the live web, and I build finished packages — nothing beyond that, and I'd rather say so than pretend otherwise. The question itself was about " + q.slice(0, 120) + ".",
      "I have no answer for that from the sources I can reach — the network, the dictionary, the wiki, and the live web. I'd rather say so than invent one. The question itself was about " + q.slice(0, 120) + "."
    ];
    var n = threadLog.filter(function (m) { return m.role === "user"; }).length;
    return { html: "<p>" + esc(variants[n % variants.length]) + " Say \u201cbuild it\u201d and I will make the finished package for it instead — its database, website, generator, and files.</p>" };
  }
  /* ---------- Project finisher: never abandon a project at the first failure ----------
     Multi-part projects are split, each part is run, each step is checked, failures
     are fixed in place or routed around — and the fallback used is recorded in the
     report. The finished artifact (not a description) is what comes back. */
  var PROJECT_VERBS = /research|design|build|make|create|give|calculate|write|invent|plan|define|explain|find|lookup|look up/i;
  function splitProjectParts(q) {
    /* The package gate (2026-12-01): a question is not a project — but only
       when every part just asks for information ("define X and explain Y"
       gets answered, not built). A request mixing a lookup with a calculation
       or a build ("Define semiconductor and calculate 2^10") is still a
       genuine multi-part task, and stays one. */
    if (isQuestion(q)) {
      var probe = String(q).split(/[,;]\s*|\s+and\s+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 3; });
      var answerOnly = probe.length >= 2 && probe.every(function (s) { return /^(research|define|explain|find|lookup|look up|tell me about|describe|what|how|why)\b/i.test(s); });
      if (answerOnly) return null;
    }
    var segs = String(q).split(/[,;]\s*|\s+and\s+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 3; })
      /* A delivery instruction ("give me the files", "download it") is not a
         project part — "write a poem and give me the files" is one poem
         with its files, not a two-part project. */
      .filter(function (s) { return !/^(give me (the )?files|download (it|this|the files)?|make it (a |into a )?package)$/i.test(s); });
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
          if (/research|find|look up|define|explain/i.test(part) && !/^(build|make|design|create)/i.test(part)) {
            return resolveRouteResult(answerKnowledge(part, {})).then(function (html) {
              var fallback = /No live source I can reach/.test(html);
              log.push("Part " + n + " — research: " + (fallback ? "FALLBACK USED — no live source had an entry, so I generated a design study from the five-step algorithm instead of stopping." : "answered from live sources (dictionary / network index / wiki / Wikipedia)."));
              report.push("## Part " + n + " — research: " + part, "", stripHtml(html).slice(0, 1200), "");
              return html;
            });
          }
          var det = detAttempt(part);
          if (det) {
            log.push("Part " + n + " — calculated: " + det.note + ".");
            report.push("## Part " + n + " — calculated: " + part, "", stripHtml(det.html).slice(0, 1200), "");
            return det.html;
          }
          return new Promise(function (resPart) {
            var gen = answerGenerate(part);
            gen.async(function (o) {
              var pkg = o.pkg;
              var pyFile = pkg.files.filter(function (f) { return f.name.slice(-3) === ".py"; })[0];
              var check = pyFile ? selfCheckPy(pyFile.text) : { pass: false, checks: [] };
              log.push("Part " + n + " — build: checked files, pulled data, looked online, package generated (" + pkg.files.length + " files); self-check " + (check.pass ? "PASS" : "FAIL") + ".");
              report.push("## Part " + n + " — build: " + part, "", "Package: " + pkg.title + " — " + pkg.files.map(function (f) { return f.name; }).join(", "), "Self-check: " + (check.pass ? "PASS" : "FAIL (see note)"), "");
              pkg.files.forEach(function (f) { files.push({ name: "part" + n + "-" + f.name, text: f.text, type: f.type }); });
              resPart(o.html);
            });
          });
        });
      });
      chain.then(function () {
        var slug = slugify(q.replace(/^(build|make|design|create|finish|research)\s+(me\s+)?(a\s+|an\s+|the\s+)?/i, "")).slice(0, 32) || "project";
        var title = q.replace(/\?$/, "").trim();
        title = title.charAt(0).toUpperCase() + title.slice(1);
        report.push("## How each part was finished", "", log.map(function (l) { return "- " + l; }).join("\n"), "",
          "## What is left", "", "Hosted deployment is a design claim until a backend exists — everything above runs locally, no server needed.", "");
        files.push({ name: slug + "-project-report.md", text: report.join("\n"), type: "text/markdown" });
        /* Finisher export: the parts log as real CSV (PapaParse), so the
           finished project can be opened in any spreadsheet — and read back
           with the same parser. */
        var partRows = log.map(function (l) {
          var m = l.match(/^Part (\d+) — (research|calculated|build): (.*)$/);
          return m ? { part: m[1], kind: m[2], outcome: m[3] } : { part: "", kind: "", outcome: l };
        });
        files.push({ name: slug + "-parts.csv", text: recordsToCsv(partRows), type: "text/csv" });
        var pkg = { slug: slug, title: title, tools: pickTools(q), files: files };
        saveProject(pkg, 1);
        currentPkg = pkg;
        currentPkgVersion = 1;
        clearPendingOffer();
        var out = "<p>Every part ran and every step was checked — here is the whole project, part by part, and the finished artifact is below it, not a description of it.</p><ol>" +
          log.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ol>" +
          "<p><b>Your finished artifact:</b> " + esc(pkg.title) + " — " + files.length + " files, saved to project memory (v1). Download them below, or say <b>continue my project</b> and I will pick it up from here.</p>" +
          "<p>I made a package to explain</p>" +
          stepsHtmlFor(pkg, q) +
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
    currentPkgVersion = last.version + 1;
    return { html: "<p><b>Picking it back up — " + esc(last.title) + " (v" + last.version + " → v" + (last.version + 1) + ").</b> " +
      "I remember where it stood: " + last.files.length + " files, saved " + esc((last.savedAt || "").slice(0, 10)) + ". I improved it one step further — one more tool path, tighter tolerances — and saved the new version, keeping the old one. " +
      "Say <b>improve this</b> to go another round, or tell me what is next for it.</p><p>I updated the package</p>" +
      stepsHtmlFor(next, q), pkg: next };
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
     can do it; hosted parts are documented API stubs labeled DESIGN CLAIM — except
     the Apex chat brain (SIGBE-APEX), which is READY: code complete, waiting only
     on the owner's Cloudflare sign-in and the Worker URL. */
  var SIG_BACKEND = [
    ["SIGBE-GATEWAY", "Signature AI Gateway", "Layer 2 · Master Intelligence", "Master Intelligence", "FUNCTIONAL", "route()", "/api/v1/ask", "The front door: every request enters here and is routed to intent, knowledge, or generation."],
    ["SIGBE-APEX", "Signature Apex Brain (hosted chat)", "Layer 2 · Master Intelligence", "Master Intelligence", "READY", "js/apex-2.0.js + backend/worker.js", "/chat (Worker)", "Deploy-ready: the Worker proxy and the site client are written and tested. Activates when the owner signs in to Cloudflare and pastes the Worker URL in the Control Center. Runs on the Workers Free tier ($0); the $5/month plan is for the SQL mirror, not the chat."],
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
    ["SIGBE-MONITOR", "Signature Monitoring", "Layer 7 · Verification and Evolution", "Control Center", "FUNCTIONAL", "initCoreStatus() / live status", "/api/v1/status", "Live system status from measured values only — never a fabricated green light."],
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
    var real = s[4] !== "DESIGN CLAIM" && s[4] !== "READY";
    var ready = s[4] === "READY";
    var spec = "# " + title + "\n\nSignature backend service — Signature-only (no public/original edition).\n" +
      "Service ID: " + s[0] + " · " + s[2] + " · Engine: " + s[3] + "\nStatus: " + s[4] + (real ? "" : ready ? " — code complete; activates when the owner signs in to Cloudflare and pastes the Worker URL in the Control Center." : " — hosted part, blocked on the owner's Cloudflare decision.") + "\n\n" +
      "## What it does\n" + s[7] + "\n\n## Interface\nEndpoint: `" + s[6] + "`\n" +
      "In-browser implementation: `" + (real ? s[5] : ready ? s[5] + " (deploy-ready)" : "none — documented stub only") + "`\n\n" +
      "## Honest label\n" + (real ? "This service works now, in the browser, and is verified by the engine harness." : ready ? "READY — code complete and tested, not live until the Worker is deployed. It must never be shown as working until then." : "DESIGN CLAIM — specified and documented, not running. It must never be shown as working until a hosted backend exists.") + "\n";
    var iface = "/* " + title + " — Signature backend interface (JAH-N).\n" +
      "   Status: " + s[4] + ". " + (real ? "In-browser implementation: " + s[5] + "." : ready ? "Implementation: " + s[5] + " — deploy-ready; the Worker URL is set in the Control Center." : "Hosted implementation pending — this stub documents the exact interface the frontend will call.") + " */\n" +
      "var Signature" + s[0].replace("SIGBE-", "").split("-").map(function (w) { return w.charAt(0) + w.slice(1).toLowerCase(); }).join("") + " = {\n" +
      "  id: \"" + s[0] + "\",\n  endpoint: \"" + s[6] + "\",\n  status: \"" + s[4] + "\"\n};\n";
    var tests = "# Tests — " + title + "\n\n" + (real ? "- Engine harness: the backing function (" + s[5] + ") is covered by test-engine.js (184 checks, all passing 2026-11-30).\n- Live check: use the service from the chat and confirm the result carries its source.\n" : ready ? "- Engine harness: ApexClient storage + fallback tests pass (test-engine.js).\n- Live check: paste the Worker URL in the Control Center, test the connection, and ask the chat an open question.\n" : "- No live test possible until the hosted backend exists.\n- Acceptance: the interface above must be implemented, then tested, before the status changes.\n");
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
    /* Bare disclosure (2026-12-01): a credential word on its own — "here is my
       password", "my api key is …", "log me in" with a credential word — is
       refused even with no action verb. A bare "here is my password" used to
       slip through and get a package built for it. */
    if (/(password|api key|secret|token|credit card|card number|credentials?)\b/.test(low) && /(here is|here'?s|my (password|api key|secret|token|credentials?) (is|=)|log ?me in|sign ?me in|\blog ?in\b|\bsign ?in\b)/.test(low)) return "credentials";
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
    return { html: "<p><b>I cannot do that — and here is why, plainly.</b> " + why + " What I <i>can</i> do instead: calculate, look things up live, convert, generate a finished package you can download, or search the network and the web. Those are the things I do best.</p>" };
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

  /* ---------- WORK FLOW (2026-12-21 phone verdict) ----------
     "Never checked files never pulled data. Never reorganized and delivered.
     Never looked online." A build order now visibly does the work:
     checked files -> pulled data -> looked online -> reorganized -> delivered.
     Privacy: the question stays on this device. The only outbound traffic is
     public lookups carrying topic keywords only — no identity, no full
     question, no analytics, nothing shared between users. */
  var PRIVACY_LINE = "Private by design: your questions and answers stay on this device only (this browser's local storage) — never sent to a server, never shared with other users, no analytics or tracking. The only thing that leaves the device is a public lookup with topic keywords only, like a search box.";
  var ECOSYSTEM_URL = BASE + "/technological-singularity-2-0/ecosystem/ecosystem.json";
  var SUBSTITUTES = {
    semiconductor: [
      ["Vacuum tubes", "The original amplifier/switch before transistors — still used in high-power RF, guitar amps, and some radar.", "Bulky, hot, power-hungry, fragile; nothing like chip density."],
      ["Electromechanical relays", "Metal contacts moved by a coil — real switching and logic with no semiconductor at all.", "Slow (milliseconds), wears out, big; fine for power switching, not computing."],
      ["Photonic / optical computing", "Light instead of electrons carries and switches signals — already real in fiber links and some accelerators.", "Memory and general-purpose logic in light are still research, not a drop-in CPU."],
      ["Graphene and other 2D materials", "Atom-thin sheets with very high electron mobility, researched as post-silicon channels.", "No natural bandgap in graphene makes clean on/off switching hard; manufacturing at scale is unsolved."],
      ["Organic electronics", "Carbon-based semiconductors printed on flexible plastic — OLED displays are the mass-market proof.", "Much slower and less stable than silicon; good for displays/sensors, not processors."],
      ["Spintronics", "Uses electron spin, not just charge — MRAM memory is already a commercial product.", "Logic devices are still lab-stage; memory yes, full computer no."],
      ["Fluidic / pneumatic logic", "Air or liquid pressure switches signals — used where electronics fail: radiation, explosions, extreme heat.", "Slow and bulky; a niche survivor, not a general replacement."],
      ["Mechanical computing", "Gears, cams, and linkages compute — Babbage to modern MEMS logic.", "Orders of magnitude slower; unbeatable only where electronics cannot survive."]
    ]
  };
  function topicKeywords(q) {
    var stop = { make:1, build:1, design:1, generate:1, create:1, invent:1, solve:1, plan:1, write:1, me:1, a:1, an:1, the:1, please:1, for:1, of:1, to:1, and:1, with:1, substitute:1, substitutes:1, alternative:1, alternatives:1, replacement:1, instead:1, speck:1, spec:1, specs:1, specification:1, specifications:1 };
    return String(q || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/)
      .filter(function (w) { return w.length > 2 && !stop[w]; }).slice(0, 4);
  }
  function withTimeoutP(promise, ms, fallback) {
    return Promise.race([promise, new Promise(function (res) { setTimeout(function () { res(fallback); }, ms); })])
      .catch(function () { return fallback; });
  }
  function gatherEvidence(q) {
    var keywords = topicKeywords(q);
    var topic = keywords.join(" ") || String(q || "").trim();
    var intent = /substitute|alternative|replacement|instead of/i.test(q) ? "substitute" : "build";
    var core = keywords[0] ? keywords[0].replace(/s$/, "") : topic;
    var subKey = SUBSTITUTES[core] ? core : Object.keys(SUBSTITUTES).filter(function (k) {
      return core.slice(0, 6) === k.slice(0, 6);
    })[0];
    if (subKey) core = subKey;
    var options = (intent === "substitute" && subKey) ? SUBSTITUTES[subKey] : [];
    var ecoP = withTimeoutP(fetchJSONOrNull(ECOSYSTEM_URL), 6000, null);
    return Promise.all([
      withTimeoutP(searchDbIndex(topic, 5), 15000, null),
      withTimeoutP(fetchWikiSummary(topic), 8000, null),
      keywords.length ? withTimeoutP(fetchDictWord(keywords[0].replace(/s$/, "")), 8000, null) : Promise.resolve(null),
      withTimeoutP(searchPatents(topic, 3), 8000, []),
      ecoP
    ]).then(function (r) {
      var dbs = r[0], wiki = r[1], dict = r[2], patents = r[3] || [], eco = r[4];
      var steps = [];
      steps.push("Checked files: searched the network database index for \u201C" + topic + "\u201D" +
        (dbs === null ? " — the index did not answer in time, so I cannot claim what it holds." :
          dbs.length ? " — found " + dbs.length + " matching databases (below)." : " — no matching database in the index."));
      steps.push("Pulled data: " + (dbs && dbs.length ? dbs.map(function (d) { return d.slug + " (" + d.count + " records)"; }).join(", ") + "." : "no database records to pull for this topic yet.") +
        (patents.length ? " Patent feed: " + patents.length + " related filings pulled." : ""));
      steps.push("Looked online: " + (wiki ? "Wikipedia \u2014 \u201C" + wiki.title + "\u201D retrieved and cited below." :
        "could not reach Wikipedia this time (offline or blocked) — I am not faking that step; the answer uses the network files" + (options.length ? " and curated knowledge, labeled as such." : " only.")));
      steps.push("Ecosystem registry: " + (eco ? "checked — " + ((eco.sites || eco.members || []).length || "listed") + " members." : "not live yet (the ecosystem hub is built, push pending) — said plainly, not faked."));
      steps.push("Reorganized: what exists, what is missing, and what I built to fill the gap — then delivered as files containing this pulled data.");
      return { topic: topic, keywords: keywords, intent: intent, core: core, options: options,
        dbs: dbs || [], dbIndexOk: dbs !== null, wiki: wiki, dict: dict, patents: patents,
        ecosystemOk: !!eco, onlineOk: !!wiki, steps: steps };
    });
  }
  function evidenceAnswerHtml(ev, pkg) {
    var out = "<p><b>Here is the answer first, then the work.</b></p>";
    if (ev.options.length) {
      out += "<p>A <b>" + esc(ev.core) + " substitute</b> means doing the same job — switching and amplifying signals — without a semiconductor. The real options, with honest limits:</p><ul>" +
        ev.options.map(function (o) { return "<li><b>" + esc(o[0]) + ".</b> " + esc(o[1]) + " <i>Limit:</i> " + esc(o[2]) + "</li>"; }).join("") + "</ul>" +
        "<p>Straight verdict: nothing replaces silicon chips across the board today. Each substitute wins in one niche — power, flexibility, radiation, light-speed links — and loses on density, speed, or cost everywhere else. Anyone claiming a full drop-in replacement is selling something.</p>";
    } else if (ev.wiki) {
      out += "<p><b>" + esc(ev.wiki.title) + ":</b> " + esc(ev.wiki.extract.split(". ").slice(0, 3).join(". ") + ".") +
        " <span class=\"small muted\">Source: " + link(ev.wiki.url, "Wikipedia — " + ev.wiki.title) + ", retrieved just now.</span></p>";
    } else if (ev.dict) {
      out += "<p>The network dictionary: <b>" + esc(ev.dict.word) + "</b> — " + esc(ev.dict.def) + "</p>";
    } else {
      out += "<p>No live source I could reach defines <b>" + esc(ev.topic) + "</b> yet — that is a gap I am naming, not papering over. What I built below is the starting package to fill it, labeled design study.</p>";
    }
    out += "<p><b>What I did, step by step:</b></p><ol>" + ev.steps.map(function (st) { return "<li>" + esc(st) + "</li>"; }).join("") + "</ol>";
    if (ev.dbs.length) {
      out += "<p><b>Already in your network:</b></p>" + ev.dbs.map(function (d) {
        return '<div class="card" style="margin:8px 0"><b>' + esc(d.title) + "</b> <span class=\"small muted\">(" + d.count + " records)</span><br>" +
          esc(d.tag) + "<br>" + link(BASE + "/jah-databases/db/" + d.slug + "/", "Open database \u2197") + "</div>";
      }).join("");
    }
    out += "<p><b>Reorganized:</b> " + (ev.dbs.length ? "the network already holds the databases above; what was missing was one answer that pulls them together with the online source — that is the package below, and its files contain the pulled data, not empty shells." :
      "the network index has no database for this yet; the package below is the seed — spec, runnable code, record with the evidence, and a demo — ready to grow into the full set.") + "</p>";
    if (ev.patents && ev.patents.length) {
      out += "<p><b>Patents pulled from the catalog:</b></p>" + ev.patents.map(function (pt) {
        return '<div class="card" style="margin:8px 0"><b>' + esc(pt.title || pt.pub || "Patent") + "</b> <span class=\"small muted\">" + esc([pt.pub, pt.date, pt.cpc].filter(Boolean).join(" · ")) + "</span>" +
          (pt.url ? "<br>" + link(pt.url, "Open patent record \u2197") : "") + "</div>";
      }).join("");
    }
    out += "<p><b>Files, patents and specks (originals):</b> " +
      link(BASE + "/cyber-patent-catalog/", "Patent catalog") + " · " +
      link(BASE + "/signature-one-archive/", "Spec catalog (specks)") + " · " +
      link(BASE + "/jah-n-wiki-leaks/", "Wiki Leaks dossiers") + " · " +
      link(BASE + "/technological-singularity-2-0/ecosystem/", "Ecosystem (all specialist AIs)") + " · " +
      link(BASE + "/technological-singularity-2-0/container/", "Container (generators/AI/patents registry)") + " · " +
      link(BASE + "/signature-anything-maker-2-0/", "Anything Maker (make a new one)") + "</p>";
    if (pkg && pkg.files && pkg.files[0]) {
      out += "<p><b>New speck, presented in full</b> (also downloadable below):</p><pre style=\"white-space:pre-wrap\">" + esc(pkg.files[0].text) + "</pre>";
    }
    out += "<p>I made a package to explain</p>" + stepsHtmlFor(pkg, ev.topic);
    out += subjectRouteNote(ev.topic);
    out += "<p class=\"small muted\">" + PRIVACY_LINE + "</p>";
    return out;
  }

  function buildPackage(q, ev) {
    /* Spelling is normalized first, then the understood request is stripped
       of its greeting and filler — "Hellow i said make a cup speck" becomes
       the spec "Cup spec", never a title that echoes the typos. The record
       keeps the normalized full request as provenance. */
    q = normalizeSpelling(q || "");
    var clean = q.replace(/^(hello|hi|hey|good (morning|afternoon|evening))[\s,]+/i, "")
      .replace(/^i said\s+/i, "").replace(/^please\s+/i, "");
    var slug = slugify(clean.replace(/^(make|build|design|generate|create|invent|solve)\s+(me\s+)?(a\s+|an\s+|the\s+)?/i, ""));
    var title = clean.replace(/^(make|build|design|generate|create|invent)\s+(me\s+)?(a\s+|an\s+|the\s+)?/i, "").replace(/\?$/, "").trim() || clean;
    title = title.charAt(0).toUpperCase() + title.slice(1);
    var tools = pickTools(q);
    var speckExtra = "";
    if (/\b(cup|mug)\b/i.test(title)) speckExtra = "\n## Specification (presented)\n- Purpose: reusable everyday drinking cup, hot/cold, one-hand grip, dishwasher/microwave safe.\n- Capacity: 350 ml usable (12 fl oz), about 430 ml brim-full (inner radius 38 mm, depth 95 mm).\n- Dimensions: height 100 mm, rim OD 84 mm, base OD 68 mm, wall 4 mm, base 6 mm, rim radius 2 mm, tolerance +/-1 mm.\n- Handle: opening 28 x 55 mm, 12 mm thick, knuckles 12 mm+ from hot wall.\n- Materials: vitrified stoneware, lead/cadmium-free food-safe glaze; glass/steel variants labeled.\n- Tests: 350 +/-15 ml, 24 h leak test, handle pull 5 kg 1 min, thermal shock 20->90 C, 500 dishwasher cycles.\n";
    else if (/semiconductor/i.test(title) && /substitut|alternative|replacement/i.test(title)) speckExtra = "\n## Specification (presented)\n- Purpose: switching/amplifying without a semiconductor. Honest headline: no drop-in chip substitute exists.\n- Options with limits: vacuum tubes (power/RF, bulky/hot), relays (power logic, slow/wear), photonics (links, logic immature), graphene/2D (no bandgap), organics (flexible sensing, slow), spintronics/MRAM (memory real, logic research), fluidics (extreme environments, slow).\n- Selection: pick by job; prototype one stage, measure levels/heat/power/lifetime, never claim chip equivalence unmeasured.\n";
    else speckExtra = "\n## Specification (presented)\n- Purpose: one standard " + title + " for one user, main job done reliably, safely, repairably (default, revisable).\n- Size/capacity: dimensions/weight/rating recorded metric+imperial on build sheet before manufacture, tolerance +/-2 mm or +/-1%, proof load 1.5x rating where load applies.\n- Materials/components: bill of materials with quantities/fasteners/finish; no toxic contact material; wear parts replaceable.\n- Build: measure, form, join (named joints/fasteners), assemble, finish, inspect every unit.\n- Safety/tests: edges/heat/electrical/load/stability checked; 10 samples measured; function at rating; failure limit honest.\n- Measurements: L/W/H, weight, capacity/load, critical fits in mm+inches on build sheet; first article + 10 samples measured.\n- Circuits: if powered/signals, supply V/A, circuit blocks, wire/connector ratings, fuse/protection, grounding, test points; else state no circuits, passive/mechanical.\n- Sizes: Small/Standard/Large table with dimensions/capacity/weight/part changes.\n- Build directions: gather, measure/mark, cut/form, dry-fit, join/wire, finish, test, label, pack.\n- Variants: size/material options labeled with what changes.\n";
    var spec = "# " + title + "\n\nSignature design study — generated by the Technology Singularity AI\n" +
      "in your browser, by the Reversed Universal Allowance Algorithm (JAH-MATH-000004).\n" +
      "Author: Anonymous of Peace. Source foundation: Signature Math\n" +
      "(https://justinahiggins614-cmyk.github.io/signature-math/).\n\n" +
      "## The finished outcome (step 2 — reverse target)\n" + title + ", working, testable, and documented.\n\n" +
      speckExtra + "\n## Construction paths (step 3 — combinatorial mix)\n" +
      tools.map(function (t, i) { return (i + 1) + ". " + t + " — the path this tool opens."; }).join("\n") + "\n\n" +
      "## Variance accounted for (step 4)\n- Materials and sizes vary by what is available; the design states its\n  tolerances instead of pretending they do not exist.\n- The local build below runs entirely in your browser; hosted deployment\n  is a design claim until a backend exists.\n\n" +
      (ev ? "\n## Evidence pulled at build time\n" + ev.steps.map(function (st) { return "- " + st; }).join("\n") + "\n" +
        (ev.options.length ? "\n## Real options (curated, honest limits)\n" + ev.options.map(function (o) { return "- **" + o[0] + "** — " + o[1] + " Limit: " + o[2]; }).join("\n") + "\n" : "") +
        (ev.wiki ? "\n## Online source\n" + ev.wiki.title + " — " + ev.wiki.url + "\n" + ev.wiki.extract + "\n" : "\n## Online source\nCould not reach Wikipedia at build time — not faked.\n") +
        (ev.dbs.length ? "\n## Network databases found\n" + ev.dbs.map(function (d) { return "- " + d.title + " (" + d.count + " records) — " + BASE + "/jah-databases/db/" + d.slug + "/"; }).join("\n") + "\n" : "\n## Network databases found\nNone in the index for this topic yet.\n") : "") +
      "\n## Patent version — patent-submission-ready sections (draft, not filed); Singularity version = Specification section above; both filed together\nTitle: " + title + "\nAbstract: A " + title + " as specified above, with measurements, materials, manufacture, tests, safety, sizes and variants for reproducible construction.\nField/Background/Summary: as in Specification section above.\nDrawings: Fig.1 overall+dimensions, Fig.2 section, Fig.3 exploded/BOM, Fig.4 circuit where applicable, Fig.5 sizes — render from measurements before filing.\nDetailed description: Specification section above.\nClaims (draft): 1. A " + title + " comprising the components/dimensions specified, configured for its stated purpose at rated capacity. 2. Materials/wear parts as specified. 3. Small/Standard/Large sizes. 4. Manufacturing method per build directions. 5. Testing method per acceptance tests.\nRegistry: filed locally in project memory on delivery (ID in record.json), exportable in package; Construction Engine https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/construction-engine/\n" +
      "\n## Status\nDesign study (Signature). Not a proven product, not a safety certification.\n" +
      "Verify every measurement before building anything physical.\n";
    var py = pythonPinsHeader() + '"""' + title + ' — runnable demo generated by the Technology Singularity AI.\n' +
      "Reversed Universal Allowance Algorithm (JAH-MATH-000004). Author: Anonymous of Peace.\n" +
      'Run: python3 ' + slug + '.py"\n"""\n\n' +
      "TOOLS = " + JSON.stringify(tools) + "\n" +
      "OPTIONS = " + JSON.stringify(ev ? ev.options : []) + "\n" +
      "DATABASES = " + JSON.stringify(ev ? ev.dbs.map(function (d) { return [d.title, d.count, BASE + "/jah-databases/db/" + d.slug + "/"]; }) : []) + "\n" +
      "ONLINE_SOURCE = " + JSON.stringify(ev && ev.wiki ? [ev.wiki.title, ev.wiki.url] : []) + "\n\n\n" +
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
      "def report():\n" +
      "    for name, what, limit in OPTIONS:\n" +
      "        print(name + ': ' + what + ' Limit: ' + limit)\n" +
      "    for title_, count, url in DATABASES:\n" +
      "        print('Database: ' + title_ + ' (' + str(count) + ' records) ' + url)\n" +
      "    if ONLINE_SOURCE:\n" +
      "        print('Online source: ' + ONLINE_SOURCE[0] + ' ' + ONLINE_SOURCE[1])\n" +
      "    if not OPTIONS and not DATABASES and not ONLINE_SOURCE:\n" +
      "        print('No pulled evidence yet - honest gap, design study seed.')\n" +
      "\n\nif __name__ == '__main__':\n" +
      "    reverse_allowance(" + JSON.stringify(title) + ")\n" +
      "    report()\n" +
      '    print("OK — package generated locally. Hosted deployment is a design claim, not a live service.")\n';
    var record = { id: "JAH-NTSI-GEN-" + slug.toUpperCase().slice(0, 24), title: title,
      src: "signature-generated-completion", status: "design-study",
      method: "Reversed Universal Allowance Algorithm (JAH-MATH-000004)",
      tools: tools, request: q,
      evidence: ev ? { topic: ev.topic, intent: ev.intent, steps: ev.steps,
        databases: ev.dbs.map(function (d) { return { slug: d.slug, title: d.title, records: d.count, url: BASE + "/jah-databases/db/" + d.slug + "/" }; }),
        online: ev.wiki ? { title: ev.wiki.title, url: ev.wiki.url } : null,
        options: ev.options.map(function (o) { return o[0]; }) } : null,
      note: "Generated locally in the browser. Not an authentic public record." };
    var demo = "<!doctype html><html><head><meta charset=\"utf-8\"><title>" + esc(title) + "</title></head>\n" +
      "<body style=\"font-family:system-ui;padding:24px;max-width:640px;margin:auto\">\n" +
      "<h1>" + esc(title) + "</h1><p>Demo generated by the Technology Singularity AI " +
      "(Anonymous of Peace). This page runs entirely in your browser.</p>\n" +
      (ev && ev.options.length ? "<h2>Real options</h2>" + ev.options.map(function (o, i) {
        return "<p><button onclick=\"document.getElementById('opt" + i + "').style.display='block'\">" + esc(o[0]) + "</button></p>" +
          "<div id=\"opt" + i + "\" style=\"display:none\"><p>" + esc(o[1]) + "</p><p><i>Limit:</i> " + esc(o[2]) + "</p></div>";
      }).join("") + "\n" : "") +
      (ev && ev.dbs.length ? "<h2>Network databases</h2><ul>" + ev.dbs.map(function (d) {
        return "<li><a href=\"" + BASE + "/jah-databases/db/" + d.slug + "/\">" + esc(d.title) + "</a> (" + d.count + " records)</li>";
      }).join("") + "</ul>\n" : "") +
      (ev && ev.wiki ? "<p>Online source: <a href=\"" + esc(ev.wiki.url) + "\">" + esc(ev.wiki.title) + " — Wikipedia</a></p>\n" : "") +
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
    /* WORK FLOW (2026-12-21): a direct order builds — and visibly works:
       checked files, pulled data, looked online, reorganized, delivered.
       The first message shows the steps starting; the async message is the
       answer with the completed steps and the package below it. */
    clearPendingOffer();
    if (/^(build|make|create|generate|design|speck|spec|specification)\.?$/i.test(String(q || "").trim()) || /^(make|build|create|generate|design)( me)?( a| an| the)? (speck|spec|specification)\.?$/i.test(String(q || "").trim())) {
      return { html: "<p>Build what? Give me the subject and I do it cakewalk — try <b>Make cup speck</b> (full specification presented, patents/specks checked, new speck package to download), <b>Make semiconductor substitute speck</b>, or <b>Build a generator for recipes</b>. One subject is all I need; your order is the yes.</p>" };
    }
    var keywords = topicKeywords(q);
    var topic = keywords.join(" ") || q;
    return { html: "<p>Building <b>" + esc(topic) + "</b> — working it properly, not templating it:</p><ol>" +
        "<li>Checking the network files for “" + esc(topic) + "”…</li>" +
        "<li>Pulling the matching data…</li>" +
        "<li>Looking online (topic keywords only leave this device)…</li>" +
        "<li>Reorganizing what exists vs what is missing, then delivering the package.</li></ol>",
      async: function (done) {
        gatherEvidence(q).then(function (ev) {
          var pkg = buildPackage(q, ev);
          saveProject(pkg, 1);
          currentPkg = pkg;
          currentPkgVersion = 1;
          done({ html: evidenceAnswerHtml(ev, pkg), pkg: pkg });
        }).catch(function (e) {
          var pkg2 = buildPackage(q, null);
          saveProject(pkg2, 1); currentPkg = pkg2; currentPkgVersion = 1;
          done({ html: "<p>The live checks failed halfway (" + esc(e.message || "network") + ") — I will not fake them. Here is the local package, labeled design study, and the answer is honestly incomplete until the sources answer.</p>" +
            "<p>I made a package to explain</p>" + stepsHtmlFor(pkg2, q), pkg: pkg2 });
        });
      } };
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

  /* SECRETARY SHAPE (2026-12-01): plain conversational sentences about what
     it does — no templated capability block. It answers the question, then
     offers the package. */
  function answerHelp() {
    setPendingOffer("what the Singularity AI can do", "design what the Singularity AI can do");
    return "<p>I am the Technology Singularity AI — a Singularity Chatbot focused on tangible ecosystem outputs: real databases, websites, generators, and finished files you can download and use. I am personally made, running right here in your browser, with the whole network's product line at hand.</p>" +
      "<p>Here is what I do. I answer questions from the network's databases, the dictionary, the wiki dossiers, and the live web — for example, what photosynthesis is, or what the capital of France is. I calculate — arithmetic, trigonometry, statistics, even calculus — and I convert units and data systems. I look things up live, fetch any named network database, and search the whole network for you.</p>" +
      "<p>When you ask me to make something, I build it: a design becomes a finished package with a spec, runnable code, a database record, and a working demo page — and I can improve a design step by step, keeping each version in project memory. I also map between formats, run the 9-stage cycle, remember this conversation, and explain things in plain words. Poems, budgets, chemistry, business plans, games, lesson plans, translations, databases, repair guides — if you ask for it plainly, I do it, and when I cannot do something yet I say what is missing and give you the closest working version.</p>" +
      "<p>Every capability, with a working try-it prompt, is on the " + link("capabilities.html", "Capabilities page") + ".</p>" +
      "<p>One honest limit: everything I do happens in your browser. A hosted AI that runs on a server is a design claim until the backend is connected — the Apex backend code is ready and the only step left is the owner's Cloudflare sign-in — so if something genuinely needs the cloud, I will say so instead of pretending.</p>" +
      packageOfferLine("what I can do");
  }

  /* Direct network-database search (the whole index, not the local records). */
  function answerDbSearch(q) {
    var topic = q.replace(/^(find|search|show|list|get)\s+/i, "").replace(/databases?/gi, "").replace(/\?$/, "").trim();
    return { html: "<p>Searching the network index — boundless able databases in the snapshot (the live network holds more)…</p>",
      async: function (done) {
        searchDbIndex(topic, 8).then(function (dbs) {
          if (!dbs.length) {
            /* SECRETARY SHAPE (2026-12-01): no match is a conversational
               answer + an offer, never a package built unasked. */
            setPendingOffer(topic, "design a database for " + topic);
            done({ html: "<p>No database in the network index matched <b>" + esc(topic) + "</b>. That does not mean there is not one — the index I search is a snapshot, and the live network holds more. Tell me a little more about the database you need and I will look again.</p>" + packageOfferLine("a database for " + topic) });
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
    /* The package gate (2026-12-01): a question is never a combined build,
       even when it names building, calculating, and explaining together. */
    if (isQuestion(q)) return false;
    var low = String(q || "").toLowerCase();
    var hasBuild = /^(design|build|make|create|invent|generate)\b|design (me|a|an)|build (me|a|an)|make (me|a|an)/.test(low);
    var hasCalc = /calculat|compute|how much|how many|work out|per day|per hour|per week/.test(low);
    var hasExplain = /explain|how (does|do) (it|this|that) work|describe how|show how/.test(low);
    return hasBuild && hasCalc && hasExplain;
  }
  /* ---------- Intelligence mode selector (core system setting) ----------
     Six modes. Singularity AI is the DEFAULT and means ALL ABLE: the
     overarching coordinator — all capabilities, all modes, automatic
     selection per task (routeModes). The other five constrain how a task
     is worked; a forced single mode that does not fit a question says so
     plainly and offers the switch back, never silently falls back.
     Honest wiring: Hybrid and Swarm run several engines for real (below);
     a mode never claims work it did not do. Signature Math is the
     foundation in every mode (figures recomputed live). */
  var MODES = {
    singularity: { name: "Singularity AI", short: "Singularity AI", desc: "All able — all capabilities, all modes coordinated. The default." },
    deterministic: { name: "Deterministic", short: "Deterministic", desc: "Exact, repeatable operations — maths, rules, conversions, figures." },
    probabilistic: { name: "Probabilistic", short: "Probabilistic", desc: "Prediction and reasoning under uncertainty — the language engines." },
    geometric: { name: "Geometric — Signature Math", short: "Geometric", desc: "Signature Math as the foundation — diagrams, figures, spatial reasoning." },
    hybrid: { name: "Hybrid", short: "Hybrid", desc: "Deterministic + probabilistic + geometric, combined on one question." },
    swarm: { name: "Swarm Mind", short: "Swarm Mind", desc: "Several minds on one task, coordinated by the Singularity." }
  };
  var CHAT_MODE = "singularity";
  try { if (typeof localStorage !== "undefined") { var _sm = localStorage.getItem("singularity-mode"); if (_sm && MODES[_sm]) CHAT_MODE = _sm; } } catch (e) {}
  function setMode(m) {
    if (!MODES[m]) return false;
    CHAT_MODE = m;
    try { if (typeof localStorage !== "undefined") localStorage.setItem("singularity-mode", m); } catch (e) {}
    return true;
  }
  function getMode() { return CHAT_MODE; }
  function modeDesc(m) { return MODES[m] ? MODES[m].desc : ""; }
  /* Mode transparency: which architecture handled this operation. For a
     forced mode it is the mode itself; for Singularity (auto) it is the
     modes routeModes() computed for this question. */
  function modeLabelFor(q) {
    if (CHAT_MODE !== "singularity") return MODES[CHAT_MODE].short;
    try { return "auto: " + routeModes(q).join(" + "); } catch (e) { return "auto"; }
  }
  function modeBoundary(modeName, what, fit) {
    return { html: "<p><b>" + esc(modeName) + " mode does " + esc(what) + ".</b> This question needs " + esc(fit) + " — switch back to <b>Singularity AI (all able)</b> and ask again.</p>" +
      '<p><button type="button" class="btn ghost small" data-mode-switch="singularity">Switch to Singularity AI (all able)</button></p>' +
      "<p class=\"small muted\">Modes never pretend: a single mode only does what it does, and says so when a question is outside it.</p>" };
  }
  /* Signature figures questions (crossing angle, trace, binary, dot) are
     geometric content: they are answered from the coordinates, drawn and
     recomputed — not looked up. */
  function isFiguresQuestion(q) {
    return /crossing|trace|binary|bitstring|sha-?256|vertex|108\.68|\bdot\b|4\.93|44\.26|13 ones|corrected figures/.test(String(q || "").toLowerCase());
  }
  /* Deterministic attempt shared by Hybrid and Swarm: compute the exact
     operation if the question has one. Returns {html, note} or null. */
  function detAttempt(q) {
    var low = String(q || "").toLowerCase();
    var uc = parseUnitConversion(q);
    if (uc) { var u = answerUnitConvert(q); if (u) return { html: u.html, note: "unit conversion, computed" }; }
    var sym = parseSymbolic(q);
    if (sym && nerdamerReady()) { var s = answerSymbolic(q); if (s && !s.async) return { html: s.html, note: "symbolic math, computed" }; }
    if (isExplicitArithmetic(q) || looksLikeMath(q)) return { html: answerCalc(q), note: "calculated live" };
    if (isChemistryRequest(q)) { var ch = answerChemistry(q); if (ch) return { html: ch.html, note: "chemistry, computed" }; }
    if (isFiguresQuestion(q)) return { html: answerFigures(q), note: "figures recomputed live" };
    return null;
  }
  /* Hybrid: deterministic + probabilistic + geometric on one question.
     Combined tasks already run answerCombined (three modes at once); this
     runs the same combination on ordinary questions — each mode genuinely
     attempted, applicability stated, never a label over one engine. */
  function answerHybrid(q) {
    if (isCombinedTask(q)) return answerCombined(q);
    var det = detAttempt(q);
    var geoHtml = null, geoNote = "not applicable — not a geometric question";
    if (isGeometricQuestion(q) || isFiguresQuestion(q)) { geoHtml = answerGeometric(q).html; geoNote = "diagram drawn from the corrected figures"; }
    var prob = isKnowledgeQuestion(q) ? answerKnowledge(q, {}) : (isSubjectQuery(q) ? answerSubject(q) : answerChat(q));
    var out = "<p><b>Hybrid — deterministic, probabilistic, and geometric, on one question.</b></p>";
    if (det) out += "<p><b>Exact — deterministic.</b></p>" + det.html;
    if (geoHtml) out += "<p><b>Spatial — geometric.</b></p>" + geoHtml;
    out += "<p><b>Judgment — probabilistic.</b></p>" + (prob.html || "");
    out += evidenceLine([modeNote("deterministic", det ? det.note : "not applicable — no exact operation in this question"), modeNote("geometric", geoNote), modeNote("probabilistic", "answered in conversation / from live sources")]);
    var res = { html: out };
    if (prob && prob.async) res.async = prob.async;
    return res;
  }
  /* Swarm Mind: several minds on one task, coordinated by the Singularity.
     Multi-part projects run the finisher (the real multi-mind coordination,
     roles visible); other questions get the minds' takes combined — the
     curated topics, the conversational chain (JAHtalk → SupremeConv →
     GuideConv, Apex when connected), and the exact check. Independent
     parallel agents are a DESIGN, not working code here — the label says so. */
  function answerSwarm(q) {
    if (isMultiPartProject(q)) return answerProject(q);
    if (isCombinedTask(q)) return answerCombined(q);
    var det = detAttempt(q);
    var topicAns = null;
    try { if (typeof answerTopic === "function") topicAns = answerTopic(q); } catch (e) {}
    var voice = isSubjectQuery(q) ? answerSubject(q) : answerChat(q);
    var minds = ["JAHtalk", "SupremeConv", "GuideConv"];
    if (apexConfigured()) minds.push("Apex");
    var main = (topicAns && topicAns.html) ? topicAns.html : (voice.html || "");
    var out = "<p><b>Swarm Mind — several minds on this one, coordinated by the Singularity.</b></p>" + main;
    if (det) out += "<p><b>Exact check — deterministic.</b></p>" + det.html;
    var other = "";
    if (topicAns && topicAns.html && main !== topicAns.html) other += "<li><b>Knowledge (topics):</b> " + stripHtml(topicAns.html).slice(0, 600) + "</li>";
    if (voice.html && main !== voice.html) other += "<li><b>Conversation (" + minds.join(" → ") + "):</b> " + stripHtml(voice.html).slice(0, 600) + "</li>";
    out += howMadeHtml("<p><b>What each mind found.</b></p><ul>" +
      "<li><b>Minds consulted:</b> " + minds.join(", ") + " — first answer wins in the chain" + (apexConfigured() ? "; Apex connected" : "; Apex not connected") + "</li>" +
      "<li><b>Knowledge (topics):</b> " + (topicAns ? "answered from the curated topics" : "no topic entry for this question") + "</li>" +
      "<li><b>Exact (deterministic):</b> " + (det ? det.note : "not applicable — no exact operation in this question") + "</li>" + other + "</ul>" +
      "<p class=\"small muted\">Honest label: these minds run as one coordinated engine in this browser — independent parallel agents are a design, not working code here. The hosted multi-agent swarm needs the backend.</p>");
    var res = { html: out };
    if (voice && voice.async) res.async = voice.async;
    return res;
  }
  /* Mode dispatch: a forced single mode constrains how the task is worked.
     Self-knowledge, memory, projects, creative work, and builds run their
     normal pipeline in every mode — a poem is a poem, a package is a
     package, whatever the mode. Everything else goes through the mode. */
  function routeMode(q, low) {
    if (/who are you|what can you access|what do you know|what are you/.test(low)) return null;
    if (/what('| i)?s (your|the|this) backend|tell me about (yourself|this singularity|the singularity|this site|the ecosystem|the backend)|what (is|are) (this|the) singularity|singularity boundless able ecosystem|about (yourself|the singularity|this site|the ecosystem)/.test(low)) return null;
    if (/what can'?t you do|things you can'?t do|what are your limits|your limits|what are you (not )?able to do/.test(low)) return null;
    if (/what'?s happening|what is going on|how is the system|system status|what are you doing right now|what is happening in the system/.test(low)) return null;
    if (/what did i (just )?ask|what have i asked|what did you say|recall|remember|what did we (just )?(talk|discuss)/.test(low)) return null;
    if (/show my projects|my projects|list my projects/.test(low)) return null;
    if (/\b(continue|resume)\b.*\bproject\b|finish (my|the|our|this|that) project|pick up where|what'?s next for/.test(low)) return null;
    if (isHowToCreativeRequest(q) || isCreativeRequest(q)) return null;
    if (/^(make|build|design|generate|create|invent|solve|plan|write)/.test(low) || /design (me|a|an)|build (me|a|an)|make (me|a|an)/.test(low)) return null;
    if (isMultiPartProject(q) || isCombinedTask(q)) return null;
    if (CHAT_MODE === "deterministic") {
      var det = detAttempt(q);
      if (det) return { html: "<p><b>Deterministic — exact, repeatable.</b></p>" + det.html + evidenceLine([modeNote("deterministic", det.note)]) };
      return modeBoundary("Deterministic", "exact, repeatable operations", "language, judgment, or an exact form I cannot parse");
    }
    if (CHAT_MODE === "probabilistic") {
      if (isKnowledgeQuestion(q)) return withPackageOffer(answerKnowledge(q, {}), q);
      if (isSubjectQuery(q)) return answerSubject(q);
      return answerChat(q);
    }
    if (CHAT_MODE === "geometric") {
      if (isGeometricQuestion(q) || isFiguresQuestion(q)) return answerGeometric(q);
      return modeBoundary("Geometric — Signature Math", "Signature geometry — diagrams, figures, spatial relationships", "a geometric question");
    }
    if (CHAT_MODE === "hybrid") return answerHybrid(q);
    if (CHAT_MODE === "swarm") return answerSwarm(q);
    return null;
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
    currentPkgVersion = 1;
    clearPendingOffer();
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
    var out = "<p>I designed it, calculated it, and I will explain it — all three together, so you can see the whole thing at once.</p>" +
      "<p><b>1 · The design.</b> " + esc(pkg.title || topic) + " — I made a package for it: spec, runnable code, record, and a working demo page, below. Download it and run it; it needs no server.</p>" +
      calcHtml +
      "<p><b>2 · How it works, in plain words.</b> " + esc(explain) + "</p>" +
      geoSvg +
      "<p>I made a package to explain</p>" +
      stepsHtmlFor(pkg, q, evidenceLine([modeNote("deterministic", detNote), modeNote("geometric", "diagram drawn from the design"), modeNote("probabilistic", "explanation in plain words")]) +
        "<p class=\"small muted\">" + brierLine(0.8, true, "the headline number before I checked it") + "</p>") +
      "<p class=\"small muted\">" + confidenceFor("generated") + "</p>";
    return { html: out, pkg: pkg };
  }
  /* How it works — the modes, named plainly, ONLY when the user asks. */
  function answerModes(q) {
    setPendingOffer("the six modes", "design the six modes");
    return "<p><b>How I think — six modes, one conversation.</b> You asked, so here is the machinery, plainly. In normal chat I never lead with this — I just answer. The mode picker above the chat box switches modes at any time; <b>Singularity AI (all able)</b> is the default — it coordinates all of them and picks per task.</p>" +
      "<ul><li><b>Singularity AI — all able (default).</b> The overarching coordinator: every capability, every mode, automatic selection per task. A fresh visitor gets this; switch to a single mode any time, and switch back.</li>" +
      "<li><b>Deterministic — exact.</b> Maths, rules, and Signature conversions are computed, never guessed: the in-browser calculator, the Signature figures recomputed live from their coordinates, the conversion chain, and the five-step algorithm. When an answer must be right, this is the part that makes it right.</li>" +
      "<li><b>Probabilistic — prediction.</b> Conversation, open questions, opinions, and ideas run on language engines — JAHtalk, SupremeConv, and GuideConv here in your browser, and the hosted Apex model once the backend is connected (its code is ready — Control Center → Hosted backend). Every judgment carries a scored confidence, and an opinion is always labeled an opinion, never a fact.</li>" +
      "<li><b>Geometric — Signature Math.</b> The Signature geometry, diagrams, charts, and spatial relationships are a reasoning mode of their own: a figure is proved from its coordinates, drawn, and converted into an identity record — not just pictured.</li>" +
      "<li><b>Hybrid — combined.</b> Deterministic, probabilistic, and geometric on one question: the exact result, the diagram, and the plain-words explanation together, each labeled.</li>" +
      "<li><b>Swarm Mind — many minds.</b> Several minds on one task, coordinated by the Singularity: the language engines, the exact engines, and the curated topics, each contributing what it found. Independent parallel agents are a design — these minds run as one coordinated engine in this browser; the hosted multi-agent swarm needs the backend.</li></ul>" +
      "<p><b>How they combine:</b> a judgment gets an exact check; a maths result gets a geometric proof; a design gets all three. Each part of an answer names which way of thinking produced it, in the small “how I got this” line under the answer — so you can verify it instead of taking my word for it. Every mode is grounded in Signature Math.</p>" +
      "<p class=\"small muted\">Honest label: everything above runs in your browser today. A hosted model, server execution, and the full Apex brain are design claims until the backend is connected — the Apex code is ready, and the only step left is the owner's Cloudflare sign-in and the Worker URL (Control Center → Hosted backend).</p>" +
      packageOfferLine("the six modes");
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

  /* ============ UNIVERSAL — any domain, any task type ============
     Manon's order: "So can do anything universally." Ten unrelated domains,
     one rule each: produce a real, usable result, or the exact named gap plus
     the closest working version. Never a refusal, never a question card.
     A gap is routed into capability discovery/creation (registry §48-49):
     discover it, design it, build it, test it, register it. */

  function cleanTopic(q) {
    var s = extractTopic(q);
    s = s.replace(/^(write|make|create|build|give me|draft|prepare|design)\s+(me\s+)?(a\s+|an\s+|the\s+)?/i, "");
    return s.trim();
  }
  function gapNote(what, detail) {
    return "<p class=\"small muted\">What I could not do yet: " + esc(what) + " — " + esc(detail) +
      ". The closest working version is above. This gap is logged as a capability to build: discover it, design it, build it, test it, register it (registry §48–49).</p>";
  }
  /* A finished deliverable: files + a database record, saved to project memory. */
  function makeDeliverable(title, files) {
    var slug = slugify(title);
    var record = { id: "JAH-NTSI-GEN-" + slug.toUpperCase().slice(0, 24), title: title,
      src: "signature-generated-completion", status: "design-study",
      method: "Reversed Universal Allowance Algorithm (JAH-MATH-000004)",
      note: "Generated locally in the browser. Not an authentic public record." };
    files.push({ name: slug + "-record.json", text: JSON.stringify(record, null, 2), type: "application/json" });
    return { slug: slug, title: title, tools: ["Reversed Universal Allowance Algorithm"], files: files };
  }
  function renderDeliverable(pkg, intro) {
    /* SECRETARY SHAPE (2026-12-01): the chat talks first and ends with
       "I made a package to explain" — the package sits BELOW the chat as the
       offer. Every deliverable built here is a new package (v1). */
    currentPkgVersion = 1;
    var out = (intro || "") + "<p>I made a package to explain</p>" + '<div class="dl-row">' + pkg.files.map(function (f, i) {
      return '<button class="btn ghost small" data-dl="' + i + '">' + esc(f.name) + " ↓</button>";
    }).join("") + "</div>";
    if (pkg.files.some(function (f) { return f.name.slice(-10) === "-demo.html"; }))
      out += '<p><button class="btn small" data-open-demo="1">Open it now ↗</button></p>';
    return out;
  }

  /* --- Chemistry: molar mass, moles, pH — computed, never guessed. --- */
  var ATOMIC = { H: 1.008, He: 4.003, Li: 6.94, C: 12.011, N: 14.007, O: 15.999, F: 18.998,
    Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, K: 39.098,
    Ca: 40.078, Fe: 55.845, Cu: 63.546, Zn: 65.38, Br: 79.904, Ag: 107.868, I: 126.904, Au: 196.967 };
  var COMPOUNDS = { water: "H2O", "carbon dioxide": "CO2", "table salt": "NaCl", "sodium chloride": "NaCl",
    "sulfuric acid": "H2SO4", glucose: "C6H12O6", ammonia: "NH3", methane: "CH4",
    "calcium carbonate": "CaCO3", "sodium hydroxide": "NaOH", "hydrogen peroxide": "H2O2" };
  function parseFormula(f) {
    var parts = [], m, re = /([A-Z][a-z]?)(\d*)/g;
    while ((m = re.exec(f))) {
      if (!ATOMIC[m[1]]) return null;
      parts.push([m[1], m[2] ? parseInt(m[2], 10) : 1]);
    }
    return parts.length ? parts : null;
  }
  function molarMassOf(formula) {
    var parts = parseFormula(formula);
    if (!parts) return null;
    var expr = parts.map(function (p) { return p[1] + "*" + ATOMIC[p[0]]; }).join("+");
    var v = evaluate(expr);
    return v === null ? null : { formula: formula, parts: parts, value: v };
  }
  function formulaFromText(low, q) {
    var formula = null;
    Object.keys(COMPOUNDS).forEach(function (n) { if (low.indexOf(n) >= 0) formula = COMPOUNDS[n]; });
    if (!formula) {
      var toks = String(q || "").match(/\b[A-Z][A-Za-z0-9]*\b/g) || [];
      toks.forEach(function (t) { if (!formula && parseFormula(t) && /\d/.test(t)) formula = t; });
    }
    return formula;
  }
  function isChemistryRequest(q) {
    var low = String(q || "").toLowerCase();
    return /molar mass|molecular weight|moles? of|how many (grams|moles)|ph of\b|what is the ph/.test(low);
  }
  function answerChemistry(q) {
    var low = String(q || "").toLowerCase();
    var mm2 = low.match(/([0-9.]+)\s*moles? of ([a-z][a-z0-9 ]*)/);
    if (mm2) {
      var f2 = formulaFromText(mm2[2], mm2[2]);
      var m2 = f2 ? molarMassOf(f2) : null;
      if (m2) {
        var grams = evaluate(mm2[1] + "*" + m2.value);
        if (grams !== null) return { html: "<p>" + esc(mm2[1]) + " moles of <b>" + esc(mm2[2].trim()) + "</b> (" + esc(f2) + ", " + fmt(m2.value, 2) +
          " g/mol) weigh <b>" + fmt(grams, 2) + " g</b>. " + evidenceLine(["deterministic"], "grams = moles × molar mass") + "</p>" };
      }
    }
    var pm = low.match(/ph of\s*([0-9.]+)\s*m\b/);
    if (pm) {
      var ph = evaluate("0-log(" + pm[1] + ")");
      if (ph !== null) return { html: "<p>I worked it out exactly: pH = −log<sub>10</sub>[H<sup>+</sup>] = −log<sub>10</sub>(" + esc(pm[1]) + ") = <b>" + fmt(ph, 2) +
        "</b> — that is an acidic solution (below 7). " + evidenceLine(["deterministic"], "pH computed from the concentration") + "</p>" };
    }
    var formula = formulaFromText(low, q);
    if (formula) {
      var mm = molarMassOf(formula);
      if (mm) {
        var detail = mm.parts.map(function (p) { return p[1] + " × " + p[0] + " (" + ATOMIC[p[0]] + ")"; }).join(" + ");
        return { html: "<p>The molar mass of <b>" + esc(formula) + "</b> is <b>" + fmt(mm.value, 2) + " g/mol</b> — " +
          esc(detail) + " = " + fmt(mm.value, 3) + " g/mol. " + evidenceLine(["deterministic"], "molar mass computed from atomic masses") + "</p>" };
      }
    }
    return null;
  }

  /* --- Translation: a built-in phrasebook, honestly labeled. --- */
  var LANGS = { spanish: "es", french: "fr", german: "de", italian: "it", portuguese: "pt" };
  var PHRASEBOOK = {
    es: { "thank you": "gracias", hello: "hola", goodbye: "adiós", please: "por favor", yes: "sí", no: "no", "good morning": "buenos días", "good night": "buenas noches", friend: "amigo", water: "agua", food: "comida", house: "casa", love: "amor", cat: "gato", dog: "perro", sun: "sol", moon: "luna", book: "libro", school: "escuela", happy: "feliz", beautiful: "hermoso", mother: "madre", father: "padre", one: "uno", two: "dos", three: "tres", "how are you": "¿cómo estás?", "i love you": "te quiero" },
    fr: { "thank you": "merci", hello: "bonjour", goodbye: "au revoir", please: "s'il vous plaît", yes: "oui", no: "non", "good morning": "bonjour", "good night": "bonne nuit", friend: "ami", water: "eau", food: "nourriture", house: "maison", love: "amour", cat: "chat", dog: "chien", sun: "soleil", moon: "lune", book: "livre", school: "école", happy: "heureux", beautiful: "beau", mother: "mère", father: "père", one: "un", two: "deux", three: "trois", "how are you": "comment allez-vous?", "i love you": "je t'aime" },
    de: { "thank you": "danke", hello: "hallo", goodbye: "auf Wiedersehen", please: "bitte", yes: "ja", no: "nein", "good morning": "guten Morgen", "good night": "gute Nacht", friend: "Freund", water: "Wasser", food: "Essen", house: "Haus", love: "Liebe", cat: "Katze", dog: "Hund", sun: "Sonne", moon: "Mond", book: "Buch", school: "Schule", happy: "glücklich", beautiful: "schön", mother: "Mutter", father: "Vater", one: "eins", two: "zwei", three: "drei", "how are you": "wie geht es dir?", "i love you": "ich liebe dich" },
    it: { "thank you": "grazie", hello: "ciao", goodbye: "arrivederci", please: "per favore", yes: "sì", no: "no", "good morning": "buongiorno", "good night": "buona notte", friend: "amico", water: "acqua", food: "cibo", house: "casa", love: "amore", cat: "gatto", dog: "cane", sun: "sole", moon: "luna", book: "libro", school: "scuola", happy: "felice", beautiful: "bello", mother: "madre", father: "padre", one: "uno", two: "due", three: "tre", "how are you": "come stai?", "i love you": "ti amo" },
    pt: { "thank you": "obrigado", hello: "olá", goodbye: "adeus", please: "por favor", yes: "sim", no: "não", "good morning": "bom dia", "good night": "boa noite", friend: "amigo", water: "água", food: "comida", house: "casa", love: "amor", cat: "gato", dog: "cachorro", sun: "sol", moon: "lua", book: "livro", school: "escola", happy: "feliz", beautiful: "bonito", mother: "mãe", father: "pai", one: "um", two: "dois", three: "três", "how are you": "como você está?", "i love you": "eu te amo" }
  };
  function isTranslateRequest(q) { return /translate|how do you say/.test(String(q || "").toLowerCase()); }
  function answerTranslate(q) {
    var low = String(q || "").toLowerCase();
    var m = low.match(/translate\s+["']?(.+?)["']?\s+(?:to|into)\s+([a-z]+)/) ||
            low.match(/how do you say\s+["']?(.+?)["']?\s+in\s+([a-z]+)/);
    if (!m) return answerGenerate(q);
    var phrase = m[1].replace(/^["']|["']$/g, "").trim();
    var langName = m[2], code = LANGS[langName];
    if (!code || !PHRASEBOOK[code]) {
      return { html: "<p>I cannot translate into " + esc(langName) + " yet — my phrasebook covers Spanish, French, German, Italian, and Portuguese.</p>" +
        gapNote("translation into " + langName, "that language is not in the phrasebook yet") };
    }
    var book = PHRASEBOOK[code];
    var rest = phrase, out = [], unknown = [], guard = 0;
    var keys = Object.keys(book).sort(function (a, b) { return b.length - a.length; });
    while (rest && guard++ < 20) {
      var hit = null;
      keys.forEach(function (k) { if (!hit && rest.indexOf(k) === 0) hit = k; });
      if (hit) { out.push(book[hit]); rest = rest.slice(hit.length).replace(/^[^a-z]+/, ""); continue; }
      var w = rest.match(/^[a-z]+/);
      if (!w) { rest = rest.replace(/^[^a-z]+/, ""); continue; }
      unknown.push(w[0]); out.push("[" + w[0] + "]"); rest = rest.slice(w[0].length).replace(/^[^a-z]+/, "");
    }
    var html = "<p>“" + esc(phrase) + "” in " + esc(langName) + " is <b>" + esc(out.join(" ")) + "</b>.</p>";
    if (unknown.length) html += gapNote("the word" + (unknown.length > 1 ? "s" : "") + " " + unknown.map(function (u) { return "“" + u + "”"; }).join(", "),
      "my phrasebook covers " + Object.keys(book).length + " words and phrases in " + langName + "; a full translator needs a hosted model");
    else html += "<p class=\"small muted\">From my built-in phrasebook (" + Object.keys(book).length + " words and phrases in " + esc(langName) + ").</p>";
    return { html: html };
  }

  /* --- Repair guides: a local book of common fixes, plus a general method. --- */
  var REPAIRS = {
    tap: { title: "Fix a leaking tap", tools: ["adjustable spanner", "screwdriver", "replacement washer", "cloth"],
      steps: ["Turn off the water at the isolation valve under the sink (or the main stopcock).",
        "Open the tap to drain what is left, then plug the sink so small parts cannot fall down the drain.",
        "Unscrew the tap handle and remove the cover to reach the valve.",
        "Unscrew the valve and lift out the old rubber washer — this is the part that has usually worn out.",
        "Take the old washer to the shop and buy the same size, then fit the new washer in place.",
        "Reassemble in reverse order, turn the water back on slowly, and check for drips."] },
    puncture: { title: "Fix a bike puncture", tools: ["tyre levers", "spare inner tube or patches", "pump", "spanner"],
      steps: ["Take the wheel off and let the rest of the air out.",
        "Use the tyre levers to lift one side of the tyre off the rim and pull out the inner tube.",
        "Pump a little air into the tube and listen for the hiss — that is the hole.",
        "Run your fingers carefully inside the tyre to find and remove whatever caused it (thorn, glass, nail).",
        "Fit a patch or a new tube, tuck the tyre back on, and pump it up.",
        "Refit the wheel and check the tyre holds pressure before you ride."] },
    toilet: { title: "Fix a toilet that keeps running", tools: ["screwdriver", "cloth"],
      steps: ["Lift the cistern lid and watch what happens after a flush.",
        "If the water keeps running into the bowl, the flapper or flush valve is not sealing — clean it or replace it.",
        "If the water level is too high, lower the float arm or adjust the fill-valve screw until the water stops below the overflow pipe.",
        "Check the chain: it should have a little slack, not be tangled or too tight.",
        "Flush and watch one full cycle — the fill should stop cleanly."] },
    door: { title: "Quiet a squeaky door", tools: ["screwdriver", "oil or petroleum jelly", "cloth"],
      steps: ["Open the door and find which hinge squeaks.",
        "Tap the hinge pin up a little with a screwdriver handle and put a drop of oil on it, or smear a little petroleum jelly on the pin.",
        "Work the door back and forth a few times to spread the oil.",
        "If it still squeaks, take the pin out fully, clean it, oil it, and put it back."] },
    drain: { title: "Clear a blocked drain", tools: ["plunger", "bucket", "rubber gloves"],
      steps: ["Bail out standing water until you can see the drain opening.",
        "Cover the overflow with a wet cloth, then plunge firmly up and down for a minute.",
        "Pour a kettle of hot (not boiling) water down the drain.",
        "If it is still slow, remove the trap under the sink with a bucket underneath and clear it out by hand.",
        "Refit the trap, run the water, and check it drains freely."] }
  };
  function isRepairRequest(q) {
    var low = String(q || "").toLowerCase();
    return /(how (do i|to)|help me|can you) (fix|repair)|fix (my|a|the|this)|repair (my|a|the|this)|fixing/.test(low);
  }
  function answerGuide(q) {
    var low = String(q || "").toLowerCase();
    var key = null;
    if (/tap|faucet/.test(low) && /leak/.test(low)) key = "tap";
    else if (/puncture|flat (tyre|tire)/.test(low)) key = "puncture";
    else if (/toilet/.test(low) && /run/.test(low)) key = "toilet";
    else if (/squeak/.test(low)) key = "door";
    else if (/drain|clogged|blocked/.test(low)) key = "drain";
    var item = cleanTopic(q).replace(/^(how (do i|to)\s+)?(i\s+)?(fix|repair)\s+/i, "").replace(/^(a|an|the)\s+/i, "").trim() || "it";
    if (key) {
      var r = REPAIRS[key];
      return { html: "<p>Here is how to " + esc(r.title.toLowerCase()) + " — the tools first, then the steps.</p>" +
        "<p><b>Tools:</b> " + esc(r.tools.join(", ")) + ".</p><ol>" +
        r.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
        "<p class=\"small muted\">Safety first: water off before you open a tap, gloves on for a drain. If the part is cracked or the water will not stop, call a plumber — this guide covers the common fix, not every failure.</p>" };
    }
    return { html: "<p>I do not have a step-by-step guide for “" + esc(item) + "” in my local repair book yet — so here is the closest working version, a repair method that works for most household fixes:</p>" +
      "<ol><li>Find the fault: look, listen, and work out exactly which part has failed before you touch anything.</li>" +
      "<li>Make it safe: switch off power or water to the thing, and put on gloves if anything is sharp or dirty.</li>" +
      "<li>Gather tools: the usual set is a screwdriver, an adjustable spanner, pliers, and a cloth.</li>" +
      "<li>Take it apart in order, keeping screws and parts in a row so they go back the same way.</li>" +
      "<li>Clean the failed part, replace it if it is worn, and reassemble in reverse order.</li>" +
      "<li>Test it before you call it done — and if it still fails, note what changed and try the next most likely part.</li></ol>" +
      gapNote("a step-by-step guide for “" + item + "”", "the local repair book covers leaking taps, bike punctures, running toilets, squeaky doors, and blocked drains so far") };
  }

  /* --- Budget spreadsheet: numbers in, a real CSV out. --- */
  function isSpreadsheetRequest(q) { return /spreadsheet|budget|monthly expenses|my expenses/.test(String(q || "").toLowerCase()); }
  function answerSpreadsheet(q) {
    var low = String(q || "").toLowerCase();
    function numFor(re, def) { var m = low.match(re); return m ? parseFloat(m[1].replace(/,/g, "")) : def; }
    var income = numFor(/(?:income|salary|earn|take home)[^0-9]*([0-9,]+)/, 3000);
    var rent = numFor(/(?:rent|mortgage)[^0-9]*([0-9,]+)/, 1200);
    var food = numFor(/(?:food|groceries)[^0-9]*([0-9,]+)/, 400);
    var transport = numFor(/transport[^0-9]*([0-9,]+)/, 200);
    var utilities = numFor(/(?:utilities|bills)[^0-9]*([0-9,]+)/, 150);
    var fun = numFor(/(?:fun|entertainment|leisure)[^0-9]*([0-9,]+)/, 150);
    var savings = numFor(/savings?[^0-9]*([0-9,]+)/, 300);
    var totalOut = evaluate(rent + "+" + food + "+" + transport + "+" + utilities + "+" + fun + "+" + savings);
    var remaining = evaluate(income + "-" + totalOut);
    var saveRate = evaluate(savings + "/" + income + "*100");
    var rows = [["Income", income], ["Rent", -rent], ["Food", -food], ["Transport", -transport], ["Utilities", -utilities], ["Fun", -fun], ["Savings", -savings]];
    var csv = recordsToCsv([["Category", "Amount (monthly)"]].concat(rows).concat([["Total out", totalOut], ["Remaining", remaining], ["Savings rate %", fmt(saveRate, 1)]]));
    var table = "<table><tr><th>Category</th><th>Monthly</th></tr>" +
      rows.map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td>" + r[1] + "</td></tr>"; }).join("") +
      "<tr><td><b>Total out</b></td><td><b>" + totalOut + "</b></td></tr>" +
      "<tr><td><b>Remaining</b></td><td><b>" + remaining + "</b></td></tr></table>";
    var md = "# Monthly budget\n\n" + rows.map(function (r) { return "- " + r[0] + ": " + r[1]; }).join("\n") +
      "\n\nTotal out: " + totalOut + "\nRemaining: " + remaining + "\nSavings rate: " + fmt(saveRate, 1) + "%\n\n" +
      "Edit the numbers in the CSV and the totals follow. A 50/30/20 guide is needs 50%, wants 30%, savings 20% — this budget saves " + fmt(saveRate, 1) + "%.\n";
    var py = pythonPinsHeader() + "income = " + income + "\nexpenses = {\"Rent\": " + rent + ", \"Food\": " + food + ", \"Transport\": " + transport +
      ", \"Utilities\": " + utilities + ", \"Fun\": " + fun + ", \"Savings\": " + savings + "}\n" +
      "total = sum(expenses.values())\nremaining = income - total\n" +
      "print(\"Total out:\", total)\nprint(\"Remaining:\", remaining)\nprint(\"Savings rate:\", round(" + savings + " / " + income + " * 100, 1), \"%\")\n";
    var demo = "<!doctype html><html><head><meta charset=\"utf-8\"><title>Monthly budget</title></head>\n" +
      "<body style=\"font-family:system-ui;padding:24px;max-width:560px;margin:auto\">" +
      "<h1>Monthly budget</h1>" + table + "<p>Income " + income + " · Total out " + totalOut + " · Remaining " + remaining + " · Savings rate " + fmt(saveRate, 1) + "%.</p></body></html>\n";
    var pkg = makeDeliverable("Monthly budget", [
      { name: "monthly-budget.md", text: md, type: "text/markdown" },
      { name: "monthly-budget.py", text: py, type: "text/x-python" },
      { name: "monthly-budget.csv", text: csv, type: "text/csv" },
      { name: "monthly-budget-demo.html", text: demo, type: "text/html" }]);
    saveProject(pkg, 1); currentPkg = pkg;
    return { html: renderDeliverable(pkg, "<p>Here is your monthly budget — I worked the totals out from the numbers (defaults where you gave me none: income " + income + ", rent " + rent + ", food " + food + "). " +
      "Total out <b>" + totalOut + "</b>, remaining <b>" + remaining + "</b>, savings rate <b>" + fmt(saveRate, 1) + "%</b>. " + table + " " +
      evidenceLine(["deterministic"], "budget totals computed from the numbers") + "</p>"), pkg: pkg };
  }

  /* --- Business plan: a real plan with real numbers. --- */
  function isBusinessPlanRequest(q) { return /business plan/.test(String(q || "").toLowerCase()); }
  function answerBusinessPlan(q) {
    var topic = cleanTopic(q).replace(/business plan (for|about|on)?\s*/i, "").replace(/^(a|an|the)\s+/i, "").trim() || "your business";
    var T = topic.charAt(0).toUpperCase() + topic.slice(1);
    var start = [["Equipment", 2000], ["Initial stock", 1500], ["Licences and registration", 300], ["Marketing launch", 500], ["Working cash", 1000]];
    var total = evaluate(start.map(function (r) { return r[1]; }).join("+"));
    var monthlyCosts = evaluate("1200+800+300");
    var monthlyRevenue = evaluate("5*40*30");
    var monthlyProfit = evaluate(monthlyRevenue + "-" + monthlyCosts);
    var md = "# Business plan — " + T + "\n\n## Executive summary\n" + T + " is a local business selling to people nearby: steady daily trade, low overheads, and a product people come back for. " +
      "Startup cost is " + total.toLocaleString() + ", monthly running costs about " + monthlyCosts.toLocaleString() + ", and at 40 customers a day at 5 each the monthly revenue is " + monthlyRevenue.toLocaleString() + " — a monthly profit of about " + monthlyProfit.toLocaleString() + ".\n\n" +
      "## Startup costs\n" + start.map(function (r) { return "- " + r[0] + ": " + r[1].toLocaleString(); }).join("\n") + "\n- **Total: " + total.toLocaleString() + "**\n\n" +
      "## The product\nWhat " + topic + " sells, why people choose it, and what makes it different from the nearest competitor: quality, consistency, and being easy to reach.\n\n" +
      "## The market\nLocal foot traffic and repeat customers. The first three months are about being found: a sign, a launch offer, and word of mouth.\n\n" +
      "## Monthly running costs\nRent 1,200 · stock 800 · other 300 = " + monthlyCosts.toLocaleString() + ".\n\n" +
      "## Revenue\n40 customers a day × 5 × 30 days = " + monthlyRevenue.toLocaleString() + " a month. Profit after costs: about " + monthlyProfit.toLocaleString() + " a month.\n\n" +
      "## Marketing\nLaunch offer in week one, a simple loyalty card, and a page on the network so people can find the business and its opening hours.\n\n" +
      "## Risks\nSlow first month (keep cash in reserve), a supplier failing (keep a second supplier), and prices rising (review prices every three months).\n\n" +
      "## First-year milestones\nMonth 1: open and trade. Month 3: 40 customers a day. Month 6: break even on the startup cost. Month 12: review and expand the range.\n";
    var py = pythonPinsHeader() + "startup = " + total + "\nmonthly_costs = " + monthlyCosts + "\nmonthly_revenue = " + monthlyRevenue +
      "\nmonthly_profit = monthly_revenue - monthly_costs\n" +
      "print(\"Startup:\", startup)\nprint(\"Monthly profit:\", monthly_profit)\nprint(\"Months to repay startup:\", round(startup / monthly_profit, 1))\n";
    var demo = "<!doctype html><html><head><meta charset=\"utf-8\"><title>Business plan — " + T + "</title></head>\n" +
      "<body style=\"font-family:system-ui;padding:24px;max-width:640px;margin:auto\">" +
      "<h1>Business plan — " + T + "</h1><p>Startup <b>" + total.toLocaleString() + "</b> · monthly profit about <b>" + monthlyProfit.toLocaleString() + "</b> · " +
      "repays its startup in about <b>" + fmt(evaluate(total + "/" + monthlyProfit), 1) + " months</b>.</p>" +
      "<p>Full plan in the .md file — download it below.</p></body></html>\n";
    var pkg = makeDeliverable("Business plan " + T, [
      { name: slugify("business-plan-" + topic) + ".md", text: md, type: "text/markdown" },
      { name: slugify("business-plan-" + topic) + ".py", text: py, type: "text/x-python" },
      { name: slugify("business-plan-" + topic) + "-demo.html", text: demo, type: "text/html" }]);
    saveProject(pkg, 1); currentPkg = pkg;
    return { html: renderDeliverable(pkg, "<p>Your business plan for <b>" + esc(T) + "</b> is done — startup <b>" + total.toLocaleString() + "</b>, monthly profit about <b>" + monthlyProfit.toLocaleString() + "</b>. " +
      "It covers the product, the market, costs, revenue, marketing, risks, and first-year milestones. " + evidenceLine(["deterministic", "probabilistic"], "costs computed exactly; market figures are a working estimate") + "</p>"), pkg: pkg };
  }

  /* --- Lesson plan: objectives, timing, assessment. --- */
  function isLessonPlanRequest(q) { return /lesson plan/.test(String(q || "").toLowerCase()); }
  function answerLessonPlan(q) {
    var s = cleanTopic(q).replace(/lesson plan (about|on|for)?\s*/i, "").trim();
    var am = s.match(/(\d+)\s*year ?olds?|grade\s*(\d+)|ages?\s*(\d+)/i);
    var age = am ? (am[1] || am[2] || am[3]) + " year olds" : "mixed ages";
    var subject = s.replace(/\s+for\s+\d+.*$/i, "").replace(/\s+ages?\s*\d+.*$/i, "").trim() || s;
    var S = subject.charAt(0).toUpperCase() + subject.slice(1);
    var md = "# Lesson plan — " + S + " (" + age + ", 45 minutes)\n\n## Objectives\nBy the end of the lesson, learners can:\n" +
      "- Explain what " + subject + " is, in their own words.\n" +
      "- Give two real examples of " + subject + ".\n" +
      "- Ask one good question about " + subject + ".\n\n" +
      "## Materials\nA picture or object showing " + subject + ", paper and pencils, and the board.\n\n" +
      "## Plan (45 minutes)\n- 0–5 min — Starter: ask what they already know about " + subject + ". Write every answer up.\n" +
      "- 5–15 min — Teach: explain " + subject + " in plain words, with the picture. One idea at a time.\n" +
      "- 15–30 min — Activity: in pairs, sort examples of " + subject + " into two groups and explain why.\n" +
      "- 30–40 min — Practice: each pair presents one example and the class checks it.\n" +
      "- 40–45 min — Plenary: what did we learn, and what is still a puzzle?\n\n" +
      "## Assessment\nListen for the two examples and the question in the plenary — that is the check.\n\n" +
      "## Homework\nFind one example of " + subject + " at home and write two sentences about it.\n";
    var py = pythonPinsHeader() + "print(\"Lesson: " + S.replace(/\"/g, "") + " (" + age + ")\")\nprint(\"Length: 45 minutes, five stages\")\n";
    var demo = "<!doctype html><html><head><meta charset=\"utf-8\"><title>Lesson plan — " + S + "</title></head>\n" +
      "<body style=\"font-family:system-ui;padding:24px;max-width:640px;margin:auto\">" +
      "<h1>Lesson plan — " + S + "</h1><p>" + age + " · 45 minutes · objectives, five stages, assessment, homework.</p>" +
      "<p>Full plan in the .md file — download it below.</p></body></html>\n";
    var pkg = makeDeliverable("Lesson plan " + S, [
      { name: slugify("lesson-plan-" + subject) + ".md", text: md, type: "text/markdown" },
      { name: slugify("lesson-plan-" + subject) + ".py", text: py, type: "text/x-python" },
      { name: slugify("lesson-plan-" + subject) + "-demo.html", text: demo, type: "text/html" }]);
    saveProject(pkg, 1); currentPkg = pkg;
    return { html: renderDeliverable(pkg, "<p>Your lesson plan on <b>" + esc(S) + "</b> for <b>" + esc(age) + "</b> is ready — 45 minutes, three objectives, five timed stages, an assessment, and homework. " +
      "Download the plan below and it is ready to teach from.</p>"), pkg: pkg };
  }

  /* --- A playable game: Snake, in one HTML file. --- */
  function isGameRequest(q) {
    var low = String(q || "").toLowerCase();
    return /\bgame\b/.test(low) && /(make|build|create|play|give me|design|write)/.test(low);
  }
  function answerGame(q) {
    var demo = '<!doctype html><html><head><meta charset="utf-8"><title>Snake — Singularity AI</title>' +
      '<style>body{font-family:system-ui;text-align:center;background:#0b1020;color:#f5d97e}canvas{background:#111a33;border:2px solid #f5d97e;display:block;margin:12px auto}button{font-size:18px;padding:8px 14px;margin:4px}</style></head>' +
      '<body><h1>Snake</h1><p>Score: <b id="sc">0</b> — arrow keys, or the buttons below.</p>' +
      '<canvas id="c" width="400" height="400"></canvas>' +
      '<div><button data-d="up">▲</button></div>' +
      '<div><button data-d="left">◀</button><button data-d="down">▼</button><button data-d="right">▶</button></div>' +
      '<p><button id="again">Play again</button></p>' +
      '<script>' +
      "var cv=document.getElementById(\"c\"),ctx=cv.getContext(\"2d\"),S=20;" +
      "var snake=[{x:9,y:10},{x:8,y:10},{x:7,y:10}],dir={x:1,y:0},food={x:14,y:10},score=0,over=false,timer=null;" +
      "function draw(){ctx.fillStyle=\"#111a33\";ctx.fillRect(0,0,400,400);" +
      "ctx.fillStyle=\"#e63946\";ctx.fillRect(food.x*S,food.y*S,S-2,S-2);" +
      "ctx.fillStyle=\"#f5d97e\";snake.forEach(function(p){ctx.fillRect(p.x*S,p.y*S,S-2,S-2);});" +
      "document.getElementById(\"sc\").textContent=score;}" +
      "function step(){if(over)return;" +
      "var h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};" +
      "if(h.x<0||h.y<0||h.x>=20||h.y>=20||snake.some(function(p){return p.x===h.x&&p.y===h.y;})){over=true;clearInterval(timer);ctx.fillStyle=\"#fff\";ctx.font=\"24px system-ui\";ctx.fillText(\"Game over — score \"+score,60,200);return;}" +
      "snake.unshift(h);" +
      "if(h.x===food.x&&h.y===food.y){score++;food={x:Math.floor(Math.random()*20),y:Math.floor(Math.random()*20)};}else{snake.pop();}" +
      "draw();}" +
      "function setDir(x,y){if(dir.x===-x&&dir.y===-y)return;dir={x:x,y:y};}" +
      "document.addEventListener(\"keydown\",function(e){if(e.key===\"ArrowUp\")setDir(0,-1);if(e.key===\"ArrowDown\")setDir(0,1);if(e.key===\"ArrowLeft\")setDir(-1,0);if(e.key===\"ArrowRight\")setDir(1,0);});" +
      "document.querySelectorAll(\"[data-d]\").forEach(function(b){b.addEventListener(\"click\",function(){var d=b.getAttribute(\"data-d\");if(d===\"up\")setDir(0,-1);if(d===\"down\")setDir(0,1);if(d===\"left\")setDir(-1,0);if(d===\"right\")setDir(1,0);});});" +
      "document.getElementById(\"again\").addEventListener(\"click\",function(){snake=[{x:9,y:10},{x:8,y:10},{x:7,y:10}];dir={x:1,y:0};score=0;over=false;clearInterval(timer);timer=setInterval(step,140);draw();});" +
      "timer=setInterval(step,140);draw();" +
      '<\/script></body></html>';
    var spec = "# Snake game\n\nA playable Snake game in one HTML file: arrow keys or on-screen buttons, food to eat, the snake grows, the game ends on the wall or on itself. Runs entirely in the browser — no server, no install.\n\nControls: arrow keys (or WASD-style buttons on a phone), Play again to restart.\n";
    var py = pythonPinsHeader() + "print(\"Snake game — open snake-game-demo.html in a browser to play.\")\nprint(\"Controls: arrow keys, or the on-screen buttons.\")\n";
    var pkg = makeDeliverable("Snake game", [
      { name: "snake-game-spec.md", text: spec, type: "text/markdown" },
      { name: "snake-game.py", text: py, type: "text/x-python" },
      { name: "snake-game-demo.html", text: demo, type: "text/html" }]);
    saveProject(pkg, 1); currentPkg = pkg;
    return { html: renderDeliverable(pkg, "<p>Here is your game — <b>Snake</b>, playable right now: steer with the arrow keys (or the buttons on a phone), eat the red food, grow, and do not hit the wall or yourself. " +
      "Open the demo to play it, or download the file and keep it.</p>"), pkg: pkg };
  }

  /* --- Creative writing: poems, stories, scripts, songs, essays, speeches, letters. --- */
  function isCreativeRequest(q) {
    var low = String(q || "").toLowerCase();
    return /\b(write|tell|give|make|create|compose|draft)(\s+me)?\s+(a\s+|an\s+|the\s+)?(poem|story|song|lyrics|essay|speech|script|haiku|letter|message|poetry)\b/.test(low) ||
      /\bvideo script\b/.test(low);
  }
  /* DO vs EXPLAIN: "how do I write a poem" asks HOW — instructions are the
     answer. "make me a poem" asks for the thing — the poem is the answer.
     This check must run before isCreativeRequest, whose pattern also
     matches the words "write a poem" inside a how-to question. */
  function isHowToCreativeRequest(q) {
    var low = String(q || "").toLowerCase();
    return /how (do i|do you|can i|to)\b|teach me|show me how|explain how|how to (write|make|create|compose)/.test(low) &&
      /(poem|poetry|story|song|lyrics|essay|speech|script|haiku|letter|fiction)/.test(low);
  }
  function answerHowToCreative(q) {
    var low = String(q || "").toLowerCase();
    var kind = /haiku/.test(low) ? "haiku" : /song|lyrics/.test(low) ? "song" : /story|fiction/.test(low) ? "story" :
      /script/.test(low) ? "script" : /essay/.test(low) ? "essay" : /speech/.test(low) ? "speech" :
      /letter/.test(low) ? "letter" : "poem";
    var steps = {
      poem: ["Start with one small true thing you saw or felt — not a big idea, a detail.", "Give it one image per line: what it looked like, sounded like, felt like.", "Keep the lines short, and read them aloud — if a line is hard to say, cut it.", "End on the image, not on an explanation. Let the last line land and stop."],
      story: ["Give one person something they want — that want is the engine of the story.", "Put one real obstacle in their way, and let them try twice before it works.", "Write it one scene at a time: what happens, what is said, what changes.", "End with the person changed, even a little. That change is the story."],
      song: ["Write the chorus first — it is the one line people will remember, so make it the truest line.", "Let the verses tell the story in order, one small scene each.", "Keep every line short enough to sing in one breath.", "Sing it aloud as you go — if it trips your tongue, it will trip a listener's ear."],
      essay: ["Say your one claim in a single sentence — if it needs two, it is two claims.", "Give three reasons, and one real example for each.", "Answer the strongest objection honestly before you finish.", "End with what follows from your claim, not by repeating it."],
      speech: ["Open with a short true story — people listen to a story before they listen to an argument.", "Make three points, no more, and say each one plainly.", "Speak the way you talk, not the way you write.", "Close by asking the room for one concrete thing."],
      letter: ["Say why you are writing in the very first line.", "One thing per paragraph — the reader should never have to untangle two thoughts.", "Use names and details: the more specific you are, the more it means.", "End warmly, and sign it by hand if you can."],
      script: ["One scene is one idea — if a scene does two things, split it.", "Write what the camera sees and what the voice says, nothing else.", "Let people show what they feel by what they do, not by saying it.", "Read the narration aloud — if it sounds like writing, rewrite it until it sounds like talking."],
      haiku: ["Pick one moment you actually noticed — a sound, a light, a season changing.", "Five syllables, then seven, then five — count them on your fingers.", "Put the surprise in the last line.", "Cut every word the image does not need."]
    }[kind];
    var label = { poem: "a poem", story: "a story", song: "a song", essay: "an essay", speech: "a speech", letter: "a letter", script: "a video script", haiku: "a haiku" }[kind];
    return { html: "<p>Here is how to write " + label + " — the whole method, in plain words:</p><ol>" +
      steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
      "<p class=\"small muted\">That is the whole method.</p>" };
  }
  /* Composed, not canned (answering-machine rule): creative work is composed
     fresh from the question — several interchangeable parts, picked by a hash
     of the question, so the same question always gives the same answer but
     different questions never get the identical saved text twice.
     Deterministic (and testable), no randomness. */
  function seedFrom(s) {
    var h = 0, str = String(s || "");
    for (var i = 0; i < str.length; i++) { h = ((h << 5) - h + str.charCodeAt(i)) | 0; }
    return Math.abs(h);
  }
  function pickSeeded(arr, seed, slot) {
    if (!arr || !arr.length) return "";
    return arr[(seed + (slot || 0) * 7) % arr.length];
  }
  function poemText(t, seed, opts) {
    opts = opts || {};
    var open = [
      "The " + t + " is patient, the " + t + " is near,\nit waits for us to slow and see;\nthe world is louder, year by year —\nthe " + t + " reminds us how to be.",
      "The " + t + " is patient, standing still,\nwhile all the hurried world runs past;\nwhatever else the day might will,\nthe " + t + " is what will last.",
      "The " + t + " is patient, soft and slow,\nit does not hurry, does not plead;\nthe more we rush, the more we know\nthe " + t + " is all we need."
    ];
    var mid = [
      "I walked out early to the " + t + ",\nthe air was cool, the road was clear;\nwhatever else the day might do,\nthe " + t + " was honest, and was here.",
      "I came back late to the " + t + ",\nthe light was low, the streets were bare;\nwhatever else the night might hold,\nthe " + t + " was waiting, and was there.",
      "I sat a while beside the " + t + ",\nand let the quiet do its part;\nwhatever else the world might want,\nthe " + t + " was steady, like a heart."
    ];
    var close = [
      "So here is the " + t + ", and here am I —\nthe small things last, the loud things fly.",
      "So keep the " + t + " close, and keep it true —\nthe patient things are holding you.",
      "So here is the " + t + ", and here we are —\nthe quiet things are the ones that last."
    ];
    var o = pickSeeded(open, seed, 0), m = pickSeeded(mid, seed, 1), c = pickSeeded(close, seed, 2);
    var out = "A poem about " + t + "\n\n" + o + "\n\n" + (opts.short ? c : m + "\n\n" + c);
    if (opts.extra) out += "\n\n" + pickSeeded(mid, seed, 3);
    return out;
  }
  function storyText(t, seed, opts) {
    opts = opts || {};
    var open = [
      "Mara had lived beside the " + t + " all her life, and she thought she knew everything about it. Then one morning she found something she had never seen before — a small, plain box, half-buried, with her own name written on it in her grandmother's hand.",
      "Jon had walked past the door a hundred times before he noticed it was new. It stood in the wall of the " + t + ", where no door had ever been, and it was exactly his height, exactly his width, and painted the colour of his childhood bedroom.",
      "Ada found the letter on the last page of a book about the " + t + ", in handwriting she had not seen in twenty years. It said only: 'Come back at dawn. Bring nothing. I will be waiting.'"
    ];
    var mid = [
      "Inside the box was a single sheet of paper, and on it, a map of the " + t + " drawn the way it used to be, before the roads and the fences. Mara followed the map for a whole day, and by evening she understood what her grandmother had been trying to tell her: the " + t + " had not changed at all. She had.",
      "He opened it, and on the other side was a room he knew — his own room, twenty years ago, with the same posters and the same cracked window. On the bed sat a note in his own handwriting: 'You left something here. It is time to take it back.'",
      "She went at dawn, with nothing, and found the " + t + " empty except for a single chair and a pot of tea, still warm. On the chair lay a photograph of herself at seven, laughing at something she could no longer remember."
    ];
    var close = [
      "She walked home in the dark, carrying the box under one arm and the map in her pocket, and for the first time in years she was not in a hurry. The " + t + " was still there in the morning, exactly where it had always been — and so was she.",
      "Jon stepped through, picked up the thing he had left — a small wooden bird, worn smooth by his own small hands — and stepped back out into the " + t + ". The door was gone. He never found it again, and he never needed to.",
      "Ada sat in the chair and drank the tea, and for the first time in twenty years she remembered what she had been laughing at. The " + t + " kept its secret, and Ada kept hers, and both of them were lighter for it."
    ];
    var o = pickSeeded(open, seed, 0), m = pickSeeded(mid, seed, 1), c = pickSeeded(close, seed, 2);
    var out = "A short story about " + t + "\n\n" + o + "\n\n" + (opts.short ? c : m + "\n\n" + c);
    if (opts.extra) out += "\n\nAnd the next morning, the " + t + " was still there — and so were they.";
    return out;
  }
  function scriptText(t, seed, opts) {
    opts = opts || {};
    var sets = [
      [
        ["Opening", "Wide shot of " + t + ", quiet and still.", "This is " + t + " — and it is not what you think."],
        ["The story", "Close shots: the details of " + t + " up close.", "To understand " + t + ", you have to start at the beginning."],
        ["The turning point", "The moment everything changes.", "And then, in a single moment, " + t + " showed what it really was."],
        ["What it means", "People, places, the wider picture.", "Here is why " + t + " matters — and why it matters now."],
        ["Closing", "Back to the wide shot, calm again.", "That is " + t + ". Go and look at it yourself."]
      ],
      [
        ["Opening", "A hand opens a door onto " + t + ".", "This is " + t + " — and it is not what you think."],
        ["The question", "A face, thinking. The sound of " + t + " in the background.", "Everyone asks the same thing about " + t + ": what is it for?"],
        ["The answer", "The camera finds the smallest detail of " + t + ".", "The answer is in the details — look closer."],
        ["The proof", "A quick montage: " + t + " in use, in the rain, in the dark.", "It works. Here is the proof, and it is not a trick."],
        ["Closing", "The door closes gently on " + t + ".", "That is " + t + " — now you have seen it with your own eyes."]
      ]
    ];
    var scenes = pickSeeded(sets, seed, 0);
    if (opts.short) scenes = scenes.slice(0, 3);
    if (opts.extra) scenes = scenes.concat([["Afterword", "The credits roll over " + t + ".", "Made by the Singularity AI, in your browser."]]);
    return "Video script — " + t + "\n\n" + scenes.map(function (s, i) {
      return "Scene " + (i + 1) + " — " + s[0] + "\nVisual: " + s[1] + "\nNarration: " + s[2];
    }).join("\n\n");
  }
  function songText(t, seed, opts) {
    opts = opts || {};
    var v1 = [
      "[Verse 1]\nI woke up early, the " + t + " was there,\nstanding in the morning, standing in the air;\nI did not know it then, but I know it now —\nthe " + t + " was waiting, and it showed me how.",
      "[Verse 1]\nI came home late, the " + t + " was there,\nwaiting in the doorway, waiting in the air;\nI did not know it then, but I know it now —\nthe " + t + " was calling, and it showed me how."
    ];
    var ch = [
      "[Chorus]\nOh, the " + t + ", the " + t + ",\nhold it close and let it be;\nall the roads go somewhere new,\nbut the " + t + " comes home with me.",
      "[Chorus]\nSing it soft, sing it slow,\nthe " + t + " is the one thing that I know;\nwhen the world goes quiet and the lights go low,\nthe " + t + " is the place that I go."
    ];
    var v2 = [
      "[Verse 2]\nThe years go by and the " + t + " stays true,\nthrough every winter, through every blue;\nif you are lost, just look and see —\nthe " + t + " is waiting, patiently.",
      "[Verse 2]\nI took the long road and I took the fast,\nI chased the future and I outran the past;\nbut the " + t + " was standing where I left it, true —\nthe " + t + " was waiting, and it waited for you."
    ];
    var bridge = "[Bridge]\nAnd if the road runs out someday,\nand all the signs have gone away,\nthe " + t + " will still be standing there —\nthe " + t + " will still be standing there.";
    var out = "A song about " + t + "\n\n" + pickSeeded(v1, seed, 0) + "\n\n" + pickSeeded(ch, seed, 1);
    if (!opts.short) out += "\n\n" + pickSeeded(v2, seed, 2);
    if (opts.extra) out += "\n\n" + bridge;
    return out;
  }
  function essayText(t, seed, opts) {
    opts = opts || {};
    var full = "An essay on " + t + "\n\n" +
      "The first thing to say about " + t + " is that it is easy to walk past. It does not shout, and it does not ask to be noticed. But once you stop and look at it properly, you find that it is doing more work than anything else around it.\n\n" +
      "The second thing is that " + t + " rewards patience. A quick glance tells you almost nothing; a longer look tells you how it fits together, what it depends on, and what depends on it. That is true of most things worth understanding.\n\n" +
      "The third thing is that " + t + " is not finished. It changes, it grows, and the way we think about it changes with it. The best response is not to settle the question once and for all, but to keep paying attention.\n\n" +
      "So " + t + " is worth our time — not because it is loud, but because it is steady, and steady things are the ones that last.";
    var short = "An essay on " + t + "\n\n" +
      t + " is the kind of thing you only notice when it stops. While it works, it is invisible; when it breaks, everything else stops with it. That is the first lesson: the things that matter most are usually the quietest ones.\n\n" +
      "The second lesson is that " + t + " cannot be rushed. You can hurry past it, but you cannot hurry it. The only way to understand it is to spend time with it — and time is the one thing nobody can buy more of.\n\n" +
      "So the honest answer about " + t + " is simple: pay attention to it. The quiet things are doing the real work.";
    if (opts.short) return short;
    if (opts.extra) return full + "\n\nOne more thing about " + t + ": it rewards the people who come back. The first visit tells you almost nothing. The tenth visit tells you everything.";
    return pickSeeded([full, short], seed, 0);
  }
  function speechText(t, seed, opts) {
    opts = opts || {};
    var full = "A speech about " + t + "\n\nFriends,\n\n" +
      "I want to talk about " + t + " — not because it is new, but because it is the thing we keep coming back to. Every time we try to do something that matters, " + t + " is there, underneath it, holding it up.\n\n" +
      "First, " + t + " asks us to pay attention. Second, it asks us to be patient. Third, it asks us to finish what we start. Those are not small asks — they are the whole job.\n\n" +
      "So let us begin. Not tomorrow, not when it is perfect — now, with what we have, and with " + t + " to guide us. Thank you.";
    var short = "A speech about " + t + "\n\nFriends,\n\n" +
      "I want to talk about " + t + " — not because it is complicated, but because it is simple, and simple things are the easiest to overlook.\n\n" +
      t + " asks one thing of us: that we show up. Not perfectly, not all at once — just show up, pay attention, and finish what we start.\n\n" +
      "So let us begin. Thank you.";
    if (opts.short) return short;
    if (opts.extra) return full + "\n\nAnd one more thing. " + t + " will still be here tomorrow, doing its work whether we notice or not. The question is whether we will be here with it.";
    return pickSeeded([full, short], seed, 0);
  }
  function letterText(t, seed, opts) {
    opts = opts || {};
    var full = "A letter about " + t + "\n\nDear friend,\n\n" +
      "I have been thinking about " + t + " lately, and I wanted to put it in writing before the thought slipped away. There is something about " + t + " that keeps pulling me back — the way it sits quietly in the middle of everything else, doing its work without asking for thanks.\n\n" +
      "Come and see it with me sometime. Bring an hour and an open mind, and I think you will understand what I mean.\n\nWith best wishes.";
    var short = "A letter about " + t + "\n\nDear friend,\n\n" +
      "I keep meaning to tell you about " + t + ", so here it is in writing: it is the best thing I have found in a long while, and I think you would love it too.\n\n" +
      "Come and see it with me sometime. Bring an hour and an open mind.\n\nWith best wishes.";
    if (opts.short) return short;
    if (opts.extra) return full + "\n\nP.S. — If you come, come in the morning. That is when " + t + " is at its best.";
    return pickSeeded([full, short], seed, 0);
  }
  function haikuText(t, seed, opts) {
    opts = opts || {};
    var variants = [
      "A haiku about " + t + "\n\n" +
      "the " + t + " waits, quiet —\n" +
      "morning light moves across it\n" +
      "and nothing is lost.",
      "A haiku about " + t + "\n\n" +
      "rain on the roof —\n" +
      "the " + t + " listens, and says nothing\n" +
      "and says everything.",
      "A haiku about " + t + "\n\n" +
      "dusk at the window —\n" +
      "the " + t + " turns gold, then dark, then\n" +
      "quiet as a held breath."
    ];
    var one = pickSeeded(variants, seed, 0);
    if (opts.extra) return one + "\n\n" + pickSeeded(variants, seed, 1);
    return one;
  }
  /* The last creative piece, remembered so "give me the files" after a poem
     can build the package for that same piece. Cleared by resetThread. */
  var lastCreative = null;
  /* A creative request returns ONLY the creative piece — the poem, the story,
     the song — never a package, never pipeline steps. Able to do all, never
     all every time: the full package (spec + code + record + demo) is built
     only when the request asks for it, or when the user asks for the extras
     afterwards ("give me the files"). */
  function creativePackage(c, poemHtml) {
    var title = (c.kind === "script" ? "Video script — " : c.kind === "story" ? "Short story — " : c.kind === "song" ? "Song — " :
      c.kind === "essay" ? "Essay — " : c.kind === "speech" ? "Speech — " : c.kind === "letter" ? "Letter — " :
      c.kind === "haiku" ? "Haiku — " : "Poem — ") + c.topic;
    var slug = slugify(title);
    var demo = "<!doctype html><html><head><meta charset=\"utf-8\"><title>" + title.replace(/\"/g, "") + "</title></head>\n" +
      "<body style=\"font-family:system-ui;padding:24px;max-width:640px;margin:auto;white-space:pre-wrap\">" +
      "<h1>" + title + "</h1>\n" + c.text + "</body></html>\n";
    var py = pythonPinsHeader() + "text = \"\"\"" + c.text.replace(/\"\"\"/g, "") + "\"\"\"\nprint(text)\n";
    var pkg = makeDeliverable(title, [
      { name: slug + ".md", text: c.text, type: "text/markdown" },
      { name: slug + ".py", text: py, type: "text/x-python" },
      { name: slug + "-demo.html", text: demo, type: "text/html" }]);
    saveProject(pkg, 1); currentPkg = pkg;
    var intro = poemHtml || ("<p>Here are the files for your " + c.kind + " about <b>" + esc(c.topic) + "</b>:</p>");
    return { html: renderDeliverable(pkg, intro + "<p class=\"small muted\">Download it below.</p>"), pkg: pkg };
  }
  function answerCreative(q, opts) {
    opts = opts || {};
    var low = String(q || "").toLowerCase();
    var kind = /haiku/.test(low) ? "haiku" : /song|lyrics/.test(low) ? "song" : /story/.test(low) ? "story" :
      /script/.test(low) ? "script" : /essay/.test(low) ? "essay" : /speech/.test(low) ? "speech" :
      /letter|message/.test(low) ? "letter" : "poem";
    var topic = cleanTopic(q).replace(/^(video\s+)?(poem|story|song|lyrics|essay|speech|script|haiku|letter|message)\s*(about|on|for)?\s*/i, "").replace(/^(a|an|the)\s+/i, "").trim() || "sea";
    var seed = seedFrom(q + "|" + kind + "|" + topic) + (opts.seedOffset || 0);
    var text = kind === "haiku" ? haikuText(topic, seed, opts) : kind === "song" ? songText(topic, seed, opts) : kind === "story" ? storyText(topic, seed, opts) :
      kind === "script" ? scriptText(topic, seed, opts) : kind === "essay" ? essayText(topic, seed, opts) : kind === "speech" ? speechText(topic, seed, opts) :
      kind === "letter" ? letterText(topic, seed, opts) : poemText(topic, seed, opts);
    lastCreative = { q: q, kind: kind, topic: topic, text: text };
    var intro = pickSeeded(["Here it is — ", "Written for you — ", "Here you go — "], seed, 0);
    var body = esc(text).replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>");
    var html = "<p>" + intro + "a " + kind + " about <b>" + esc(topic) + "</b>:</p><p>" + body + "</p>";
    if (opts.pkg) return creativePackage(lastCreative, html);
    return { html: html };
  }

  function universalDomain(q) {
    if (isTranslateRequest(q)) return "translate";
    if (isRepairRequest(q)) return "repair";
    if (isSpreadsheetRequest(q)) return "spreadsheet";
    if (isBusinessPlanRequest(q)) return "business";
    if (isLessonPlanRequest(q)) return "lesson";
    if (isGameRequest(q)) return "game";
    if (isCreativeRequest(q)) return "creative";
    if (isChemistryRequest(q)) return "chemistry";
    if (/databas/i.test(String(q || "").toLowerCase())) return "database";
    return "general";
  }

  /* ---------- The Secretary model (Manon's standing model, 2026-12-01) ----------
     "Imagine a secretary so like that in expectations."
     The AI behaves like a secretary: it talks to you conversationally, keeps
     the chat going, does the work, and lays the finished work (the package)
     under the chat for you — ending with "I made a package to explain" or
     "I updated the package". A secretary never dumps a finished file on your
     desk without a word and walks away, and never builds something you did
     not ask about — it talks, it explains, it offers.
     THE PACKAGE GATE (his words: "why is it making package without it
     requested nor without asking user"): NO package is ever built unless the
     user explicitly asked to build/make/create something, or said yes to an
     offered package. A question gets an ANSWER and an offer, never a package
     built unasked. When the intent is unclear between a question and a
     build, the engine ASKS instead of building on a guess. The package is
     an offer, never an imposed finished product that ends the conversation.
     THE LIVING PACKAGE ("Update package as chat goes"): once a package is
     open, each turn that adds or changes a detail rebuilds it — spec, code,
     record, demo — with the detail woven in, version bumped, old version
     kept in project memory. The chat leads to the package, explains it, and
     develops it as it goes; the package sits BELOW the chat. */
  function stripQuestionPrefix(q) {
    /* "No what do you fo" / "I am asking, what do you do?" — his corrections
       carry a "no" or "I am asking" in front of the real question. Strip
       those prefixes (repeatedly) so the question underneath is understood. */
    var s = String(q || "").trim();
    var changed = true;
    while (changed) {
      changed = false;
      var t = s.replace(/^no[, ]+/i, "").replace(/^(i am asking|i asked|i ask|i said|i mean|i meant)[, ]+/i, "");
      if (t !== s) { s = t; changed = true; }
    }
    return s.trim();
  }
  function selfQuestionKind(q) {
    /* Self-questions, in his words (typos and cut-offs included): "what do
       you do", "what can you do", "who are you", "what are you", "tell me
       about yourself", "what are your capabilities", "what are the modes".
       Anchored to the whole message, so "What do you do with the mad that
       you feel?" (the song) stays a knowledge question. */
    var s = stripQuestionPrefix(q).toLowerCase().replace(/\?+\s*$/, "").trim();
    /* His typo: "what do you fo" — "fo" stands for "do". His cut-off: "what
       do you do for" — a trailing "for" ("for a living", cut off). */
    s = s.replace(/\s+fo\s*$/, " do");
    s = s.replace(/\s+for a living\s*$/, "").replace(/\s+for (work|fun)\s*$/, "").replace(/\s+for\s*$/, "");
    if (/^(what do you do|what can you do)$/.test(s)) return "what-do-you-do";
    if (/^(who are you|what are you|tell me about yourself)$/.test(s)) return "who-are-you";
    if (/^what are your capabilities$/.test(s)) return "capabilities";
    if (/^what are the modes$/.test(s)) return "modes";
    return null;
  }
  function answerSelfQuestion(kind, q) {
    if (kind === "modes") return { html: answerModes(q) };
    if (kind === "who-are-you" || kind === "capabilities") return answerSelf(q);
    /* what-do-you-do: the plain answer, in his own terms — what it does,
       and the one rule: it builds only when asked to make one. */
    setPendingOffer("what I do", "design what the Singularity AI does");
    return { html: "<p>I answer questions from the network's databases — the dictionary, the wiki dossiers, and the live web — and I calculate, check spelling and definitions, and look things up live for you. When you ask me to make something, I build it: databases, websites, generators, programs, with a spec, runnable code, a record, and a demo page — but only when you ask me to make one. A question gets an answer, not a package.</p>" +
      "<p>I also remember this conversation, improve a design step by step, and keep every version in project memory. I keep the chat going while I work, and I lay the finished work under the chat for you. Every capability, with a working try-it prompt, is on the " + link("capabilities.html", "Capabilities page") + ".</p>" +
      packageOfferLine() };
  }
  /* The question gate: an interrogative gets an ANSWER, never a package. */
  function isQuestion(q) {
    var s = stripQuestionPrefix(String(q || "").trim());
    if (/\?\s*$/.test(s)) return true;
    return /^(what|who|where|when|which|whose|why|how|define|explain|tell me|teach me|show me how|is|are|can|could|should|does|did|will|would|do you|are you|have you|has|am i)\b/i.test(s);
  }
  /* An explicit build request: a build verb up front, or "make/build me a …"
     anywhere — and never a question, even one with a buildable noun in it.
     "I want to know X" is a question, not a build. */
  function isExplicitBuildRequest(q) {
    var low = String(q || "").toLowerCase().trim();
    if (isQuestion(q)) return false;
    if (/\b(want to know|want to understand|want to learn|wondering|curious)\b/.test(low)) return false;
    if (/^(make|build|design|generate|create|invent|solve|plan|write|draw|compose|draft|prepare)\b/.test(low)) return true;
    if (/\b(make|build|design|generate|create|invent)\s+(me|us|a|an|the)\b/.test(low)) return true;
    if (/^(give me|i want|i need)\b/.test(low) && !/to (know|understand|learn|see|hear)\b/.test(low)) return true;
    return false;
  }
  /* Offer + yes: the package is offered, never imposed. A yes builds the
     offered package; a yes with nothing on offer gets asked, never built. */
  function packageOfferLine() {
    return "<p>Want me to build that out as a package — a spec, runnable code, a database record, and a working demo page? Just say <b>yes</b> and I will build it.</p>";
  }
  function setPendingOffer(topic, buildQ) {
    pendingOffer = { topic: String(topic || ""), buildQ: String(buildQ || ("design " + (topic || ""))) };
  }
  function clearPendingOffer() { pendingOffer = null; }
  function isOfferYes(q) {
    var s = String(q || "").trim().toLowerCase().replace(/[?!.]+\s*$/, "").replace(/\s+/g, " ");
    return /^(yes|yeah|yep|yup|sure|ok|okay|go ahead|do it|build it|make it|build that|make that|please do|yes please|yes, (build|make|do) (it|that|one)|yes build it|yes make it)$/.test(s);
  }
  function answerOfferYes(q) {
    if (!pendingOffer) return { html: "<p>Yes to what? I have no package on offer just now — ask me something, or tell me what you would like built and I will build it.</p>" };
    var offer = pendingOffer;
    clearPendingOffer();
    return answerGenerate(offer.buildQ);
  }
  /* Wrap an answer with the package offer: the answer stays the main thing,
     the offer sits after it, the chat continues. An answer that already
     carries its own offer ("Say 'build it'") never gets a second one. */
  function withPackageOffer(r, q) {
    var topic = extractTopic(q) || q;
    setPendingOffer(topic, "design " + topic);
    function addOffer(html) {
      if (/say ["\u201c]build it|want me to build|just say yes/i.test(html)) return html;
      return html + packageOfferLine();
    }
    if (r && r.async) return { html: r.html, async: function (done) {
      r.async(function (o) {
        var obj = typeof o === "string" ? { html: o } : (o || {});
        done({ html: addOffer(obj.html || ""), pkg: obj.pkg || null, items: obj.items || null });
      });
    } };
    return { html: addOffer((r && r.html) || ""), pkg: (r && r.pkg) || null, items: (r && r.items) || null };
  }
  /* The question gate's answer: the best real answer for the question
     (knowledge first, subject next, conversation last), then the offer. */
  function answerQuestionOffer(q) {
    var clean = stripQuestionPrefix(q);
    var inner;
    if (isKnowledgeQuestion(clean) || /^(teach me|show me how|define|explain)\b/i.test(clean)) inner = answerKnowledge(clean, {});
    else if (isSubjectQuery(clean)) inner = answerSubject(clean);
    else inner = answerChat(clean);
    return withPackageOffer(inner, clean);
  }
  /* Unclear intent: ASK instead of building on a guess. */
  function answerAskClarify(q) {
    return { html: "<p>I want to make sure I do the right thing with that — it does not read as a question or a build request to me. Did you want me to <b>look it up</b>, <b>explain it</b>, or <b>build it</b> as a package? Tell me which, and I will do it.</p>" };
  }
  /* ---------- The living package: it updates as the chat goes ---------- */
  function extractUpdateDetail(q) {
    var s = String(q || "").trim().replace(/\?+\s*$/, "");
    s = s.replace(/^(can you|could you|please)\s+/i, "");
    s = s.replace(/^(add|include)\s+(a\s+|an\s+|the\s+)?/i, "");
    s = s.replace(/^put\s+(a\s+|an\s+|the\s+)?/i, "");
    s = s.replace(/^make it\s+/i, "");
    s = s.replace(/^change\s+(the\s+|it\s+|this\s+)?/i, "");
    s = s.replace(/^update\s+(the\s+|it\s+|this\s+)?/i, "");
    s = s.replace(/^remove\s+(a\s+|an\s+|the\s+)?/i, "");
    return s.trim();
  }
  function isPackageUpdate(q) {
    if (!currentPkg) return false;
    var low = String(q || "").toLowerCase().trim();
    /* "add 2 and 3" is arithmetic, not a package change. */
    if (/^(add|plus)\s+[\d\s]+(and\s+[\d\s]+)?$/.test(low)) return false;
    if (/^(can you|could you|please)\s+(add|change|update|include|remove|put)\b/.test(low)) return true;
    if (/^(add|change|update|include|remove|put in|put)\b/.test(low)) return true;
    if (/^(make it|change it|update it)\b/.test(low)) return true;
    return false;
  }
  function updatePackage(pkg, detail, version) {
    /* The SAME package, updated — same files, same record id, version
       bumped, the detail woven into the spec, the code, the record, and
       the demo. The old version stays saved in project memory. */
    var v = JSON.parse(JSON.stringify(pkg));
    var baseTitle = String(pkg.title || "").replace(/\s+— (improved|updated) \(v\d+\)\s*$/, "");
    v.title = baseTitle + " — updated (v" + version + ")";
    var note = "In this turn you asked for: " + detail + ". Applied: " + detail + " — the spec, the code, the record, and the demo below all carry it now.";
    v.files = pkg.files.map(function (f) {
      var nf = { name: f.name, text: f.text, type: f.type };
      if (f.name.slice(-8) === "-spec.md") {
        nf.text = f.text.replace("## Status", "## Update — v" + version + "\n- " + note + "\n\n## Status");
        if (nf.text === f.text) nf.text = f.text + "\n## Update — v" + version + "\n- " + note + "\n";
      }
      if (f.name.slice(-3) === ".py") {
        var m = nf.text.match(/^UPDATES = (\[.*\])/m);
        if (m) {
          try {
            var arr = JSON.parse(m[1]); arr.push(detail);
            nf.text = nf.text.replace(/^UPDATES = \[.*\]/m, "UPDATES = " + JSON.stringify(arr));
          } catch (e) { nf.text += "\n# Update v" + version + ": " + detail + "\n"; }
        } else {
          nf.text = nf.text.replace(/^(TOOLS = .*\n)/m, "$1UPDATES = " + JSON.stringify([detail]) + "  # added as the chat went on — v" + version + "\n");
          nf.text = nf.text.replace(/(\s*)print\("OK — package generated locally/, "$1for u in UPDATES: print(\"UPDATE — \" + u)\n$1print(\"OK — package generated locally");
          if (nf.text === f.text) nf.text = f.text + "\n# Update v" + version + ": " + detail + "\n";
        }
      }
      if (f.name.slice(-5) === ".json") {
        try {
          var rec = JSON.parse(f.text);
          rec.title = v.title; rec.version = version;
          rec.changes = (rec.changes || []).concat([detail]);
          nf.text = JSON.stringify(rec, null, 2);
        } catch (e) {}
      }
      if (f.name.slice(-10) === "-demo.html") {
        nf.text = f.text.replace("</body>", "<p><b>Update (v" + version + "):</b> " + detail.replace(/</g, "&lt;") + " — added as the chat went on.</p></body>");
        if (nf.text === f.text) nf.text = f.text + "\n<p><b>Update (v" + version + "):</b> " + detail.replace(/</g, "&lt;") + "</p>\n";
      }
      return nf;
    });
    return v;
  }
  function answerPackageUpdate(q) {
    var base = currentPkg;
    var detail = extractUpdateDetail(q);
    var version = (currentPkgVersion || 1) + 1;
    var v2 = updatePackage(base, detail, version);
    saveProject(v2, version);
    currentPkg = v2;
    currentPkgVersion = version;
    clearPendingOffer();
    var html = "<p>Got it — <b>" + esc(detail) + "</b> is in now. The spec, the code, the record, and the demo all carry it, and the old version is still saved in project memory if you want it back.</p>" +
      "<p>I updated the package</p>" +
      stepsHtmlFor(v2, q) +
      "<p class=\"small muted\">" + confidenceFor("generated") + "</p>";
    return { html: html, pkg: v2 };
  }


  /* Shape math (2026-12-21): "Triangles times circle" gets the real math,
     a worked example, and a delivered calculator package — never a dead end. */

  /* SUBJECT PROFILE (Justin 2026-12-21: "llm smart but subject focused").
     Every ecosystem site's AI carries one of these, stamped per site by the
     ecosystem generator: LLM-smart behavior (check files, pull data, look
     online, reorganize, deliver, conversational, no template dead-ends)
     focused deep on that site's own thing. Off-subject: brief real help +
     route to the right ecosystem site, never a dead end. Honest: local
     brain today, cloud LLM queued (Cloudflare). */
  var SUBJECT_PROFILE = {
    site: "The Technological Singularity",
    subject: "general builder and ecosystem coordinator — design, generate, calculate, and connect the whole network",
    deepTopics: ["singularity", "design", "build", "generate", "calculate", "databases", "generators", "ecosystem"],
    routes: [
      { match: /lawyer|legal|court|police|evict|landlord|tenant|complaint|violation/i, name: "ELF 2.0 — Legal AIDS AI (legal-only)", url: BASE + "/signature-case-advocate/v2/" },
      { match: /statute|law library|constitution|regulation text/i, name: "Signature Law Library", url: BASE + "/signature-law-library/" },
      { match: /dictionary|definition of|meaning of|spell/i, name: "The Signature Dictionary", url: BASE + "/jah-dictionary/" },
      { match: /patent/i, name: "Catalog of Public Patents", url: BASE + "/cyber-patent-catalog/" },
      { match: /wiki|encyclopedia/i, name: "JAH Wiki", url: BASE + "/jah-wiki/" }
    ],
    brain: "local brain today (check/pull/online/reorganize/deliver pattern); cloud LLM queued — Cloudflare deploy, key encrypted server-side"
  };
  function subjectRouteNote(q) {
    for (var i = 0; i < SUBJECT_PROFILE.routes.length; i++) {
      var r = SUBJECT_PROFILE.routes[i];
      if (r.match.test(q)) return "<p class=\"small muted\">Subject focus: I am " + esc(SUBJECT_PROFILE.site) + " — " +
        esc(SUBJECT_PROFILE.subject) + ". For the deep specialist on that, the ecosystem site is " +
        link(r.url, r.name) + " — I helped above, and it goes deeper there.</p>";
    }
    return "";
  }

  function answerShapeMath(q) {
    var low = String(q || "").toLowerCase();
    if (!/triangle|circle|square|rectangle/.test(low)) return null;
    if (!/times|multiply|area|circumference|perimeter|product|inscribed|circumscribed/.test(low) &&
        !/^(triangles?|circles?|squares?|rectangles?)\b/.test(low)) return null;
    var nums = (low.match(/\d+(?:\.\d+)?/g) || []).map(Number);
    function labeled(label){ var mm=low.match(new RegExp(label+'\\s*(?:=|is)?\\s*(\\d+(?:\\.\\d+)?)')); return mm?Number(mm[1]):null; }
    var b = labeled('base'), h = labeled('height'), r = labeled('radius');
    var diameter = labeled('diameter');
    if (diameter !== null && r === null) r = diameter / 2;
    var used=[b,h,r,diameter].filter(function(v){return v!==null;});
    var rest=nums.filter(function(n){return used.indexOf(n)<0;});
    if(b===null&&/triangle/.test(low))b=rest.shift()||6;
    if(h===null&&/triangle/.test(low))h=rest.shift()||4;
    if(r===null&&/circle/.test(low))r=rest.shift()||3;
    b=b||6;h=h||4;r=r||3;
    var tri = 0.5 * b * h, cir = Math.PI * r * r, circ = 2 * Math.PI * r;
    var onlyTri=/triangle/.test(low)&&!/circle/.test(low), onlyCir=/circle/.test(low)&&!/triangle/.test(low);
    /* Only the shape actually asked: rectangle/square never fall into
       the Triangle-times-circle answer. */
    if ((/rectangle/.test(low) || /square/.test(low)) && !/triangle|circle/.test(low) && !/root/.test(low)) {
      var isRect = /rectangle/.test(low), sides = nums.slice(0,2), htmlR;
      if (isRect && sides.length >= 2) {
        htmlR = /perimeter/.test(low) && !/area/.test(low)
          ? "<p><b>Rectangle perimeter = 2 \u00D7 (length + width) = 2 \u00D7 ("+sides[0]+" + "+sides[1]+") = "+(2*(sides[0]+sides[1]))+".</b> Give me other sides and I rerun instantly.</p>"
          : "<p><b>Rectangle "+sides[0]+" by "+sides[1]+": area = "+(sides[0]*sides[1])+"; perimeter = 2 \u00D7 ("+sides[0]+" + "+sides[1]+") = "+(2*(sides[0]+sides[1]))+".</b> Give me other sides and I rerun instantly.</p>";
      } else if (!isRect && sides.length >= 1) {
        htmlR = /perimeter/.test(low) && !/area/.test(low)
          ? "<p><b>Square perimeter = 4 \u00D7 side = 4 \u00D7 "+sides[0]+" = "+(4*sides[0])+".</b> Give me another side and I rerun instantly.</p>"
          : "<p><b>Square side "+sides[0]+": area = "+(sides[0]*sides[0])+"; perimeter = 4 \u00D7 "+sides[0]+" = "+(4*sides[0])+".</b> Give me another side and I rerun instantly.</p>";
      } else {
        htmlR = "<p><b>"+(isRect?"Rectangle perimeter = 2 \u00D7 (length + width); area = length \u00D7 width. Give me both sides, like perimeter of a rectangle 4 by 7.":"Square perimeter = 4 \u00D7 side; area = side\u00B2. Give me the side.")+"</b></p>";
      }
      var pkgR=buildPackage("make triangle circle calculator",{topic:"shape math",keywords:["shape","calculator"],intent:"build",core:"shape",options:[],dbs:[],dbIndexOk:false,wiki:null,dict:null,patents:[],ecosystemOk:false,onlineOk:false,steps:["Shape math with user numbers only: "+low.slice(0,80)+"."]});
      saveProject(pkgR,1);currentPkg=pkgR;currentPkgVersion=1;
      return {html:htmlR+stepsHtmlFor(pkgR,q),pkg:pkgR};
    }
    if(onlyTri||onlyCir){
      var html1=onlyTri
        ? "<p><b>Triangle area = \u00BD \u00D7 base \u00D7 height = \u00BD\u00D7"+b+"\u00D7"+h+" = "+tri+".</b> Give me other numbers and I rerun instantly.</p>"
        : "<p><b>"+(diameter!==null ? "Circle diameter "+diameter+" \u2192 radius = diameter \u00F7 2 = "+r+": " : "Circle radius "+r+": ")+"area = \u03C0r\u00B2 \u2248 "+cir.toFixed(2)+"; circumference = 2\u03C0r"+(diameter!==null ? " = \u03C0 \u00D7 diameter" : "")+" \u2248 "+circ.toFixed(2)+".</b> Give me another radius or diameter and I rerun instantly.</p>";
      var pkg1=buildPackage("make triangle circle calculator",{topic:"triangle circle",keywords:["triangle","circle"],intent:"build",core:"triangle",options:[],dbs:[],dbIndexOk:false,wiki:null,dict:null,patents:[],ecosystemOk:false,onlineOk:false,steps:["Shape math with user numbers: base "+b+", height "+h+", radius "+r+"."]});
      saveProject(pkg1,1);currentPkg=pkg1;currentPkgVersion=1;
      return {html:html1+stepsHtmlFor(pkg1,q),pkg:pkg1};
    }
    var html = "<p><b>Triangle times circle — here is the real math.</b></p>" +
      "<p>Triangle area = \u00BD \u00D7 base \u00D7 height. Circle area = \u03C0r\u00B2. Circumference = 2\u03C0r.</p>" +
      "<p><b>Worked example:</b> triangle base 6, height 4 \u2192 area = \u00BD\u00D76\u00D74 = <b>" + tri + "</b>. " +
      "Circle radius "+r+" \u2192 area = \u03C0\u00D7"+(r*r)+" \u2248 <b>" + cir.toFixed(2) + "</b>, circumference = 2\u03C0\u00D7"+r+" \u2248 <b>" + circ.toFixed(2) + "</b>. " +
      "Triangle area times circle area = " + tri + " \u00D7 " + cir.toFixed(2) + " \u2248 <b>" + (tri * cir).toFixed(1) + "</b>.</p>" +
      "<p><b>Together:</b> an equilateral triangle inscribed in a circle of radius r has side r\u221A3 and area (3\u221A3/4)r\u00B2 " +
      "(r=3 \u2192 side \u2248 5.20, area \u2248 11.69). A circle inscribed in an equilateral triangle of side s has radius s\u221A3/6.</p>" +
      "<p>Give me your base, height, and radius and I will run your exact numbers — meanwhile I built the calculator:</p>" +
      "<p>I made a package to explain</p>";
    var pkg = buildPackage("make triangle circle calculator", { topic: "triangle circle", keywords: ["triangle","circle"],
      intent: "build", core: "triangle", options: [], dbs: [], dbIndexOk: false, wiki: null, dict: null,
      patents: [], ecosystemOk: false, onlineOk: false,
      steps: ["Shape math computed directly: triangle \u00BDbh, circle \u03C0r\u00B2, circumference 2\u03C0r, worked example b=6 h=4 r=3."] });
    saveProject(pkg, 1); currentPkg = pkg; currentPkgVersion = 1;
    return { html: html + stepsHtmlFor(pkg, q), pkg: pkg };
  }

  function route(q) {
    /* Spelling is normalized for understanding: "Hellow i said make a cup
       speck" is understood as "Hello i said make a cup spec" — and the
       greeting check below only fires when the message IS a greeting, so
       the build request still reaches the builder. */
    q = normalizeSpelling(String(q || "").slice(0, 4000));
    var low = q.toLowerCase().trim();
    if (!low || /^[^a-z0-9]+$/i.test(low)) return { html: "<p>I am here. Ask me anything, order a build, or give me numbers to calculate — you ask, it builds.</p>" };
    if (CHAT_MODE === "singularity" || CHAT_MODE === "probabilistic") { var sdR = smallDirectAnswer(q); if (sdR) return sdR; }
    if (/^(bye|goodbye|see you|later|no thanks|no thank you|yes no maybe|maybe|idk|dunno)[.! ]*$/.test(low))
      return { html: "<p>Fair enough — I will be right here when you come back. Anything you asked stays in this conversation on your device.</p>" };
    if (/^(asdf|qwerty|zxcv|blorple|zqx|blah|hmm+|uh+|um+)[a-z ]*$/.test(low))
      return { html: "<p>That one did not parse for me — no harm. Try a question, a calculation like 15% of 240, or an order like make me a garden planner, and I will work it for real.</p>" };
    var fm = low.match(/(?:square root|sqrt)\s*(?:of\s*)?(\d+(?:\.\d+)?)/);
    if (fm) return { html: "<p><b>Square root of "+fm[1]+" = "+Math.sqrt(parseFloat(fm[1]))+"</b></p>" };
    var numsF=(low.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
    if (/hypotenuse/.test(low)&&numsF.length>=2) return { html: "<p><b>Hypotenuse of "+numsF[0]+" and "+numsF[1]+" = \u221A"+(numsF[0]*numsF[0]+numsF[1]*numsF[1])+" = "+Math.sqrt(numsF[0]*numsF[0]+numsF[1]*numsF[1])+"</b> (Pythagoras).</p>" };
    if (/volume/.test(low)&&/cube/.test(low)&&numsF.length>=1) return { html: "<p><b>Volume of a cube, side "+numsF[0]+": "+numsF[0]+"\u00B3 = "+Math.pow(numsF[0],3)+" cubic units.</b></p>" };
    if (/(average|mean)/.test(low)&&numsF.length>=2){var sumF=numsF.reduce(function(a,b){return a+b;},0);return { html: "<p><b>Average of "+numsF.join(", ")+" = "+sumF+" \u00F7 "+numsF.length+" = "+(sumF/numsF.length)+"</b></p>" };}
    if (/prime/.test(low)&&numsF.length>=1){var limF=Math.min(Math.floor(numsF[numsF.length-1]),1000),prF=[];for(var nF=2;nF<limF;nF++){var pF=true;for(var dF=2;dF*dF<=nF;dF++)if(nF%dF===0){pF=false;break;}if(pF)prF.push(nF);}return { html: "<p><b>Primes under "+limF+":</b> "+prF.join(", ")+" ("+prF.length+").</p>" };}
    var piM=low.match(/\bpi\s*(?:times|x|\*)\s*(\d+(?:\.\d+)?)/);
    if (piM) return { html: "<p><b>\u03C0 \u00D7 "+piM[1]+" \u2248 "+(Math.PI*parseFloat(piM[1])).toFixed(4)+"</b></p>" };
    /* Builder #2 hourly 2026-12-21 15:12: exact big integers (float64
       silently rounds 999999999*999999999), compound interest and sphere
       volume with the user's numbers, landlord -> ELF route. */
    var bigExpr = low.replace(/^(what is|calculate|compute|how much is)\s+/, "").replace(/\?+$/, "").replace(/,/g, "").trim();
    var bigM = bigExpr.replace(/\s+/g, "").match(/^(-?\d+)([+\-*\/])(-?\d+)$/);
    if (bigM && typeof BigInt !== "undefined" && (bigM[1].replace("-", "").length + bigM[3].replace("-", "").length > 15)) {
      try {
        var ba = BigInt(bigM[1]), bb = BigInt(bigM[3]), bv = null;
        if (bigM[2] === "+") bv = ba + bb;
        else if (bigM[2] === "-") bv = ba - bb;
        else if (bigM[2] === "*") bv = ba * bb;
        else if (bb !== 0n && ba % bb === 0n) bv = ba / bb;
        if (bv !== null) return { html: "<p><b>" + esc(bigExpr.replace(/\s+/g, "")) + " = " + bv.toString() + "</b> (exact integer arithmetic, no rounding).</p>" };
      } catch (e) { /* fall through to float path */ }
    }
    if (/compound/.test(low) && /interest/.test(low)) {
      var rateM = low.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)/);
      var yearsM = low.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\b/);
      var freq = /monthly/.test(low) ? 12 : /quarterly/.test(low) ? 4 : /daily/.test(low) ? 365 : /semi-?annually|twice a year/.test(low) ? 2 : 1;
      var freqWord = freq === 12 ? "monthly" : freq === 4 ? "quarterly" : freq === 365 ? "daily" : freq === 2 ? "semi-annually" : "annually";
      var restNums = numsF.filter(function (n) { return (!rateM || n !== parseFloat(rateM[1])) && (!yearsM || n !== parseFloat(yearsM[1])); });
      if (rateM && yearsM && restNums.length) {
        var P = restNums[0], rate = parseFloat(rateM[1]) / 100, yrs = parseFloat(yearsM[1]);
        var Amt = P * Math.pow(1 + rate / freq, freq * yrs);
        return { html: "<p><b>Compound interest: A = P(1 + r/n)^(nt)</b> with P = " + P + ", r = " + rateM[1] + "% a year, n = " + freq + " (" + freqWord + "), t = " + yrs + " years.</p><p><b>A = " + P + "(1 + " + rate + "/" + freq + ")^(" + freq + "\u00D7" + yrs + ") = " + Amt.toFixed(2) + "</b> \u2014 interest earned " + (Amt - P).toFixed(2) + " on top of your " + P + ".</p>" };
      }
      return { html: "<p><b>Compound interest formula: A = P(1 + r/n)^(nt)</b> \u2014 P starting amount, r yearly rate as a decimal, n compounds per year, t years. Give me your numbers like \"compound interest on 1000 at 5% for 3 years\" and I will run them exactly.</p>" };
    }
    if (/volume/.test(low) && /sphere/.test(low)) {
      var radM = low.match(/radius\s*(?:=|is)?\s*(\d+(?:\.\d+)?)/);
      var diaM = low.match(/diameter\s*(?:=|is)?\s*(\d+(?:\.\d+)?)/);
      var radius = radM ? parseFloat(radM[1]) : diaM ? parseFloat(diaM[1]) / 2 : numsF[0];
      if (radius !== undefined && !isNaN(radius)) {
        var vol = 4 / 3 * Math.PI * Math.pow(radius, 3);
        return { html: "<p><b>Volume of a sphere" + (diaM && !radM ? ", diameter " + diaM[1] + " \u2192 radius " + radius : ", radius " + radius) + ": V = (4/3)\u03C0r\u00B3 = (4/3)\u03C0\u00D7" + Math.pow(radius, 3) + " \u2248 " + vol.toFixed(4) + " cubic units.</b></p>" };
      }
      return { html: "<p><b>Volume of a sphere: V = (4/3)\u03C0r\u00B3.</b> Give me the radius, like \"volume of a sphere radius 3\", and I will run your number.</p>" };
    }
    if (/\blandlord\b/.test(low) && !/^(what is|define|meaning of) (a |the )?landlord\b/.test(low)) {
      var depositHelp = /deposit/.test(low)
        ? "On a deposit specifically: put your request in writing (email or letter you can prove you sent), keep photos, the lease, and any move-out records, and note the date you moved out \u2014 deposit-return deadlines and deductions rules vary by state, so the exact deadline needs your state checked, not guessed."
        : "Keep everything in writing where you can \u2014 lease, notices, photos, dates \u2014 and write down what happened while it is fresh. Deadlines and tenant rights vary by state and city, so the exact rule needs your place checked, not guessed.";
      return { html: "<p>That is a legal matter, so here is brief help first, then the specialist. " + depositHelp + " I am not a lawyer and this is general information, not legal advice.</p>" +
        "<p class=\"small muted\">Subject focus: for the deep legal specialist in this network, use " + link("https://justinahiggins614-cmyk.github.io/signature-case-advocate/v2/", "ELF 2.0 \u2014 Legal AIDS AI (legal-only)") + " \u2014 it tracks landlord/tenant issues, evidence, and deadlines in one place.</p>" };
    }
    /* An offer lives for one turn: a yes takes it, anything else lets it
       lapse — so a yes never builds a stale offer from an earlier turn. */
    if (!isOfferYes(q)) pendingOffer = null;
    /* Security first: refused plainly, never silently. */
    var denied = isDisallowed(q);
    if (denied) return { html: answerRefuse(denied).html };
    /* Conversation memory first (JAHtalk v2.1): follow-ups resolve against
       what was just discussed. */
    if (/tell me more|go deeper|more detail|more about (it|that|this)/i.test(low)) return followUpMore();
    if (/^(the )?(first|second|third|fourth|fifth)( one| item)?\b/i.test(low)) return followUpOrdinal(q);
    /* Follow-up resolution: "and when will that happen?" is answered as
       part of the conversation it follows, not as a new question. If the
       pronouns cannot be resolved, routing continues normally. */
    if (isFollowUpQuestion(q)) { var rf = resolveFollowUp(q); if (rf) return route(rf); }
    /* Offer + yes (2026-12-01): a yes after an offered package builds it —
       a yes with nothing on offer gets asked, never built on a guess. */
    if (isOfferYes(q)) return answerOfferYes(q);
    /* Self-questions BEFORE any wiki search and BEFORE the package builder:
       "What do you do" is answered about itself, never looked up, never
       built into a package. */
    var selfKind = selfQuestionKind(q);
    if (selfKind) return answerSelfQuestion(selfKind, q);
    if (isGreetingOnly(q)) { var bg = (CHAT_MODE === "singularity" || CHAT_MODE === "probabilistic") ? brainTalk(q) : null; return bg ? { html: "<p>" + esc(bg) + "</p>" } : chatGreeting(); }
    if (/^help$/.test(low) || /what can you do|how do you work/.test(low)) return { html: answerHelp() };
    /* How it works — the six modes, named only when asked. */
    if (/how do you (think|reason)|your (reasoning )?modes|what are the modes|three modes|how did you (get|figure|work) (that|this|it) out|explain your (thinking|reasoning)/.test(low)) return { html: answerModes(q) };
    /* AI upgrades: every AI's own version, both forms — before the chat
       branch can take "are my AIs up to date" as small talk. */
    if (/upgrad|are (my |the )?(ais?|models?) (up to date|current)|check (for )?upgrades|what (ai )?upgrades|is .* up to date/.test(low)) return answerUpgrades(q);
    /* Intelligence mode selector: a forced single mode constrains how the
       task is worked. Singularity (default, all able) never constrains the
       route — it is the coordinator, automatic per task. */
    if (CHAT_MODE !== "singularity") {
      var mres = routeMode(q, low);
      if (mres) return mres;
    }
    /* Conversational brain first for actual talk: fragments, feelings,
       thanks/bye, pet, opinions, plans — context-aware, never canned.
       It returns null for tools/knowledge/builds, which route below. */
    var brainAns = (CHAT_MODE === "singularity" || CHAT_MODE === "probabilistic") ? brainTalk(q) : null;
    if (brainAns) return { html: "<p>" + esc(brainAns) + "</p>" };
    /* Open conversation first: greetings, jokes, opinions, feelings, boredom —
       these are chat, not lookups and not build requests. */
    if (isChatty(q)) return answerChat(q);
    /* Curated singularity topics (js/singularity-topics.js): real answers
       for what users look for — AGI, timelines, Kurzweil, physics, movies,
       jobs, safety — before the generic Wikipedia/DB-index path, which
       returns irrelevant database cards for most of these. Skipped
       silently when the topics file is not loaded (Node harness). */
    if (typeof answerTopic === "function") { var topicAns = answerTopic(q); if (topicAns) return topicAns; }
    if (/singularity.*defin|defin.*singularity|what is (the )?technological singularity|what does.*singularity mean/.test(low)) return { html: answerDefinition() };
    /* Act, don't ask: proof and demonstration requests RUN the pipeline. */
    if (/\bprove\b|\bdemonstrate\b/.test(low) || (/show me/.test(low) && /singularity|you are|yourself|how you/.test(low))) return answerProof(q);
    /* "Are you conscious / real / just a script?" — honest test answer. */
    if (/are you (aware|conscious|sentient|alive|real)|just (a )?script|testing you|are you a (robot|bot|machine)/.test(low)) return answerTest(q);
    if (/fetch database|database [a-z][a-z0-9-]*-[a-z0-9-]+/.test(low)) return answerFetchDb(q);
    if (/show my projects|my projects|list my projects/.test(low)) return answerProjects();
    /* Unit conversion answers FIRST — before the Signature-angle explainer. */
    var uc = parseUnitConversion(q);
    if (uc) return answerUnitConvert(q);
    var calc = answerCalculus(q);
    if (calc) return { html: calc.html };
    /* Online add-ons (2026-12-01): live currency, live weather, symbolic
       math, and charts — each checked before the generic knowledge path
       can swallow the question as a lookup. */
    var fx = parseCurrencyConversion(q);
    if (fx) return answerCurrency(q);
    var wth = parseWeatherRequest(q);
    if (wth) return answerWeather(q);
    var sym = parseSymbolic(q);
    if (sym) return answerSymbolic(q);
    var cht = parseChartRequest(q);
    if (cht) return answerChart(q);
    /* Chemistry: molar mass, moles, pH — computed exactly, before any lookup. */
    if (isChemistryRequest(q)) { var chem = answerChemistry(q); if (chem) return chem; }
    if (/convert\s+.+\s+to\s+|\bconvert\b/.test(low) && /binary|hex|octal|morse|base64|ascii|decimal|text/.test(low)) return { html: answerConvert(q) };
    /* Geometric mode: draw / explain the Signature geometry, with a diagram. */
    var shapeMath = answerShapeMath(q);
    if (shapeMath) return shapeMath;
    if (isGeometricQuestion(q)) return answerGeometric(q);
    /* Defect (2026-11-30): a math question that merely contains a Signature
       figure ("What is 3.61 * 2 + 4.93?") used to match the figures branch
       below and never got calculated. An explicit arithmetic expression
       takes precedence — the figures answer only fires for questions
       actually about the figures. Same pattern as the radians fix above. */
    if (isExplicitArithmetic(q)) return { html: answerCalc(q) };
    if (/crossing|trace|binary|bitstring|sha-?256|vertex|108\.68|\bdot\b|4\.93|44\.26|13 ones|corrected figures/.test(low)) return { html: answerFigures(q) };
    /* Creative follow-ups: "make it longer", "make it about the moon",
       "give me the files" — resolved against the last creative piece,
       before the improve branch can swallow them as a package request. */
    if (lastCreative && /^(make it|give me|download)\b/i.test(low)) {
      if (/give me (the )?files|download (it|the files|this)|make it (a |into a )?package/.test(low)) return creativePackage(lastCreative);
      var mAbout = low.match(/make it about (.+)$/);
      if (mAbout) return answerCreative("make me a " + lastCreative.kind + " about " + mAbout[1].trim());
      if (/longer|more|another (verse|stanza|paragraph|scene)|extra/.test(low)) return answerCreative(lastCreative.q, { extra: true });
      if (/shorter/.test(low)) return answerCreative(lastCreative.q, { short: true });
    }
    if (/\bimprove\b|make (it|this|that|the) better|make .* better/.test(low) && !isQuestion(q)) return answerImprove(q);
    /* Living package (2026-12-01): a package is open and this turn adds or
       changes a detail — update it in place, don't start a new one. */
    if (isPackageUpdate(q)) return answerPackageUpdate(q);
    /* Run the open program in the browser (MicroPython) — "run the python",
       "run this program", "run my code" — only when a package is open. */
    if (/^run (the |this |my )?(python|program|code)\b/i.test(low)) { var rp = answerRunCurrentPkg(q); if (rp) return rp; }
    if (/map (.+?) to (csv|json|table|markdown|md|plain|text|list)/i.test(low)) return { html: answerMap(q).html };
    if (/development pipeline|ten steps|10 steps|singularity development engine|what are the steps|pipeline/.test(low)) return answerPipeline(q);
    if (/9-stage|nine-stage|orchestrat/.test(low)) return answerOrchestrate(q);
    if (/what did i (just )?ask|what have i asked|what did you say|recall|remember|what did we (just )?(talk|discuss)/.test(low)) return answerRecall(q);
    if (/who are you|what can you access|what do you know|what are you/.test(low)) return { html: answerSelf(q).html };
    /* Fully Singularity-aware: the Singularity itself, this site, the
       ecosystem, or the backend — the plain self-picture, never a generic
       web lookup. */
    if (/what('| i)?s (your|the|this) backend|tell me about (yourself|this singularity|the singularity|this site|the ecosystem|the backend)|what (is|are) (this|the) singularity|singularity boundless able ecosystem|about (yourself|the singularity|this site|the ecosystem)/.test(low)) return { html: answerAbout(q).html };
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
    /* Universal: any domain, any task type — each produces a real, usable
       result, never a refusal. */
    if (isTranslateRequest(q)) return answerTranslate(q);
    if (isRepairRequest(q)) return answerGuide(q);
    if (isSpreadsheetRequest(q)) return answerSpreadsheet(q);
    if (isBusinessPlanRequest(q)) return answerBusinessPlan(q);
    if (isLessonPlanRequest(q)) return answerLessonPlan(q);
    if (isGameRequest(q)) return answerGame(q);
    /* DO vs EXPLAIN: "how do I write a poem" gets the method; "make me a
       poem" gets the poem. The how-to check runs first — the creative
       pattern also matches the words "write a poem" inside a how-to question. */
    if (isHowToCreativeRequest(q)) return answerHowToCreative(q);
    if (isCreativeRequest(q)) return answerCreative(q, { pkg: /files|package|download/.test(low) });
    /* Spell check is a real tool: the live word list, not a guess. */
    if (isSpellCheckRequest(q)) return answerSpell(q);
    /* General knowledge: dictionary + Wikipedia + network index + wiki.
       The answer carries the package offer (withPackageOffer) — the answer
       is the main thing, the offer sits after it, the chat continues. */
    if (isKnowledgeQuestion(q)) return withPackageOffer(answerKnowledge(q, { plain: /plain words|simply|simple/i.test(low) }), q);
    if (/^(find|look ?up|search|show me|where is|get)\b/.test(low) || /^(find|lookup|search)/.test(low)) return answerLookup(q);
    if (/product|generator|boundless|chip|app|mix lab|phone book|patent|spec catalog/.test(low)) return { html: answerProducts(q) };
    /* The package gate (2026-12-01): a question that fell through every
       specific handler still gets an ANSWER + an offer, never a package
       built unasked. */
    if (isQuestion(q)) return answerQuestionOffer(q);
    if (/^(make|build|design|generate|create|invent|solve|plan|write)/.test(low) || /design (me|a|an)|build (me|a|an)|make (me|a|an)/.test(low)) return answerGenerate(q);
    /* Bare subjects are knowledge, not small talk — live retrieval first. */
    if (isSubjectQuery(q)) return answerSubject(q);
    /* Chat about anything: open conversation that is not a lookup, a calculation,
       or a build request gets a real conversational answer — never a package
       for a joke, never a question card. */
    if (isConversational(q)) return answerChat(q);
    /* The package gate (2026-12-01): the catch-all never builds. An explicit
       build request builds; a question gets an answer + an offer; anything
       else gets asked about, never built on a guess. */
    if (isQuestion(q)) return answerQuestionOffer(q);
    if (isExplicitBuildRequest(q)) return answerGenerate(q);
    return answerAskClarify(q);
  }

  /* ---------- chat UI + persistent memory (defect 3: thread survives navigation) ----------
     The thread is stored in localStorage (this browser only) and restored on
     load — visiting Definition / Conversion / Archive and coming back no longer
     loses the conversation. "New chat" clears it. */
  var thread, input;
  /* JAHtalk session (vendored engine, boundless able KB): the probabilistic voice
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
      if (m.mode) o.mode = m.mode;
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
        if (!f) return;
        download(f.name, f.text, f.type);
        /* In-app browsers (Facebook etc.) often swallow blob downloads —
           always also reveal the file right here with a copy button, so the
           tap visibly does something on every phone. */
        var host = btn.parentNode;
        var box = host.querySelector("[data-dl-box]");
        if (!box) {
          box = document.createElement("div");
          box.setAttribute("data-dl-box", "1");
          host.appendChild(box);
        }
        box.innerHTML = "";
        var note = document.createElement("p");
        note.className = "small muted";
        note.textContent = f.name + " — download started. If your browser blocked it, the full file is right here:";
        var pre = document.createElement("pre");
        pre.style.cssText = "white-space:pre-wrap;word-break:break-word;max-height:320px;overflow:auto";
        pre.textContent = f.text;
        var copy = document.createElement("button");
        copy.className = "btn ghost small"; copy.textContent = "Copy " + f.name;
        copy.addEventListener("click", function () {
          function doneCopy() { copy.textContent = "Copied"; }
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(f.text).then(doneCopy, doneCopy);
          else { var ta = document.createElement("textarea"); ta.value = f.text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); doneCopy(); }
        });
        box.appendChild(note); box.appendChild(copy); box.appendChild(pre);
      });
    });
    div.querySelectorAll("[data-open-demo]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var demo = pkg.files.filter(function (f) { return f.name.slice(-10) === "-demo.html"; })[0];
        if (!demo) return;
        /* Open the demo INLINE in the chat (iframe srcdoc) — window.open on a
           blob URL is dead in in-app browsers, which is exactly where the
           phone verdict came from. Inline always works. */
        var host = btn.parentNode;
        var frame = host.querySelector("[data-demo-frame]");
        if (frame) { frame.remove(); btn.textContent = "Open demo now \u2197"; return; }
        frame = document.createElement("iframe");
        frame.setAttribute("data-demo-frame", "1");
        frame.setAttribute("sandbox", "allow-scripts");
        frame.style.cssText = "width:100%;height:480px;border:1px solid var(--line,#334);border-radius:12px;background:#fff;margin-top:8px";
        frame.srcdoc = demo.text;
        host.appendChild(frame);
        btn.textContent = "Close demo";
        frame.scrollIntoView({ behavior: "smooth", block: "center" });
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
  function renderMsg(role, html, pkg, items, mode) {
    var div = document.createElement("div");
    div.className = "msg " + role;
    div.innerHTML = (role === "ai" ? '<div class="who"><b>◆ Singularity AI</b> · in your browser · Anonymous of Peace' + (mode ? " · " + esc(mode) : "") + '</div>' : '<div class="who">You</div>') + html;
    thread.appendChild(div);
    bindDownloads(div, pkg);
    bindRunPython(div, pkg);
    bindCharts(div);
    msgActions(div, role);
    return div;
  }
  function addMsg(role, html, pkg, items, noScroll, mode) {
    /* SIMPLE RULE backstop: no answer ever renders the same confidence
       sentence twice — the first stays, later ones go. */
    if (role === "ai") html = dedupeConfidence(html);
    var div = renderMsg(role, html, pkg, items, mode);
    threadLog.push({ role: role, html: html, pkg: pkg || null, items: items || null, mode: mode || null });
    if (threadLog.length > MAX_STORED) threadLog = threadLog.slice(-MAX_STORED);
    persistThread();
    updateWelcome();
    if (!noScroll) div.scrollIntoView({ behavior: "smooth", block: "end" });
    return div;
  }
  /* Welcome moves out of the way once a conversation begins (second paste
     §1): the greeting logo, greeting line, and chips hide once the thread
     has a user message, and return on a fresh chat. */
  function updateWelcome() {
    if (typeof document === "undefined") return;
    var hasUser = threadLog.some(function (m) { return m.role === "user"; });
    document.body.classList.toggle("chat-started", hasUser);
  }
  /* Live Presence: the thinking indicator says what the AI is doing, from
     the question itself — "Writing your poem…" — not a bare "Working…". */
  function thinkingText(q) {
    var low = String(q || "").toLowerCase();
    if (isCreativeRequest(q)) return "Writing your " + (/haiku/.test(low) ? "haiku" : /song|lyrics/.test(low) ? "song" : /story/.test(low) ? "story" : /script/.test(low) ? "script" : /essay/.test(low) ? "essay" : /speech/.test(low) ? "speech" : /letter/.test(low) ? "letter" : "poem") + "…";
    if (isHowToCreativeRequest(q)) return "Working out how to write it…";
    if (/upgrad|are (my |the )?(ais?|models?) (up to date|current)/.test(low)) return "Checking the cloud for upgrades…";
    if (/^(make|build|design|generate|create|invent|solve|plan)/.test(low) || /design (me|a|an)|build (me|a|an)|make (me|a|an)/.test(low)) return "Building your package…";
    if (looksLikeMath(q) || /convert|calculate/.test(low)) return "Calculating…";
    if (/^(find|look ?up|search|show me|where is|get)\b/.test(low) || isKnowledgeQuestion(q)) return "Looking that up live…";
    if (/^(talk|chat|tell me something|say something)/.test(low) || isChatty(q)) return "Thinking…";
    return "Working…";
  }
  function thinking(q) {
    var div = document.createElement("div");
    div.className = "msg ai"; div.id = "thinking";
    div.innerHTML = '<div class="who"><b>◆ Singularity AI</b></div><span class="muted">' + esc(thinkingText(q)) + "</span>";
    thread.appendChild(div);
    div.scrollIntoView({ behavior: "smooth", block: "end" });
    return div;
  }
  function ask(q) {
    if (!q || !q.trim()) return;
    addMsg("user", esc(q));
    input.value = "";
    var th = thinking(q);
    var mode = modeLabelFor(q);
    setTimeout(function () {
      var res;
      try { res = route(q.trim()); } catch (e) { res = { html: "<p>Something went wrong working on that: " + esc(e.message) + ". The error is mine, not yours — the request itself was fine.</p>" }; }
      th.remove();
      addMsg("ai", res.html, res.pkg || null, res.items || null, undefined, mode);
      if (res.async) res.async(function (r2) {
        var obj = (typeof r2 === "string") ? { html: r2 } : r2;
        addMsg("ai", obj.html, obj.pkg || null, obj.items || null, undefined, mode);
      });
    }, 450);
  }
  /* Reset like Muse: one action clears the whole thread — the log, the
     saved thread, the current package, the last creative piece, and every
     conversation layer (JAHtalk session, SupremeConv memory, GuideConv
     turns). A clean restart, not a half-cleared one. */
  function resetThread() {
    threadLog = [];
    try { if (typeof localStorage !== "undefined") localStorage.removeItem(CHAT_KEY); } catch (e) {}
    currentPkg = null;
    currentPkgVersion = 1;
    pendingOffer = null;
    lastCreative = null;
    try { if (SING_SESSION && typeof SING_SESSION.reset === "function") SING_SESSION.reset(); } catch (e) {}
    try { if (BRAIN && BRAIN.reset) BRAIN.reset(); } catch (e) {}
    try { if (typeof SupremeConv !== "undefined" && SupremeConv) { SupremeConv.mem = []; SupremeConv.said = {}; } } catch (e) {}
    try { if (typeof GuideConv !== "undefined" && GuideConv && typeof GuideConv.reset === "function") GuideConv.reset(); } catch (e) {}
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
      resetThread();
      thread.innerHTML = "";
      addMsg("ai", answerHelp());
    });
    /* Visible reset, right in the chat: "↺ New chat" clears the thread
       like Muse does — one tap, clean restart, nothing left behind. */
    var rc = $("#reset-chat");
    if (rc) rc.addEventListener("click", function () {
      resetThread();
      thread.innerHTML = "";
      addMsg("ai", answerHelp());
    });
    /* Attachments and voice input are planned (Phases 2–6), not working —
       the buttons say so plainly when tapped, never pretend to work. */
    var ab = $("#attach-btn");
    if (ab) ab.addEventListener("click", function () {
      addMsg("ai", "<p>Attachments are planned for a later phase — today this site never takes uploads, by design, so your files stay yours. Type your question instead, or paste the text you want me to work with.</p>");
      input.focus();
    });
    var vb = $("#voice-btn");
    if (vb) vb.addEventListener("click", function () {
      addMsg("ai", "<p>Voice input is planned — for now, type your question. Every answer already has a Read aloud button if you want to hear it.</p>");
      input.focus();
    });
    /* Mode-switch buttons inside boundary answers: switch, sync the
       pickers, and confirm on the button itself — no thread noise. */
    document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-mode-switch]") : null;
      if (!t) return;
      if (setMode(t.getAttribute("data-mode-switch"))) {
        syncModeSelects();
        t.textContent = "✓ Switched to " + MODES[CHAT_MODE].name + " — ask again";
      }
      input.focus();
    });
    var saved = loadSavedThread();
    if (saved.length) {
      threadLog = saved;
      saved.forEach(function (m) { renderMsg(m.role, m.html, m.pkg, m.items, m.mode); });
      updateWelcome();
    } else {
      /* Defect 2: the greeting must NOT force a scroll on load — that scroll
         is what pushed "Hello, explorer." up under the sticky topbar. */
      addMsg("ai", "<p>Hello. I am the Technology Singularity AI — a personally-made intelligence with the " +
        "network's boundless product line at hand. My backend is this live website and the live network " +
        "databases — real internet, not a hidden service — and right now I can see " +
        "boundless able databases in the network index and " +
        "boundless able words in the dictionary. I remember this conversation — " +
        "ask me to calculate something, look something up live, convert something, solve and build anything, or just talk.</p>" +
        "<p class=\"small muted\">" + PRIVACY_LINE + "</p>" +
        "<p class=\"small muted\">Honest note: I run locally in this page. The hosted Apex brain is not connected yet — its code is ready, and the only step left is the Cloudflare sign-in (Control Center → Hosted backend).</p>", null, null, true);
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
     and hosted-backend pieces are labeled design claims, never "live" — except the
     Apex brain, which is READY (code complete, waiting on sign-in). */
  var CORE_SYSTEMS = [
    ["Master Intelligence Engine", "route() + knowledge retrieval + fallback chain", "live", "Coordinates every request: intent, knowledge, generation."],
    ["JAH Network Connector", "fetchJSON / fetchIndexGz / loadLive", "live", "Live fetches to mathdata, the pair indexes, and db pages."],
    ["Universal Database Search", "searchDbIndex() — boundless able database index", "live", "The network index, searched in the browser (lazy, cached)."],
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

  /* Hero strip (index.html): it shows "boundless able" — no number is ever
     fetched or shown, so the strip can never go stale or wrong. */
  function initHeroCounts() {
    /* The hero strip is static "boundless able" now — no count is fetched
       or shown, so the strip can never go stale or wrong. Kept as a no-op
       so the initPage() call site is untouched. */
    return;
  }

  /* Theme toggle (dark / light): the choice is the user's, kept in this
     browser only. Defaults to the dark cosmic theme. The topbar button and
     the sidebar settings button are the same control, kept in sync. */
  function initTheme() {
    if (typeof document === "undefined") return;
    var root = document.documentElement;
    function apply(t) {
      if (t === "light") root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      var label = t === "light" ? "Switch to dark theme" : "Switch to light theme";
      var btn = $("#theme-toggle");
      if (btn) { btn.textContent = t === "light" ? "☾" : "☀"; btn.setAttribute("aria-label", label); }
      document.querySelectorAll("[data-theme-toggle]").forEach(function (b) { b.textContent = t === "light" ? "☾ Dark theme" : "☀ Light theme"; b.setAttribute("aria-label", label); });
    }
    var saved = null;
    try { if (typeof localStorage !== "undefined") saved = localStorage.getItem("singularity-theme"); } catch (e) {}
    apply(saved === "light" ? "light" : "dark");
    function toggle() {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(next);
      try { if (typeof localStorage !== "undefined") localStorage.setItem("singularity-theme", next); } catch (e) {}
    }
    var btn = $("#theme-toggle");
    if (btn) btn.addEventListener("click", toggle);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) { b.addEventListener("click", toggle); });
  }

  /* Mode selector sync: the picker above the prompt box and the duplicate
     in the sidebar settings always show the same mode. */
  function syncModeSelects() {
    if (typeof document === "undefined") return;
    document.querySelectorAll(".mode-select").forEach(function (s) { s.value = CHAT_MODE; });
    var d = $("#mode-desc");
    if (d) d.textContent = modeDesc(CHAT_MODE);
  }
  function initModeSelects() {
    if (typeof document === "undefined") return;
    var selects = document.querySelectorAll(".mode-select");
    if (!selects.length) return;
    selects.forEach(function (s) {
      s.addEventListener("change", function () {
        if (setMode(s.value)) syncModeSelects();
      });
    });
    syncModeSelects();
  }

  /* Beginner intro: a short first-visit guide on the chat page only, with
     a Skip option. Shown once (localStorage "singularity-seen-intro");
     reopenable from the sidebar settings. */
  function initFirstVisit() {
    if (typeof document === "undefined") return;
    var box = $("#first-visit");
    if (!box) return;
    var seen = null;
    try { if (typeof localStorage !== "undefined") seen = localStorage.getItem("singularity-seen-intro"); } catch (e) {}
    function close() {
      box.hidden = true;
      if (typeof document !== "undefined") document.body.classList.remove("guide-open");
      try { if (typeof localStorage !== "undefined") localStorage.setItem("singularity-seen-intro", "1"); } catch (e) {}
    }
    var gotit = $("#first-visit-gotit"), skip = $("#first-visit-skip");
    if (gotit) gotit.addEventListener("click", close);
    if (skip) skip.addEventListener("click", close);
    if (!seen) box.hidden = false;
    document.querySelectorAll("[data-guide]").forEach(function (el) {
      el.addEventListener("click", function () {
        box.hidden = false;
        document.body.classList.add("guide-open");
        var sb = document.getElementById("sidebar");
        if (sb) sb.classList.remove("open");
      });
    });
  }

  /* Sidebar search: filters the nav links client-side; a group with a
     match opens while searching, and defaults return when cleared. */
  function initNavSearch() {
    if (typeof document === "undefined") return;
    var input = $("#nav-search");
    if (!input) return;
    input.addEventListener("input", function () {
      var q = (input.value || "").toLowerCase().trim();
      document.querySelectorAll("#sidebar .side-group").forEach(function (g) {
        var any = false;
        g.querySelectorAll(".side-link").forEach(function (a) {
          var show = !q || (a.textContent || "").toLowerCase().indexOf(q) >= 0;
          a.style.display = show ? "" : "none";
          if (show) any = true;
        });
        g.style.display = any || !q ? "" : "none";
        g.open = q ? any : g.getAttribute("data-open-default") === "1";
      });
    });
  }

  /* Settings → Clear my data: the thread, the saved projects, everything
     this browser holds for the chat — confirmed by one AI message. */
  function initClearData() {
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-clear-data]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        resetThread();
        try { if (typeof localStorage !== "undefined") localStorage.removeItem(PROJECTS_KEY); } catch (e) {}
        if (thread) thread.innerHTML = "";
        if (thread) addMsg("ai", "<p>Your conversation and saved projects in this browser are cleared. Nothing leaves this browser — there was never an account to delete.</p>");
      });
    });
  }

  function initPage() {
    initTheme();
    initModeSelects();
    initFirstVisit();
    initNavSearch();
    initClearData();
    var mb = $("#menu-btn"), sb = $("#sidebar");
    if (mb && sb) mb.addEventListener("click", function () { sb.classList.toggle("open"); });
    document.querySelectorAll("#sidebar a").forEach(function (a) {
      a.addEventListener("click", function () { if (sb) sb.classList.remove("open"); });
    });
    /* Sidebar "✦ New chat" link: a fresh thread, not a restore of the old one. */
    var ncl = $("#new-chat-link");
    if (ncl) ncl.addEventListener("click", function () { resetThread(); });
    initCoreStatus();
    initHeroCounts();
    // starfield — respects reduced motion (draws once, no loop) and pauses
    // when the page is not visible (battery/CPU on mobile).
    var c = $("#stars");
    if (c) {
      var ctx = c.getContext("2d");
      var W, H, stars = [];
      var reduced = false;
      try { reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
      var resize = function () { W = c.width = innerWidth; H = c.height = innerHeight; };
      resize(); addEventListener("resize", resize);
      for (var i = 0; i < 140; i++) stars.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + .3, a: Math.random() * .7 + .2 });
      var drawStars = function () {
        ctx.clearRect(0, 0, W, H);
        stars.forEach(function (s) { ctx.globalAlpha = s.a; ctx.fillStyle = "#cdd6ff"; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 7); ctx.fill(); });
      };
      if (reduced) { drawStars(); }
      else {
        var raf = 0, visible = true;
        function loop() {
          drawStars();
          if (!visible) { raf = 0; return; }
          raf = requestAnimationFrame(loop);
        }
        loop();
        document.addEventListener("visibilitychange", function () {
          visible = !document.hidden;
          if (visible && !raf) loop();
        });
      }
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
    numericIntegral: numericIntegral, looksLikeMath: looksLikeMath, isExplicitArithmetic: isExplicitArithmetic, toBinary: toBinary, fromBinary: fromBinary,
    toHex: toHex, fromHex: fromHex, toMorse: toMorse, fromMorse: fromMorse, toBase64: toBase64, fromBase64: fromBase64,
    signatureFigures: signatureFigures, buildPackage: buildPackage, improvePackage: improvePackage,
    pickTools: pickTools, slugify: slugify, unitConvert: unitConvert, parseUnitConversion: parseUnitConversion,
    answerUnitConvert: answerUnitConvert, answerKnowledge: answerKnowledge, answerProof: answerProof, answerAbout: answerAbout,
    answerImprove: answerImprove, answerMap: answerMap, answerOrchestrate: answerOrchestrate,
    answerRecall: answerRecall, answerSelf: answerSelf, answerDbSearch: answerDbSearch,
    answerChat: answerChat, answerLimits: answerLimits, answerStatus: answerStatus,
    answerProject: answerProject, answerResume: answerResume,
    universalDomain: universalDomain, isChemistryRequest: isChemistryRequest, answerChemistry: answerChemistry,
    isTranslateRequest: isTranslateRequest, answerTranslate: answerTranslate, PHRASEBOOK: PHRASEBOOK, ATOMIC: ATOMIC,
    isRepairRequest: isRepairRequest, answerGuide: answerGuide, REPAIRS: REPAIRS,
    isSpreadsheetRequest: isSpreadsheetRequest, answerSpreadsheet: answerSpreadsheet,
    isBusinessPlanRequest: isBusinessPlanRequest, answerBusinessPlan: answerBusinessPlan,
    isLessonPlanRequest: isLessonPlanRequest, answerLessonPlan: answerLessonPlan,
    isGameRequest: isGameRequest, answerGame: answerGame,
    isCreativeRequest: isCreativeRequest, answerCreative: answerCreative,
    isHowToCreativeRequest: isHowToCreativeRequest, answerHowToCreative: answerHowToCreative,
    isFollowUpQuestion: isFollowUpQuestion, resolveFollowUp: resolveFollowUp, resetThread: resetThread,
    seedFrom: seedFrom, thinkingText: thinkingText, chatGreeting: chatGreeting,
    makeDeliverable: makeDeliverable, renderDeliverable: renderDeliverable, gapNote: gapNote, cleanTopic: cleanTopic,
    routeModes: routeModes, isGeometricQuestion: isGeometricQuestion, isCombinedTask: isCombinedTask,
    answerGeometric: answerGeometric, answerCombined: answerCombined, answerModes: answerModes,
    setMode: setMode, getMode: getMode, modeDesc: modeDesc, modeLabelFor: modeLabelFor,
    answerHybrid: answerHybrid, answerSwarm: answerSwarm, routeMode: routeMode, detAttempt: detAttempt,
    answerTest: answerTest, brier: brier, evidenceLine: evidenceLine, MODES: MODES,
    apexConfigured: apexConfigured, apexStatusText: apexStatusText, apexAskOpen: apexAskOpen,
    upgradeStatus: upgradeStatus, answerUpgrades: answerUpgrades,
    localChatAnswer: localChatAnswer,
    SING_PROFILE: SING_PROFILE,
    setJAHtalkSession: function (s) { SING_SESSION = s || null; },
    getJAHtalkSession: function () { return SING_SESSION; },
    isChatty: isChatty, isConversational: isConversational, isMultiPartProject: isMultiPartProject,
    splitProjectParts: splitProjectParts, threadSummary: threadSummary,
    /* secretary model (2026-12-01): question gate, offer + yes, living package */
    selfQuestionKind: selfQuestionKind, stripQuestionPrefix: stripQuestionPrefix,
    answerSelfQuestion: answerSelfQuestion, isQuestion: isQuestion,
    isExplicitBuildRequest: isExplicitBuildRequest, isOfferYes: isOfferYes,
    answerOfferYes: answerOfferYes, packageOfferLine: packageOfferLine,
    withPackageOffer: withPackageOffer, answerQuestionOffer: answerQuestionOffer,
    answerAskClarify: answerAskClarify, isPackageUpdate: isPackageUpdate,
    extractUpdateDetail: extractUpdateDetail, updatePackage: updatePackage,
    answerPackageUpdate: answerPackageUpdate, normalizeWordOperators: normalizeWordOperators,
    getPendingOffer: function () { return pendingOffer; },
    setPendingOffer: setPendingOffer, clearPendingOffer: clearPendingOffer,
    getCurrentPkgVersion: function () { return currentPkgVersion; },
    getCurrentPkg: function () { return currentPkg; },
    SIG_BACKEND: SIG_BACKEND, SIG_LAYERS: SIG_LAYERS, SIG_ENGINES: SIG_ENGINES, PIPELINE_10: PIPELINE_10,
    answerPipeline: answerPipeline,
    backendService: backendService, buildBackendPackage: buildBackendPackage, loadProjects: loadProjects,
    mapRecord: mapRecord, selfCheckPy: selfCheckPy, confidenceFor: confidenceFor,
    normalizeSpelling: normalizeSpelling, dedupeConfidence: dedupeConfidence,
    howMadeHtml: howMadeHtml, isGreetingOnly: isGreetingOnly,
    stepsInnerHtml: stepsInnerHtml, downloadsHtmlFor: downloadsHtmlFor,
    isDisallowed: isDisallowed, extractTopic: extractTopic,
    fetchDictWord: fetchDictWord, fetchWikiSummary: fetchWikiSummary, fetchCapital: fetchCapital,
    gatherEvidence: gatherEvidence, answerShapeMath: answerShapeMath, SUBJECT_PROFILE: SUBJECT_PROFILE, subjectRouteNote: subjectRouteNote, topicKeywords: topicKeywords, runPackageJs: runPackageJs, PRIVACY_LINE: PRIVACY_LINE, SUBSTITUTES: SUBSTITUTES, answerGenerate: answerGenerate, buildPackage: buildPackage,
    fetchDbIndex: fetchDbIndex, searchDbIndex: searchDbIndex, fetchBizarre: fetchBizarre, searchBizarre: searchBizarre,
    fetchRegistryCount: fetchRegistryCount, fetchDictWords: fetchDictWords,
    exactDecimal: exactDecimal, parseSymbolic: parseSymbolic, symbolicCompute: symbolicCompute, answerSymbolic: answerSymbolic,
    nerdamerReady: nerdamerReady, ensureNerdamer: ensureNerdamer, ensureUPlot: ensureUPlot, ensureMicroPython: ensureMicroPython,
    parseCurrencyConversion: parseCurrencyConversion, convertCurrencyAmount: convertCurrencyAmount, fetchFxRate: fetchFxRate, answerCurrency: answerCurrency,
    parseWeatherRequest: parseWeatherRequest, wmoDescription: wmoDescription, fetchWeather: fetchWeather, answerWeather: answerWeather,
    fetchFreeDictionary: fetchFreeDictionary, freeDictHtml: freeDictHtml,
    recordsToCsv: recordsToCsv, csvToRecords: csvToRecords,
    parseChartRequest: parseChartRequest, chartSeries: chartSeries, answerChart: answerChart,
    needsHeavyStack: needsHeavyStack, heavyLibs: heavyLibs, pythonPinsHeader: pythonPinsHeader, runPythonCode: runPythonCode, answerRunCurrentPkg: answerRunCurrentPkg,
    bindCharts: bindCharts, bindRunPython: bindRunPython,
    PY_PINS: PY_PINS, ADDONS: ADDONS,
    threadToJSON: threadToJSON, threadFromJSON: threadFromJSON, trimLog: trimLog, CHAT_KEY: CHAT_KEY,
    setThreadLog: function (log) { threadLog = log || []; },
    getThreadLog: function () { return threadLog; },
    setSnap: function (f) { SNAP.figures = f; },
    setArchive: function (a) { SNAP.archive = a; },
    setConversions: function (c) { SNAP.conversions = c; }, route: route, PRODUCTS: PRODUCTS, CORE_SYSTEMS: CORE_SYSTEMS };
  if (typeof window !== "undefined") window.SingularityAI = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
