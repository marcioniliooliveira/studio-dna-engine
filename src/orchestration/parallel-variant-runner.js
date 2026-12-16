'use strict';

const path = require('node:path');

function normalizeLockPath(p) {
  return path.posix.normalize(String(p || '').replace(/\\/g, '/')).replace(/\/+$/, '');
}

/**
 * Verifica que nenhum par de variantes compartilha ou contém o writePath de outra
 * (previne race conditions no filesystem durante fan-out paralelo).
 */
function assertDisjointWritePaths(variantSpecs) {
  if (!Array.isArray(variantSpecs) || variantSpecs.length === 0) {
    throw new Error('PARALLEL_RUNNER_EMPTY_SPECS');
  }
  const normalized = variantSpecs.map((spec, idx) => {
    const p = normalizeLockPath(spec?.writePath);
    if (!p || p.includes('..')) {
      throw new Error(`UNSAFE_OR_EMPTY_WRITE_PATH:${idx}`);
    }
    return { variantId: spec.variantId || `v-${idx}`, writePath: p };
  });

  for (let i = 0; i < normalized.length; i++) {
    for (let j = i + 1; j < normalized.length; j++) {
      const a = normalized[i].writePath;
      const b = normalized[j].writePath;
      if (a === b || a.startsWith(`${b}/`) || b.startsWith(`${a}/`)) {
        throw new Error(
          `WRITE_LOCK_COLLISION:${normalized[i].variantId}(${a})<->${normalized[j].variantId}(${b})`
        );
      }
    }
  }
  return true;
}

/**
 * Executa tarefas assíncronas com semáforo de concorrência limitada (seguro para low-spec).
 */
async function runWithConcurrencyLimit(items, maxConcurrency, workerFn) {
  const limit = Math.max(1, Number(maxConcurrency) || 2);
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      const t0 = Date.now();
      try {
        const value = await workerFn(items[idx], idx);
        results[idx] = {
          status: 'fulfilled',
          durationMs: Date.now() - t0,
          value
        };
      } catch (err) {
        results[idx] = {
          status: 'rejected',
          durationMs: Date.now() - t0,
          error: err instanceof Error ? err.message : String(err)
        };
      }
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

/**
 * Fan-out paralelo das 3 Variantes Composicionais Ortogonais (V3).
 * Cada variante é isolada por write-lock e executada sem bloquear as irmãs.
 */
async function executeParallelVariants({
  variantSpecs,
  executorFn,
  maxConcurrency = 3
}) {
  require('../quality/mechanism-readiness').denyLegacy('arbitrary-variant-executor');
  assertDisjointWritePaths(variantSpecs);
  if (typeof executorFn !== 'function') {
    throw new Error('PARALLEL_RUNNER_EXECUTOR_REQUIRED');
  }

  const wallStart = Date.now();
  const outcomes = await runWithConcurrencyLimit(variantSpecs, maxConcurrency, async (spec) => {
    return executorFn(spec);
  });
  const wallDurationMs = Date.now() - wallStart;
  const sumDurationMs = outcomes.reduce((acc, o) => acc + o.durationMs, 0);

  return {
    wallDurationMs,
    sumDurationMs,
    effectiveSpeedup: wallDurationMs > 0 ? Number((sumDurationMs / wallDurationMs).toFixed(2)) : 1,
    allSucceeded: outcomes.every((o) => o.status === 'fulfilled'),
    variants: variantSpecs.map((spec, idx) => ({
      variantId: spec.variantId,
      writePath: spec.writePath,
      ...outcomes[idx]
    }))
  };
}

/**
 * Cache de Prefetch em Background (somente leitura): enquanto o designer analisa
 * a Seção N no Workbench, pré-compila o pacote L0/L1 da Seção N+1 sem mutar arquivos.
 */
class SectionPrefetchQueue {
  constructor() {
    this.cache = new Map();
    this.inFlight = new Map();
  }

  prefetch(key, loaderFn) {
    if (this.cache.has(key)) {
      return Promise.resolve(this.cache.get(key));
    }
    if (this.inFlight.has(key)) {
      return this.inFlight.get(key);
    }
    const promise = Promise.resolve()
      .then(() => loaderFn())
      .then((data) => {
        this.cache.set(key, { prefetchedAt: Date.now(), data });
        this.inFlight.delete(key);
        return this.cache.get(key);
      })
      .catch((err) => {
        this.inFlight.delete(key);
        throw err;
      });

    this.inFlight.set(key, promise);
    return promise;
  }

  consume(key) {
    return this.cache.get(key) || null;
  }

  invalidate(key) {
    this.cache.delete(key);
  }
}

module.exports = {
  assertDisjointWritePaths,
  runWithConcurrencyLimit,
  executeParallelVariants,
  SectionPrefetchQueue
};
