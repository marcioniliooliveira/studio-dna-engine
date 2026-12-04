'use strict';

/**
 * Adapter: React Bits Pro — Application UI (300 blocks × Default + Sorbet).
 * Reference implementation of the adapter contract (see _template.adapter.js).
 */

const fs = require('node:fs');
const path = require('node:path');

module.exports = {
  id: 'reactbits-pro-appui',
  title: 'React Bits Pro — App UI',
  entryUrl: 'https://pro.reactbits.dev/docs/app-ui/ai-chat',
  outDir: 'harvests/reactbits-pro-appui',
  expectedCount: 300,
  settleMs: 3000,
  stageWidth: 1280,
  stageClass: 'block-scale-preview rb-theme-scope',
  cssUrlMatch: url => url.includes('/_next/static/css/'),
  cssPrelude: `@import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;450;500;600;700&family=IBM+Plex+Sans:wght@400;450;500;600;700&family=Inter:wght@400;450;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Literata:opsz,wght@7..72,400;7..72,500;7..72,600&family=Manrope:wght@400;500;600;700&family=Nunito:wght@400;500;600;700&display=swap');
:root {
  --font-geist-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-inter: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-manrope: "Manrope", ui-sans-serif, system-ui, sans-serif;
  --font-plex-sans: "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif;
  --font-literata: "Literata", ui-serif, Georgia, serif;
  --font-nunito: "Nunito", ui-sans-serif, system-ui, sans-serif;
  --font-jetbrains-mono: "JetBrains Mono", ui-monospace, monospace;
}
body { font-family: var(--rb-font-sans, var(--font-geist-sans, ui-sans-serif, system-ui, sans-serif)); }`,

  // Build-specific labels so the decompiler emits named imports (hooks, motion, icons, d3).
  knownModules: {
    '95155': 'jsx-runtime', '12115': 'react', '59248': 'react-dom/client', '22728': '@hugeicons/react',
    '39551': 'motion/react:motion', '47962': 'motion/react:AnimatePresence', '50969': 'motion/react:useReducedMotion',
    '4670': 'd3-shape:curveMonotoneX', '40144': 'd3-shape:area', '44439': 'd3-shape:arc', '46667': 'd3-shape:line',
    '67133': 'd3-shape:pie', '70255': 'd3-shape:stack', '62859': 'd3-shape:stackOffsetExpand',
    '34177': 'd3-shape:stackOrderNone', '50098': 'd3-shape:stackOrderAscending',
    '19543': 'shiki', '34419': 'shiki:codeToTokens', '7775': 'node:buffer'
  },

  /** Runs in the page. Uses window.__harvestReq (Webpack require). Must be self-contained. */
  discoverInPage: async () => {
    const req = window.__harvestReq;
    const sources = Object.entries(req.m).map(([id, fn]) => [id, fn.toString()]);

    // 1. Default components: catalog modules list {slug:"x",component:v.default,minHeight:n}
    const defaults = {};
    for (const [, code] of sources) {
      if (!code.includes('slug:"') || !code.includes('minHeight:')) continue;
      const varToMod = {};
      for (const m of code.matchAll(/([\w$]+)\s*=\s*[\w$]+\((\d+)\)/g)) varToMod[m[1]] = m[2];
      for (const m of code.matchAll(/\{slug:"([a-z0-9-]+)",component:([\w$]+)\.default,minHeight:(\d+)\}/g)) {
        if (varToMod[m[2]]) defaults[m[1]] = { modId: varToMod[m[2]], minHeight: Number(m[3]) };
      }
    }
    const categories = Array.from(new Set(Object.keys(defaults).map(s => s.replace(/-\d+$/, ''))));

    // 2. Variant loader: module mapping every category to a lazy chunk (`cat:()=>...r.bind(r,ID)`)
    const findSrc = pred => (sources.find(([, c]) => pred(c)) || [])[0];
    const loaderId = findSrc(c => c.includes('sorbet') && categories.slice(0, 3).every(cat => c.includes(cat)) && c.includes('.bind(')) || '24009';
    const loader = req(loaderId);
    const loadFn = Object.values(loader).find(f => typeof f === 'function' && f.length === 2) || loader.i_;
    await Promise.all(categories.map(c => Promise.resolve(loadFn('sorbet', c)).catch(() => null)));

    const loaderSrc = req.m[loaderId].toString();
    const sorbetByCategory = {};
    const sorbetHeights = {};
    for (const cat of categories) {
      const m = loaderSrc.match(new RegExp(`(?:"${cat}"|\\b${cat}):\\(\\)\\s*=>.*?\\.bind\\([\\w$]+,(\\d+)\\)`));
      if (!m) continue;
      sorbetByCategory[cat] = m[1];
      const mod = req(Number(m[1]));
      if (mod && mod.heights) Object.assign(sorbetHeights, mod.heights);
    }

    // 3. Theme tables (presets / styles)
    const presetModId = findSrc(c => c.includes('"editorial"') && c.includes('"terminal"') && c.includes('"manrope"')) || '68539';
    const styleModId = findSrc(c => c.includes('"sorbet"') && c.includes('lightForeground') && c.includes('darkForeground') && !c.includes('"terminal"')) || '76748';

    const components = Object.entries(defaults).map(([slug, d]) => {
      const category = slug.replace(/-\d+$/, '');
      const variants = {};
      if (sorbetByCategory[category]) {
        variants.sorbet = { modId: sorbetByCategory[category], exportPath: ['components', slug], minHeight: sorbetHeights[slug] || d.minHeight };
      }
      return { slug, category, modId: d.modId, exportPath: ['default'], minHeight: d.minHeight, variants };
    });

    return {
      components,
      extraRoots: [presetModId, styleModId],
      meta: { presetModId, styleModId, loaderId, sorbetByCategory }
    };
  },

  /** Node side: add titles/descriptions + canonical ordering from the v1 DOM catalog when present. */
  enrich(components, { repoRoot }) {
    const v1 = path.join(repoRoot, 'reactbitspremium-appui', 'CATALOG.json');
    if (!fs.existsSync(v1)) return components;
    const order = JSON.parse(fs.readFileSync(v1, 'utf8')).components;
    const bySlug = new Map(components.map(c => [c.slug, c]));
    const ordered = order.filter(o => bySlug.has(o.slug)).map(o => ({
      ...bySlug.get(o.slug), category: o.category, title: o.categoryTitle, description: o.description
    }));
    const seen = new Set(ordered.map(c => c.slug));
    return ordered.concat(components.filter(c => !seen.has(c.slug)));
  },

  decompileVariants({ modules, discovery, decompiler }) {
    const out = {};
    for (const modId of Object.values(discovery.meta.sorbetByCategory)) {
      try {
        const bySlug = decompiler.decompileSorbetCategoryModule(modules[modId], modules);
        for (const [slug, result] of Object.entries(bySlug)) out[slug] = { sorbet: result };
      } catch (err) {
        console.warn(`[reactbits] sorbet module ${modId}: ${err.message}`);
      }
    }
    return out;
  },

  /** Browser side (serialized into the runtime): preset/radius/accent/base controls. */
  themeExtension: function (req, META) {
    var P = req(META.adapter.presetModId);
    var S = req(META.adapter.styleModId);
    var opts = function (arr) { return arr.map(function (x) { return { id: String(x.id), label: x.label }; }); };
    return {
      controls: [
        { key: 'preset', label: 'Preset', options: opts(P.GE).concat([{ id: 'custom', label: 'Custom' }]), default: 'default' },
        { key: 'radius', label: 'Radius', options: P.DB.map(function (r) { return { id: String(r.value), label: r.label + ' (' + r.value + 'px)' }; }), default: '10' },
        { key: 'accent', label: 'Accent', options: opts(P.F9), default: 'default' },
        { key: 'base', label: 'Base', options: opts(P.Sl), default: 'neutral' }
      ],
      onControlChange: function (key, value, state) {
        if (key !== 'preset') { state.preset = 'custom'; return; }
        var p = P.GE.find(function (x) { return x.id === value; });
        if (p) { state.radius = String(p.radius); state.base = p.base; state.accent = p.accent; }
      },
      applyTheme: function (state) {
        var root = document.documentElement;
        var style = state.variant === 'sorbet' ? 'sorbet' : 'default';
        var dark = state.mode === 'dark';
        var set = function (k, v) { if (v == null) root.style.removeProperty(k); else root.style.setProperty(k, v); };
        var preset = P.GE.find(function (x) { return x.id === state.preset; });
        var radius = Number(state.radius);
        set('--rb-radius', radius === 10 ? null : radius + 'px');
        var base = P.lN(state.base);
        P.Un.forEach(function (step) { set('--rb-n-' + step, state.base === 'neutral' ? null : base.ramp[step]); });
        if (state.accent === 'default') {
          var sd = S.dF(style);
          set('--rb-accent', style === 'sorbet' ? (dark ? sd.accent.dark : sd.accent.light) : null);
          set('--rb-accent-fg', style === 'sorbet' ? (dark ? sd.accent.darkForeground : sd.accent.lightForeground) : null);
        } else {
          var acc = P.Qx(state.accent);
          set('--rb-accent', dark ? acc.dark : acc.light);
          set('--rb-accent-fg', dark ? acc.darkForeground : acc.lightForeground);
        }
        var font = P.Qr({ font: preset ? preset.font : 'default', style: style });
        set('--rb-font-sans', font && font.exportStack ? font.exportStack : null);
      }
    };
  }
};
