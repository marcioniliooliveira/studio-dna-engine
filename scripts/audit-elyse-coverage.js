'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { load } = require('cheerio');
const { addReferenceCoverage, summarizeReferenceCoverage } = require('../src/extractors/reference-coverage');
const { compileAndWriteIngestionBrief } = require('../src/extractors/ingestion-brief');
const { computeDnaIrHash } = require('../src/extractors/dna-ir-compiler');
const { loadContract } = require('../src/design/reference-art-direction');
const factors = require('./fixtures/elyse-composition-factors.json');

const root = path.resolve(__dirname, '..');
const slug = 'elyse-residence-dev-webflow-io';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const read = file => fs.readFileSync(file);
const json = file => JSON.parse(read(file));
const writeJson = (file, object) => fs.writeFileSync(file, `${JSON.stringify(object, null, 2)}\n`);
const sampleBy = (samples, extract) => samples.map(sample => ({ viewport: sample.viewport, value: extract(sample) ?? null }));
const signal = (measurement, check) => {
  const observed = measurement.filter(item => check(item.value)).length;
  return { status: observed === 0 ? 'unverified' : observed === measurement.length ? 'observed' : 'partial', measurement };
};

function motionSignal(samples, section) {
  const measurements = sampleBy(samples, sample => ({
    sweeps: sample.probes.scroll?.filter(item => item.section === section) ?? [],
    drivers: sample.drivers.filter(driver => driver.section === section)
  }));
  const hasMotion = sweep => {
    if (sweep.samples.length < 5 || !sweep.samples.every(row => row.targetStyles?.length)) return false;
    const progress = sweep.samples.map(row => row.progress);
    const change = sweep.samples.some(row => row.targetStyles.some((target, index) => {
      const origin = sweep.samples[0].targetStyles[index];
      return origin && (target.opacity !== origin.opacity || target.transform !== origin.transform ||
        target.clipPath !== origin.clipPath || target.maskImage !== origin.maskImage);
    }));
    return change && sweep.samples.every(row => Math.abs(row.actualY - row.expectedY) <= 1 && Number.isFinite(row.progress)) &&
      Math.max(...progress) - progress[0] > .5 && Math.abs(progress[0] - progress.at(-1)) < .025;
  };
  const result = signal(measurements, ({ sweeps }) => {
    if (!sweeps.some(hasMotion)) return false;
    return section !== 'amenities' || sweeps.some(sweep => sweep.samples.some(row =>
      row.targetStyles?.some((target, index) => {
        const origin = sweep.samples[0].targetStyles[index];
        return origin && (target.clipPath !== origin.clipPath || target.maskImage !== origin.maskImage);
      })));
  });
  if (result.status === 'unverified' && measurements.some(({ value }) => value.sweeps.some(hasMotion))) {
    result.status = 'partial';
  }
  return result;
}

function recover({ samples }, priorModal, donor) {
  const gallery = name => sampleBy(samples, s => s.initial.galleries.find(item => item.name === name));
  const thumbnails = sampleBy(samples, sample => sample.probes.projects?.map(pick =>
    ({ before: pick.activeIndex, after: pick.afterSecondThumbnail ?? null, items: pick.items, gap: pick.thumbnailGap ?? null })));
  const projectPayloads = sampleBy(samples, sample => sample.probes.projects?.map(pick =>
    ({ selector: pick.selector, title: pick.title, ariaHidden: pick.ariaHidden, closedAriaHidden: pick.closedAriaHidden,
      scrollRangePx: pick.scrollRangePx })));
  const media = sampleBy(samples, s => s.initial.heroVideo);
  const faq = sampleBy(samples, s => s.probes.faq);
  const reveals = sampleBy(samples, s => ({ heading: s.initial.heading,
    heroTimeline: s.drivers.filter(driver => driver.section === 'hero') }));
  const dormantPin = { declaredInComment: donor.inactiveFaqPin, activeDrivers: sampleBy(samples,
    sample => sample.drivers.filter(driver => driver.section === 'faq' && driver.pin)) };
  const sectionGeometry = sampleBy(samples, s => ({
    sections: s.initial.sections.map(({ role, x, y, width, height, display }) => ({ role, x, y, width, height, display })),
    heading: s.initial.heading, bodyCopy: s.initial.bodyCopy
  }));
  return {
    'section-geometry': signal(sectionGeometry, geometry => geometry?.sections.length > 1 && geometry.heading),
    'section-typography': signal(sampleBy(samples, s => s.initial.sections.map(({ role, typographicRoles }) =>
      ({ role, typographicRoles }))), sections => sections?.filter(section => section.typographicRoles?.length).length > 1),
    'media-frames': signal(sampleBy(samples, s => s.initial.sections.map(({ role, frames }) =>
      ({ role, frames }))), sections => sections?.filter(section => section.frames?.length).length > 1),
    'surface-cadence': { status: samples.some(s => s.initial.sections.some(section => section.surfaces?.length))
      ? 'partial' : 'unverified', measurement: sampleBy(samples, s =>
      s.initial.sections.map(({ role, surfaces }) => ({ role, surfaces }))) },
    'project-selection': { ...signal(projectPayloads, picks => picks && new Set(picks.map(p => p.title).filter(Boolean)).size > 1),
      measurement: projectPayloads },
    'hero-media': signal(media, video => video?.readyState >= 2 && video.sampledTime > 0 && video.duration > 0),
    'hero-reveal': { status: 'partial', measurement: { declaredSplitText: donor.splitText, samples: reveals } },
    'hero-scroll': motionSignal(samples, 'hero'),
    'faq-scroll': { status: 'observed', measurement: dormantPin },
    'amenities-scroll': motionSignal(samples, 'amenities'),
    'driver-parameters': signal(sampleBy(samples, s => s.drivers), drivers => drivers?.some(driver => driver.timelineChildren.length)),
    'projects-gallery': signal(sampleBy(samples, s => s.probes.projectGallery), stages =>
      stages?.length === 3 && stages[1].index === 1 && stages[2].index === 0),
    'amenities-gallery': { status: 'observed', measurement: { declaredConstructor: donor.amenitiesGallery,
      htmlMatches: donor.amenitiesGalleryMatches, mounted: gallery('amenities-slider') } },
    'modal-thumbnails': signal(thumbnails, picks => picks?.some(pick => pick.after !== null && pick.after !== pick.before)),
    'modal-existing': { status: 'retained', measurement: { steps: priorModal.steps, viewport: priorModal.viewport,
      checkpoints: priorModal.checkpointTop } },
    'faq-disclosure': signal(faq, steps => {
      const states = steps?.stages.map(stage => stage.expanded).filter(Boolean) ?? [];
      return states.includes('true') && states.includes('false');
    }),
    'visit-validation': signal(sampleBy(samples, s => s.initial.form), form =>
      form?.emptyFormValid === false && form.controls.some(control => control.type === 'email' && control.required))
  };
}

function render({ summary, facts, audit, metrics }) {
  const input = { specific: 'Específico', generic: 'Genérico', absent: 'Ausente', excluded: 'Fora do escopo' };
  const output = { preserved: 'Preservado', simplified: 'Simplificado', omitted: 'Omitido', excluded: 'Excluído da contagem' };
  const loss = { observation: 'Observação', parameterization: 'Parametrização', handoff: 'Handoff', composition: 'Composição',
    none: 'Preservado', intentional: 'Deliberado pelo briefing', 'inactive-source': 'Inativo na fonte' };
  const level = { observed: 'Medido', partial: 'Parcial', unverified: 'Em aberto', retained: 'Evidência anterior' };
  const { relevant, total, inputs, outputs, recovery, firstLoss } = summary;
  return [
    '# Cobertura da Elyse · Casa da Encosta', '',
    `A matriz auditou ${total} fatores. ${relevant} são relevantes para a comparação. ` +
      `O briefing das variantes deixou ${inputs.absent} de fora, tratou ${inputs.generic} de forma genérica e especificou ${inputs.specific}. ` +
      `No build, ${outputs.preserved} foram preservados, ${outputs.simplified} simplificados e ${outputs.omitted} omitidos.`, '',
    '## Onde ocorreu a primeira perda', '',
    `- **Observação (${firstLoss.observation}).** O cenário aprovado anterior exerceu ${facts.previousScenarioSteps} ações no modal, ` +
      `com ${facts.previousUnexercisedCandidates} controles detectados sem exercício.`,
    `- **Parametrização (${firstLoss.parameterization}).** A extração UI/UX registrou ${facts.uiUxScrollDrivers} drivers GSAP. ` +
      `O DNA-IR geral tinha ${facts.pipelineScrollTracks} trilhas normalizadas dirigidas por scroll, e o DNA-IR focal tinha ${facts.modalScrollTracks}.`,
    `- **Handoff (${firstLoss.handoff}).** No briefing e no contrato entraram arco, contraste e faixas gerais. ` +
      'O gerador de página não recebeu uma ligação de cada driver, estado e papel de seção a um primitivo ou slot de destino.',
    `- **Composição (${firstLoss.composition}).** O compilador fechou a geração em ${facts.variantCount} receitas com ` +
      `${facts.variantSectionsPerPage.join(' e ')} seções. Na Elyse publicada, o navegador observou ` +
      `${facts.sourceSections.join(' e ')} seções em desktop e mobile. Os gates anteriores verificavam qualidade e divergência da composição.`, '',
    '## Recuperação nesta rodada', '',
    `${recovery.observed} fatores têm evidência nova suficiente para os probes definidos, ${recovery.partial} estão parciais ` +
      `e ${recovery.retained} usam a evidência anterior. Os outros ${recovery.unverified} ainda exigem investigação. ` +
      'Medir um mecanismo na origem permite parametrizá-lo. A sua implementação nas variantes depende de uma decisão de composição.', '',
    `- A abertura publicada mediu ${metrics.heroFontPx.join(' / ')} px de fonte em desktop / mobile. ` +
      `As propostas medidas usaram ${metrics.pilotDesktopRatios.map(n => n.toFixed(2)).join(' / ')} vezes o corpo no desktop.`,
    ...(metrics.attention ? [`- Nas seis renderizações do [probe de saliência](attention-oracle.json), os títulos da Casa mediram ` +
      `${metrics.attention.filter(row => row.name !== 'elyse').map(row => row.titlePx).join(' / ')} px, na ordem editorial desktop, ` +
      'editorial mobile, arquitetônica desktop e arquitetônica mobile. Os elementos acionáveis das páginas cumprem papéis diferentes.'] : []),
    `- O player do hero expôs ${metrics.videoDurationSec} s e ${metrics.videoSourceCount} fontes. ` +
      'Os registros trazem flags de reprodução, formato e enquadramento por viewport.',
    '- O hero atualiza a mídia, o título e o conteúdo em um callback de scroll. A timeline anexada ao driver é nula. O probe amostra as propriedades computadas dos elementos acionados.',
    '- O DNA-IR registra intervalos dos drivers, amostras de transformação, opacidade e recorte, estados das galerias, seleções de unidade, geometria e validade local do formulário quando observados.',
    '- Três itens ficaram fora da conta de omissões. O briefing exclui a identidade proprietária. O pin do FAQ está comentado. O construtor da galeria de amenidades ficou sem elemento no HTML entregue e nas duas larguras medidas.', '',
    '## Matriz de fatores', '',
    '| Fator | Entrada no piloto | Resultado | Primeiro ponto de perda | Evidência nova | Motivo |',
    '| --- | --- | --- | --- | --- | --- |',
    ...audit.factors.map(item => `| ${item.label} | ${input[item.input]} | ${output[item.output]} | ${loss[item.firstLoss]} | ` +
      `${item.recovery ? level[audit.recovery[item.recovery].status] : 'Sem probe neste recorte'} | ${item.reason} |`), '',
    '## Próximos cortes de recuperação', '',
    '1. Aprovar o mecanismo de hero com mídia própria, amostragem das revelações e driver ligado à faixa medida.',
    '2. Definir projeto e amenidade como entidades, com seleção, galeria, estados de teclado e vínculo entre painel e capítulo.',
    '3. Decidir se o FAQ e o fluxo de visita pertencem ao próximo briefing. Quando entrarem, incluir os estados como critérios de aceitação.', '',
    '[Evidência de navegador](browser-probes.json) · [DNA-IR de recuperação](recovery-dna-ir.json) · [Brief de recuperação](RECOVERY_BRIEF_L0.md) · [Matriz estruturada](coverage-report.json)', ''
  ].join('\n');
}

function main([previousDir, outputDir, comparisonFile]) {
  assert.ok(previousDir && outputDir && comparisonFile,
    'Use: node scripts/audit-elyse-coverage.js <elyse-live-refresh> <elyse-coverage> <comparison.json do bloco 4>');
  const fullDir = path.join(root, 'copias/_snapshots/2026-12-07', slug);
  const rawPath = path.join(previousDir, 'elyse-original-response.html');
  const modalPath = path.join(previousDir, 'live-modal-dna-ir.json');
  const contractPath = path.join(root, 'design-vault', slug, 'art-direction.json');
  const probePath = path.join(outputDir, 'browser-probes.json');
  const modalIr = json(modalPath);
  const priorModal = json(path.join(previousDir, 'live-modal-ir-report.json'));
  const contract = loadContract(contractPath);
  assert.equal(computeDnaIrHash(modalIr), contract.evidence.dnaIrHash);
  assert.equal(digest(read(path.join(previousDir, 'live-modal-INGESTION_BRIEF.md'))), contract.evidence.briefHash);
  const full = json(path.join(fullDir, 'dna-ir.json'));
  const ui = json(path.join(fullDir, 'ui-ux/ui_ux_features.json'));
  const comparison = json(comparisonFile);
  assert.ok(comparison.sharedBrief && comparison.structuralDifference);
  const build = json(path.join(root, 'clientes/elyse-pilot/variants', comparison.buildId.slice(0, 16), 'build-manifest.json'));
  assert.equal(build.artDirectionHash, contract.contractHash);
  const probes = json(probePath);
  assert.equal(probes.sourceUrl, modalIr.provenance.sourceUrl);
  assert.equal(probes.samples.length, 2);
  const $ = load(read(rawPath).toString('utf8'));
  const inline = $('script:not([src])').map((_, element) => $(element).text()).get().join('\n');
  const donor = {
    inactiveFaqPin: [...inline.matchAll(/\/\*[\s\S]*?\*\//g)].some(match => /trigger\s*:\s*['"]\.faq['"]\s*,\s*pin\s*:\s*true/.test(match[0])),
    splitText: /new\s+SplitText\(\s*['"]\[data-hero=/.test(inline),
    amenitiesGallery: /new\s+Splide\(\s*['"]\.amenities-slider['"]/.test(inline),
    amenitiesGalleryMatches: $('.amenities-slider').length
  };
  assert.ok(donor.inactiveFaqPin && !probes.samples.some(s => s.drivers.some(d => d.section === 'faq' && d.pin)),
    'Reclassify FAQ pin if active on the source');
  assert.ok(donor.amenitiesGallery && donor.amenitiesGalleryMatches === 0 &&
    !probes.samples.some(s => s.initial.galleries.some(g => g.name === 'amenities-slider')),
  'Reclassify the amenities gallery if mounted on the source');
  const attentionPath = path.join(outputDir, 'attention-oracle.json');
  const attention = fs.existsSync(attentionPath) ? json(attentionPath).rows : null;
  const evidence = [['published-html', rawPath], ['pilot-dna-ir', modalPath], ['approved-contract', contractPath],
    ['browser-probes', probePath], ['variant-comparison', comparisonFile]];
  if (attention) evidence.push(['attention-oracle', attentionPath]);
  const audit = { factors, focus: ['hero-scrub', 'amenities-layering', 'projects-gallery'],
    recovery: recover(probes, priorModal, donor), inputs: Object.fromEntries(
    evidence.map(([name, file]) => [name, digest(read(file))])) };
  const summary = summarizeReferenceCoverage(audit);
  const driven = dna => (dna.motionTracks ?? []).filter(track => ['scroll', 'view'].includes(track.driver)).length +
    (dna.scrollTracks?.length ?? 0);
  const exercised = new Set(modalIr.interactionStates.filter(step => step.gaps?.length === 0)
    .map(step => `${step.type}:${step.selector}`));
  const facts = {
    previousScenarioSteps: modalIr.kineticScenario.plannedSteps,
    previousUnexercisedCandidates: modalIr.kineticScenario.candidates.filter(item =>
      !exercised.has(`${item.type}:${item.selector}`)).length,
    uiUxScrollDrivers: ui.gsap.scrollTriggerInstances,
    pipelineScrollTracks: driven(full), modalScrollTracks: driven(modalIr),
    sourceSections: probes.samples.map(sample => sample.initial.sections.length),
    variantCount: build.variants.length,
    variantSectionsPerPage: comparison.variants.map(v => v.samples[0].sectionOrder.length)
  };
  const metrics = {
    heroFontPx: probes.samples.map(sample => parseFloat(sample.initial.heading.fontSize)),
    pilotDesktopRatios: comparison.variants.map(variant => variant.samples.find(s => s.viewport.width === 1440).metrics.typeScaleRatio),
    videoDurationSec: probes.samples[0].initial.heroVideo.duration,
    videoSourceCount: probes.samples[0].initial.heroVideo.sources,
    ...(attention ? { attention: attention.map(row => ({
      name: row.name, viewport: row.viewport, titlePx: row.boxes.title.fontPx,
      actionBottomPx: row.boxes.action.y + row.boxes.action.height, actionShare: row.visualSalience.actionShare
    })) } : {})
  };
  const report = { summary, facts, metrics, audit };
  const recoveryIr = addReferenceCoverage(modalIr, audit);
  writeJson(path.join(outputDir, 'coverage-report.json'), report);
  writeJson(path.join(outputDir, 'recovery-dna-ir.json'), recoveryIr);
  compileAndWriteIngestionBrief({ dnaIr: recoveryIr }, path.join(outputDir, 'RECOVERY_BRIEF_L0.md'));
  fs.writeFileSync(path.join(outputDir, 'coverage-report.md'), render(report), 'utf8');
  console.log(JSON.stringify({ summary, facts, metrics, recoveryDnaHash: computeDnaIrHash(recoveryIr) }, null, 2));
}

if (require.main === module) {
  try { main(process.argv.slice(2)); } catch (err) { console.error(err); process.exitCode = 1; }
}
