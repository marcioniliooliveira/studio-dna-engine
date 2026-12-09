'use strict';

/**
 * Bidirectional DESIGN.md Adapter (`google-labs-code/design.md` alpha spec).
 * - Parses YAML front matter + interleaved ```yaml blocks
 * - Validates flat vs. grouped collisions, duplicate top-level keys, duplicate ## sections
 * - Resolves {path.to.token} references with cycle detection
 * - Exports DNA-IR + brandSpec -> DESIGN.md (preserving DNA-IR as normative for motion/WebGL)
 * - Imports DESIGN.md -> { brandSpecPatch, dtcgTokens } compatible with validateDtcgTokenTree()
 */

const { isCssColorString } = require('../utils/color-space');

const CANONICAL_SECTIONS = Object.freeze([
  'Overview',
  'Colors',
  'Typography',
  'Layout',
  'Elevation & Depth',
  'Shapes',
  'Motion & Micro-interaction',
  'Voice & Content Strategy',
  'Components',
  "Do's and Don'ts"
]);

const SECTION_ALIASES = Object.freeze({
  'brand & style': 'Overview',
  'layout & spacing': 'Layout',
  'elevation': 'Elevation & Depth',
  'motion': 'Motion & Micro-interaction',
  'motion & micro-interactions': 'Motion & Micro-interaction'
});

const TOKEN_REF_PATTERN = /^\{([a-zA-Z0-9_.-]+)\}$/;
const MAX_GROUP_DEPTH = 20;

function stripInlineYamlComment(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle && line[i - 1] !== '\\') {
      inDouble = !inDouble;
    } else if (ch === '#' && !inSingle && !inDouble) {
      if (i === 0 || /\s/.test(line[i - 1])) {
        return line.slice(0, i).trimEnd();
      }
    }
  }
  return line;
}

function splitTopLevelCommas(str) {
  const parts = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let depth = 0;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle && str[i - 1] !== '\\') inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '{' || ch === '[' || ch === '(') depth += 1;
      else if (ch === '}' || ch === ']' || ch === ')') depth = Math.max(0, depth - 1);
      else if (ch === ',' && depth === 0) {
        parts.push(current.trim());
        current = '';
        continue;
      }
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function findUnquotedColon(line) {
  let inSingle = false;
  let inDouble = false;
  let parenDepth = 0;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle && line[i - 1] !== '\\') inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(' || ch === '{' || ch === '[') parenDepth += 1;
      else if (ch === ')' || ch === '}' || ch === ']') parenDepth = Math.max(0, parenDepth - 1);
      else if (ch === ':' && parenDepth === 0 && (i + 1 === line.length || /\s/.test(line[i + 1]))) {
        return i;
      }
    }
  }
  return -1;
}

function parseYamlScalar(raw) {
  const s = String(raw || '').trim();
  if (s === '') return '';
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    const inner = s.slice(1, -1);
    return s.startsWith('"') ? inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\') : inner;
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);
  if (s.startsWith('[') && s.endsWith(']')) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevelCommas(inner).map((item) => parseYamlScalar(item));
  }
  if (s.startsWith('{') && s.endsWith('}') && !TOKEN_REF_PATTERN.test(s)) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return {};
    const obj = {};
    for (const entry of splitTopLevelCommas(inner)) {
      const idx = findUnquotedColon(entry);
      if (idx === -1) continue;
      const k = parseYamlScalar(entry.slice(0, idx));
      const v = parseYamlScalar(entry.slice(idx + 1));
      obj[String(k)] = v;
    }
    return obj;
  }
  return s;
}

function parseSimpleYaml(yamlText) {
  const rawLines = String(yamlText || '').replace(/\r\n/g, '\n').split('\n');
  const lines = [];
  for (const rawLine of rawLines) {
    const noComment = stripInlineYamlComment(rawLine);
    if (!noComment.trim()) continue;
    const indent = noComment.match(/^ */)[0].length;
    lines.push({ indent, text: noComment.trim() });
  }

  let pos = 0;

  function parseBlock(minIndent) {
    if (pos >= lines.length) return {};
    if (lines[pos].text.startsWith('- ') || lines[pos].text === '-') {
      return parseSequence(lines[pos].indent);
    }
    return parseMapping(minIndent);
  }

  function parseSequence(seqIndent) {
    const arr = [];
    while (pos < lines.length) {
      const cur = lines[pos];
      if (cur.indent < seqIndent) break;
      if (cur.indent !== seqIndent || (!cur.text.startsWith('- ') && cur.text !== '-')) break;

      const afterDash = cur.text === '-' ? '' : cur.text.slice(2).trim();
      pos += 1;

      if (!afterDash) {
        if (pos < lines.length && lines[pos].indent > seqIndent) {
          arr.push(parseBlock(lines[pos].indent));
        } else {
          arr.push(null);
        }
        continue;
      }

      const colonIdx = findUnquotedColon(afterDash);
      if (colonIdx !== -1) {
        const key = String(parseYamlScalar(afterDash.slice(0, colonIdx)));
        const valRaw = afterDash.slice(colonIdx + 1).trim();
        const itemObj = {};
        if (valRaw) {
          itemObj[key] = parseYamlScalar(valRaw);
        } else if (pos < lines.length && lines[pos].indent > seqIndent + 2) {
          itemObj[key] = parseBlock(lines[pos].indent);
        } else {
          itemObj[key] = null;
        }
        if (pos < lines.length && lines[pos].indent > seqIndent) {
          const rest = parseMapping(lines[pos].indent);
          Object.assign(itemObj, rest);
        }
        arr.push(itemObj);
      } else {
        arr.push(parseYamlScalar(afterDash));
      }
    }
    return arr;
  }

  function parseMapping(mapIndent) {
    const obj = {};
    while (pos < lines.length) {
      const cur = lines[pos];
      if (cur.indent < mapIndent) break;
      if (cur.indent > mapIndent && !cur.text.startsWith('- ')) break;
      if (cur.text.startsWith('- ')) break;

      const colonIdx = findUnquotedColon(cur.text);
      if (colonIdx === -1) {
        pos += 1;
        continue;
      }
      const key = String(parseYamlScalar(cur.text.slice(0, colonIdx)));
      const valRaw = cur.text.slice(colonIdx + 1).trim();
      pos += 1;

      if (valRaw) {
        obj[key] = parseYamlScalar(valRaw);
      } else if (pos < lines.length && lines[pos].indent > cur.indent) {
        obj[key] = parseBlock(lines[pos].indent);
      } else if (pos < lines.length && lines[pos].indent === cur.indent && lines[pos].text.startsWith('- ')) {
        obj[key] = parseSequence(lines[pos].indent);
      } else {
        obj[key] = {};
      }
    }
    return obj;
  }

  return parseBlock(0);
}

function extractYamlBlocksAndSections(markdown) {
  const text = String(markdown || '').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const yamlBlocks = [];
  const sections = [];
  const seenSections = new Set();
  const errors = [];

  let i = 0;

  // 1. Optional YAML front matter at line 0
  if (lines[0] && lines[0].trim() === '---') {
    let endIdx = -1;
    for (let j = 1; j < lines.length; j += 1) {
      if (lines[j].trim() === '---') {
        endIdx = j;
        break;
      }
    }
    if (endIdx !== -1) {
      yamlBlocks.push({ source: 'frontmatter', content: lines.slice(1, endIdx).join('\n') });
      i = endIdx + 1;
    } else {
      errors.push('Unterminated YAML front matter');
    }
  }

  // 2. Scan markdown body for ## headings and fenced ```yaml blocks
  let inFence = false;
  let fenceLang = '';
  let fenceStart = -1;
  for (; i < lines.length; i += 1) {
    const line = lines[i];
    const fenceMatch = line.match(/^(`{3,4})\s*([a-zA-Z0-9_-]*)\s*$/);
    if (!inFence && fenceMatch) {
      inFence = true;
      fenceLang = fenceMatch[2].toLowerCase();
      fenceStart = i + 1;
      continue;
    }
    if (inFence && /^`{3,4}\s*$/.test(line)) {
      if (fenceLang === 'yaml' || fenceLang === 'yml') {
        yamlBlocks.push({ source: `fenced-line-${fenceStart}`, content: lines.slice(fenceStart, i).join('\n') });
      }
      inFence = false;
      fenceLang = '';
      continue;
    }
    if (!inFence) {
      const h2Match = line.match(/^##\s+(.+?)\s*$/);
      if (h2Match) {
        const rawHeading = h2Match[1].trim();
        const lower = rawHeading.toLowerCase();
        const canonical = SECTION_ALIASES[lower] || rawHeading;
        const normKey = canonical.toLowerCase();
        if (seenSections.has(normKey)) {
          errors.push(`Duplicate section heading: "## ${rawHeading}"`);
        } else {
          seenSections.add(normKey);
          sections.push(canonical);
        }
      }
    }
  }

  return { yamlBlocks, sections, errors };
}

function isLeafTokenValue(category, val) {
  if (typeof val !== 'object' || val === null || Array.isArray(val)) return true;
  if (category === 'typography' && ('fontFamily' in val || 'fontSize' in val || 'fontWeight' in val)) {
    return true;
  }
  if (category === 'motion' && ('duration' in val || 'timingFunction' in val)) {
    return true;
  }
  return false;
}

function validateCategoryTree(category, obj, errors) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return;
  const flattenedCssNames = new Map();

  function walk(node, pathParts, depth) {
    if (depth > MAX_GROUP_DEPTH) {
      errors.push(`Grouped tokens in "${category}" exceed max nesting depth (${MAX_GROUP_DEPTH})`);
      return;
    }
    for (const [key, val] of Object.entries(node)) {
      const nextParts = [...pathParts, key];
      if (isLeafTokenValue(category, val)) {
        const dotPath = nextParts.join('.');
        const cssName = nextParts
          .map((p) => p.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
          .join('-');
        if (flattenedCssNames.has(cssName)) {
          errors.push(
            `Token name collision in "${category}": "${dotPath}" collides with "${flattenedCssNames.get(cssName)}" (--${category}-${cssName})`
          );
        } else {
          flattenedCssNames.set(cssName, dotPath);
        }

        if (category === 'colors' && typeof val === 'string' && !TOKEN_REF_PATTERN.test(val)) {
          if (!isCssColorString(val)) {
            errors.push(`Invalid color token "${category}.${dotPath}": "${val}"`);
          }
        }
        if (category === 'motion' && val && typeof val === 'object') {
          if (typeof val.duration !== 'string' || !/^\d+(?:\.\d+)?ms$/.test(val.duration.trim())) {
            errors.push(`Invalid motion.duration at "${category}.${dotPath}": expected "<number>ms"`);
          }
          if (typeof val.timingFunction !== 'string' || !val.timingFunction.trim()) {
            errors.push(`Missing motion.timingFunction at "${category}.${dotPath}"`);
          }
        }
      } else {
        walk(val, nextParts, depth + 1);
      }
    }
  }

  walk(obj, [], 0);
}

/**
 * Parses and validates a DESIGN.md string (frontmatter + interleaved YAML blocks + sections).
 */
function parseDesignMd(markdown) {
  const { yamlBlocks, sections, errors } = extractYamlBlocksAndSections(markdown);
  const merged = {};
  const seenTopKeys = new Set();

  for (const block of yamlBlocks) {
    const parsed = parseSimpleYaml(block.content);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      errors.push(`Invalid YAML mapping in ${block.source}`);
      continue;
    }
    for (const [key, val] of Object.entries(parsed)) {
      if (seenTopKeys.has(key)) {
        errors.push(`Duplicate top-level YAML key "${key}" across YAML blocks`);
        continue;
      }
      seenTopKeys.add(key);
      merged[key] = val;
    }
  }

  for (const category of ['colors', 'typography', 'rounded', 'spacing', 'motion']) {
    if (merged[category] !== undefined) {
      validateCategoryTree(category, merged[category], errors);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    sections,
    tokens: merged
  };
}

/**
 * Resolves `{path.to.token}` references across a parsed DESIGN.md token tree with cycle detection.
 */
function resolveDesignMdReferences(tokens) {
  const cloned = JSON.parse(JSON.stringify(tokens || {}));

  function getByDotPath(root, dotPath) {
    const parts = dotPath.split('.');
    let curr = root;
    for (const part of parts) {
      if (!curr || typeof curr !== 'object' || !(part in curr)) {
        return undefined;
      }
      curr = curr[part];
    }
    return curr;
  }

  function resolveValue(val, chain, inComponents) {
    if (typeof val !== 'string') return val;
    const match = val.trim().match(TOKEN_REF_PATTERN);
    if (!match) return val;

    const targetPath = match[1];
    if (chain.includes(targetPath)) {
      throw new Error(`Circular token reference detected: ${[...chain, targetPath].join(' -> ')}`);
    }

    const target = getByDotPath(cloned, targetPath);
    if (target === undefined) {
      throw new Error(`Unresolved DESIGN.md token reference: "{${targetPath}}"`);
    }

    if (!inComponents && target && typeof target === 'object') {
      throw new Error(`Non-component reference "{${targetPath}}" must target a primitive value`);
    }

    if (typeof target === 'string') {
      return resolveValue(target, [...chain, targetPath], inComponents);
    }
    return resolveNode(JSON.parse(JSON.stringify(target)), [...chain, targetPath], inComponents);
  }

  function resolveNode(node, chain, inComponents) {
    if (typeof node === 'string') return resolveValue(node, chain, inComponents);
    if (Array.isArray(node)) return node.map((item) => resolveNode(item, chain, inComponents));
    if (node && typeof node === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(node)) {
        out[k] = resolveNode(v, chain, inComponents || k === 'components');
      }
      return out;
    }
    return node;
  }

  return resolveNode(cloned, [], false);
}

/**
 * Exports `DNA-IR` + `brandSpec` into a valid `DESIGN.md` document.
 */
function exportToDesignMd({ dnaIr = {}, brandSpec = {} } = {}) {
  const brandName = brandSpec.brandName || brandSpec.client?.name || dnaIr.specimen || 'Untitled Design System';
  const description = brandSpec.toneOfVoice || `Interchange DESIGN.md exported from ${dnaIr.specimen || brandName}.`;

  const colors = {};
  if (brandSpec.colors && typeof brandSpec.colors === 'object') {
    for (const [k, v] of Object.entries(brandSpec.colors)) {
      if (typeof v === 'string' && isCssColorString(v)) {
        colors[k] = v;
      }
    }
  }
  if (!colors.primary) colors.primary = '#111111';

  const headingFont = brandSpec.typography?.editorialDisplay || brandSpec.typography?.headings || 'DM Sans';
  const bodyFont = brandSpec.typography?.body || 'DM Sans';

  const motionParam = Array.isArray(dnaIr.parameters)
    ? dnaIr.parameters.find((p) => p.category === 'motion' && typeof p.value === 'number')
    : null;
  const motionDurationMs = motionParam ? Math.max(80, Math.round(motionParam.value)) : 240;

  const colorLines = Object.entries(colors).map(([k, v]) => `  ${k}: "${v}"`);

  return [
    '---',
    'version: alpha',
    `name: "${String(brandName).replace(/"/g, '\\"')}"`,
    `description: "${String(description).replace(/"/g, '\\"')}"`,
    '---',
    '',
    `# ${brandName}`,
    '',
    '> **Normative Contract:** Inside `studio-dna-engine`, DNA-IR remains normative for motion physics, WebGL stages, capability graphs, and mutation budgets. This `DESIGN.md` serves as an interoperable token & rationale view.',
    '',
    '## Overview',
    '',
    description,
    '',
    '## Colors',
    '',
    '```yaml',
    'colors:',
    ...colorLines,
    '```',
    '',
    '## Typography',
    '',
    '```yaml',
    'typography:',
    '  headline-lg:',
    `    fontFamily: "${String(headingFont).replace(/"/g, '\\"')}"`,
    '    fontSize: 48px',
    '    fontWeight: 600',
    '    lineHeight: 1.1',
    '    letterSpacing: -0.02em',
    '  body-md:',
    `    fontFamily: "${String(bodyFont).replace(/"/g, '\\"')}"`,
    '    fontSize: 16px',
    '    fontWeight: 400',
    '    lineHeight: 1.6',
    '    letterSpacing: 0em',
    '```',
    '',
    '## Motion & Micro-interaction',
    '',
    '```yaml',
    'motion:',
    '  state-change:',
    `    duration: ${motionDurationMs}ms`,
    '    delay: 0ms',
    '    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)',
    '```',
    ''
  ].join('\n');
}

function flattenLeaves(obj, prefix = []) {
  const out = [];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
  for (const [k, v] of Object.entries(obj)) {
    const next = [...prefix, k];
    if (v && typeof v === 'object' && !Array.isArray(v) && !('fontFamily' in v) && !('duration' in v)) {
      out.push(...flattenLeaves(v, next));
    } else {
      out.push({ path: next, value: v });
    }
  }
  return out;
}

/**
 * Imports a `DESIGN.md` document into `{ brandSpecPatch, dtcgTokens, sections, tokens }`.
 */
function importFromDesignMd(markdown) {
  const parsed = parseDesignMd(markdown);
  if (!parsed.valid) {
    throw new Error(`[DESIGN.md Import] Invalid DESIGN.md: ${parsed.errors.join('; ')}`);
  }

  const resolved = resolveDesignMdReferences(parsed.tokens);
  const colors = resolved.colors || {};
  const typography = resolved.typography || {};
  const spacing = resolved.spacing || {};
  const rounded = resolved.rounded || {};
  const motion = resolved.motion || {};

  const colorLeaves = flattenLeaves(colors);
  const flatColors = {};
  for (const leaf of colorLeaves) {
    flatColors[leaf.path.join('.')] = leaf.value;
  }

  const typoEntries = Object.entries(typography);
  const headingEntry = typoEntries.find(([k]) => /headline|display|h1/i.test(k)) || typoEntries[0];
  const bodyEntry = typoEntries.find(([k]) => /body|paragraph|text/i.test(k)) || typoEntries[1] || typoEntries[0];

  const brandSpecPatch = {
    brandName: resolved.name || 'Imported Brand',
    colors: {
      primary: colors.primary || flatColors[Object.keys(flatColors)[0]] || '#111111',
      ...(colors.secondary ? { secondary: colors.secondary } : {}),
      ...(colors.tertiary || colors.accent ? { accent: colors.tertiary || colors.accent } : {}),
      ...(colors.surface || colors.background ? { surface: colors.surface || colors.background } : {}),
      ...(colors['on-surface'] || colors.text ? { text: colors['on-surface'] || colors.text } : {})
    },
    typography: {
      headings: headingEntry?.[1]?.fontFamily || 'DM Sans',
      body: bodyEntry?.[1]?.fontFamily || 'DM Sans'
    }
  };

  // Build W3C DTCG 2025.10 compliant token tree
  const dtcgTokens = {
    color: { brand: {} },
    dimension: { spacing: {}, rounded: {} },
    typography: {},
    duration: {},
    cubicBezier: {}
  };

  for (const leaf of colorLeaves) {
    const key = leaf.path.join('-');
    dtcgTokens.color.brand[key] = {
      $value: String(leaf.value),
      $type: 'color',
      $extensions: { studioDna: { invariance: key === 'primary' ? 'P0' : 'P1' } }
    };
  }

  for (const leaf of flattenLeaves(spacing)) {
    const key = leaf.path.join('-');
    const isDim = typeof leaf.value === 'string' && /^\d+(?:\.\d+)?(?:px|em|rem)$/.test(leaf.value);
    dtcgTokens.dimension.spacing[key] = {
      $value: isDim ? leaf.value : Number(leaf.value),
      $type: isDim ? 'dimension' : 'number',
      $extensions: { studioDna: { invariance: 'P1' } }
    };
  }

  for (const leaf of flattenLeaves(rounded)) {
    const key = leaf.path.join('-');
    dtcgTokens.dimension.rounded[key] = {
      $value: String(leaf.value),
      $type: 'dimension',
      $extensions: { studioDna: { invariance: 'P1' } }
    };
  }

  for (const [k, v] of typoEntries) {
    if (v && typeof v === 'object') {
      dtcgTokens.typography[k] = {
        $value: v,
        $type: 'typography',
        $extensions: { studioDna: { invariance: /headline|display|h1/i.test(k) ? 'P0' : 'P1' } }
      };
    }
  }

  for (const [k, v] of Object.entries(motion)) {
    if (v && typeof v === 'object') {
      if (v.duration) {
        dtcgTokens.duration[k] = {
          $value: v.duration,
          $type: 'duration',
          $extensions: { studioDna: { invariance: 'P1' } }
        };
      }
      const bezierMatch = typeof v.timingFunction === 'string' && v.timingFunction.match(/^cubic-bezier\(([^)]+)\)$/i);
      if (bezierMatch) {
        const nums = bezierMatch[1].split(',').map((n) => parseFloat(n.trim()));
        if (nums.length === 4 && nums.every(Number.isFinite)) {
          dtcgTokens.cubicBezier[k] = {
            $value: nums,
            $type: 'cubicBezier',
            $extensions: { studioDna: { invariance: 'P1' } }
          };
        }
      }
    }
  }

  return {
    brandSpecPatch,
    dtcgTokens,
    sections: parsed.sections,
    tokens: resolved
  };
}

module.exports = {
  CANONICAL_SECTIONS,
  parseDesignMd,
  resolveDesignMdReferences,
  exportToDesignMd,
  importFromDesignMd
};
