'use strict';

/**
 * Functions executed inside the target page via page.evaluate().
 * Each must be self-contained (Playwright serializes them with toString()).
 * They only read what the page already loaded for an anonymous visitor.
 */

/** Grabs the Webpack require function from any `webpackChunk*` registry. */
function acquireWebpackRequire() {
  const key = Object.keys(window).find(k => k.startsWith('webpackChunk') && Array.isArray(window[k]));
  if (!key) return { ok: false };
  let req = null;
  window[key].push([['__harvest_' + Date.now()], {}, r => { req = r; }]);
  window.__harvestReq = req;
  return { ok: !!req, registry: key, moduleCount: req ? Object.keys(req.m).length : 0 };
}

/** Identifies React runtime modules by their live exports (ids are build-specific). */
function identifyRuntimeModules() {
  const req = window.__harvestReq;
  const out = {};
  for (const [id, mod] of Object.entries(req.c || {})) {
    const e = mod && mod.exports;
    if (!e || (typeof e !== 'object' && typeof e !== 'function')) continue;
    try {
      if (!out.react && e.useState && e.createElement && e.Component) out.react = id;
      if (!out.jsxRuntime && e.jsx && e.jsxs && 'Fragment' in e) out.jsxRuntime = id;
      if (!out.reactDomClient && e.createRoot && e.hydrateRoot) out.reactDomClient = id;
    } catch {}
  }
  return out;
}

/** Serializes every module factory in the registry. */
function dumpModuleSources() {
  const req = window.__harvestReq;
  const out = {};
  for (const [id, fn] of Object.entries(req.m)) out[id] = fn.toString();
  return out;
}

/** Bundler fingerprint for recon (works without Webpack). */
function detectBundlerSignals() {
  const scripts = Array.from(document.scripts).map(s => s.src).filter(Boolean);
  return {
    webpackRegistries: Object.keys(window).filter(k => k.startsWith('webpackChunk')),
    nextData: !!document.getElementById('__NEXT_DATA__') || !!window.__next_f,
    turbopack: Object.keys(window).some(k => k.toUpperCase().includes('TURBOPACK')),
    nuxt: !!window.__NUXT__,
    viteLikeModules: Array.from(document.querySelectorAll('script[type="module"]')).map(s => s.src).filter(Boolean),
    scripts,
    stylesheets: Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l => l.href),
    sameOriginLinks: Array.from(new Set(Array.from(document.querySelectorAll('a[href]'))
      .map(a => a.href)
      .filter(h => h.startsWith(location.origin) && h.startsWith(location.href.split('#')[0].replace(/\/[^/]*$/, '')))))
      .slice(0, 400)
  };
}

/** Finds modules that look like a catalog (many `slug:"..."`) or a lazy loader (many `.e(...)`). */
function findCandidateModules() {
  const req = window.__harvestReq;
  const catalogs = [];
  const loaders = [];
  for (const [id, fn] of Object.entries(req.m)) {
    const src = fn.toString();
    const slugs = Array.from(src.matchAll(/slug\s*:\s*["']([\w-]+)["']/g)).map(m => m[1]);
    if (slugs.length >= 5) catalogs.push({ id, slugCount: slugs.length, sample: slugs.slice(0, 8) });
    const lazy = (src.match(/\.e\(\d+\)/g) || []).length;
    if (lazy >= 5) loaders.push({ id, lazyChunkRefs: lazy, size: src.length });
  }
  catalogs.sort((a, b) => b.slugCount - a.slugCount);
  loaders.sort((a, b) => b.lazyChunkRefs - a.lazyChunkRefs);
  return { catalogs: catalogs.slice(0, 20), loaders: loaders.slice(0, 20) };
}

module.exports = {
  acquireWebpackRequire,
  identifyRuntimeModules,
  dumpModuleSources,
  detectBundlerSignals,
  findCandidateModules
};
