'use strict';

const { sha256Canonical } = require('../intake/intake-shield');

/**
 * Reconcilia a cardinalidade real de itens do cliente contra o invariante matemático
 * do componente doado (ex.: anel WebGL que exige >= 12 meshes recebendo 8 projetos reais).
 */
function reconcileCardinality({ componentId, clientItems, invariant }) {
  if (!Array.isArray(clientItems)) {
    throw new Error(`CARDINALITY_INVALID_ITEMS:${componentId}`);
  }
  const count = clientItems.length;
  const minItems = invariant?.minItems || 1;
  const maxItems = invariant?.maxItems || Infinity;
  const strategy = invariant?.fallbackStrategy || 'reflow-grid';

  if (count === 0) {
    return {
      status: 'blocked',
      reason: 'ZERO_CLIENT_ITEMS',
      componentId,
      sourceCount: 0,
      renderCount: 0,
      renderItems: [],
      adaptationApplied: 'none'
    };
  }

  if (count >= minItems && count <= maxItems) {
    return {
      status: 'exact',
      componentId,
      sourceCount: count,
      renderCount: count,
      renderItems: clientItems.map((item, idx) => ({
        ...item,
        _slotIndex: idx,
        _sourceIndex: idx,
        _cyclicReplica: false
      })),
      adaptationApplied: 'none'
    };
  }

  if (count < minItems) {
    if (strategy === 'duplicate-ring') {
      const multiplier = Math.ceil(minItems / count);
      const renderItems = [];
      for (let m = 0; m < multiplier; m++) {
        for (let i = 0; i < count; i++) {
          renderItems.push({
            ...clientItems[i],
            _slotIndex: renderItems.length,
            _sourceIndex: i,
            _cyclicReplica: m > 0
          });
        }
      }
      return {
        status: 'reconciled',
        componentId,
        sourceCount: count,
        renderCount: renderItems.length,
        multiplier,
        renderItems,
        adaptationApplied: 'duplicate-ring'
      };
    }

    if (strategy === 'reflow-grid') {
      const columns = Math.min(count, Math.max(1, Math.min(3, count)));
      return {
        status: 'reconciled',
        componentId,
        sourceCount: count,
        renderCount: count,
        recommendedColumns: columns,
        renderItems: clientItems.map((item, idx) => ({
          ...item,
          _slotIndex: idx,
          _sourceIndex: idx,
          _cyclicReplica: false
        })),
        adaptationApplied: 'reflow-grid'
      };
    }

    if (strategy === 'disable-pin') {
      return {
        status: 'reconciled',
        componentId,
        sourceCount: count,
        renderCount: count,
        disableHorizontalPin: true,
        renderItems: clientItems.map((item, idx) => ({
          ...item,
          _slotIndex: idx,
          _sourceIndex: idx,
          _cyclicReplica: false
        })),
        adaptationApplied: 'disable-pin'
      };
    }
  }

  // count > maxItems
  return {
    status: 'reconciled',
    componentId,
    sourceCount: count,
    renderCount: maxItems,
    renderItems: clientItems.slice(0, maxItems).map((item, idx) => ({
      ...item,
      _slotIndex: idx,
      _sourceIndex: idx,
      _cyclicReplica: false
    })),
    overflowItemsCount: count - maxItems,
    adaptationApplied: 'truncate-safe'
  };
}

/**
 * Gera envelope CSS Baseline 2026 seguro contra vazamentos e bugs de especificidade
 * (ex.: `.vx a { color: inherit }` vencendo `.vx-cta { color: var(--bg) }`).
 */
function buildIsolatedCapsuleCssEnvelope({ capsuleId, rawCss, jobCssVars = {} }) {
  if (!capsuleId || !/^[a-z0-9-]+$/.test(capsuleId)) {
    throw new Error(`INVALID_CAPSULE_ID:${capsuleId}`);
  }

  // Remove !important e zera especificidade de seletores genéricos de elemento raiz via :where()
  const neutralizedCss = String(rawCss || '')
    .replace(/\s*!important/gi, '')
    .replace(
      /(^|\n)\s*(\.[a-zA-Z0-9_-]+)\s+(a|p|h[1-6]|span|button|ul|li|img)\s*\{/g,
      '$1:where($2) $3 {'
    );

  const varLines = Object.entries(jobCssVars)
    .map(([k, v]) => `      ${k.startsWith('--') ? k : `--${k}`}: ${v};`)
    .join('\n');

  const scopeBodyLines = [
    '    :scope {',
    '      color: var(--job-ink-primary, inherit);',
    '      font-family: var(--job-font-body, inherit);',
    ...(varLines ? [varLines] : []),
    '    }'
  ];

  const indentedRules = neutralizedCss
    .split('\n')
    .map((line) => (line.trim() ? `    ${line}` : ''))
    .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
    .join('\n');

  return [
    '@layer base, shell, capsules, overrides;',
    '',
    '@layer capsules {',
    `  @scope ([data-dna-capsule="${capsuleId}"]) to ([data-kinetic-slot], [data-nested-capsule]) {`,
    ...scopeBodyLines,
    indentedRules,
    '  }',
    '}'
  ].join('\n');
}

/**
 * Harmoniza uma doação pontual dentro do Global Base Host (regra 70/30).
 * Remove superfície do doador, remapeia para tokens Job, acopla ao UniversalScrollBus
 * e reconcilia cardinalidade antes de qualquer síntese de código.
 */
function harmonizeScopedDonation({
  globalBaseHost,
  donation,
  jobTokens,
  artDirectionIR,
  clientItems,
  cardinalityInvariant
}) {
  if (!globalBaseHost?.source) {
    throw new Error('HARMONIZER_MISSING_GLOBAL_BASE_HOST');
  }
  if (!donation?.targetScope) {
    throw new Error('HARMONIZER_MISSING_DONATION_SCOPE');
  }

  const strippedSurface = {
    donorColorsRemoved: true,
    donorTypographyRemoved: true,
    donorBrandingRemoved: true,
    preservedMechanic: donation.extractedMechanic || 'unspecified-mechanic'
  };

  const reboundCssVars = {
    '--job-surface-canvas': 'var(--color-surface-canvas)',
    '--job-surface-elevated': 'var(--color-surface-elevated)',
    '--job-ink-primary': 'var(--color-ink-primary)',
    '--job-ink-muted': 'var(--color-ink-muted)',
    '--job-accent-signal': 'var(--color-accent-signal)',
    '--job-border-hairline': 'var(--color-border-hairline)'
  };

  const cardinality =
    cardinalityInvariant && Array.isArray(clientItems)
      ? reconcileCardinality({
          componentId: donation.targetScope,
          clientItems,
          invariant: cardinalityInvariant
        })
      : null;

  const harmonizedPlan = {
    globalBaseHost: globalBaseHost.source,
    authoritySplit: { baseShare: 0.75, donationShare: 0.25 },
    targetScope: donation.targetScope,
    donorSource: donation.donorSource || 'inline-pattern',
    strippedSurface,
    reboundCssVars,
    scrollBusBinding: {
      bus: 'UniversalScrollBus',
      regime: artDirectionIR?.aestheticSignature?.scrollRegime || 'inertia-smooth'
    },
    cardinality,
    jobTokenKeysBound: Object.keys(jobTokens || {}).sort()
  };

  return {
    ...harmonizedPlan,
    harmonizationHash: sha256Canonical(harmonizedPlan)
  };
}

module.exports = {
  reconcileCardinality,
  buildIsolatedCapsuleCssEnvelope,
  harmonizeScopedDonation
};
