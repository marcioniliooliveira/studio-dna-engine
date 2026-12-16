/**
 * ICM (Interpretable Context Methodology) — Context Router & Boundary Guard
 *
 * Garante que agentes e sub-processos leiam apenas os arquivos estritamente autorizados,
 * prevenindo vazamento de contexto entre clientes, suportando crossover controlado por
 * `referenceGenome` multi-eixo e evitando consumo excessivo de tokens.
 */

const path = require('path');
const fs = require('node:fs');
const {
  STAGES,
  STAGE_CONTRACTS,
  GENOME_AXES,
  validateReferenceGenome,
  extractAuthorizedRefSlugs
} = require('./contracts');

const SHARED_VAULT_ENTRIES = new Set([
  'INDEX.json',
  'README.md',
  'evidence',
  'patterns',
  'templates'
]);

function buildDonorReferences(referenceGenome) {
  if (!referenceGenome || typeof referenceGenome !== 'object' || !referenceGenome.donors) {
    return {};
  }

  const donorRefs = {};
  for (const axis of GENOME_AXES) {
    const slug = referenceGenome.donors[axis];
    if (typeof slug === 'string' && slug.trim().length > 0) {
      const cleanSlug = slug.trim();
      donorRefs[axis] = {
        slug: cleanSlug,
        dnaIr: `design-vault/${cleanSlug}/dna-ir.json`,
        tokens: `design-vault/${cleanSlug}/tokens.json`,
        ingestionBrief: `design-vault/${cleanSlug}/INGESTION_BRIEF.md`
      };
    }
  }
  return donorRefs;
}

class ContextRouter {
  constructor(projectRoot = process.cwd()) {
    this.projectRoot = path.resolve(projectRoot);
  }

  /**
   * Valida se um conjunto de caminhos de leitura respeita as restrições do estágio,
   * o isolamento de clientes e o escopo de referências autorizadas (única ou genoma).
   */
  validateContextAccess(stageName, filePaths = [], options = {}) {
    const { activeClientSlug, selectedRefSlug, referenceGenome } = options;
    const contract = STAGE_CONTRACTS[stageName];

    if (!contract) {
      throw new Error(`[ICM] Estágio desconhecido: "${stageName}"`);
    }

    const violations = [];
    const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (activeClientSlug !== undefined && !slug.test(activeClientSlug) || selectedRefSlug !== undefined && !slug.test(selectedRefSlug)) {
      violations.push('Invalid active client or reference scope');
    }

    // 0. Validar integridade do referenceGenome (fail-closed)
    if (referenceGenome !== undefined) {
      const genomeRes = validateReferenceGenome(referenceGenome);
      if (!genomeRes.valid) {
        violations.push(`ReferenceGenome inválido: ${genomeRes.error}`);
      } else if (
        typeof selectedRefSlug === 'string' &&
        selectedRefSlug.trim().length > 0 &&
        selectedRefSlug.trim() !== referenceGenome.primary.trim()
      ) {
        violations.push(
          `Conflito de escopo de referência: selectedRefSlug ("${selectedRefSlug}") diverge de referenceGenome.primary ("${referenceGenome.primary}")`
        );
      }
    }

    const authorizedRefSlugs = new Set(
      extractAuthorizedRefSlugs({ selectedRefSlug, referenceGenome })
    );

    const buildRefViolation = (normalizedPath) => {
      if (referenceGenome) {
        return `Unselected reference access: Tentativa de ler "${normalizedPath}" fora do referenceGenome autorizado [${Array.from(authorizedRefSlugs).join(', ')}]`;
      }
      return `Unselected reference access: Tentativa de ler "${normalizedPath}" enquanto a referência ativa é "${selectedRefSlug}"`;
    };

    for (const rawPath of filePaths) {
      if (typeof rawPath !== 'string' || !rawPath.trim()) { violations.push('Invalid context path'); continue; }
      const relativePath = path
        .relative(this.projectRoot, path.resolve(this.projectRoot, rawPath))
        .replace(/\\/g, '/');
      const normalizedPath = process.platform === 'win32' ? relativePath.toLowerCase() : relativePath;

      if (normalizedPath.startsWith('..') || path.isAbsolute(relativePath)) {
        violations.push(`Path traversal bloqueado fora do workspace: "${rawPath}"`);
        continue;
      }
      // Check existing ancestors too: a not-yet-created artifact can be routed through a junction.
      let existing = path.resolve(this.projectRoot, rawPath);
      while (!fs.existsSync(existing) && path.dirname(existing) !== existing) existing = path.dirname(existing);
      if (fs.existsSync(this.projectRoot) && fs.existsSync(existing)) {
        const realRelative = path.relative(fs.realpathSync(this.projectRoot), fs.realpathSync(existing));
        if (realRelative.startsWith('..') || path.isAbsolute(realRelative)) {
          violations.push(`Context path escapes workspace through a link: "${rawPath}"`); continue;
        }
        if (realRelative.toLowerCase() !== path.relative(this.projectRoot, existing).toLowerCase()) {
          const linkedAccess = this.validateContextAccess(stageName, [fs.realpathSync(existing)], options);
          if (!linkedAccess.allowed) { violations.push(...linkedAccess.violations); continue; }
        }
      }
      if (['clientes', 'copias', 'design-vault'].includes(normalizedPath)) {
        violations.push(`Collection-wide context is not authorized: "${rawPath}"`); continue;
      }

      // 1. Verificar vazamento entre clientes
      if (normalizedPath.startsWith('clientes/')) {
        const parts = normalizedPath.split('/');
        const clientInPath = parts[1];
        if (!activeClientSlug || clientInPath !== activeClientSlug) {
          violations.push(`Cross-client access violado: Tentativa de ler "${normalizedPath}" enquanto o cliente ativo é "${activeClientSlug}"`);
        }
      }

      // 2. Verificar leitura não autorizada de cópias brutas
      if (normalizedPath.startsWith('copias/')) {
        const parts = normalizedPath.split('/');
        const refInPath = parts[1];
        if (!authorizedRefSlugs.has(refInPath)) {
          violations.push(buildRefViolation(normalizedPath));
        }
      }

      // 3. Verificar leitura não autorizada de espécimes fora do escopo em design-vault/
      if (normalizedPath.startsWith('design-vault/')) {
        const parts = normalizedPath.split('/');
        const entryInPath = parts[1];
        if (
          entryInPath &&
          ![...SHARED_VAULT_ENTRIES].some(entry => (process.platform === 'win32' ? entry.toLowerCase() : entry) === entryInPath) &&
          !authorizedRefSlugs.has(entryInPath)
        ) {
          violations.push(buildRefViolation(normalizedPath));
        }
      }

      // 4. Verificar padrões proibidos específicos do contrato
      for (const pattern of contract.forbiddenPatterns || []) {
        if (pattern.test(normalizedPath)) {
          violations.push(`Padrão proibido pelo estágio ${stageName}: "${normalizedPath}"`);
        }
      }
    }

    return {
      allowed: violations.length === 0,
      violations
    };
  }

  /**
   * Retorna os caminhos canônicos e restritos que um estágio deve carregar.
   * Suporta tanto `refSlug` legado quanto `referenceGenome` multi-eixo (doadoras
   * recebem apenas artefatos compactos L0/L1, nunca `skeleton.html`).
   */
  resolveStageInputs(stageName, options = {}) {
    const { clientSlug, refSlug, referenceGenome } = options;
    if (options.mechanismContext) return this.resolveMechanismInputs(stageName, options);

    if (referenceGenome !== undefined) {
      const genomeRes = validateReferenceGenome(referenceGenome);
      if (!genomeRes.valid) {
        throw new Error(`[ICM] referenceGenome inválido: ${genomeRes.error}`);
      }
    }

    const primaryRef = refSlug || (referenceGenome && referenceGenome.primary) || null;
    const hasGenome = Boolean(referenceGenome);
    const donorReferences = hasGenome ? buildDonorReferences(referenceGenome) : undefined;

    switch (stageName) {
      case STAGES.STAGE_01_REFERENCE_SELECTION:
        return {
          vaultIndex: 'design-vault/INDEX.json',
          clientBriefing: clientSlug ? `clientes/${clientSlug}/briefing.json` : null
        };

      case STAGES.STAGE_02_BRAND_SPEC: {
        const base = {
          referenceTokens: primaryRef ? `design-vault/${primaryRef}/tokens.json` : null,
          brandTemplate: primaryRef ? `design-vault/${primaryRef}/brand-spec.template.json` : null,
          clientSpec: clientSlug ? `clientes/${clientSlug}/brand-spec.json` : null
        };
        if (hasGenome) {
          base.referenceDnaIr = primaryRef ? `design-vault/${primaryRef}/dna-ir.json` : null;
          base.donorReferences = donorReferences;
        }
        return base;
      }

      case STAGES.STAGE_03_SLOT_COMPOSITION: {
        const base = {
          referenceSlots: primaryRef ? `design-vault/${primaryRef}/content-slots.json` : null,
          clientBrandSpec: clientSlug ? `clientes/${clientSlug}/brand-spec.json` : null
        };
        if (hasGenome) {
          base.referenceDnaIr = primaryRef ? `design-vault/${primaryRef}/dna-ir.json` : null;
          base.donorReferences = donorReferences;
        }
        return base;
      }

      case STAGES.STAGE_04_BUILD_COMPILATION: {
        const base = {
          skeletonHtml: primaryRef ? `design-vault/${primaryRef}/skeleton.html` : null,
          contentSlots: clientSlug ? `clientes/${clientSlug}/content-slots.json` : null,
          brandSpec: clientSlug ? `clientes/${clientSlug}/brand-spec.json` : null,
          targetOutput: clientSlug ? `clientes/${clientSlug}/site/index.html` : null
        };
        if (hasGenome) {
          base.referenceDnaIr = primaryRef ? `design-vault/${primaryRef}/dna-ir.json` : null;
          base.donorReferences = donorReferences;
        }
        return base;
      }

      case STAGES.STAGE_05_QUALITY_GATE:
        return {
          sitePath: clientSlug ? `clientes/${clientSlug}/site/index.html` : null,
          dnaPath: clientSlug ? `clientes/${clientSlug}/DNA.md` : null
        };

      default:
        throw new Error(`[ICM] Estágio não mapeado: ${stageName}`);
    }
  }

  resolveMechanismInputs(stageName, { clientSlug, refSlug, mechanismContext, purpose = 'review', readinessId, variationPlanId, evaluationId }) {
    if (!STAGE_CONTRACTS[stageName] || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(clientSlug ?? '')) throw new Error('ICM_MECHANISM_SCOPE_REQUIRED');
    if (!['review', 'base-recovery', 'variant', 'candidate-review'].includes(purpose)) throw new Error('ICM_MECHANISM_PURPOSE_INVALID');
    const { rootDir, l1Ref, directionRef } = mechanismContext;
    const root = path.resolve(this.projectRoot, rootDir);
    const paths = [root, path.resolve(root, l1Ref?.path ?? '')];
    if (directionRef) paths.push(path.resolve(root, directionRef.path));
    const access = this.validateContextAccess(stageName, paths, { activeClientSlug: clientSlug, selectedRefSlug: refSlug });
    if (!access.allowed) throw new Error(`ICM_MECHANISM_CONTEXT_DENIED:${access.violations.join('|')}`);
    const context = require('../../src/pipeline/compiler-context').loadCompilerContext({ rootDir: root, l1Ref });
    if (directionRef) {
      const direction = require('../../src/design/mechanism-art-direction').loadMechanismDirection({ rootDir: root, ref: directionRef, compilerContext: context });
      if (direction.clientScope !== clientSlug) throw new Error('ICM_MECHANISM_DIRECTION_SCOPE_MISMATCH');
    }
    if (stageName !== STAGES.STAGE_01_REFERENCE_SELECTION && !directionRef) throw new Error('ICM_MECHANISM_DIRECTION_REQUIRED');
    for (const value of [readinessId, variationPlanId, evaluationId].filter(value => value !== undefined)) {
      if (!/^sha256:[a-f0-9]{64}$/.test(value)) throw new Error('ICM_MECHANISM_AUTHORITY_ID_INVALID');
    }
    if (['variant', 'candidate-review'].includes(purpose) && (!readinessId || !variationPlanId)) throw new Error('ICM_MECHANISM_VARIATION_AUTHORITY_REQUIRED');
    if (purpose === 'candidate-review' && !evaluationId) throw new Error('ICM_MECHANISM_EVALUATION_REQUIRED');
    return { mode: 'mechanisms', stage: stageName, clientScope: clientSlug, referenceSlug: refSlug ?? null, purpose,
      contextRoot: root, l1Ref: context.l1Ref, directionRef: directionRef ?? null, captureStatus: context.captureStatus,
      authorization: { status: 'requires-current-authority-check', readinessId: readinessId ?? null,
        variationPlanId: variationPlanId ?? null, evaluationId: evaluationId ?? null } };
  }
}

module.exports = {
  ContextRouter,
  SHARED_VAULT_ENTRIES
};
