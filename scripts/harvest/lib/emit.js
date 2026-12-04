'use strict';

function esc(str = '') {
  return String(str).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

const TOOLBAR_CSS = `
    #hv-toolbar { position: sticky; top: 0; z-index: 60; padding: 8px 16px; font: 12px ui-sans-serif, system-ui, sans-serif;
      background: rgba(250,250,250,.92); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(23,23,23,.1); color: #171717; }
    html.dark #hv-toolbar { background: rgba(18,18,18,.92); border-bottom-color: rgba(245,245,245,.12); color: #f5f5f5; }
    .hv-inner { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .hv-title { margin-right: auto; } .hv-dim { opacity: .6; }
    .hv-link { color: inherit; text-decoration: none; padding: 4px 8px; border-radius: 6px; border: 1px solid rgba(128,128,128,.25); font-weight: 500; }
    .hv-group { display: inline-flex; padding: 2px; gap: 2px; border-radius: 7px; background: rgba(128,128,128,.12); }
    .hv-btn { border: 0; background: transparent; color: inherit; padding: 3px 9px; border-radius: 5px; cursor: pointer; font: 500 12px ui-sans-serif, system-ui; text-transform: capitalize; }
    .hv-btn.hv-active { background: #fff; color: #171717; box-shadow: 0 1px 2px rgba(0,0,0,.12); }
    html.dark .hv-btn.hv-active { background: #2e2e2e; color: #fff; }
    .hv-field select { border: 1px solid rgba(128,128,128,.28); border-radius: 6px; background: transparent; color: inherit; padding: 3px 6px; font-size: 12px; }
    html.dark .hv-field select option { background: #171717; }`;

function buildCapsuleHtml({ component, adapter }) {
  const { slug, category, title, description, minHeight } = component;
  const width = adapter.stageWidth || 1280;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(slug)} — ${esc(title || category)}</title>
  <link rel="stylesheet" href="../../theme/library.css" />
  <style>
    html, body { margin: 0; min-height: 100%; background: #f5f5f5; color: #171717; }
    html.dark, html.dark body { background: #050505; color: #f5f5f5; }${TOOLBAR_CSS}
    .hv-stage { display: flex; justify-content: center; padding: 24px; overflow: auto; }
    .hv-capsule { width: ${width}px; min-height: ${minHeight || 480}px; position: relative; border-radius: 12px; overflow: hidden;
      background: #fff; border: 1px solid rgba(128,128,128,.16); box-shadow: 0 10px 30px -12px rgb(0 0 0 / .14); }
    html.dark .hv-capsule { background: #0a0a0a; }
  </style>
</head>
<body>
  <div id="hv-toolbar"></div>
  <div class="hv-stage">
    <div id="hv-root" class="hv-capsule ${esc(adapter.stageClass || '')}" data-slug="${esc(slug)}" aria-description="${esc(description || '')}"></div>
  </div>
  <script src="../../runtime/harvest-runtime.js"></script>
  <script>HarvestRuntime.mountCapsule(${JSON.stringify(slug)}, document.getElementById('hv-root'), document.getElementById('hv-toolbar'));</script>
</body>
</html>
`;
}

function buildPlaygroundHtml({ components, adapter }) {
  const list = components.map(c => ({ slug: c.slug, category: c.category, description: c.description || '' }));
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(adapter.title || adapter.id)} — Harvest Playground (${components.length})</title>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; height: 100%; overflow: hidden; font: 13px ui-sans-serif, system-ui, sans-serif; color: #171717; background: #f5f5f5; }
    .pg { display: flex; height: 100vh; }
    aside { width: 300px; flex: 0 0 300px; display: flex; flex-direction: column; background: #fff; border-right: 1px solid rgba(128,128,128,.2); }
    .head { padding: 12px; border-bottom: 1px solid rgba(128,128,128,.18); }
    .head b { display: flex; justify-content: space-between; margin-bottom: 8px; }
    input { width: 100%; padding: 6px 10px; border-radius: 8px; border: 1px solid rgba(128,128,128,.3); font-size: 12px; }
    nav { overflow: auto; flex: 1; padding: 6px; }
    .cat { margin: 10px 6px 4px; font-weight: 600; display: flex; justify-content: space-between; }
    button { display: block; width: 100%; text-align: left; border: 0; background: transparent; padding: 6px 8px; border-radius: 6px; cursor: pointer; font: inherit; color: inherit; }
    button small { display: block; opacity: .6; font-size: 11px; }
    button:hover { background: rgba(128,128,128,.1); } button.on { background: #171717; color: #fff; }
    main { flex: 1; display: flex; flex-direction: column; }
    .bar { padding: 8px 12px; border-bottom: 1px solid rgba(128,128,128,.18); display: flex; gap: 12px; align-items: center; background: #fff; }
    .bar a { margin-left: auto; color: inherit; }
    iframe { flex: 1; border: 0; width: 100%; }
  </style>
</head>
<body>
  <div class="pg">
    <aside>
      <div class="head"><b><span>${esc(adapter.title || adapter.id)}</span><span id="count"></span></b><input id="q" placeholder="Search ${components.length} components..." /></div>
      <nav id="nav"></nav>
    </aside>
    <main>
      <div class="bar"><strong id="cur"></strong><a id="open" target="_blank">Open capsule ↗</a></div>
      <iframe id="frame" title="Component preview"></iframe>
    </main>
  </div>
  <script>
    var ITEMS = ${JSON.stringify(list)};
    var nav = document.getElementById('nav'), q = document.getElementById('q');
    function select(slug) {
      var it = ITEMS.find(function (i) { return i.slug === slug; });
      if (!it) return;
      var url = './' + it.category + '/' + it.slug + '/capsule.html';
      document.getElementById('frame').src = url;
      document.getElementById('open').href = url;
      document.getElementById('cur').textContent = it.slug + ' — ' + it.description;
      nav.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.slug === slug); });
      history.replaceState(null, '', '#' + slug);
    }
    function render() {
      var term = q.value.toLowerCase(), groups = {}, shown = 0;
      ITEMS.forEach(function (i) {
        if (term && (i.slug + ' ' + i.description).toLowerCase().indexOf(term) === -1) return;
        (groups[i.category] = groups[i.category] || []).push(i); shown++;
      });
      nav.innerHTML = Object.keys(groups).map(function (cat) {
        return '<div class="cat"><span>' + cat + '</span><span>' + groups[cat].length + '</span></div>' +
          groups[cat].map(function (i) { return '<button data-slug="' + i.slug + '">' + i.slug + '<small>' + i.description.replace(/</g, '&lt;') + '</small></button>'; }).join('');
      }).join('');
      document.getElementById('count').textContent = shown + '/' + ITEMS.length;
      nav.querySelectorAll('button').forEach(function (b) { b.onclick = function () { select(b.dataset.slug); }; });
    }
    q.oninput = render;
    render();
    select(location.hash.slice(1) || (ITEMS[0] && ITEMS[0].slug));
  </script>
</body>
</html>
`;
}

function buildIndexMd({ components, adapter, stats }) {
  const byCat = new Map();
  for (const c of components) {
    if (!byCat.has(c.category)) byCat.set(c.category, []);
    byCat.get(c.category).push(c);
  }
  const lines = [
    `# ${adapter.title || adapter.id} — Harvest Index`,
    '',
    `Source: ${adapter.entryUrl}`,
    `Components: ${components.length} · Categories: ${byCat.size} · Variants: ${['default', ...stats.variants].join(', ')} · Runtime modules: ${stats.closureSize}`,
    ''
  ];
  for (const [cat, items] of byCat) {
    lines.push(`## ${cat} (${items.length})`, '');
    for (const c of items) lines.push(`- [${c.slug}](./${cat}/${c.slug}/capsule.html) — ${c.description || ''}`);
    lines.push('');
  }
  return lines.join('\n');
}

module.exports = { buildCapsuleHtml, buildPlaygroundHtml, buildIndexMd };
