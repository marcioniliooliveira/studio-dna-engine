'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  parseDesignMd,
  resolveDesignMdReferences,
  exportToDesignMd,
  importFromDesignMd,
  CANONICAL_SECTIONS
} = require('../src/extractors/design-md-adapter');
const { validateDtcgTokenTree } = require('../src/extractors/token-compiler');

test('design-md-adapter: parses frontmatter + interleaved YAML blocks, motion tokens, and resolves references', () => {
  const md = `---
version: alpha
name: Obsidian Studio
description: Architectural hardware interface.
---

# Obsidian Studio

## Overview

Precision control surface.

## Colors

\`\`\`yaml
colors:
  primary: "#120824"
  accent: "oklch(0.94 0.21 114)"
  surface: "#FAF9F6"
\`\`\`

## Typography

\`\`\`yaml
typography:
  h1:
    fontFamily: Instrument Serif
    fontSize: 56px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.03em
\`\`\`

## Motion & Micro-interaction

\`\`\`yaml
motion:
  state-change:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
\`\`\`

## Components

\`\`\`yaml
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.primary}"
    typography: "{typography.h1}"
    padding: 16px
\`\`\`
`;

  const parsed = parseDesignMd(md);
  assert.equal(parsed.valid, true, `Unexpected errors: ${JSON.stringify(parsed.errors)}`);
  assert.equal(parsed.tokens.name, 'Obsidian Studio');
  assert.equal(parsed.tokens.colors.accent, 'oklch(0.94 0.21 114)');
  assert.equal(parsed.tokens.motion['state-change'].duration, '240ms');
  assert.ok(CANONICAL_SECTIONS.includes('Motion & Micro-interaction'));

  const resolved = resolveDesignMdReferences(parsed.tokens);
  assert.equal(resolved.components['button-primary'].backgroundColor, 'oklch(0.94 0.21 114)');
  assert.equal(resolved.components['button-primary'].typography.fontFamily, 'Instrument Serif');
});

test('design-md-adapter: rejects flat/grouped collisions, duplicate top-level YAML keys, duplicate sections, and circular refs', () => {
  // 1. Flat vs grouped collision
  const collisionMd = `---
name: Collision
colors:
  primary-light: "#eee"
  primary:
    light: "#ddd"
---
`;
  const collisionRes = parseDesignMd(collisionMd);
  assert.equal(collisionRes.valid, false);
  assert.ok(collisionRes.errors.some(e => /collision/i.test(e)));

  // 2. Duplicate top-level key across blocks
  const dupKeyMd = `---
name: DupKey
colors:
  primary: "#111111"
---

## Colors

\`\`\`yaml
colors:
  secondary: "#222222"
\`\`\`
`;
  const dupKeyRes = parseDesignMd(dupKeyMd);
  assert.equal(dupKeyRes.valid, false);
  assert.ok(dupKeyRes.errors.some(e => /duplicate.*colors/i.test(e)));

  // 3. Duplicate section heading
  const dupSectionMd = `---
name: DupSec
colors:
  primary: "#111111"
---

## Colors
First

## Colors
Second
`;
  const dupSectionRes = parseDesignMd(dupSectionMd);
  assert.equal(dupSectionRes.valid, false);
  assert.ok(dupSectionRes.errors.some(e => /duplicate section/i.test(e)));

  // 4. Circular token reference
  const circMd = `---
name: Circ
colors:
  a: "{colors.b}"
  b: "{colors.a}"
---
`;
  const circParsed = parseDesignMd(circMd);
  assert.equal(circParsed.valid, true);
  assert.throws(() => resolveDesignMdReferences(circParsed.tokens), /circular/i);
});

test('design-md-adapter: accepts omitted sections as strings and objects', () => {
  const md = `---
name: Brutalist Grid
omitted:
  - spacing
  - section: rounded
    reason: "Zero border-radius across all surfaces"
colors:
  primary: "#000000"
---
`;
  const parsed = parseDesignMd(md);
  assert.equal(parsed.valid, true);
  assert.equal(parsed.tokens.omitted.length, 2);
  assert.equal(parsed.tokens.omitted[1].section, 'rounded');
});

test('design-md-adapter: exportToDesignMd round-trips DNA-IR + brandSpec and preserves normative DNA-IR notice', () => {
  const dnaIr = {
    schemaVersion: '0.1.0',
    specimen: 'pulsemed-ref',
    capabilities: {
      motion: { active: true, confidence: 0.95, driver: 'timeline' },
      webgl: { active: true, confidence: 0.9, driver: 'scene3d' }
    },
    sections: [{ id: 'hero', role: 'primary-hero' }],
    parameters: [
      {
        id: 'surface.palette.base',
        category: 'surface',
        type: 'ColorHex',
        value: '#120824',
        mutability: 'invariant'
      },
      {
        id: 'motion.hero.duration',
        category: 'motion',
        type: 'NumberRange',
        value: 280,
        mutability: 'mutable'
      }
    ],
    bindings: [],
    constraints: [],
    invariants: []
  };

  const brandSpec = {
    brandName: 'PulseMed',
    toneOfVoice: 'Clinical, bold, high-contrast',
    colors: {
      primary: '#120824',
      accent: 'oklch(0.95 0.21 112)',
      surface: '#190E30',
      text: '#F7F5F2'
    },
    typography: {
      editorialDisplay: 'Instrument Serif',
      body: 'DM Sans'
    }
  };

  const exported = exportToDesignMd({ dnaIr, brandSpec });
  assert.match(exported, /DNA-IR remains normative/i);
  assert.match(exported, /oklch\(0\.95 0\.21 112\)/);

  const reparsed = parseDesignMd(exported);
  assert.equal(reparsed.valid, true, `Round-trip parse errors: ${JSON.stringify(reparsed.errors)}`);
  assert.equal(reparsed.tokens.name, 'PulseMed');
  assert.equal(reparsed.tokens.colors.primary, '#120824');
  assert.ok(reparsed.tokens.motion);
});

test('design-md-adapter: importFromDesignMd produces brandSpecPatch and valid W3C DTCG tokens', () => {
  const md = `---
version: alpha
name: NorthTrail
colors:
  primary: "#ea580c"
  surface: "#f5f1e8"
  dark:
    surface: "#18181b"
typography:
  headline-lg:
    fontFamily: Fraunces
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.02em
  body-md:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
spacing:
  md: 16px
motion:
  surface-enter:
    duration: 240ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
---
`;

  const imported = importFromDesignMd(md);
  assert.equal(imported.brandSpecPatch.brandName, 'NorthTrail');
  assert.equal(imported.brandSpecPatch.colors.primary, '#ea580c');
  assert.equal(imported.brandSpecPatch.typography.headings, 'Fraunces');

  const dtcgCheck = validateDtcgTokenTree(imported.dtcgTokens);
  assert.equal(dtcgCheck.valid, true, `DTCG errors: ${JSON.stringify(dtcgCheck.errors)}`);
});
