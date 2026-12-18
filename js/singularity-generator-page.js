/* Page wiring for the two generator pages. The page declares its mode and
 * data directory on <body data-generator-mode data-generator-data>; this
 * script loads the same public + Signature database pair, runs the core
 * generator in-browser, renders the solved output, and offers real
 * downloads (package JSON, plan text, standalone site HTML) plus copy.
 * If records cannot load (e.g. file://), generation still runs standalone. */
(function () {
  'use strict';
  var mode = document.body.getAttribute('data-generator-mode') || 'singularity';
  var data = document.body.getAttribute('data-generator-data') || 'data/singularity-generator';
  var publicRecords = [], signatureRecords = [], lastResult = null;

  function el(id) { return document.getElementById(id); }
  function setStatus(t) { el('gen-status').textContent = t; }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }
  function generate() {
    lastResult = window.SingularityGenerator.reverseNeed(el('q').value.trim(), {
      mode: mode, records: publicRecords, signatureRecords: signatureRecords
    });
    el('out').textContent = lastResult.planText;
    ['dl-package', 'dl-plan', 'dl-site', 'copy-plan'].forEach(function (id) {
      el(id).disabled = false;
    });
    setStatus((lastResult.screened
      ? 'Boundary screened — safe alternative generated. '
      : 'Solved, buildable output generated. ') +
      lastResult.selected.length + ' sub-generators selected from ' +
      publicRecords.length + ' public records (paired Signature edition: ' +
      signatureRecords.length + '). Package ready to download.');
  }

  el('gen').addEventListener('click', generate);
  el('q').addEventListener('keydown', function (e) { if (e.key === 'Enter') generate(); });
  el('dl-package').addEventListener('click', function () {
    if (lastResult) download(lastResult.slug + '-package.json',
      JSON.stringify(lastResult.package, null, 1), 'application/json');
  });
  el('dl-plan').addEventListener('click', function () {
    if (lastResult) download(lastResult.slug + '-plan.txt', lastResult.planText, 'text/plain');
  });
  el('dl-site').addEventListener('click', function () {
    if (lastResult) download(lastResult.slug + '.html',
      lastResult.package.files['index.html'], 'text/html');
  });
  el('copy-plan').addEventListener('click', function () {
    if (!lastResult) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastResult.planText).then(
        function () { setStatus('Plan copied.'); },
        function () { setStatus('Copy blocked by the browser — use Download plan.'); });
    } else {
      setStatus('Copy unavailable here — use Download plan.');
    }
  });

  function loadJson(path) {
    return fetch(path).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
  }
  Promise.all([
    loadJson(data + '/public-records.json'),
    loadJson(data + '/signature-records.json')
  ]).then(function (pair) {
    publicRecords = pair[0];
    signatureRecords = pair[1];
    el('status').textContent = publicRecords.length + ' public + ' +
      signatureRecords.length + ' Signature records loaded from the same database pair.';
    setStatus('Ready. Type a need and generate — sub-generators are selected from these records.');
    var box = el('records');
    publicRecords.forEach(function (x) {
      var a = document.createElement('article');
      var h = document.createElement('h3');
      h.textContent = x.title + ' · ' + x.id;
      var p = document.createElement('p');
      p.textContent = x.description;
      a.appendChild(h); a.appendChild(p); box.appendChild(a);
    });
  }).catch(function () {
    el('status').textContent = 'Records are linked above as public-records.json and signature-records.json.';
    setStatus('Records could not load here, but the generator still runs standalone ' +
      'with pipeline roles assigned. Downloads still work.');
  });

  var mb = el('menu-btn');
  if (mb) mb.addEventListener('click', function () {
    el('sidebar').classList.toggle('open');
  });
})();
