'use strict';

/**
 * Builds the single shared browser runtime: Webpack-compatible module loader +
 * component resolver + generic capsule toolbar (variant / light-dark / adapter controls).
 */
function buildRuntimeJs({ closureIds, modules, meta, themeExtensionSrc }) {
  const entries = closureIds
    .filter(id => modules[id])
    .map(id => `  ${JSON.stringify(id)}: ${modules[id]}`);

  return `/* Component Harvest Runtime — ${meta.adapterId} (${Object.keys(meta.components).length} components, ${entries.length} modules) */
(function (global) {
  'use strict';
  if (typeof global.process === 'undefined') global.process = { env: { NODE_ENV: 'production' } };

  var MODULES = {
${entries.join(',\n')}
  };
  var CACHE = {};
  function req(id) {
    var c = CACHE[id];
    if (c !== undefined) return c.exports;
    var factory = MODULES[id];
    if (!factory) throw new Error('Harvest runtime: missing module ' + id);
    var module = (CACHE[id] = { exports: {} });
    factory.call(module.exports, module, module.exports, req);
    return module.exports;
  }
  req.m = MODULES;
  req.c = CACHE;
  req.g = global;
  req.o = function (o, p) { return Object.prototype.hasOwnProperty.call(o, p); };
  req.d = function (exp, def) {
    for (var k in def) if (req.o(def, k) && !req.o(exp, k)) Object.defineProperty(exp, k, { enumerable: true, get: def[k] });
  };
  req.r = function (exp) {
    if (typeof Symbol !== 'undefined' && Symbol.toStringTag) Object.defineProperty(exp, Symbol.toStringTag, { value: 'Module' });
    Object.defineProperty(exp, '__esModule', { value: true });
  };
  req.n = function (mod) {
    var getter = mod && mod.__esModule ? function () { return mod['default']; } : function () { return mod; };
    req.d(getter, { a: getter });
    return getter;
  };
  req.t = function (value, mode) {
    if (mode & 1) value = req(value);
    return value;
  };
  // Optional async chunks absent from the closure stay pending (never reject).
  req.e = function (chunkId) { return MODULES[chunkId] ? Promise.resolve() : new Promise(function () {}); };
  req.p = '/';
  req.u = function (id) { return id + '.js'; };

  var META = ${JSON.stringify(meta)};
  var React = req(META.runtime.react);
  var ReactDOMClient = req(META.runtime.reactDomClient);
  var roots = new WeakMap();

  class HarvestErrorBoundary extends React.Component {
    constructor(p) { super(p); this.state = { error: null }; }
    static getDerivedStateFromError(error) { return { error: error }; }
    render() {
      if (this.state.error) {
        return React.createElement('div', { className: 'harvest-error', style: { padding: 24, color: '#dc2626', font: '13px monospace' } },
          'Component render error: ' + (this.state.error && this.state.error.message || String(this.state.error)));
      }
      return this.props.children;
    }
  }

  function getPath(obj, path) {
    for (var i = 0; i < path.length && obj != null; i++) obj = obj[path[i]];
    return obj;
  }

  function resolve(slug, variant) {
    var info = META.components[slug];
    if (!info) return null;
    var v = variant && variant !== 'default' && info.variants && info.variants[variant];
    if (v) {
      var vc = getPath(req(v.modId), v.exportPath);
      if (vc) return { Component: vc, minHeight: v.minHeight || info.minHeight };
    }
    return { Component: getPath(req(info.modId), info.exportPath), minHeight: info.minHeight };
  }

  function mount(slug, el, opts) {
    var r = resolve(slug, (opts || {}).variant);
    if (!r || !r.Component) throw new Error('Component not found: ' + slug);
    if (r.minHeight) el.style.minHeight = r.minHeight + 'px';
    var root = roots.get(el);
    if (!root) { root = ReactDOMClient.createRoot(el); roots.set(el, root); }
    root.render(React.createElement(HarvestErrorBoundary, { key: slug + ':' + (opts || {}).variant },
      React.createElement(r.Component, null)));
    return r;
  }

  var ext = ${themeExtensionSrc ? `(${themeExtensionSrc})(req, META)` : 'null'} || {};
  var controls = ext.controls || [];
  var STORE_KEY = 'harvest:' + META.adapterId;

  function loadState() {
    var stored = {};
    try { stored = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) {}
    var sp = new URLSearchParams(location.search);
    var state = { variant: sp.get('variant') || stored.variant || 'default', mode: sp.get('mode') || stored.mode || 'light' };
    controls.forEach(function (c) { state[c.key] = sp.get(c.key) || stored[c.key] || c.default; });
    return state;
  }

  function applyTheme(state) {
    document.documentElement.classList.toggle(META.darkClass, state.mode === 'dark');
    document.documentElement.style.colorScheme = state.mode;
    if (ext.applyTheme) ext.applyTheme(state);
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function mountCapsule(slug, stage, toolbar) {
    var state = loadState();
    var info = META.components[slug] || {};
    var variants = ['default'].concat(META.variants);

    function btn(group, val, label) {
      return '<button type="button" data-act="' + group + '" data-val="' + esc(val) + '" class="hv-btn' + (state[group] === val ? ' hv-active' : '') + '">' + esc(label) + '</button>';
    }
    function render() {
      if (!toolbar) return;
      var src = state.variant === 'default' ? slug + '.jsx' : slug + '.' + state.variant + '.jsx';
      toolbar.innerHTML = '<div class="hv-inner">' +
        '<a class="hv-link" href="../../index.html">&larr; All ' + Object.keys(META.components).length + '</a>' +
        '<span class="hv-title"><strong>' + esc(slug) + '</strong> <span class="hv-dim">' + esc(info.category || '') + '</span></span>' +
        (variants.length > 1 ? '<span class="hv-group">' + variants.map(function (v) { return btn('variant', v, v); }).join('') + '</span>' : '') +
        '<span class="hv-group">' + btn('mode', 'light', 'Light') + btn('mode', 'dark', 'Dark') + '</span>' +
        controls.map(function (c) {
          return '<label class="hv-field">' + esc(c.label) + ' <select data-sel="' + esc(c.key) + '">' +
            c.options.map(function (o) { return '<option value="' + esc(o.id) + '"' + (String(state[c.key]) === String(o.id) ? ' selected' : '') + '>' + esc(o.label) + '</option>'; }).join('') +
            '</select></label>';
        }).join('') +
        '<a class="hv-link" target="_blank" href="./' + esc(src) + '">View .jsx</a></div>';
      toolbar.querySelectorAll('[data-act]').forEach(function (b) {
        b.addEventListener('click', function () { state[b.getAttribute('data-act')] = b.getAttribute('data-val'); sync(); });
      });
      toolbar.querySelectorAll('[data-sel]').forEach(function (s) {
        s.addEventListener('change', function () {
          var key = s.getAttribute('data-sel');
          state[key] = s.value;
          if (ext.onControlChange) ext.onControlChange(key, s.value, state);
          sync();
        });
      });
    }
    function sync() {
      applyTheme(state);
      mount(slug, stage, { variant: state.variant });
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
      render();
    }
    sync();
    return { getState: function () { return Object.assign({}, state); }, setState: function (p) { Object.assign(state, p); sync(); } };
  }

  global.HarvestRuntime = {
    mount: mount,
    mountCapsule: mountCapsule,
    applyTheme: applyTheme,
    require: req,
    meta: META,
    listSlugs: function () { return Object.keys(META.components); }
  };
})(window);
`;
}

module.exports = { buildRuntimeJs };
