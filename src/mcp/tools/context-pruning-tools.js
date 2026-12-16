/**
 * src/mcp/tools/context-pruning-tools.js
 *
 * Context Pruning MCP Tool.
 * Static subtree selection. The MCP result budget includes JSON escaping and metadata.
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const cheerio = require('cheerio');
const { z } = require('zod');
const { getSafeClientDir } = require('../schemas');
const MAX_RESULT_BYTES = 6143;

const PruneContextSchema = {
  clientSlug: z.string().describe('Slug do cliente em clientes/'),
  targetSectionSelector: z.string().describe('Seletor CSS explícito de um único elemento no HTML estático'),
  taskIntent: z.string().default('UI Refinement').describe('Intenção da tarefa')
};

function fail(code) {
  throw Object.assign(new Error(code), { code });
}

/**
 * Prunes HTML and CSS context down to the minimal slice required for a task.
 */
function pruneContextForTask(options = {}) {
  const {
    html,
    clientSlug,
    targetSectionSelector,
    taskIntent = 'UI Refinement',
    brandSpec: inputBrandSpec
  } = options;

  let rawHtml = html;
  let brandSpec = inputBrandSpec || {};

  // If clientSlug is provided, read client assets from disk if rawHtml not provided
  if (!rawHtml && clientSlug) {
    const clientDir = getSafeClientDir(clientSlug);
    const indexPath = path.join(clientDir, 'site', 'index.html');
    const skeletonPath = path.join(clientDir, 'skeleton.html');

    if (fs.existsSync(indexPath)) {
      rawHtml = fs.readFileSync(indexPath, 'utf8');
    } else if (fs.existsSync(skeletonPath)) {
      rawHtml = fs.readFileSync(skeletonPath, 'utf8');
    }

    const brandSpecPath = path.join(clientDir, 'brand-spec.json');
    if (!inputBrandSpec && fs.existsSync(brandSpecPath)) {
      try {
        brandSpec = JSON.parse(fs.readFileSync(brandSpecPath, 'utf8'));
      } catch { fail('BRAND_SPEC_INVALID'); }
      if (!brandSpec || typeof brandSpec !== 'object' || Array.isArray(brandSpec)) fail('BRAND_SPEC_INVALID');
    }
  }

  if (!rawHtml || typeof rawHtml !== 'string') {
    fail('CONTEXT_SOURCE_UNAVAILABLE');
  }

  const sizeOriginalBytes = Buffer.byteLength(rawHtml, 'utf8');
  const $ = cheerio.load(rawHtml);

  // 1. Locate target section
  if (typeof targetSectionSelector !== 'string' || !targetSectionSelector.trim() ||
      targetSectionSelector.trimStart().startsWith('<')) fail('SECTION_SELECTOR_INVALID');
  let target;
  try { target = $.root().find(targetSectionSelector); }
  catch { fail('SECTION_SELECTOR_INVALID'); }
  if (!target.length) fail('SECTION_NOT_FOUND');
  if (target.length !== 1) fail('SECTION_AMBIGUOUS');
  const targetHtml = $.html(target);

  // 2. Extract slots linked to target
  const slots = [];
  // Traverse in document order without re-sorting a selector union on wide subtrees.
  const pending = [target[0]];
  while (pending.length) {
    const el = pending.pop();
    if (el.children) {
      for (let i = el.children.length - 1; i >= 0; i--) pending.push(el.children[i]);
    }
    if (!el.attribs) continue;
    const slotId = el.attribs['data-kinetic-slot'] || el.attribs['data-slot'] || el.attribs['data-slot-bind'];
    if (slotId) slots.push({
      slotId,
      tagName: el.tagName.toLowerCase(),
      textSnippet: $(el).text().trim().slice(0, 80)
    });
  }

  // 3. Extract CSS variables defined in style tags
  const definedVariables = {};
  $('style').each((_, el) => {
    const css = $(el).text();
    const varDeclRegex = /(--[a-zA-Z0-9_\-]+)\s*:\s*([^;}\n]+)/g;
    let match;
    while ((match = varDeclRegex.exec(css)) !== null) {
      definedVariables[match[1].trim()] = match[2].trim();
    }
  });

  // 4. Detect CSS variables referenced in the target HTML
  const consumedVarNames = new Set();
  const varRefRegex = /var\(\s*(--[a-zA-Z0-9_\-]+)\s*[,)]/g;
  let refMatch;
  while ((refMatch = varRefRegex.exec(targetHtml)) !== null) {
    consumedVarNames.add(refMatch[1]);
  }

  // 5. Always include P0 invariant tokens from brandSpec
  const p0Tokens = [];
  if (brandSpec && brandSpec.invariants && Array.isArray(brandSpec.invariants.P0)) {
    for (const inv of brandSpec.invariants.P0) {
      if (inv.startsWith('--')) {
        consumedVarNames.add(inv);
        p0Tokens.push(inv);
      }
    }
  }

  if (brandSpec && brandSpec.colors) {
    if (brandSpec.colors.primary) {
      consumedVarNames.add('--brand-primary');
      definedVariables['--brand-primary'] = definedVariables['--brand-primary'] || brandSpec.colors.primary;
      p0Tokens.push('--brand-primary');
    }
    if (brandSpec.colors.accent) {
      consumedVarNames.add('--brand-accent');
      definedVariables['--brand-accent'] = definedVariables['--brand-accent'] || brandSpec.colors.accent;
      p0Tokens.push('--brand-accent');
    }
  }

  const consumedVariables = {};
  for (const varName of consumedVarNames) {
    if (definedVariables[varName] !== undefined) {
      consumedVariables[varName] = definedVariables[varName];
    }
  }

  // 6. Assemble pruned document
  let prunedCssVars = '';
  for (const [k, v] of Object.entries(consumedVariables)) {
    prunedCssVars += `  ${k}: ${v};\n`;
  }

  const prunedHtml = `<!-- PRUNED CONTEXT SLICE: ${targetSectionSelector} | TASK: ${taskIntent} -->
<style>
:root {
${prunedCssVars}}
</style>
${targetHtml}`;

  const sizePrunedBytes = Buffer.byteLength(prunedHtml, 'utf8');
  const reductionPercent = Math.max(
    0,
    Math.round(((sizeOriginalBytes - sizePrunedBytes) / sizeOriginalBytes) * 1000) / 10
  );

  return {
    targetSectionSelector,
    taskIntent,
    prunedHtml,
    slots,
    consumedVariables,
    p0Tokens: Array.from(new Set(p0Tokens)),
    topTemplates: [], // Compatibility only. Vault retrieval is a separate request.
    sizeOriginalBytes,
    sizePrunedBytes,
    reductionPercent
  };
}

/**
 * Registers context pruning tools onto McpServer
 */
function registerContextPruningTools(server) {
  server.tool(
    'prune_context_for_task',
    'Retorna um alvo estático único com slots e variáveis CSS, em menos de 6 KiB. Para excesso de contexto, selecione um descendente.',
    PruneContextSchema,
    async ({ clientSlug, targetSectionSelector, taskIntent }) => {
      const error = (code, detail = {}) => ({
        isError: true, content: [{ type: 'text', text: JSON.stringify({ code, ...detail }) }]
      });
      try {
        const result = pruneContextForTask({
          clientSlug,
          targetSectionSelector,
          taskIntent
        });

        const reply = { content: [{ type: 'text', text: JSON.stringify(result) }] };
        const requiredBytes = Buffer.byteLength(JSON.stringify(reply));
        if (requiredBytes > MAX_RESULT_BYTES) return error('CONTEXT_BUDGET_EXCEEDED', {
          requiredBytes, maxBytes: MAX_RESULT_BYTES, slotCount: result.slots.length,
          p0Count: result.p0Tokens.length, next: 'Use a narrower selector or a shorter task intent.'
        });
        return reply;
      } catch (err) {
        return error(/^(SECTION_|CONTEXT_|BRAND_SPEC_)/.test(err.code) ? err.code : 'CONTEXT_READ_FAILED');
      }
    }
  );
}

module.exports = {
  PruneContextSchema,
  pruneContextForTask,
  registerContextPruningTools
};
