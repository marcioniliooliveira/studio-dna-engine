'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { BaseProgramSchema, ConsumptionSchema } = require('../../icm/_core/mechanism-fidelity');
const { createVerificationPlan, pointer } = require('../quality/mechanism-fidelity-plan');
const { installMechanismBase } = require('./mechanism-base-runtime');
const { hashCanonical } = require('../shared/canonical-json');

const VERSION = 'native-2d/1.0.0';
const hashBytes = bytes => `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`;
const escape = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
function css(value) {
  const text = String(value);
  if (/[{}<>;]|url\s*\(|@import/i.test(text)) throw new Error('BASE_UNSUPPORTED_CSS_VALUE');
  return text;
}
const declaration = styles => Object.entries(styles).map(([name, value]) => `${name}:${css(value)}`).join(';');
const onlyKeys = (value, allowed) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => allowed.includes(key));
function safePath(root, name) {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_./-]*$/.test(name) || name.split('/').some(part => !part || part === '..' || part === '.')) throw new Error(`BASE_UNSAFE_PATH:${name}`);
  const absolute = path.resolve(root, name);
  const relative = path.relative(path.resolve(root), absolute);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('BASE_RESOURCE_OUTSIDE_ROOT');
  return absolute;
}

function compileMechanismBase({ input, review, authorization }) {
  const access = require('../quality/mechanism-readiness').assertCompilerAccess({ ...review, compilerContext: input.compilerContext });
  const program = BaseProgramSchema.parse(review.direction.brief.baseProgram);
  const verificationPlan = createVerificationPlan({ ...review, compilerContext: input.compilerContext });
  if (verificationPlan.gaps.length) throw new Error(`FIDELITY_PLAN_BLOCKED:${verificationPlan.gaps.map(g => `${g.code}:${g.detail}`).join('|')}`);
  const rules = new Map(verificationPlan.obligations.map(item => [item.rule, item]));
  const ids = new Set(), nodes = new Map(), styles = [], runtime = [], entries = [], files = {};
  const slots = new Map(authorization.content.roles.map(role => [role.targetSlot, role]));
  const consumedSlots = new Set(), consumedRules = new Set(), kineticTargets = new Set(), childOrder = new Map();
  for (const source of program.nodes) {
    if (ids.has(source.id) || source.parent !== null && !ids.has(source.parent)) throw new Error(`BASE_NODE_ORDER_OR_PARENT:${source.id}`);
    ids.add(source.id); nodes.set(`#${source.id}`, structuredClone(source));
  }
  const resources = new Set();
  for (const resource of program.resources) {
    safePath('.', resource.path);
    if (resources.has(resource.path) || ['index.html', 'base.css', 'base.js', 'verification-plan.json', 'mechanism-consumption.json', 'artifact-manifest.json', 'variation-plan.json'].includes(resource.path)) throw new Error('BASE_RESOURCE_COLLISION');
    resources.add(resource.path);
    const root = fs.realpathSync(input.compilerContext.rootDir), source = fs.realpathSync(resource.source);
    const relative = path.relative(root, source);
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('BASE_RESOURCE_OUTSIDE_CONTEXT');
    const bytes = fs.readFileSync(source);
    if (hashBytes(bytes) !== resource.digest) throw new Error(`BASE_RESOURCE_DIGEST_MISMATCH:${resource.path}`);
    files[resource.path] = bytes;
  }
  for (const font of program.fonts) {
    if (!program.resources.some(resource => resource.path === font.resource && resource.kind === 'font')) throw new Error('BASE_FONT_RESOURCE_MISSING');
    styles.push(`@font-face{font-family:"${css(font.family).replace(/"/g, '\\"')}";src:url("${font.resource}");font-weight:${css(font.weight)};font-style:${css(font.style)};font-display:block}`);
  }
  for (const binding of program.bindings) {
    const obligation = rules.get(binding.rule), node = nodes.get(binding.target);
    if (!obligation || !node) throw new Error(`BASE_UNKNOWN_BINDING:${binding.rule}:${binding.target}`);
    if (consumedRules.has(binding.rule)) throw new Error(`BASE_AMBIGUOUS_CONSUMER:${binding.rule}`);
    consumedRules.add(binding.rule);
    const value = pointer(obligation.expected, binding.valuePointer);
    if (['time', 'scroll'].includes(binding.consumer)) {
      const identity = `${binding.target}${binding.pseudo ?? ''}`;
      if (kineticTargets.has(identity)) throw new Error(`BASE_DUPLICATE_KINETIC_TARGET:${identity}`);
      kineticTargets.add(identity);
    }
    if (binding.consumer === 'style') {
      if (!binding.property || !/^[a-z-]+$/.test(binding.property) || typeof value !== 'number' && typeof value !== 'string') throw new Error('BASE_STYLE_VALUE_UNSUPPORTED');
      const destination = binding.pseudo ? (node.pseudos[binding.pseudo] ??= {}) : node.style;
      destination[binding.property] = typeof value === 'number' ? `${value}${['number', 'unitless'].includes(obligation.unit) ? '' : obligation.unit}` : value;
    } else if (binding.consumer === 'order') {
      const children = [...nodes.values()].filter(child => child.parent === node.id).map(child => child.id);
      if (binding.pseudo || childOrder.has(node.id) || !Array.isArray(value) || value.length !== children.length ||
        new Set(value).size !== children.length || value.some(id => !children.includes(id))) throw new Error('BASE_ORDER_MUST_PRESERVE_CHILDREN');
      childOrder.set(node.id, value);
    } else if (binding.consumer === 'attribute') {
      if (!binding.property || !/^(aria-[a-z-]+|data-[a-z-]+|hidden|open|tabindex)$/.test(binding.property)) throw new Error('BASE_ATTRIBUTE_UNSUPPORTED');
      if (value !== null) node.attributes[binding.property] = String(value);
    } else if (binding.consumer === 'time') {
      if (!onlyKeys(value, ['durationMs', 'delayMs', 'easing', 'frames', 'expected']) || !Number.isFinite(value.durationMs) || value.durationMs <= 0 ||
        value.delayMs !== undefined && !Number.isFinite(value.delayMs) || typeof value.easing !== 'string' || !Array.isArray(value.frames) || value.frames.length < 2 ||
        value.frames[0].offset !== 0 || value.frames.at(-1).offset !== 1 || value.frames.some((frame, i) => !onlyKeys(frame, ['offset', 'properties']) ||
          !Number.isFinite(frame.offset) || i && frame.offset <= value.frames[i - 1].offset || !frame.properties || !Object.keys(frame.properties).length)) throw new Error('BASE_TIME_TRACK_UNSUPPORTED');
      for (const frame of value.frames) Object.values(frame.properties).forEach(css);
      runtime.push({ ...binding, value });
    } else if (binding.consumer === 'scroll') {
      if (!onlyKeys(value, ['axis', 'points', 'expected']) || !['x', 'y'].includes(value.axis) || !binding.scroller || binding.scroller !== 'document' && !nodes.has(binding.scroller) ||
        !Array.isArray(value.points) || value.points.length < 2 || value.points[0].progress !== 0 || value.points.at(-1).progress !== 1 ||
        value.points.some((point, i) => !onlyKeys(point, ['progress', 'x', 'y']) || !Number.isFinite(point.x) || point.y !== undefined && !Number.isFinite(point.y) ||
          !Number.isFinite(point.progress) || i && point.progress <= value.points[i - 1].progress)) throw new Error('BASE_SCROLL_TRACK_UNSUPPORTED');
      runtime.push({ ...binding, value });
    } else if (binding.consumer === 'states') {
      if (!onlyKeys(value, ['initial', 'states', 'expected', 'semantic']) || !Number.isInteger(value.initial) || !Array.isArray(value.states) ||
        !value.states[value.initial] || node.tag !== 'button') throw new Error('BASE_STATE_CONTROL_UNSUPPORTED');
      for (const state of value.states) {
        if (!onlyKeys(state, ['attributes', 'styles', 'focus'])) throw new Error('BASE_STATE_CONTROL_UNSUPPORTED');
        for (const [target, attributes] of Object.entries(state.attributes ?? {})) {
          if (!nodes.has(target) || Object.keys(attributes).some(name => !/^(aria-[a-z-]+|data-[a-z-]+|hidden|open)$/.test(name))) throw new Error('BASE_STATE_ATTRIBUTE_UNSUPPORTED');
        }
        for (const [target, properties] of Object.entries(state.styles ?? {})) {
          if (!nodes.has(target)) throw new Error('BASE_STATE_TARGET_MISSING');
          Object.values(properties).forEach(css);
        }
        if (state.focus && !nodes.has(state.focus)) throw new Error('BASE_STATE_FOCUS_TARGET_MISSING');
      }
      runtime.push({ ...binding, value });
    }
    entries.push({ rule: binding.rule, sourcePointer: obligation.sourcePointer, consumer: `native-2d.${binding.consumer}`, consumerVersion: VERSION,
      target: binding.target, pseudo: binding.pseudo ?? null, scenarioIds: verificationPlan.obligations.filter(item => item.rule === binding.rule).map(item => item.scenarioId), valueDigest: hashCanonical(value) });
  }
  for (const rule of rules.keys()) if (!consumedRules.has(rule)) throw new Error(`BASE_REQUIRED_CONSUMER_MISSING:${rule}`);
  const markup = node => {
    let content = '';
    if (node.slot) {
      const role = slots.get(node.slot);
      if (!role || consumedSlots.has(node.slot) || role.items.length !== 1) throw new Error(`BASE_CONTENT_CONSUMER_AMBIGUOUS:${node.slot}`);
      consumedSlots.add(node.slot);
      if (role.kind === 'text') {
        if (node.tag === 'img') throw new Error('BASE_CONTENT_KIND_MISMATCH');
        content = escape(role.items[0].value);
      } else if (role.kind === 'image' && node.tag === 'img' && resources.has(role.items[0].value.src)) {
        node.attributes.src = role.items[0].value.src;
        node.attributes['data-asset-id'] = role.items[0].value.assetId;
      } else throw new Error(`BASE_CONTENT_KIND_UNSUPPORTED:${role.kind}`);
    }
    for (const [name, value] of Object.entries(node.attributes)) {
      if (!/^(aria-[a-z-]+|data-[a-z-]+|type|role|tabindex|hidden|open|alt|src|title|href)$/.test(name) || name === 'href' && !value.startsWith('#')) throw new Error(`BASE_ATTRIBUTE_UNSUPPORTED:${name}`);
      if (name === 'src' && !resources.has(value)) throw new Error('BASE_UNVERSIONED_RESOURCE');
    }
    styles.push(`#${node.id}{${declaration(node.style)}}`);
    for (const [pseudo, style] of Object.entries(node.pseudos)) styles.push(`#${node.id}${pseudo}{${declaration(style)}}`);
    for (const responsive of node.responsive) styles.push(`@media(max-width:${responsive.maxWidth}px){#${node.id}{${declaration(responsive.style)}}}`);
    const attributes = Object.entries(node.attributes).map(([name, value]) => ` ${name}="${escape(value)}"`).join('');
    const children = childOrder.has(node.id) ? childOrder.get(node.id).map(id => nodes.get(`#${id}`)) : [...nodes.values()].filter(child => child.parent === node.id);
    return `<${node.tag} id="${node.id}"${attributes}>${node.tag === 'img' ? '' : content + children.map(markup).join('') + `</${node.tag}>`}`;
  };
  const body = [...nodes.values()].filter(node => node.parent === null).map(markup).join('');
  for (const slot of slots.keys()) if (!consumedSlots.has(slot)) throw new Error(`BASE_CONTENT_CONSUMER_MISSING:${slot}`);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(authorization.clientScope)}</title><link rel="stylesheet" href="base.css"><script defer src="base.js"></script></head><body>${body}</body></html>`;
  files['base.css'] = Buffer.from(styles.join('\n'));
  files['base.js'] = Buffer.from(`(${installMechanismBase.toString()})(${JSON.stringify(runtime).replace(/</g, '\\u003c')});`);
  if (access.variationPlan) files['variation-plan.json'] = Buffer.from(JSON.stringify(access.variationPlan));
  const consumption = ConsumptionSchema.parse({ schemaVersion: '1.0.0', kind: 'mechanism-consumption', planDigest: verificationPlan.digest, entries });
  const result = { html, outputHash: hashBytes(html).slice(7), dnaIr: input.dnaIr, compilerContext: input.compilerContext, verificationPlan, consumption, baseFiles: files,
    compilerIdentity: compilerIdentity(), appliedOperators: [], importedAxes: [], mutation: null,
    inputManifest: { schemaVersion: '1.0.0', source: input.compilerContext.l1Ref, artifactHash: hashBytes(html).slice(7),
      artDirection: { revision: authorization.revision, receiptHash: authorization.receiptHash, proposalHash: authorization.proposalHash, clientScope: authorization.clientScope },
      generation: { purpose: access.purpose, ...(access.request ? { readinessId: access.request.readinessId } : {}),
        ...(access.variationPlan ? { variationPlanId: access.variationPlan.id } : {}) },
      renderingStatus: 'not-evaluated', received: ['mechanismContracts', 'mechanismCapture'].filter(key => input.dnaIr[key]).map(key => ({ jsonPointer: `/${key}`, consumer: 'dna-composer.input', status: 'received' })) } };
  return require('../quality/mechanism-readiness').registerCompiled(result, { ...review, compilerContext: input.compilerContext });
}

function compilerIdentity() {
  return { name: VERSION, digest: hashCanonical([__filename, require.resolve('./mechanism-base-runtime'), require.resolve('./dna-composer'), require.resolve('../quality/mechanism-fidelity-plan'), require.resolve('../../icm/_core/mechanism-fidelity')]
    .map(filename => ({ file: path.basename(filename), digest: hashBytes(fs.readFileSync(filename)) }))) };
}
module.exports = { compileMechanismBase, safePath, hashBytes, compilerIdentity };
