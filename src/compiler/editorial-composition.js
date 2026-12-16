'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { z } = require('zod');
const { escapeHtml } = require('../pipeline/adapters/binding-adapters');
const { sha256Canonical } = require('../intake/intake-shield');
const { validateContract } = require('../design/reference-art-direction');
const { composeEditorialRecovery, assertEditorialCoverage } = require('./editorial-recovery');

const text = (max = 420) => z.string().trim().min(1).max(max);
const media = z.object({ alt: text(180), file: z.string().regex(/^[a-z0-9-]+\.webp$/) });
const hex = z.string().regex(/^#[a-fA-F0-9]{6}$/);
const briefSchema = z.strictObject({
  brand: text(48), headline: text(85), premise: text(), pauseTitle: text(85), pause: text(),
  proofTitle: text(85), visitTitle: text(85), visit: text(), exterior: media, courtyard: media,
  theme: z.strictObject({ ink: hex, paper: hex, night: hex, chalk: hex, accent: hex, rule: hex }),
  details: z.array(z.object({ title: text(64), copy: text() })).length(3)
});

const layouts = {
  TEXT_FIRST_SPLIT: { id: 'editorial-reading', className: 'editorial' },
  MEDIA_FIRST_SPLIT: { id: 'architectural-frame', className: 'architecture' }
};

function compileEditorialVariant({ brief: input, spec, recovery, recoveryContent }) {
  require('../quality/mechanism-readiness').denyLegacy('compileEditorialVariant');
  const brief = briefSchema.parse(input);
  const contract = validateContract(spec.artDirectionContract);
  const layout = layouts[spec.operator?.layoutDirective];
  if (!layout || spec.operator.id !== layout.id) throw new Error('EDITORIAL_OPERATOR_NOT_SUPPORTED');
  if (spec.artDirectionHash !== contract.contractHash) throw new Error('ART_DIRECTION_HASH_MISMATCH');
  for (const [axis, { min, max }] of Object.entries(contract.p1)) {
    const value = spec.variation?.[axis];
    if (!Number.isFinite(value) || value < min || value > max) throw new Error(`EDITORIAL_P1_OUT_OF_RANGE:${axis}`);
  }
  const { specHash, ...payload } = spec;
  if (sha256Canonical(payload) !== specHash) throw new Error('EDITORIAL_SPEC_HASH_MISMATCH');

  const content = Object.fromEntries(Object.entries(brief).flatMap(([key, value]) =>
    typeof value === 'string' ? [[key, escapeHtml(value)]] : []));
  const editorial = layout.id === 'editorial-reading';
  const image = ({ file, alt }, className, priority) => {
    const hero = priority === 'hero';
    const loading = hero ? 'fetchpriority="high"' :
      priority === 'low' || className === 'dialog-photo' ? 'fetchpriority="low"' : 'loading="lazy"';
    return `<figure class="${className}"><img src="assets/${file}" alt="${escapeHtml(alt)}" width="${hero ? 1440 : 1320}" height="${hero ? 960 : 880}" ${loading} decoding="async"></figure>`;
  };
  const restored = recovery && composeEditorialRecovery(recovery, recoveryContent, brief, image);
  const heroCopy = `<header class="hero-copy"><h1 id="title"${restored ? ' data-hero-title' : ''}>${content.headline}</h1><p class="body-text">${content.premise}</p><a class="link" href="#projeto">Explorar a casa <span aria-hidden="true">↓</span></a></header>`;
  const still = image(brief.exterior, 'hero-media', 'hero');
  const heroMedia = restored ? still.replace('</figure>', `${restored.film}</figure>`) : still;
  const proofHeading = `<header class="proof-heading"><h2 id="proof-title">${content.proofTitle}</h2><button class="link" type="button" data-open-details aria-haspopup="dialog" aria-controls="project-details">Abrir detalhes <span aria-hidden="true">↗</span></button></header>`;
  const proofRows = `<ul class="proof-list">${brief.details.map(detail => `<li>${escapeHtml(detail.title)}</li>`).join('')}</ul>`;
  const proofMedia = image(brief.courtyard, 'proof-media');
  const variantProof = restored
    ? (editorial ? `${proofHeading}${restored.project}` : `${proofMedia}<div class="proof-plate">${proofHeading}${restored.project}</div>`)
    : (editorial ? `${proofHeading}<div class="proof-split">${proofRows}${proofMedia}</div>`
      : `${proofMedia}<div class="proof-plate">${proofHeading}${proofRows}</div>`);
  const dialogDetails = brief.details.map(({ title, copy }) =>
    `<section><h3>${escapeHtml(title)}</h3><p class="body-text">${escapeHtml(copy)}</p></section>`).join('\n');

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; font-src 'self';${restored ? " media-src 'self';" : ''} base-uri 'none'; form-action 'none'">${restored ? `\n  <meta name="reference-recovery" content="${restored.sourceHash}">` : ''}
  <meta name="description" content="${content.premise}">
  <title>${content.brand}</title>
  <link rel="preload" href="assets/bricolage.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="style.css">
  <script defer src="dialog.js"></script>${restored ? '\n  <script defer src="recovery.js"></script>' : ''}
</head>
<body class="${layout.className}${restored ? ' recovered' : ''}">
  <a class="skip" href="#principal">Ir ao conteúdo</a>
  <header class="topbar wrap">
    <a class="wordmark" href="#abertura">${content.brand}</a>
    <nav aria-label="Navegação principal"><a href="#projeto">Projeto</a>${restored ? '<a href="#percurso">Percurso</a>' : ''}<a href="#visita">Visita</a></nav>
  </header>
  <main id="principal">
    <section id="abertura" aria-labelledby="title"${restored?.heroAttrs ?? ''}><div class="wrap hero-grid">${editorial ? heroCopy + heroMedia : heroMedia + heroCopy}</div></section>
    <section id="pausa" class="pause"><div class="wrap pause-inner"><h2>${content.pauseTitle}</h2><p class="body-text">${content.pause}</p></div></section>
    <section id="projeto" class="wrap proof" aria-labelledby="proof-title">${variantProof}</section>${restored ? `\n    ${restored.journey}\n    ${restored.faq}` : ''}
    <section id="visita" class="visit"><div class="wrap visit-inner"><div><h2>${content.visitTitle}</h2><p class="body-text">${content.visit}</p>${restored?.visit ?? ''}</div><button class="action" type="button" data-open-details aria-haspopup="dialog" aria-controls="project-details">Ver roteiro da visita <span aria-hidden="true">↗</span></button></div></section>
  </main>
  <footer class="wrap foot"><span>${content.brand}</span><small>Estudo conceitual · Imagens ilustrativas</small></footer>
  <dialog id="project-details" aria-labelledby="dialog-title">
    <header class="dialog-header"><h2 id="dialog-title">Roteiro da visita</h2><button type="button" class="link" data-close-details autofocus>Fechar</button></header>
    <div class="dialog-scroll" tabindex="0" aria-label="Detalhes da visita">
      <p class="body-text dialog-intro">${content.visit}</p>
      ${restored?.modalGallery ?? image(brief.courtyard, 'dialog-photo')}
      ${dialogDetails}
      <button type="button" class="link" data-details-start>Voltar ao início do roteiro <span aria-hidden="true">↑</span></button>
    </div>
  </dialog>
</body>
</html>`;

  const v = spec.variation;
  const css = fs.readFileSync(path.join(__dirname, 'editorial-composition.css'), 'utf8') +
    (restored ? fs.readFileSync(path.join(__dirname, 'editorial-recovery.css'), 'utf8') : '') + `
:root {
  --ink: ${brief.theme.ink};
  --paper: ${brief.theme.paper};
  --night: ${brief.theme.night};
  --chalk: ${brief.theme.chalk};
  --moss: ${brief.theme.accent};
  --rule: ${brief.theme.rule};
  --type-ratio: ${v.typeScaleRatio};
  --whitespace-target: ${v.whitespaceRatio};
  --primary-track: ${v.gridPrimaryShare}fr;
  --secondary-track: ${Number((1 - v.gridPrimaryShare).toFixed(2))}fr;
  --measure: ${v.bodyMeasureCh}ch;
  --gutter-mobile: ${v.mobileGutterPx}px;
  --section-gap-mobile: ${v.mobileSectionGapPx}px;
  --duration: ${Math.round(360 * v.motionDurationScale)}ms;
}
`;
  if (recovery?.factors) assertEditorialCoverage(html, recovery.factors);
  return { layout: layout.id, html, css, mediaFiles: [brief.exterior.file, brief.courtyard.file,
    ...(restored ? [restored.filmAsset] : [])] };
}

module.exports = { compileEditorialVariant };
