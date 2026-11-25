/**
 * ICM (Interpretable Context Methodology) — Context Router & Boundary Guard
 *
 * Garante que agentes e sub-processos leiam apenas os arquivos estritamente autorizados,
 * prevenindo vazamento de contexto entre clientes, suportando crossover controlado por
 * `referenceGenome` multi-eixo e evitando consumo excessivo de tokens.
 */

const path = require('path');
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
      const normalizedPath = path
        .relative(this.projectRoot, path.resolve(this.projectRoot, rawPath))
        .replace(/\\/g, '/');

      if (normalizedPath.startsWith('..')) {
        violations.push(`Path traversal bloqueado fora do workspace: "${rawPath}"`);
        continue;
      }

      // 1. Verificar vazamento entre clientes
      if (normalizedPath.startsWith('clientes/')) {
        const parts = normalizedPath.split('/');
        const clientInPath = parts[1];
        if (activeClientSlug && clientInPath !== activeClientSlug) {
          violations.push(`Cross-client access violado: Tentativa de ler "${normalizedPath}" enquanto o cliente ativo é "${activeClientSlug}"`);
        }
      }

      // 2. Verificar leitura não autorizada de cópias brutas
      if (normalizedPath.startsWith('copias/')) {
        const parts = normalizedPath.split('/');
        const refInPath = parts[1];
        if (authorizedRefSlugs.size > 0 && !authorizedRefSlugs.has(refInPath)) {
          violations.push(buildRefViolation(normalizedPath));
        }
      }

      // 3. Verificar leitura não autorizada de espécimes fora do escopo em design-vault/
      if (normalizedPath.startsWith('design-vault/')) {
        const parts = normalizedPath.split('/');
        const entryInPath = parts[1];
        if (
          entryInPath &&
          !SHARED_VAULT_ENTRIES.has(entryInPath) &&
          authorizedRefSlugs.size > 0 &&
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
}

module.exports = {
  ContextRouter,
  SHARED_VAULT_ENTRIES
};
