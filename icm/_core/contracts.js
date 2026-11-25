/**
 * ICM (Interpretable Context Methodology) — Stage Contracts & Schema Definitions
 *
 * Este módulo define os contratos formais para cada um dos 5 estágios canônicos
 * e valida os schemas estruturais do ICM (DNA-IR, Capability Graph, Mutation,
 * Constraint Graph e Reference Genome) em runtime com política fail-closed via Zod v4.
 */

const { z } = require('zod');

const STAGES = {
  STAGE_01_REFERENCE_SELECTION: '01-reference-selection',
  STAGE_02_BRAND_SPEC: '02-brand-spec',
  STAGE_03_SLOT_COMPOSITION: '03-slot-composition',
  STAGE_04_BUILD_COMPILATION: '04-build-compilation',
  STAGE_05_QUALITY_GATE: '05-quality-gate'
};

const STAGE_CONTRACTS = {
  [STAGES.STAGE_01_REFERENCE_SELECTION]: {
    name: 'Seleção de Referência Estrutural',
    requiredInputs: ['briefing'],
    optionalInputs: ['niche', 'targetAudience', 'mutationBudget'],
    forbiddenPatterns: [
      /node_modules/,
      /\.git/,
      /\.env/
    ],
    outputFiles: ['reference-selection.json'],
    validateOutput(data) {
      if (!isPlainObject(data)) {
        return { valid: false, error: 'Output deve ser um objeto JSON' };
      }

      const hasSelectedRef = typeof data.selectedRefSlug === 'string' && data.selectedRefSlug.trim().length > 0;
      const hasGenome = data.referenceGenome !== undefined;

      if (!hasSelectedRef && !hasGenome) {
        return { valid: false, error: 'selectedRefSlug ou referenceGenome é obrigatório' };
      }

      if (hasGenome) {
        const genomeRes = validateReferenceGenome(data.referenceGenome);
        if (!genomeRes.valid) {
          return { valid: false, error: `referenceGenome inválido: ${genomeRes.error}` };
        }
        if (hasSelectedRef && data.selectedRefSlug.trim() !== data.referenceGenome.primary.trim()) {
          return {
            valid: false,
            error: `Conflito entre selectedRefSlug ("${data.selectedRefSlug}") e referenceGenome.primary ("${data.referenceGenome.primary}")`
          };
        }
      }

      if (typeof data.compatibilityScore !== 'number' || data.compatibilityScore < 0 || data.compatibilityScore > 100) {
        return { valid: false, error: 'compatibilityScore deve ser um número entre 0 e 100' };
      }

      if (data.mutationBudget !== undefined) {
        const budgetRes = runSchemaValidation(
          MutationBudgetSchema,
          data.mutationBudget,
          'mutationBudget deve ser um objeto JSON'
        );
        if (!budgetRes.valid) {
          return { valid: false, error: `mutationBudget inválido: ${budgetRes.error}` };
        }
      }

      return { valid: true };
    }
  },

  [STAGES.STAGE_02_BRAND_SPEC]: {
    name: 'Especificação de Marca & DNA Lock',
    requiredInputs: ['brandName', 'selectedRefSlug', 'tokens'],
    optionalInputs: ['toneOfVoice', 'niche', 'whatsapp', 'palette', 'referenceGenome'],
    forbiddenPatterns: [
      /node_modules/,
      /\.git/,
      /\.env/
    ],
    outputFiles: ['brand-spec.json', 'DNA.md'],
    validateOutput(data) {
      if (!data || typeof data !== 'object') return { valid: false, error: 'Output deve ser um objeto JSON' };
      if (!data.brandName) return { valid: false, error: 'brandName é obrigatório' };
      if (!data.colors || !data.colors.primary) return { valid: false, error: 'colors.primary é obrigatório' };
      return { valid: true };
    }
  },

  [STAGES.STAGE_03_SLOT_COMPOSITION]: {
    name: 'Composição de Conteúdo & Anti-Slop',
    requiredInputs: ['brandSpec', 'referenceSlots'],
    optionalInputs: ['customCopy', 'referenceGenome'],
    forbiddenPatterns: [
      /node_modules/,
      /\.git/,
      /\.env/
    ],
    outputFiles: ['content-slots.json'],
    validateOutput(data, referenceSlots = {}) {
      if (!data || typeof data !== 'object') return { valid: false, error: 'Output deve ser um objeto JSON de slots' };

      const errors = [];
      const slots = data.slots || data;

      // Anti-slop: verificar se há resíduos óbvios ou slots vazios
      for (const [key, value] of Object.entries(slots)) {
        if (typeof value === 'string') {
          if (value.trim().length === 0) {
            errors.push(`Slot vazio detectado: "${key}"`);
          }
          if (/(lorem ipsum|placeholder|sample text|sua empresa aqui)/i.test(value)) {
            errors.push(`Slop/Placeholder detectado no slot "${key}": "${value}"`);
          }
        }
      }

      if (errors.length > 0) {
        return { valid: false, error: errors.join('; ') };
      }

      return { valid: true };
    }
  },

  [STAGES.STAGE_04_BUILD_COMPILATION]: {
    name: 'Compilação Determinística de Artefato',
    requiredInputs: ['skeletonHtmlPath', 'contentSlotsPath', 'brandSpecPath', 'outputPath'],
    optionalInputs: ['options', 'referenceGenome'],
    forbiddenPatterns: [
      /^clientes\/(?!active-client\/).+/
    ],
    outputFiles: ['index.html'],
    validateOutput(outputHtml) {
      if (typeof outputHtml !== 'string' || outputHtml.length < 100) {
        return { valid: false, error: 'Artefato HTML gerado é inválido ou muito curto' };
      }
      if (!outputHtml.includes('<!DOCTYPE html>') && !outputHtml.includes('<html')) {
        return { valid: false, error: 'Artefato HTML gerado não possui estrutura de documento válida' };
      }
      return { valid: true };
    }
  },

  [STAGES.STAGE_05_QUALITY_GATE]: {
    name: 'Quality Gate & Auditoria Independente',
    requiredInputs: ['sitePath'],
    optionalInputs: ['dnaPath'],
    forbiddenPatterns: [],
    outputFiles: ['linter-report.json'],
    validateOutput(report) {
      if (!report || typeof report !== 'object') return { valid: false, error: 'Relatório de auditoria inválido' };
      const gates = report.gates;
      if (!gates || !gates.antiSlop || !gates.console || !gates.network || !gates.structural) {
        return {
          valid: false,
          passed: false,
          error: 'Relatório de quality gate incompleto'
        };
      }

      const jsErrors = gates.console.errorsCount;
      const brokenImages = gates.structural.brokenImagesCount;
      const networkFailures = gates.network.failedRequestsCount;
      const gateResults = {
        antiSlop: gates.antiSlop.passed === true,
        console: gates.console.passed === true,
        network: gates.network.passed === true,
        structural: gates.structural.passed === true
      };
      const failedGates = Object.entries(gateResults)
        .filter(([, passed]) => !passed)
        .map(([name]) => name);
      const passed = failedGates.length === 0;

      return {
        valid: passed,
        passed,
        jsErrors,
        brokenImages,
        networkFailures,
        error: passed ? null : `Quality gate falhou: ${failedGates.join(', ')}`
      };
    }
  }
};

// ============================================================================
// Schemas Zod Canônicos (espelham icm/_core/*.schema.json + Reference Genome)
// ============================================================================

const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;
const COUPLED_LIBRARY_PATTERN = /(threejs|three\.js|gsap|spline|react|vue)/i;

const GENOME_AXES = ['spatial', 'motion', 'surface', 'interaction'];

const DNA_PARAM_CATEGORIES = [
  'geometry',
  'typography',
  'surface',
  'motion',
  'content',
  'composition',
  'interaction',
  'audio',
  'responsive',
  'performance'
];

const DNA_PARAM_TYPES = [
  'FontSpec',
  'ColorHex',
  'ColorGradient',
  'NumberRange',
  'LengthClamp',
  'TokenRef',
  'AssetRef',
  'FrequencyHz',
  'StringText',
  'Boolean',
  'Enum'
];

const DNA_PARAM_MUTABILITIES = ['invariant', 'mutable', 'derived', 'locked'];

const DNA_BINDING_ADAPTERS = [
  'css',
  'dom',
  'three',
  'gsap',
  'audio',
  'shader',
  'generic-js'
];

const CONSTRAINT_TYPES = ['hard', 'adaptive', 'invariant'];

const MUTATION_STATUSES = [
  'proposed',
  'resolved',
  'validated',
  'committed',
  'rejected',
  'reverted'
];

const NormalizedUnitSchema = z.number().min(0.0).max(1.0);

const NonEmptyRefSlugSchema = z.string().refine((val) => val.trim().length > 0, {
  message: 'Slug de referência deve ser uma string não vazia'
});

const ReferenceGenomeDonorsSchema = z.strictObject({
  spatial: NonEmptyRefSlugSchema.optional(),
  motion: NonEmptyRefSlugSchema.optional(),
  surface: NonEmptyRefSlugSchema.optional(),
  interaction: NonEmptyRefSlugSchema.optional()
});

const ReferenceGenomeSchema = z.looseObject({
  primary: NonEmptyRefSlugSchema,
  donors: ReferenceGenomeDonorsSchema.optional()
});

const CapabilityEntrySchema = z.looseObject({
  active: z.boolean(),
  confidence: NormalizedUnitSchema,
  driver: z.string().optional(),
  provenance: z.string().optional()
});

const CapabilityGraphSchema = z.record(z.string(), CapabilityEntrySchema);

const ConstraintCompensationSchema = z.looseObject({
  action: z.string().optional(),
  parameter: z.string().optional(),
  formula: z.string().optional()
});

const ConstraintItemSchema = z.looseObject({
  id: z.string().min(1),
  type: z.enum(CONSTRAINT_TYPES),
  source: z.string().min(1),
  target: z.string().min(1),
  rule: z.string().min(1),
  compensation: ConstraintCompensationSchema.optional()
});

const ConstraintGraphSchema = z.looseObject({
  constraints: z.array(ConstraintItemSchema)
});

const MutationBudgetSchema = z.looseObject({
  content: NormalizedUnitSchema.optional(),
  color: NormalizedUnitSchema.optional(),
  typography: NormalizedUnitSchema.optional(),
  material: NormalizedUnitSchema.optional(),
  motion: NormalizedUnitSchema.optional(),
  layout: NormalizedUnitSchema.optional(),
  interaction: NormalizedUnitSchema.optional(),
  structure: NormalizedUnitSchema.optional()
});

const MutationSchema = z.looseObject({
  mutationId: z.string().min(1),
  parentBuildHash: z.string().min(1),
  intent: z.looseObject({
    description: z.string().min(1),
    strategy: z.string().optional()
  }),
  budget: MutationBudgetSchema,
  requestedDelta: z.record(z.string(), z.unknown()),
  resolvedDelta: z.record(z.string(), z.unknown()).optional(),
  derivedCompensations: z.array(z.unknown()).optional(),
  localityScore: NormalizedUnitSchema.optional(),
  status: z.enum(MUTATION_STATUSES).optional()
});

const DnaIrSectionSchema = z.looseObject({
  id: z.string().min(1),
  role: z.string().min(1),
  domSelector: z.string().optional(),
  geometry: z.record(z.string(), z.unknown()).optional(),
  mutability: z.record(z.string(), z.unknown()).optional()
});

const DnaIrParameterSchema = z.looseObject({
  id: z.string().min(1).superRefine((val, ctx) => {
    if (COUPLED_LIBRARY_PATTERN.test(val)) {
      ctx.addIssue({
        code: 'custom',
        message: `Canonical parameter ID '${val}' must be framework-neutral and cannot contain implementation library names`
      });
    }
  }),
  category: z.enum(DNA_PARAM_CATEGORIES),
  type: z.enum(DNA_PARAM_TYPES),
  value: z.unknown().superRefine((val, ctx) => {
    if (val === undefined) {
      ctx.addIssue({
        code: 'custom',
        message: 'value é obrigatório'
      });
    }
  }),
  mutability: z.enum(DNA_PARAM_MUTABILITIES),
  confidence: NormalizedUnitSchema.optional(),
  origin: z.looseObject({
    source: z.string().optional(),
    method: z.string().optional()
  }).optional()
});

const DnaIrBindingSchema = z.looseObject({
  paramId: z.string().min(1),
  adapter: z.enum(DNA_BINDING_ADAPTERS),
  target: z.string().min(1),
  property: z.string().min(1)
});

const DnaIrInvariantSchema = z.looseObject({
  id: z.string().min(1),
  description: z.string().min(1),
  rule: z.string().optional()
});

const DnaIrSchema = z.looseObject({
  schemaVersion: z.string().regex(SEMVER_PATTERN, 'schemaVersion inválido, esperado semver (ex: "0.1.0")'),
  specimen: z.string().refine((val) => val.trim().length > 0, {
    message: 'specimen deve ser uma string identificadora'
  }),
  capabilities: CapabilityGraphSchema,
  sections: z.array(DnaIrSectionSchema),
  parameters: z.array(DnaIrParameterSchema),
  bindings: z.array(DnaIrBindingSchema),
  constraints: z.array(ConstraintItemSchema),
  invariants: z.array(DnaIrInvariantSchema),
  provenance: z.record(z.string(), z.unknown()).optional()
});

// ============================================================================
// Helpers & Validadores Fail-Closed em Runtime
// ============================================================================

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function formatZodError(zodError) {
  const issues = Array.isArray(zodError && zodError.issues) ? zodError.issues : [];
  if (issues.length === 0) {
    return (zodError && zodError.message) || 'Falha de validação de schema';
  }
  return issues
    .map((issue) => {
      const pathStr = Array.isArray(issue.path) && issue.path.length > 0
        ? `${issue.path.join('.')}: `
        : '';
      return `${pathStr}${issue.message}`;
    })
    .join('; ');
}

function runSchemaValidation(schema, data, rootTypeError) {
  if (!isPlainObject(data)) {
    return { valid: false, error: rootTypeError };
  }
  const result = schema.safeParse(data);
  if (!result.success) {
    return { valid: false, error: formatZodError(result.error) };
  }
  return { valid: true };
}

/**
 * Validador formal do Reference Genome (multi-referência controlada por eixo)
 */
function validateReferenceGenome(genome) {
  return runSchemaValidation(
    ReferenceGenomeSchema,
    genome,
    'referenceGenome deve ser um objeto JSON'
  );
}

/**
 * Extrai a lista única e ordenada de slugs de referência autorizados
 * a partir de selectedRefSlug legado e/ou referenceGenome multi-eixo.
 */
function extractAuthorizedRefSlugs({ selectedRefSlug, referenceGenome } = {}) {
  const slugs = new Set();

  if (typeof selectedRefSlug === 'string' && selectedRefSlug.trim().length > 0) {
    slugs.add(selectedRefSlug.trim());
  }

  if (isPlainObject(referenceGenome)) {
    if (typeof referenceGenome.primary === 'string' && referenceGenome.primary.trim().length > 0) {
      slugs.add(referenceGenome.primary.trim());
    }
    if (isPlainObject(referenceGenome.donors)) {
      for (const axis of GENOME_AXES) {
        const donorSlug = referenceGenome.donors[axis];
        if (typeof donorSlug === 'string' && donorSlug.trim().length > 0) {
          slugs.add(donorSlug.trim());
        }
      }
    }
  }

  return Array.from(slugs);
}

/**
 * Validador formal do Capability Graph
 */
function validateCapabilityGraph(capabilities) {
  return runSchemaValidation(
    CapabilityGraphSchema,
    capabilities,
    'capabilities deve ser um objeto'
  );
}

/**
 * Validador formal do DNA Intermediate Representation (DNA-IR)
 */
function validateDnaIr(ir) {
  return runSchemaValidation(
    DnaIrSchema,
    ir,
    'DNA IR deve ser um objeto JSON'
  );
}

/**
 * Validador formal do Mutation Specification Schema
 */
function validateMutation(mutation) {
  return runSchemaValidation(
    MutationSchema,
    mutation,
    'Mutation specification deve ser um objeto JSON'
  );
}

/**
 * Validador formal do Constraint Graph Schema
 */
function validateConstraintGraph(constraintGraph) {
  return runSchemaValidation(
    ConstraintGraphSchema,
    constraintGraph,
    'Constraint graph deve ser um objeto JSON'
  );
}

module.exports = {
  STAGES,
  STAGE_CONTRACTS,
  GENOME_AXES,
  ReferenceGenomeDonorsSchema,
  ReferenceGenomeSchema,
  DnaIrSchema,
  CapabilityGraphSchema,
  MutationBudgetSchema,
  MutationSchema,
  ConstraintGraphSchema,
  validateReferenceGenome,
  extractAuthorizedRefSlugs,
  validateCapabilityGraph,
  validateDnaIr,
  validateMutation,
  validateConstraintGraph
};
