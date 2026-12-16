/**
 * ICM (Interpretable Context Methodology) — Stage Contracts & Schema Definitions
 *
 * Este módulo define os contratos formais para cada um dos 5 estágios canônicos
 * e valida os schemas estruturais do ICM (DNA-IR, Capability Graph, Mutation,
 * Constraint Graph e Reference Genome) em runtime com política fail-closed via Zod v4.
 */

const { z } = require('zod');
const { MechanismContractsSchema, MechanismEvidenceSchema, MechanismSchema,
  MechanismDerivationSchema } = require('./mechanism-contracts');
const { MechanismCaptureSchema } = require('./mechanism-capture');
const { MechanismArtDirectionSchema, HumanDirectionApprovalSchema } = require('./art-direction-contract');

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
    // Client identity is checked dynamically by ContextRouter, including missing scope.
    forbiddenPatterns: [/node_modules/, /\.git/, /\.env/],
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

const MotionTrackSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  targetSelector: z.string().min(1),
  pseudoElement: z.string().optional(),
  driver: z.enum(['time', 'scroll', 'view', 'unknown']),
  timing: z.object({
    durationMs: z.number().nonnegative().optional(),
    delayMs: z.number().optional(),
    endDelayMs: z.number().optional(),
    iterations: z.union([z.number().nonnegative(), z.literal('infinite')]).optional(),
    iterationStart: z.number().nonnegative().optional(),
    direction: z.string().optional(),
    fill: z.string().optional(),
    easing: z.string().optional()
  }),
  keyframes: z.array(z.object({
    offset: NormalizedUnitSchema.nullable(),
    properties: z.record(z.string(), z.union([z.string(), z.number(), z.null()]))
  }))
});

const ScrollTrackSchema = z.object({
  targetSelector: z.string().min(1),
  rangeSelector: z.string().min(1),
  scrollContainerSelector: z.string().regex(/\S/).optional(),
  startY: z.number().nonnegative(),
  endY: z.number().nonnegative(),
  sampling: z.object({
    strategy: z.literal('adaptive'),
    tolerancePx: z.number().nonnegative(),
    probes: z.number().int().positive(),
    maxResidualPx: z.number().nonnegative()
  }).refine(sampling => sampling.maxResidualPx <= sampling.tolerancePx, 'Adaptive probes must meet the capture tolerance').optional(),
  samples: z.array(z.object({
    progress: NormalizedUnitSchema,
    translateXPx: z.number()
  })).min(2).refine(samples => samples[0].progress === 0 && samples.at(-1).progress === 1 &&
    samples.every((sample, i) => i === 0 || sample.progress > samples[i - 1].progress),
  'Scroll samples must increase from 0 to 1')
}).refine(track => track.endY > track.startY, 'Scroll track range must be positive');

const InteractionChangeSchema = z.object({
  selector: z.string().min(1),
  attributes: z.array(z.object({
    name: z.string().regex(/^(aria-[a-z]+|data-state|hidden|open)$/),
    before: z.string().nullable(),
    after: z.string().nullable()
  })),
  classes: z.array(z.object({
    name: z.string().regex(/^\S+$/),
    before: z.boolean(),
    after: z.boolean()
  }))
});

const InteractionStateSchema = z.object({
  type: z.enum(['click', 'scroll']),
  selector: z.string().min(1),
  top: z.number().optional(),
  sequence: z.number().int().nonnegative().optional(),
  fromTop: z.number().optional(),
  gaps: z.array(z.string()).optional(),
  changes: z.array(InteractionChangeSchema).optional(),
  observations: z.array(z.discriminatedUnion('found', [
    z.object({ selector: z.string().min(1), found: z.literal(false) }),
    z.object({
      selector: z.string().min(1),
      found: z.literal(true),
      visible: z.boolean(),
      scrollTop: z.number(),
      text: z.string(),
      attributes: z.record(z.string(), z.string().nullable()).optional(),
      classes: z.record(z.string(), z.boolean()).optional(),
      translateXPx: z.number().nullable().optional()
    })
  ]))
});

const KineticScenarioSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/),
  scopeSelector: z.string().regex(/\S/),
  viewport: z.object({ width: z.number().int().positive(), height: z.number().int().positive() }),
  plannedSteps: z.number().int().positive(),
  candidates: z.array(z.object({ selector: z.string().regex(/\S/), type: z.enum(['scroll', 'click']) })),
  truncated: z.boolean()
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
  motionTracks: z.array(MotionTrackSchema).optional(),
  scrollTracks: z.array(ScrollTrackSchema).optional(),
  interactionStates: z.array(InteractionStateSchema).optional(),
  kineticScenario: KineticScenarioSchema.optional(),
  mechanismContracts: MechanismContractsSchema.optional(),
  mechanismCapture: MechanismCaptureSchema.optional(),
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

function validateMechanismContracts(input) {
  return runSchemaValidation(MechanismContractsSchema, input, 'Mechanism contracts must be an object');
}

// Describes recorded evidence only. Runtime conformance and generation approval are separate gates.
function getDnaIrMechanismCoverage(ir) {
  const validation = validateDnaIr(ir);
  if (!validation.valid) throw new TypeError(validation.error);
  const bundle = ir.mechanismContracts;
  if (!bundle) return { status: 'legacy', mechanisms: 0, evidence: 0, unresolvedMechanismIds: [], pendingDerivationIds: [] };
  const unresolved = new Set(['inferred', 'unknown', 'unsupported']);
  const unresolvedMechanismIds = bundle.mechanisms.filter(mechanism =>
    unresolved.has(mechanism.qualification.status) || mechanism.parameters.some(parameter =>
      unresolved.has(parameter.qualification.status))).map(mechanism => mechanism.id);
  const status = !bundle.mechanisms.length ? 'unqualified' : unresolvedMechanismIds.length ? 'partial' : 'documented';
  return { status, mechanisms: bundle.mechanisms.length, evidence: bundle.evidence.length,
    unresolvedMechanismIds, pendingDerivationIds: bundle.derivations.filter(item => item.decision.status !== 'approved').map(item => item.id) };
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
  MechanismContractsSchema,
  MechanismCaptureSchema,
  MechanismArtDirectionSchema,
  HumanDirectionApprovalSchema,
  MechanismEvidenceSchema,
  MechanismSchema,
  MechanismDerivationSchema,
  CapabilityGraphSchema,
  MutationBudgetSchema,
  MutationSchema,
  ConstraintGraphSchema,
  validateReferenceGenome,
  extractAuthorizedRefSlugs,
  validateCapabilityGraph,
  validateDnaIr,
  validateMechanismContracts,
  getDnaIrMechanismCoverage,
  validateMutation,
  validateConstraintGraph
};
