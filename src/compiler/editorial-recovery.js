'use strict';

const { z } = require('zod');
const { load } = require('cheerio');
const { escapeHtml } = require('../pipeline/adapters/binding-adapters');
const { computeDnaIrHash } = require('../extractors/dna-ir-compiler');
const { summarizeReferenceCoverage } = require('../extractors/reference-coverage');
const { sha256Canonical } = require('../intake/intake-shield');

const text = z.string().trim().min(1).max(340);
const contentSchema = z.strictObject({
  viewNotes: z.array(text).length(3),
  journeyTitle: text,
  chapterTitles: z.array(text).length(3),
  faqTitle: text,
  visitQuestion: text,
  visitAnswer: text,
  architectureQuestion: text,
  film: z.string().regex(/^[a-z0-9-]+\.mp4$/)
});

const profileSchema = z.strictObject({
  sourceHash: z.string().regex(/^[a-f0-9]{64}$/),
  contentHash: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  hero: z.strictObject({
    titleTravelPct: z.number().min(-100).max(-1),
    mediaTravelPct: z.number().min(1).max(60),
    viewportRange: z.number().min(.5).max(2)
  }),
  factors: z.array(z.object({
    id: z.string(),
    state: z.enum(['present', 'adapted', 'excluded']),
    target: z.string().optional(),
    note: z.string().optional()
  })).optional()
});

const targets = {
  'editorial-arc': 'main > #abertura + #pausa + #projeto ~ #visita',
  'section-topology': '#projeto + #percurso + #perguntas + #visita',
  'navigation-map': 'nav a[href="#percurso"]',
  'project-entities': '[data-project-gallery] [data-gallery-panel]',
  'amenities-chapters': '#percurso [data-chapter]',
  'faq-structure': '#perguntas details',
  'visit-form': '[data-visit-form]',
  'hero-video': '#abertura video source',
  'media-framing': '.hero-media .hero-film, .proof-media img',
  'typographic-roles': 'h1, #percurso h2, #percurso h3',
  'surface-cadence': '#pausa, #percurso, #visita',
  'hero-title-reveal': '#abertura [data-hero-title]',
  'hero-scrub': '#abertura[data-hero-range]',
  'amenities-layering': '#percurso [data-chapter-frame]',
  'easing-timing': 'script[src="recovery.js"]',
  'projects-gallery': '[data-project-gallery] [data-gallery-choice]',
  'modal-thumbnails': '[data-modal-gallery] [data-gallery-choice]',
  'modal-state': 'dialog[aria-labelledby]',
  'modal-inner-scroll': '.dialog-scroll [data-details-start]',
  'dialog-focus': 'dialog [data-close-details][autofocus]',
  'faq-disclosure': '#perguntas details > summary',
  'form-validation': '[data-visit-form] select[required]',
  'responsive-composition': '.hero-grid, #percurso',
  'mobile-action-reach': '.hero-copy a[href="#projeto"]',
  'reduced-motion': 'script[src="recovery.js"]'
};
const adaptations = {
  'section-topology': 'Seis seções próprias mantêm os quatro momentos aprovados.',
  'navigation-map': 'A navegação aponta para projeto, percurso e visita desta casa.',
  'project-entities': 'Três vistas da mesma casa, cada uma com conteúdo próprio.',
  'amenities-chapters': 'Chegada, pátio e terraço são experiências da residência fictícia.',
  'visit-form': 'Planejador local de percurso, sem destino de coleta.',
  'hero-video': 'Aproximação de cinco segundos produzida a partir da imagem da Casa.',
  'media-framing': 'Recortes ajustados aos ativos e às duas grades existentes.',
  'typographic-roles': 'A hierarquia usa a família e as faixas aprovadas para a Casa.',
  'surface-cadence': 'Superfícies da paleta da Casa marcam a mudança de assunto.',
  'hero-title-reveal': 'Entrada legível e deslocamento ligado ao scroll. A trajetória da revelação de origem está parcial.',
  'hero-scrub': 'Relações medidas passam ao HTML; o deslocamento local é limitado para preservar leitura e composição.',
  'amenities-layering': 'Revelação retangular progressiva. A evolução das máscaras da fonte permanece parcial.',
  'easing-timing': 'Progresso linear no scroll e desaceleração no início do título.',
  'faq-disclosure': 'Details nativo atende toque e teclado. O hover de origem permanece parcial.',
  'form-validation': 'Obrigatoriedade nativa e resultado local da escolha de percurso.',
  'responsive-composition': 'Grade em tela larga e percurso em sequência no mobile.'
};

function createEditorialRecovery(dnaIr, contract, content) {
  const { referenceCoverage: coverage, ...baseProvenance } = dnaIr.provenance ?? {};
  summarizeReferenceCoverage(coverage);
  if (computeDnaIrHash({ ...dnaIr, provenance: baseProvenance }) !== contract.evidence.dnaIrHash) {
    throw new Error('Recovery DNA does not extend the approved evidence');
  }
  const scroll = coverage.recovery['hero-scroll'];
  if (scroll?.status !== 'observed' || scroll.measurement.length !== 2) throw new Error('Hero scroll evidence is incomplete');
  const observed = scroll.measurement.map(({ viewport, value }) => {
    const sweep = value.sweeps.find(item => item.startPx === 0 && item.indices.some(index =>
      value.drivers.some(driver => driver.index === index && driver.updateCallback)));
    const peak = sweep?.samples.reduce((best, point) => point.progress > best.progress ? point : best);
    const slope = role => Math.round(peak?.targetStyles?.find(target => target.role === role)?.yPercent / peak?.progress);
    return { titleTravelPct: slope('title'), mediaTravelPct: slope('img'),
      viewportRange: Math.round((sweep?.endPx / viewport.height) * 1000) / 1000 };
  });
  if (JSON.stringify(observed[0]) !== JSON.stringify(observed[1])) throw new Error('Hero profiles differ by viewport');
  const factors = coverage.factors.map(factor => {
    if (factor.output === 'excluded') return { id: factor.id, state: 'excluded', note: factor.reason };
    const target = targets[factor.id];
    if (!target) throw new Error(`Unmapped reference factor: ${factor.id}`);
    const note = adaptations[factor.id];
    return { id: factor.id, state: note ? 'adapted' : 'present', target, ...(note ? { note } : {}) };
  });
  return profileSchema.parse({ sourceHash: computeDnaIrHash(dnaIr),
    contentHash: sha256Canonical(contentSchema.parse(content)), hero: observed[0], factors });
}

function gallery(id, identity, label, items) {
  const controls = items.map(({ title }, index) =>
    `<button type="button" data-gallery-choice aria-controls="${id}-${index}" aria-pressed="${index === 0}">${escapeHtml(title)}</button>`).join('');
  const panels = items.map(({ markup }, index) =>
    `<li id="${id}-${index}" data-gallery-panel>${markup}</li>`).join('');
  return `<div class="recovery-gallery" data-gallery ${identity}>
    <div class="gallery-choices" role="group" aria-label="${label}" hidden>${controls}</div>
    <ol class="gallery-panels">${panels}</ol>
  </div>`;
}

function composeEditorialRecovery(input, content, brief, image) {
  const { sourceHash, contentHash, hero } = profileSchema.parse(input);
  const authored = contentSchema.parse(content);
  if (contentHash && sha256Canonical(authored) !== contentHash) throw new Error('Editorial recovery content hash mismatch');
  const views = [brief.exterior, brief.courtyard, brief.exterior];
  const project = gallery('vista', 'data-project-gallery', 'Vistas do projeto', brief.details.map((detail, index) => ({
    title: detail.title, markup: `${image(views[index], 'proof-media', 'low')}
      <div class="view-note"><h3>${escapeHtml(detail.title)}</h3><p class="body-text">${escapeHtml(authored.viewNotes[index])}</p></div>`
  })));
  const modalGallery = gallery('miniatura', 'data-modal-gallery', 'Imagens do roteiro', [
    { title: 'Exterior', markup: image(brief.exterior, 'dialog-photo') },
    { title: 'Pátio', markup: image(brief.courtyard, 'dialog-photo') }
  ]);
  const journey = `<section id="percurso" aria-labelledby="percurso-title"><div class="wrap">
    <h2 id="percurso-title">${escapeHtml(authored.journeyTitle)}</h2>
    <ol class="chapters">${authored.chapterTitles.map((title, index) => `<li data-chapter>
      <div class="chapter-note"><h3>${escapeHtml(title)}</h3><p class="body-text">${escapeHtml(brief.details[index].copy)}</p></div>
      <div data-chapter-frame>${image(views[index], 'chapter-photo')}</div>
    </li>`).join('')}</ol>
  </div></section>`;
  const faq = `<section id="perguntas" class="wrap questions" aria-labelledby="perguntas-title">
    <h2 id="perguntas-title">${escapeHtml(authored.faqTitle)}</h2><div>
      <details><summary>${escapeHtml(authored.visitQuestion)}</summary><p class="body-text">${escapeHtml(authored.visitAnswer)}</p></details>
      <details><summary>${escapeHtml(authored.architectureQuestion)}</summary><p class="body-text">${escapeHtml(brief.pause)}</p></details>
    </div>
  </section>`;
  const visit = `<form class="visit-plan" data-visit-form>
    <label for="visit-start">Por onde quer começar?</label>
    <select id="visit-start" required><option value="">Escolha um ponto de partida</option>
      ${brief.details.map(detail => `<option>${escapeHtml(detail.title)}</option>`).join('')}
    </select>
    <button class="link" type="submit" disabled>Montar roteiro</button>
    <output data-visit-result aria-live="polite"></output>
  </form>`;
  const heroAttrs = ` data-hero-range="${hero.viewportRange}" data-hero-title-travel="${hero.titleTravelPct}" data-hero-media-travel="${hero.mediaTravelPct}"`;
  const film = `<video class="hero-film" muted playsinline preload="none" aria-hidden="true">
    <source src="assets/${authored.film}" type="video/mp4">
  </video>`;
  return { sourceHash, heroAttrs, film, filmAsset: authored.film, project, modalGallery, journey, faq, visit };
}

function assertEditorialCoverage(html, factors) {
  const $ = load(html);
  for (const { id, target } of factors) {
    if (target && target.split(', ').some(selector => !$(selector).length)) throw new Error(`Missing HTML factor: ${id}`);
  }
}

module.exports = { createEditorialRecovery, composeEditorialRecovery, assertEditorialCoverage };
