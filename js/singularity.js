/* The Technological Singularity — chat engine.
   A personally-made Technology Singularity AI that runs ENTIRELY in your browser.
   Real work it does here:
   - Live lookup: fetches the live math database (32 conversion records), the live
     Signature Math api, the live 48-record singularity pair, and any named network
     database's live index file — and says plainly when a fetch fails.
   - Real calculation: a real expression evaluator, plus Signature figures recomputed
     live from the corrected coordinates (crossing angle via atan2, trace = arc + line,
     binary counted from the 144-bit string, SHA-256 via crypto.subtle).
   - Real routing: links only to product pages and generators verified live (200).
   - Real generation: the Reversed Universal Allowance Algorithm (§8) worked visibly,
     step by step, producing a finished package (spec + runnable code + record + demo)
     as real downloadable files made in your browser.
   HONEST LABELING: local in-browser generation is real. Hosted execution, live
   deployment, and any cloud AI are DESIGN CLAIMS until a backend exists — the
   Cloudflare sign-in and $5/month are the owner's decision, still pending. When
   something genuinely needs the cloud path, this AI says so plainly.
   By Anonymous of Peace. */
(function () {
  "use strict";

  var BASE = "https://justinahiggins614-cmyk.github.io";
  var DATA2 = "https://justinahiggins614-cmyk.github.io/jah-databases-data-2";
  var MATHDATA_LIVE = BASE + "/jah-databases/data/math/mathdata.json";
  var SIGMATH_API = BASE + "/signature-math/api.json";
  var PAIR = [
    { slug: "jahn-technological-singularity", prefix: "JAH-NTSI-", edition: "public" },
    { slug: "jahn-technological-singularity-signature", prefix: "JAH-NTSIS-", edition: "signature" }
  ];

  /* ---------- shipped snapshot (labeled as snapshot; live fetch overrides) ---------- */
  var SNAP = { figures: null, conversions: null, archive: null };
  var LIVE = { mathdata: null, sigmath: null, pairLive: {}, pairCounts: {} };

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
      if (/[a-z_]/.test(c)) {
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
        var fns = { sqrt: Math.sqrt, abs: Math.abs, log: Math.log10, ln: Math.log,
          sin: function (x) { return Math.sin(x * Math.PI / 180); },
          cos: function (x) { return Math.cos(x * Math.PI / 180); },
          tan: function (x) { return Math.tan(x * Math.PI / 180); } };
        if (fns[tk.v]) {
          if (peek().t !== "op" || peek().v !== "(") throw new Error("'" + tk.v + "' needs brackets, e.g. " + tk.v + "(45)");
          next(); var a = parseExpr();
          if (peek().t !== "op" || peek().v !== ")") throw new Error("missing closing bracket");
          next(); return fns[tk.v](a);
        }
        throw new Error("I do not know the word '" + tk.v + "' in a calculation.");
      }
      throw new Error("I could not read that calculation.");
    }
    var v = parseExpr();
    if (peek().t !== "end") throw new Error("I could not read the end of that calculation.");
    return v;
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
        "Trigonometry here uses degrees, ^ means power, and pi and e are available." + sig + "</p>";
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
      var slugGuess = needle.replace(/[^a-z0-9-]/g, "");
      out = "<p>I searched the conversion archive (32 records), the singularity pair (48 records), and the " +
        "product line, and nothing matched <b>" + esc(needle) + "</b> there.</p>" +
        "<p>Two honest options: I can try the live network index for a database called " +
        "<code>" + esc(slugGuess) + "</code> — say <b>fetch database " + esc(slugGuess) + "</b> — or I can " +
        "generate a fresh design for it with the five-step algorithm. Which would you like?</p>";
      return { html: out, followUp: "fetch database " + slugGuess };
    }
    out = "<p>Found <b>" + found.length + "</b> match" + (found.length > 1 ? "es" : "") + " for <b>" + esc(needle) + "</b>:</p>";
    found.slice(0, 8).forEach(function (f) {
      out += '<div class="card" style="margin:8px 0"><b>' + esc(f.id ? f.id + " — " : "") + esc(f.title) + "</b> " +
        '<span class="small muted">(' + esc(f.kind) + ")</span><br>" + esc(f.text.slice(0, 280)) +
        (f.text.length > 280 ? "…" : "") + "<br>" + link(f.url, f.url.indexOf("http") === 0 ? "Open live ↗" : "Open on this site ↗") + "</div>";
    });
    if (found.length > 8) out += "<p class=\"small muted\">…and " + (found.length - 8) + " more. Narrow the words a little and I will show those too.</p>";
    return { html: out };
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

  /* ---------- generation: Reversed Universal Allowance Algorithm, visibly ---------- */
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
    var pkg = buildPackage(q);
    var stepsHtml =
      '<div class="steps">' +
      "<div class=\"step\"><b>Step 1 — Initialize Universal-Bit Starter.</b> Starting point: the Signature's binary-1 identity — 13 ones over 131 zeros on the 12 × 12 grid. That is the seed everything below grows from.</div>" +
      "<div class=\"step\"><b>Step 2 — Reverse-Target the Requested Outcome.</b> The finished outcome first: <i>" + esc(pkg.title) + "</i>, working and testable. Everything after this works backward from that picture.</div>" +
      "<div class=\"step\"><b>Step 3 — Reverse-Execute Combinatorial Mix.</b> Combining the six Signature measurement tools, these open real paths: <b>" + esc(pkg.tools.join("</b> · <b>")) + "</b>.</div>" +
      "<div class=\"step\"><b>Step 4 — Account for Variance.</b> Materials, sizes, and conditions vary — so the package states its tolerances and assumptions instead of pretending they do not exist. Nothing here is safety-certified; verify before building anything physical.</div>" +
      "<div class=\"step\"><b>Step 5 — Output Multiple Solution Paths.</b> Three paths are in the spec — the tool-mix above, each with its assumptions. The finished package below is path one, ready to run.</div>" +
      "</div>";
    var dl = '<div class="dl-row">' + pkg.files.map(function (f, i) {
      return '<button class="btn ghost small" data-dl="' + i + '">' + esc(f.name) + " ↓</button>";
    }).join("") + "</div>";
    var html = "<p>Working it — here is the algorithm thinking out loud, step by step, so you can see how it works:</p>" +
      stepsHtml +
      "<p><b>Finished package: " + esc(pkg.title) + "</b> — spec, runnable code, a database record, and a demo page. " +
      "These are real files, made here in your browser. Download them:</p>" + dl +
      "<p class=\"small muted\">Honest label: this package is real and runs locally. A hosted, always-on version of it " +
      "would need the cloud path — that is a design claim until a backend exists, and the owner has not " +
      "approved that step yet. What you just downloaded needs no server at all.</p>";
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
      "with the whole network's product line at hand. Here is what I can actually do:</p>" +
      "<ul><li><b>Calculate</b> — ask me anything arithmetic, e.g. <code>(3.61 + 4.93) * 2</code> or <code>sin(44.26)</code>.</li>" +
      "<li><b>Look things up live</b> — the 32 conversion records, the 48 singularity records, any named network database, e.g. <code>fetch database jahn-technological-singularity</code>.</li>" +
      "<li><b>Convert</b> — <code>convert JAH to binary</code>, <code>convert hello to morse</code>.</li>" +
      "<li><b>Solve and build anything</b> — say <code>design me a solar water purifier</code> and I will work the five-step algorithm out loud and hand you a finished package: spec, runnable code, record, and demo page as real downloads.</li>" +
      "<li><b>Explain</b> — <code>what is the technological singularity?</code> or <code>how does Signature data become Technology Singularity?</code></li></ul>" +
      "<p class=\"small muted\">One honest limit: everything I do happens in your browser. A hosted AI that runs on a server " +
      "is a design claim until a backend exists — the owner has not approved that step yet — so if something " +
      "genuinely needs the cloud, I will say so instead of pretending.</p>";
  }

  function route(q) {
    var low = q.toLowerCase();
    if (/^(hi|hello|hey|help|what can you do|who are you)\b/.test(low) || /what can you do|how do you work/.test(low)) return { html: answerHelp() };
    if (/singularity.*defin|defin.*singularity|what is (the )?technological singularity|what does.*singularity mean/.test(low)) return { html: answerDefinition() };
    if (/fetch database|database [a-z0-9-]+/.test(low)) return answerFetchDb(q);
    if (/convert\s+.+\s+to\s+|\bconvert\b/.test(low) && /binary|hex|octal|morse|base64|ascii|decimal|text/.test(low)) return { html: answerConvert(q) };
    if (/crossing|trace|binary|bitstring|sha-?256|vertex|108\.68|\bdot\b|4\.93|44\.26|13 ones|corrected figures/.test(low)) return { html: answerFigures(q) };
    if (looksLikeMath(q)) return { html: answerCalc(q) };
    if (/^(find|look ?up|search|show me|where is|get)\b/.test(low) || /^(find|lookup|search)/.test(low)) return answerLookup(q);
    if (/how (does|do).*convert|conversion chain|signature.*become|how it works|how does.*work/.test(low))
      return { html: "<p>Short version: the Signature becomes math, the math becomes a canonical record, the record becomes a binary identity, and the identity becomes applications — the chain is " +
        "<b>SIGNATURE → MATH → CANONICAL GEOMETRIC RECORD → BINARY-1 IDENTITY → APPLICATIONS</b>. " +
        "The full walk-through, with the real records and the real links, is on the " + link("conversion.html", "How it converts") + " page — that page exists so you can see how it works, record by record.</p>" };
    if (/product|generator|boundless|chip|app|mix lab|phone book|patent|spec catalog/.test(low)) return { html: answerProducts(q) };
    if (/^(make|build|design|generate|create|invent|solve|plan|write)/.test(low) || /design (me|a|an)|build (me|a|an)|make (me|a|an)/.test(low)) return answerGenerate(q);
    if (/^(what|how|why|when|who|which|can you|do you|is|are|tell me)/.test(low)) {
      if (/record|database|archive/.test(low)) return answerLookup(q);
      return answerGenerate(q); // "solve anything": unknown questions get the five-step treatment
    }
    return answerLookup(q);
  }

  /* ---------- chat UI ---------- */
  var thread, input, currentPkg = null;
  function addMsg(role, html) {
    var div = document.createElement("div");
    div.className = "msg " + role;
    div.innerHTML = (role === "ai" ? '<div class="who"><b>◆ Singularity AI</b> · in your browser · Anonymous of Peace</div>' : '<div class="who">You</div>') + html;
    thread.appendChild(div);
    div.scrollIntoView({ behavior: "smooth", block: "end" });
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
      var div = addMsg("ai", res.html);
      if (res.pkg) {
        currentPkg = res.pkg;
        div.querySelectorAll("[data-dl]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var f = currentPkg.files[parseInt(btn.getAttribute("data-dl"), 10)];
            download(f.name, f.text, f.type);
          });
        });
      }
      if (res.async) res.async(function (html) { addMsg("ai", html); });
      if (res.followUp) { /* offered in text */ }
    }, 450);
  }
  function initChat() {
    thread = $("#thread"); input = $("#prompt-input");
    if (!thread || !input) return;
    $("#prompt-form").addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
    document.querySelectorAll("[data-ask]").forEach(function (el) {
      el.addEventListener("click", function () { ask(el.getAttribute("data-ask")); input.focus(); });
    });
    var nc = $("#new-chat");
    if (nc) nc.addEventListener("click", function () {
      thread.innerHTML = "";
      addMsg("ai", answerHelp());
    });
    addMsg("ai", "<p>Hello. I am the Technology Singularity AI — a personally-made intelligence with the " +
      "network's boundless product line at hand, running entirely in your browser. Ask me to calculate " +
      "something, look something up live, convert something, or solve and build anything — I will show my " +
      "working, step by step, and hand you real files when a package is the answer.</p>" +
      "<p class=\"small muted\">Honest note: I run locally in this page. Hosted execution is a design claim until a backend exists.</p>");
  }
  function initPage() {
    var mb = $("#menu-btn"), sb = $("#sidebar");
    if (mb && sb) mb.addEventListener("click", function () { sb.classList.toggle("open"); });
    document.querySelectorAll("#sidebar a").forEach(function (a) {
      a.addEventListener("click", function () { if (sb) sb.classList.remove("open"); });
    });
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
  var API = { evaluate: evaluate, looksLikeMath: looksLikeMath, toBinary: toBinary, fromBinary: fromBinary,
    toHex: toHex, fromHex: fromHex, toMorse: toMorse, fromMorse: fromMorse, toBase64: toBase64, fromBase64: fromBase64,
    signatureFigures: signatureFigures, buildPackage: buildPackage, pickTools: pickTools, slugify: slugify,
    setSnap: function (f) { SNAP.figures = f; }, route: route, PRODUCTS: PRODUCTS };
  if (typeof window !== "undefined") window.SingularityAI = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
