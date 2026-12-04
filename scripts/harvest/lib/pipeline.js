'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const inPage = require('./in-page');
const { buildRuntimeJs } = require('./runtime-builder');
const { buildCapsuleHtml, buildPlaygroundHtml, buildIndexMd } = require('./emit');
const { startStaticServer } = require('./server');
const decompiler = require('../../lib/webpack-jsx-decompiler');

const REPO_ROOT = path.resolve(__dirname, '../../..');
const DEFAULT_LOCAL_FONT = /@font-face\s*\{[^}]*\/_next\/static\/media\/[^}]*\}/g;

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

function resolveOutDir(adapter, override) {
  return path.resolve(REPO_ROOT, override || adapter.outDir || path.join('harvests', adapter.id));
}

async function openPage(url, { onCss } = {}) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  if (onCss) {
    page.on('response', async res => {
      const type = res.headers()['content-type'] || '';
      if (res.status() === 200 && type.includes('text/css')) {
        try { onCss({ url: res.url(), text: await res.text() }); } catch {}
      }
    });
  }
  const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (res && [401, 402, 403, 429].includes(res.status())) {
    await browser.close();
    throw new Error(`ACCESS_BLOCKED: HTTP ${res.status()} at ${url}. Stop; do not try to evade.`);
  }
  return { browser, page };
}

function transitiveClosure(roots, modules) {
  const visited = new Set();
  const queue = roots.map(String);
  while (queue.length) {
    const id = queue.shift();
    if (visited.has(id) || !modules[id]) continue;
    visited.add(id);
    for (const dep of decompiler.extractSyncDependencies(modules[id])) {
      if (!visited.has(dep) && modules[dep]) queue.push(dep);
    }
  }
  return Array.from(visited).sort((a, b) => Number(a) - Number(b));
}

// ---------------------------------------------------------------- recon

async function recon(url, outDirOverride) {
  const css = [];
  const { browser, page } = await openPage(url, { onCss: c => css.push(c.url) });
  try {
    await page.waitForTimeout(3000);
    const signals = await page.evaluate(inPage.detectBundlerSignals);
    let webpack = null;
    const acq = await page.evaluate(inPage.acquireWebpackRequire);
    if (acq.ok) {
      webpack = {
        ...acq,
        runtime: await page.evaluate(inPage.identifyRuntimeModules),
        candidates: await page.evaluate(inPage.findCandidateModules)
      };
    }
    const report = { url, at: new Date().toISOString(), cssResponses: css, signals, webpack };
    const outDir = outDirOverride
      ? path.resolve(REPO_ROOT, outDirOverride)
      : path.join(REPO_ROOT, 'harvests', '_recon', new URL(url).host);
    write(path.join(outDir, 'recon.json'), JSON.stringify(report, null, 2));
    write(path.join(outDir, 'RECON.md'), renderReconMd(report));
    return { outDir, report };
  } finally {
    await browser.close();
  }
}

function renderReconMd(r) {
  const s = r.signals;
  const lines = [
    `# Recon — ${r.url}`, '',
    `- Webpack registries: ${s.webpackRegistries.join(', ') || 'none'}`,
    `- Next.js: ${s.nextData} · Turbopack: ${s.turbopack} · Nuxt: ${s.nuxt} · ESM module scripts: ${s.viteLikeModules.length}`,
    `- CSS responses: ${r.cssResponses.length}`,
    `- Same-path links (possible catalog pages): ${s.sameOriginLinks.length}`, ''
  ];
  if (r.webpack) {
    lines.push('## Webpack', '',
      `- Registry \`${r.webpack.registry}\`, ${r.webpack.moduleCount} modules`,
      `- Runtime ids: ${JSON.stringify(r.webpack.runtime)}`, '',
      '### Catalog candidates (modules with many `slug:"..."`)', '');
    for (const c of r.webpack.candidates.catalogs) lines.push(`- \`${c.id}\` — ${c.slugCount} slugs: ${c.sample.join(', ')}`);
    lines.push('', '### Lazy-loader candidates (many `.e(n)` calls → variants/categories)', '');
    for (const l of r.webpack.candidates.loaders) lines.push(`- \`${l.id}\` — ${l.lazyChunkRefs} lazy refs, ${l.size} chars`);
    lines.push('', 'Next: copy `scripts/harvest/adapters/_template.adapter.js`, point `discoverInPage` at the catalog module.');
  } else {
    lines.push('## No Webpack registry', '',
      'The `run` pipeline needs a Webpack registry. For Vite/ESM sites, harvest the ES module URLs listed above',
      'manually (they are importable as-is) or fall back to Phase 2 (DOM/CSS anatomy).');
  }
  lines.push('', '## Same-path links', '', ...s.sameOriginLinks.slice(0, 80).map(l => `- ${l}`));
  return lines.join('\n') + '\n';
}

// ---------------------------------------------------------------- run

async function run(adapter, { outDir: outOverride, skipDecompile = false } = {}) {
  const outDir = resolveOutDir(adapter, outOverride);
  const cssChunks = [];
  const cssMatch = adapter.cssUrlMatch || (() => true);
  console.log(`[harvest] ${adapter.id} → ${outDir}`);
  const { browser, page } = await openPage(adapter.entryUrl, { onCss: c => cssMatch(c.url) && cssChunks.push(c) });

  let harvested;
  try {
    await page.waitForTimeout(adapter.settleMs ?? 3000);
    const acq = await page.evaluate(inPage.acquireWebpackRequire);
    if (!acq.ok) throw new Error('No webpackChunk* registry found. Run `recon` and check the bundler.');
    console.log(`[harvest] registry ${acq.registry}: ${acq.moduleCount} modules before discovery`);

    const discovery = await page.evaluate(adapter.discoverInPage, adapter.discoverContext || {});
    const runtime = { ...(await page.evaluate(inPage.identifyRuntimeModules)), ...(adapter.runtimeOverrides || {}) };
    const modules = await page.evaluate(inPage.dumpModuleSources);
    harvested = { discovery, runtime, modules };
  } finally {
    await browser.close();
  }

  const { discovery, runtime, modules } = harvested;
  let components = discovery.components;
  if (adapter.enrich) components = adapter.enrich(components, { repoRoot: REPO_ROOT });
  const variants = Array.from(new Set(components.flatMap(c => Object.keys(c.variants || {}))));
  console.log(`[harvest] discovered ${components.length} components, variants: ${variants.join(', ') || 'none'}`);
  if (!runtime.react || !runtime.reactDomClient) {
    throw new Error(`React runtime not identified: ${JSON.stringify(runtime)}. Set adapter.runtimeOverrides.`);
  }
  if (adapter.expectedCount && components.length < adapter.expectedCount) {
    throw new Error(`Incomplete: ${components.length}/${adapter.expectedCount} components`);
  }

  // Styles
  const fontPattern = adapter.localFontPattern || DEFAULT_LOCAL_FONT;
  let css = cssChunks.map(c => c.text.replace(fontPattern, '')).join('\n\n');
  if (adapter.cssPrelude) css = `${adapter.cssPrelude}\n${css}`;
  write(path.join(outDir, 'theme', 'library.css'), css);
  console.log(`[harvest] theme/library.css ${(css.length / 1024).toFixed(1)} KB from ${cssChunks.length} sheets`);

  // Closure + runtime
  const roots = [
    ...Object.values(runtime),
    ...(discovery.extraRoots || []),
    ...components.map(c => c.modId),
    ...components.flatMap(c => Object.values(c.variants || {}).map(v => v.modId))
  ];
  const closureIds = transitiveClosure(roots, modules);
  const meta = {
    adapterId: adapter.id,
    darkClass: adapter.darkClass || 'dark',
    runtime,
    variants,
    adapter: discovery.meta || {},
    components: Object.fromEntries(components.map(c => [c.slug, {
      category: c.category,
      minHeight: c.minHeight,
      modId: String(c.modId),
      exportPath: c.exportPath || ['default'],
      variants: c.variants || {}
    }]))
  };
  const runtimeJs = buildRuntimeJs({
    closureIds,
    modules,
    meta,
    themeExtensionSrc: adapter.themeExtension ? adapter.themeExtension.toString() : null
  });
  write(path.join(outDir, 'runtime', 'harvest-runtime.js'), runtimeJs);
  console.log(`[harvest] runtime: ${closureIds.length} modules, ${(runtimeJs.length / 1024 / 1024).toFixed(2)} MB`);

  // Decompile
  const decompiled = {};
  let jsxCount = 0;
  const variantCounts = Object.fromEntries(variants.map(v => [v, 0]));
  if (!skipDecompile) {
    decompiler.configureKnownRuntimeModules(adapter.knownModules || {
      [runtime.jsxRuntime]: 'jsx-runtime',
      [runtime.react]: 'react',
      [runtime.reactDomClient]: 'react-dom/client'
    });
    for (const c of components) {
      try {
        decompiled[c.slug] = { default: decompiler.decompileDefaultModule(modules[c.modId], modules, c.slug) };
      } catch (err) {
        decompiled[c.slug] = { default: { code: `// decompile failed: ${err.message}\n`, meta: {} } };
      }
    }
    if (adapter.decompileVariants) {
      const extra = adapter.decompileVariants({ modules, components, discovery, decompiler });
      for (const [slug, byVariant] of Object.entries(extra)) Object.assign((decompiled[slug] ||= {}), byVariant);
    }
  }

  // Emit
  const catalog = [];
  for (const c of components) {
    const dir = path.join(outDir, c.category, c.slug);
    write(path.join(dir, 'capsule.html'), buildCapsuleHtml({ component: c, adapter }));
    const files = { capsule: 'capsule.html' };
    const d = decompiled[c.slug] || {};
    for (const [variant, result] of Object.entries(d)) {
      const name = variant === 'default' ? `${c.slug}.jsx` : `${c.slug}.${variant}.jsx`;
      write(path.join(dir, name), result.code);
      files[variant] = name;
      if (variant === 'default') jsxCount++;
      else if (variant in variantCounts) variantCounts[variant]++;
    }
    const spec = {
      slug: c.slug, category: c.category, title: c.title, description: c.description,
      modId: String(c.modId), minHeight: c.minHeight, variants: c.variants || {},
      decompiledMeta: d.default ? d.default.meta : null, files
    };
    write(path.join(dir, 'spec.json'), JSON.stringify(spec, null, 2));
    catalog.push(spec);
  }
  const stats = { variants, closureSize: closureIds.length };
  write(path.join(outDir, 'CATALOG.json'), JSON.stringify({
    adapter: adapter.id, source: adapter.entryUrl, harvestedAt: new Date().toISOString(),
    count: components.length, runtime, stats, components: catalog
  }, null, 2));
  write(path.join(outDir, 'INDEX.md'), buildIndexMd({ components, adapter, stats }));
  write(path.join(outDir, 'index.html'), buildPlaygroundHtml({ components, adapter }));

  const variantSummary = variants.map(v => `${v}.jsx: ${variantCounts[v]}`).join(' | ');
  console.log(`[harvest] DONE ${components.length} capsules | default .jsx: ${jsxCount}${variantSummary ? ' | ' + variantSummary : ''}`);
  return { outDir, count: components.length, jsxCount, variantCounts, closureSize: closureIds.length };
}

// ---------------------------------------------------------------- verify

async function verify(outDir, { concurrency = 6, variants = 'all', limit = 0 } = {}) {
  const catalog = JSON.parse(fs.readFileSync(path.join(outDir, 'CATALOG.json'), 'utf8'));
  const allVariants = ['default', ...(catalog.stats.variants || [])];
  const useVariants = variants === 'all' ? allVariants : variants.split(',');
  const jobs = [];
  for (const c of catalog.components.slice(0, limit || undefined)) {
    for (const v of useVariants) {
      if (v === 'default' || (c.variants && c.variants[v])) jobs.push({ slug: c.slug, category: c.category, variant: v });
    }
  }

  const { server, url } = await startStaticServer(outDir);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const results = [];
  let cursor = 0;

  async function worker() {
    const page = await context.newPage();
    while (cursor < jobs.length) {
      const job = jobs[cursor++];
      const errors = [];
      const onErr = e => errors.push(String(e.message || e));
      const onConsole = m => { if (m.type() === 'error') errors.push(m.text()); };
      page.on('pageerror', onErr);
      page.on('console', onConsole);
      let mounted = false;
      try {
        await page.goto(`${url}/${job.category}/${job.slug}/capsule.html?variant=${job.variant}&mode=light`, { waitUntil: 'load', timeout: 30000 });
        await page.waitForFunction(() => {
          const r = document.getElementById('hv-root');
          return r && r.childElementCount > 0;
        }, null, { timeout: 8000 });
        mounted = !(await page.$('#hv-root .harvest-error'));
        if (!mounted) errors.push(await page.textContent('#hv-root .harvest-error'));
      } catch (err) {
        errors.push(err.message.split('\n')[0]);
      }
      page.off('pageerror', onErr);
      page.off('console', onConsole);
      const relevant = errors.filter(e => !/fonts\.googleapis|favicon/i.test(e));
      results.push({ ...job, ok: mounted && relevant.length === 0, mounted, errors: relevant.slice(0, 5) });
    }
    await page.close();
  }

  try {
    await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker));
  } finally {
    await browser.close();
    server.close();
  }

  const failed = results.filter(r => !r.ok);
  const report = { at: new Date().toISOString(), total: results.length, ok: results.length - failed.length, failed };
  write(path.join(outDir, 'verify-report.json'), JSON.stringify(report, null, 2));
  console.log(`[verify] ${report.ok}/${report.total} capsule mounts OK (variants: ${useVariants.join(', ')})`);
  for (const f of failed.slice(0, 15)) console.log(`  FAIL ${f.slug} [${f.variant}] ${f.errors[0] || 'not mounted'}`);
  return report;
}

module.exports = { recon, run, verify, resolveOutDir, REPO_ROOT };
