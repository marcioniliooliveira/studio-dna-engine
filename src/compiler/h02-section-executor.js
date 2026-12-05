'use strict';

const { createHash } = require('node:crypto');
const path = require('node:path');
const { createArtifactRegistry } = require('../orchestration/artifact-registry');
const { runN0FastGate } = require('../qa/n0-fast-gate');
const { createH02MediaDownloader } = require('../server/h02-media-download');
const { freezeMedia, imageSource } = require('./h02-frozen-media');

const SECTION_CSS = `
:root { color: #222b2a; background: #f5f3eb; font-family: system-ui, sans-serif; }
* { box-sizing: border-box; }
body { margin: 0; }
main { width: min(100% - 2rem, 72rem); margin: 0 auto; padding-block: 2.5rem; }
section { display: grid; align-items: start; gap: 1.5rem; }
section > * { min-width: 0; margin: 0; }
[data-h02-part="message"] { overflow-wrap: anywhere; }
h1 { margin: 0; font-size: clamp(2rem, 6vw, 4rem); line-height: 1.05; text-wrap: balance; }
p { max-width: 65ch; font-size: 1rem; line-height: 1.6; white-space: pre-line; }
[data-h02-part="proof"] { padding: 1rem 0 0 1.25rem; border-top: 1px solid #697471; line-height: 1.6; overflow-wrap: anywhere; }
li + li { margin-block-start: .5rem; }
[data-h02-part="media"] { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: .75rem; }
img { display: block; width: 100%; height: auto; }
@media (min-width: 44rem) {
  main { width: min(100% - 4rem, 72rem); padding-block: 3.5rem; }
  section { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 2rem; }
  section[data-h02-lead="proof"] { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); }
  section[data-h02-lead="media"] > :first-child,
  section > :nth-child(3) { grid-column: 1 / -1; }
}`;

function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function compileSection(spec, frozenMedia) {
  const { headline, body } = spec.copy;
  const { lead } = spec.direction;
  const order = frozenMedia.length ? spec.direction.order : ['message', 'proof'];
  const blocks = {
    message: () => `<header data-h02-part="message"><h1 id="section-heading">${escapeHtml(headline)}</h1><p>${escapeHtml(body)}</p></header>`,
    proof: () => `<ul data-h02-part="proof">${spec.clientFactsP0.map((fact) => `<li>${escapeHtml(fact)}</li>`).join('')}</ul>`,
    media: () => `<div data-h02-part="media">${frozenMedia.map((asset) => `<img src="${imageSource(asset)}" alt="">`).join('')}</div>`
  };
  return `<!doctype html>
<html lang="${escapeHtml(spec.copy.language || 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<title>${escapeHtml(headline)} · ${escapeHtml(spec.brandName)}</title>
<style>${SECTION_CSS}</style>
</head>
<body>
<main>
<section id="${escapeHtml(spec.sectionId)}" aria-labelledby="section-heading" data-h02-lead="${escapeHtml(lead)}">
${order.map((part) => blocks[part]()).join('\n')}
</section>
</main>
</body>
</html>`;
}

function createH02SectionExecutor({ dataDir, mediaTransport }) {
  const registry = createArtifactRegistry({ rootDir: path.join(dataDir, 'h02-artifacts') });
  const download = createH02MediaDownloader(mediaTransport);

  return async function executeH02Section(spec) {
    if (!spec.copy) throw new Error('H02_COPY_REQUIRED');
    const media = await freezeMedia(spec.clientMediaAssets, download);
    const html = compileSection(spec, media);
    const audit = runN0FastGate({ html, css: SECTION_CSS });
    if (!audit.passed) throw new Error('H02_STATIC_GATE_REJECTED');
    const mediaRecords = new Map();
    const frozenMedia = media.map((record) => {
      const { sha256, byteLength, mimeType } = record;
      if (!mediaRecords.has(sha256)) {
        const reference = registry.putJson({
          runId: spec.intake.runId, clientId: spec.clientScope, type: 'h02-media',
          value: record, sources: { assetSha256: sha256 }
        });
        mediaRecords.set(sha256, reference.sha256);
      }
      return { sha256, byteLength, mimeType, recordSha256: mediaRecords.get(sha256) };
    });
    const value = {
      html,
      frozenMedia,
      sha256: createHash('sha256').update(html).digest('hex'),
      sectionId: spec.sectionId,
      revision: spec.revision,
      directionId: spec.direction.id,
      specHash: spec.specHash
    };
    const reference = registry.putJson({
      runId: spec.intake.runId,
      clientId: spec.clientScope,
      type: 'h02-section',
      value,
      sources: {
        revision: spec.revision,
        contractHash: spec.intake.contractHash,
        specHash: spec.specHash,
        reference: spec.reference,
        evidence: spec.direction.evidence,
        order: spec.direction.order,
        audit: audit.gate
      }
    });
    return { ...registry.read(reference).value, recordSha256: reference.sha256 };
  };
}

module.exports = { compileSection, createH02SectionExecutor };
