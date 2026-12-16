'use strict';
function fixturePlan(origin) {
  const scenario = (id, touch) => ({ id, viewport: { width: touch ? 390 : 900, height: 650 }, touch, reducedMotion: false,
    steps: [{ id: 'initial', actions: [], settleMs: 50 }, { id: 'scroll', actions: [{ type: 'scroll', target: 'document', fraction: 0.5 }], settleMs: 50 },
      { id: 'open', actions: [{ type: 'click', target: '#toggle' }], settleMs: 50 }, { id: 'close', actions: [{ type: 'click', target: '#toggle' }], settleMs: 50 }],
    probes: [{ id: 'structure', target: '#main', kind: 'structure', facet: 'structure', steps: ['initial', 'open'] },
      { id: 'type', target: 'h1', kind: 'typography', facet: 'typography', steps: ['initial'] },
      { id: 'motion', target: '#rail', kind: 'style', property: 'transform', facet: 'motion', steps: ['initial', 'scroll'], change: { from: 'initial', to: 'scroll' } },
      { id: 'state', target: '#toggle', kind: 'attribute', property: 'aria-expanded', facet: 'interaction', steps: ['initial', 'open', 'close'], change: { from: 'initial', to: 'open' } }] });
  return { schemaVersion: '1.0.0', id: 'isolated-transfer', budgets: { navigationMs: 5000, actionMs: 1500, maxNodes: 100, maxRules: 100,
    maxTextRects: 100, maxSnapshots: 4, blockMedia: true, scenarioMs: 15000 },
    references: [{ slug: 'native-flow', family: 'editorial', sourceUrl: `${origin}/flow` }, { slug: 'native-grid', family: 'portfolio', sourceUrl: `${origin}/grid` }]
      .map(ref => ({ ...ref, scenarios: [scenario('desktop', false), scenario('mobile', true)] })) };
}
function markup(grid = false) {
  return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>
    body{margin:0} main{display:${grid ? 'grid' : 'block'};font-family:serif} h1{font-size:34px;animation:headline 2s both paused}
    @keyframes headline{from{opacity:1}to{opacity:.9}}
    #toggle{position:fixed;top:5px;right:5px} #rail{height:30px;width:180px;background:#123;transform:translateX(0px)} .spacer{height:1500px}
    @media(max-width:600px){h1{font-size:28px}}
    </style><main id="main"><h1>${grid ? 'Grid fixture' : 'Flow fixture'}</h1><div id="rail"></div><button id="toggle" aria-expanded="false">Toggle</button>
    <section id="panel" hidden>State content</section><div class="spacer"></div></main><script>
    toggle.onclick=()=>{toggle.setAttribute('aria-expanded',toggle.getAttribute('aria-expanded')==='true'?'false':'true');panel.hidden=!panel.hidden};
    addEventListener('scroll',()=>{rail.style.transform='translateX('+(-scrollY/4)+'px)'});
    </script>`;
}
module.exports = { fixturePlan, markup };
