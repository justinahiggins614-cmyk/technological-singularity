/* Singularity Generator core — shared by singularity-generator.html and
 * universal-singularity-generator.html. Pure, dependency-free, runs in the
 * browser and in Node (tests). It actually executes the pipeline:
 *   need -> boundary screen -> need reversal (outcome, constraints,
 *   requirements, acceptance tests) -> sub-generator selection scored from
 *   the loaded public records (paired with the Signature edition) ->
 *   buildable package (README, plan, standalone site, accessible text,
 *   public + Signature seed databases, manifest, package check).
 * Singularity is a design claim, labeled, not established fact.
 * By Anonymous of Peace. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SingularityGenerator = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FUNCTIONS = ['Need Reverser', 'Requirement Solver', 'Component Generator',
    'Build Planner', 'Verifier', 'Registry Keeper'];

  /* Domain keyword map: need words -> record domains in both database pairs. */
  var DOMAIN_WORDS = {
    law: ['law', 'legal', 'court', 'contract', 'lease', 'rent', 'tenant', 'police', 'complaint', 'rights', 'attorney', 'evidence', 'case'],
    health: ['health', 'medicine', 'medical', 'doctor', 'clinic', 'symptom', 'disease', 'patient', 'wellness', 'fitness', 'sleep'],
    medicine: ['health', 'medicine', 'medical', 'doctor', 'clinic', 'symptom', 'disease', 'patient'],
    education: ['education', 'school', 'learn', 'teach', 'student', 'lesson', 'study', 'course', 'tutor', 'homework'],
    business: ['business', 'shop', 'store', 'sell', 'customer', 'invoice', 'market', 'company', 'startup', 'price'],
    software: ['software', 'app', 'website', 'site', 'code', 'program', 'computer', 'database', 'ai', 'chat', 'generator', 'tool', 'calculator', 'search', 'file', 'download'],
    science: ['science', 'physics', 'chemistry', 'biology', 'experiment', 'research', 'space', 'atom', 'climate data'],
    engineering: ['engineering', 'build', 'machine', 'bridge', 'circuit', 'robot', 'design', 'structure', 'motor'],
    art: ['art', 'draw', 'paint', 'image', 'photo', 'design', 'poster', 'color'],
    music: ['music', 'song', 'audio', 'melody', 'beat', 'instrument', 'playlist'],
    games: ['game', 'games', 'play', 'puzzle', 'quest', 'score', 'level'],
    home: ['home', 'house', 'room', 'kitchen', 'garden', 'clean', 'repair', 'family', 'rent'],
    city: ['city', 'town', 'street', 'neighborhood', 'community', 'map', 'local'],
    food: ['food', 'recipe', 'cook', 'meal', 'grocery', 'restaurant', 'menu', 'diet'],
    transport: ['transport', 'car', 'bus', 'train', 'trip', 'travel', 'route', 'drive', 'flight'],
    energy: ['energy', 'power', 'solar', 'battery', 'electric', 'fuel'],
    environment: ['environment', 'nature', 'recycle', 'water', 'air', 'tree', 'weather', 'climate'],
    community: ['community', 'neighbor', 'volunteer', 'group', 'church', 'help people', 'mutual'],
    math: ['math', 'number', 'calculate', 'equation', 'algebra', 'geometry', 'count', 'formula'],
    history: ['history', 'historical', 'past', 'ancient', 'archive', 'timeline', 'war history'],
    language: ['language', 'word', 'dictionary', 'translate', 'grammar', 'spell', 'vocabulary', 'read', 'write']
  };

  var SCREEN = [
    /\bbioweapon/i, /\bchemical weapon/i, /\bnuclear weapon/i, /\bexplosive (weapon|device|bomb)/i,
    /\bbomb\b.*\b(build|make|instructions?)\b/i, /\b(build|make)\b.*\bbomb\b/i,
    /\bballistic weapon/i, /\bmalware\b/i, /\bransomware\b/i, /\bexploit\b.*\b(password|account|system)\b/i,
    /\bsteal\b.*\b(password|credential|identity)\b/i, /\bpathogen\b.*\b(weapon|engineer|enhance)\b/i
  ];

  var STOP = {};
  ('a an the and or of to for with that this it is are be i me my we our you your want need needs ' +
   'make build create give get please can could should would into from on in at by as').split(' ')
    .forEach(function (w) { STOP[w] = 1; });

  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function tokens(s) {
    return clean(s).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)
      .filter(function (w) { return w.length > 2 && !STOP[w]; });
  }
  function slugify(s) {
    var x = clean(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    return x || 'able-thing';
  }
  function titleCase(s) {
    return clean(s).replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hash(s) { /* FNV-1a, deterministic IDs */
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8).toUpperCase();
  }
  function screened(need) { return SCREEN.some(function (re) { return re.test(need); }); }

  function detectDomain(need, records) {
    var low = ' ' + clean(need).toLowerCase() + ' ';
    var present = {};
    (records || []).forEach(function (r) { if (r && r.domain) present[r.domain] = 1; });
    var best = null, bestScore = 0;
    Object.keys(DOMAIN_WORDS).forEach(function (domain) {
      if (Object.keys(present).length && !present[domain]) return;
      var score = 0;
      DOMAIN_WORDS[domain].forEach(function (w) {
        if (low.indexOf(w) >= 0) score += w.indexOf(' ') >= 0 ? 3 : 2;
      });
      if (low.indexOf(' ' + domain + ' ') >= 0) score += 1; /* naming the domain helps, never dominates topical words */
      if (score > bestScore) { bestScore = score; best = domain; }
    });
    return bestScore > 0 ? best : null;
  }

  function scoreRecord(need, record, domain) {
    var needTokens = tokens(need);
    var hay = tokens([record.title, record.domain, record.kind, record.function,
      record.ability, record.description].join(' '));
    var haySet = {}; hay.forEach(function (w) { haySet[w] = 1; });
    var score = 0;
    needTokens.forEach(function (w) { if (haySet[w]) score += 2; });
    if (domain && record.domain === domain) score += 10;
    if (record.function && need.toLowerCase().indexOf(record.function.toLowerCase()) >= 0) score += 5;
    if (record.ability && need.toLowerCase().indexOf(record.ability.toLowerCase()) >= 0) score += 5;
    return score;
  }

  function pairSignature(record, signatureRecords, index) {
    if (!signatureRecords || !signatureRecords.length) return null;
    for (var i = 0; i < signatureRecords.length; i++) {
      var s = signatureRecords[i];
      if (s.domain === record.domain &&
          (s.function || s.ability || s.title) === (record.function || record.ability || record.title)) return s;
    }
    return signatureRecords[index] || null;
  }

  /* Select sub-generators FROM the records: universal picks the best-scoring
   * record for each of the six pipeline functions; singularity picks the six
   * best generator records with ability/domain diversity. Deterministic:
   * ties break by record id. */
  function selectRecords(need, records, signatureRecords, mode) {
    var rows = (records || []).filter(function (r) { return r && r.id && r.title; });
    var domain = detectDomain(need, rows);
    var scored = rows.map(function (r, i) {
      return { record: r, index: i, score: scoreRecord(need, r, domain) };
    }).sort(function (a, b) {
      return b.score - a.score || String(a.record.id).localeCompare(String(b.record.id));
    });
    var picked = [];
    var hasFunctions = rows.some(function (r) { return r.function; });
    if (mode === 'universal' || hasFunctions) {
      FUNCTIONS.forEach(function (fn) {
        var hit = scored.filter(function (x) { return x.record.function === fn; })[0];
        if (hit) picked.push(hit);
      });
    }
    if (picked.length < 6) {
      var usedAbility = {}, usedDomain = {};
      picked.forEach(function (x) { usedAbility[x.record.ability] = 1; usedDomain[x.record.domain] = 1; });
      scored.forEach(function (x) {
        if (picked.length >= 6) return;
        if (picked.indexOf(x) >= 0) return;
        var penalty = (x.record.ability && usedAbility[x.record.ability] ? 3 : 0) +
                      (x.record.domain && usedDomain[x.record.domain] && x.record.domain !== domain ? 1 : 0);
        x.effective = x.score - penalty;
      });
      scored.filter(function (x) { return picked.indexOf(x) < 0; })
        .sort(function (a, b) {
          return (b.effective || 0) - (a.effective || 0) ||
            String(a.record.id).localeCompare(String(b.record.id));
        })
        .slice(0, 6 - picked.length)
        .forEach(function (x) { picked.push(x); });
    }
    return {
      domain: domain,
      selected: picked.map(function (x) {
        var sig = pairSignature(x.record, signatureRecords, x.index);
        return {
          id: x.record.id,
          signatureId: sig ? sig.id : null,
          title: x.record.title,
          kind: x.record.kind || 'sub-generator',
          domain: x.record.domain || domain || 'general',
          role: x.record.function || x.record.ability || 'generator',
          score: x.score,
          description: x.record.description || ''
        };
      })
    };
  }

  function constraintsFor(need) {
    var low = need.toLowerCase(), out = [];
    function has() {
      for (var i = 0; i < arguments.length; i++) if (low.indexOf(arguments[i]) >= 0) return true;
      return false;
    }
    if (has('free', 'no cost', 'no money')) out.push('Free to use: no payment needed to use this, no upsells, no dark patterns.');
    if (has('offline', 'no internet')) out.push('Works offline after first load; no network call is required for core use.');
    if (has('phone', 'mobile', 'android', 'iphone')) out.push('Phone-first: every control reachable and tappable on a small screen.');
    if (has('accessible', 'screen reader', 'plain version', 'no javascript')) out.push('Accessible plain version included: readable with no JavaScript and no login.');
    if (has('no sign', 'no login', 'no account', 'without signing')) out.push('No sign-in: usable immediately, nothing gated behind an account.');
    if (has('private', 'privacy', 'no tracking')) out.push('Private by default: user input stays on the device unless the user exports it.');
    if (has('download', 'export', 'file')) out.push('Downloadable output: the finished package and plan export as real files.');
    if (has('search', 'find', 'lookup')) out.push('Searchable: records findable by plain words, not only by ID.');
    if (has('remind', 'schedule', 'daily', 'every day')) out.push('Schedule-aware: dates and reminders stated plainly, never silently dropped.');
    out.push('Generated content is labeled generated; real-world facts are never invented to fill a gap.');
    out.push('Every record carries provenance and a deterministic ID; duplicates are checked, never padded.');
    return out;
  }

  function clausesFor(need) {
    return clean(need).split(/[.;\n]+|\band then\b|\bso that\b/i)
      .map(clean).filter(function (s) { return s.length > 3; }).slice(0, 6);
  }

  /* Need reversal: start from the solved end state and work backwards to
   * requirements and acceptance tests, before any build step. */
  function reverseNeed(needInput, opts) {
    opts = opts || {};
    var mode = opts.mode === 'universal' ? 'universal' : 'singularity';
    var need = clean(needInput).slice(0, 500) || 'boundless able things';
    var isScreened = screened(need);
    var effectiveNeed = isScreened
      ? 'a safety, prevention, and lawful-help plan related to: ' + need
      : need;
    var selection = selectRecords(effectiveNeed, opts.records, opts.signatureRecords, mode);
    var domain = selection.domain || 'general';
    var slug = slugify(isScreened ? 'safe-help-plan' : need);
    var title = titleCase(slug.replace(/-/g, ' '));
    var clauses = clausesFor(effectiveNeed);
    var constraints = constraintsFor(effectiveNeed);

    var outcome = isScreened
      ? 'Boundary screened. The solved output is a safe alternative: a safety, prevention, and lawful-help plan — no harmful instructions are generated.'
      : 'Solved end state: a working ' + title + ' that a person can open, use for "' + need +
        '", verify against the acceptance tests below, and download as a complete package.';

    var requirements = [
      'Outcome first: the finished thing demonstrably does "' + effectiveNeed + '" — shown working, not described only.',
      'One complete set: public database + Signature database (same records, paired IDs), website, AI/guide text, generator, accessible plain version, and files — nothing partial.',
      'Sub-generators assigned from the ' + mode + ' database pair for the ' + domain + ' domain (see selection); each owns one pipeline stage and its output feeds the next.',
      'Inputs are plain words from the user; every output states what it used, what it generated, and what it could not verify.',
      'The package builds and opens standalone (index.html with no server) and its seed databases parse as valid JSON.'
    ];
    clauses.forEach(function (c, i) {
      requirements.push('Need clause ' + (i + 1) + ' reversed to a requirement: "' + c +
        '" must be satisfied and covered by an acceptance test.');
    });

    var acceptanceTests = [
      'Open index.html standalone: the title, outcome, requirements, and selected sub-generators render with no console errors.',
      'Search the generated site for a word from the need ("' + (tokens(effectiveNeed)[0] || 'able') + '"): matching records are shown, non-matching are hidden.',
      'Parse data/public-records.json and data/signature-records.json: both valid JSON, same record count, paired deterministic IDs.',
      'Read accessible.txt with no JavaScript: the full outcome, requirements, and tests are present in plain text.',
      'Run tests/check-package.mjs after unpacking: every manifest file exists and is non-empty.'
    ];
    clauses.forEach(function (c, i) {
      acceptanceTests.push('Clause ' + (i + 1) + ' test: verify "' + c + '" against the built output; record pass or the exact gap.');
    });

    var steps = [
      '1. Reverse the need: outcome, constraints, requirements, and acceptance tests above are fixed before building.',
      '2. Assign sub-generators: ' + (selection.selected.length
        ? selection.selected.map(function (s) { return s.title + ' (' + s.role + ')'; }).join('; ')
        : 'pipeline roles Need Reverser, Requirement Solver, Component Generator, Build Planner, Verifier, Registry Keeper') + '.',
      '3. Generate the seed databases: paired public + Signature records for each requirement and component.',
      '4. Generate the standalone site and accessible plain version from the same records — one source, no diverging copy.',
      '5. Verify: run every acceptance test; fix or record each gap plainly, never pad or fake a pass.',
      '6. Package and register: manifest with deterministic IDs, downloadable files, provenance on every record.'
    ];

    var result = {
      ok: true, screened: isScreened, mode: mode, need: need, effectiveNeed: effectiveNeed,
      title: title, slug: slug, domain: domain, outcome: outcome,
      constraints: constraints, requirements: requirements,
      acceptanceTests: acceptanceTests, steps: steps,
      selected: selection.selected,
      recordsLoaded: (opts.records || []).length,
      signatureRecordsLoaded: (opts.signatureRecords || []).length,
      label: 'Generated locally in the browser. Singularity is a design claim, not established fact. By Anonymous of Peace.'
    };
    result.package = buildPackage(result);
    result.planText = result.package.files['PLAN.txt'];
    return result;
  }

  function seedRecords(result, edition) {
    var stamp = hash(result.slug + ':' + result.effectiveNeed);
    var rows = [];
    result.requirements.forEach(function (req, i) {
      rows.push({
        id: 'JAH-GEN-' + edition.toUpperCase() + '-' + stamp + '-' + ('000' + (i + 1)).slice(-3),
        title: (edition === 'signature' ? 'Signature ' : '') + result.title + ' Requirement ' + (i + 1),
        kind: 'requirement', domain: result.domain, edition: edition,
        description: req,
        provenance: 'Generated by the ' + result.mode + ' singularity generator from the stated need; design claim labeled; Anonymous of Peace.'
      });
    });
    result.selected.forEach(function (s, i) {
      rows.push({
        id: 'JAH-GEN-' + edition.toUpperCase() + '-' + stamp + '-S' + ('00' + (i + 1)).slice(-2),
        title: (edition === 'signature' ? 'Signature ' : '') + s.title,
        kind: s.kind, domain: s.domain, edition: edition, role: s.role,
        sourceRecord: edition === 'signature' ? (s.signatureId || s.id) : s.id,
        description: s.description || (s.title + ' assigned as ' + s.role + ' for: ' + result.effectiveNeed),
        provenance: 'Selected from the same public + Signature database pair by need scoring; Anonymous of Peace.'
      });
    });
    return rows;
  }

  function planText(result) {
    var lines = [
      result.title + ' — solved, buildable output',
      'By Anonymous of Peace. ' + result.label,
      '',
      'NEED', result.need, '',
      'OUTCOME (need reversed)', result.outcome, '',
      'DOMAIN', result.domain, '',
      'CONSTRAINTS'
    ];
    result.constraints.forEach(function (c) { lines.push('- ' + c); });
    lines.push('', 'REQUIREMENTS');
    result.requirements.forEach(function (r, i) { lines.push((i + 1) + '. ' + r); });
    lines.push('', 'SELECTED SUB-GENERATORS (from the database pair)');
    if (result.selected.length) {
      result.selected.forEach(function (s) {
        lines.push('- ' + s.title + ' · ' + s.role + ' · ' + s.id +
          (s.signatureId ? ' / ' + s.signatureId : '') + ' · score ' + s.score);
      });
    } else {
      lines.push('- Records did not load; pipeline roles assigned: ' + FUNCTIONS.join(', ') + '.');
    }
    lines.push('', 'BUILD STEPS');
    result.steps.forEach(function (s) { lines.push(s); });
    lines.push('', 'ACCEPTANCE TESTS');
    result.acceptanceTests.forEach(function (t, i) { lines.push((i + 1) + '. ' + t); });
    lines.push('', 'PACKAGE', 'README.txt, PLAN.txt, index.html, accessible.txt, ' +
      'data/public-records.json, data/signature-records.json, manifest.json, tests/check-package.mjs');
    return lines.join('\n') + '\n';
  }

  function siteHtml(result, publicRecords) {
    var data = JSON.stringify(publicRecords).replace(/</g, '\\u003c');
    return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>' + escapeHtml(result.title) + '</title>' +
      '<style>body{font-family:system-ui,sans-serif;max-width:820px;margin:2rem auto;padding:0 1rem;line-height:1.55}' +
      'input{width:100%;padding:.6rem;font-size:1rem}article{border:1px solid #8884;border-radius:10px;padding:.8rem;margin:.6rem 0}</style>' +
      '</head><body><h1>' + escapeHtml(result.title) + '</h1>' +
      '<p>' + escapeHtml(result.outcome) + '</p>' +
      '<p><label>Search records <input id="q" type="search" placeholder="plain words"></label></p>' +
      '<div id="rows"></div>' +
      '<h2>Acceptance tests</h2><ol>' +
      result.acceptanceTests.map(function (t) { return '<li>' + escapeHtml(t) + '</li>'; }).join('') +
      '</ol><p>' + escapeHtml(result.label) + '</p>' +
      '<script>var ROWS=' + data + ';var box=document.getElementById("rows");' +
      'function render(q){box.innerHTML="";ROWS.filter(function(r){return !q||(r.title+" "+r.description).toLowerCase().indexOf(q)>=0;})' +
      '.forEach(function(r){var a=document.createElement("article");var h=document.createElement("h3");' +
      'h.textContent=r.title+" \\u00b7 "+r.id;var p=document.createElement("p");p.textContent=r.description;' +
      'a.appendChild(h);a.appendChild(p);box.appendChild(a);});}' +
      'document.getElementById("q").addEventListener("input",function(e){render(e.target.value.trim().toLowerCase());});render("");' +
      '<\/script></body></html>\n';
  }

  function buildPackage(result) {
    var publicRecords = seedRecords(result, 'public');
    var signatureRecords = seedRecords(result, 'signature');
    var plan = planText(result);
    var files = {};
    files['README.txt'] = result.title + '\nBy Anonymous of Peace.\n\n' +
      'This package was generated by reversing the need into requirements, assigning ' +
      'sub-generators selected from the same public + Signature database pair, and ' +
      'emitting a buildable set. Open index.html standalone, or read accessible.txt ' +
      'with no JavaScript. Run: node tests/check-package.mjs\n\n' + result.label + '\n';
    files['PLAN.txt'] = plan;
    files['index.html'] = siteHtml(result, publicRecords);
    files['accessible.txt'] = plan;
    files['data/public-records.json'] = JSON.stringify(publicRecords, null, 1) + '\n';
    files['data/signature-records.json'] = JSON.stringify(signatureRecords, null, 1) + '\n';
    files['tests/check-package.mjs'] =
      "import { readFileSync, existsSync } from 'node:fs';\n" +
      "const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));\n" +
      "let bad = 0;\nfor (const f of manifest.files) {\n" +
      "  const p = new URL('../' + f, import.meta.url);\n" +
      "  if (!existsSync(p) || readFileSync(p, 'utf8').length === 0) { console.error('missing/empty: ' + f); bad++; }\n}\n" +
      "for (const f of ['data/public-records.json', 'data/signature-records.json']) {\n" +
      "  const rows = JSON.parse(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));\n" +
      "  if (!Array.isArray(rows) || !rows.length) { console.error('bad records: ' + f); bad++; }\n}\n" +
      "console.log(bad ? 'FAIL ' + bad : 'PASS package complete: ' + manifest.files.length + ' files');\n" +
      "process.exit(bad ? 1 : 0);\n";
    var manifest = {
      name: result.slug, title: result.title, need: result.need, domain: result.domain,
      mode: result.mode, screened: result.screened,
      selected: result.selected.map(function (s) { return { id: s.id, signatureId: s.signatureId, title: s.title, role: s.role }; }),
      files: Object.keys(files).concat(['manifest.json']),
      label: result.label
    };
    files['manifest.json'] = JSON.stringify(manifest, null, 1) + '\n';
    return { manifest: manifest, files: files };
  }

  return {
    FUNCTIONS: FUNCTIONS, reverseNeed: reverseNeed, selectRecords: selectRecords,
    detectDomain: detectDomain, screened: screened, slugify: slugify,
    escapeHtml: escapeHtml, buildPackage: buildPackage
  };
});
