'use strict';

const { createHash } = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');
const path = require('node:path');
const { chromium } = require('playwright');
const { createArtifactRegistry } = require('../orchestration/artifact-registry');
const schemas = require('../../schemas/v4/h02-promotion');
const { CANONICAL_VIEWPORTS } = require('./visual-capture-matrix');
const { verifyFrozenMedia } = require('../compiler/h02-frozen-media');
const { inspectH02Hierarchy, matchesH02Hierarchy, runH02MetamorphicGate } = require('./h02-metamorphic-gate');

const VIEWPORTS = CANONICAL_VIEWPORTS.filter(({ id }) => id === 'desktop' || id === 'mobile');
const CAPTURE_DOCUMENT = 'http://h02-capture.invalid/';
const PNG_HEADER = '89504e470d0a1a0a';
const digest = content => createHash('sha256').update(content).digest('hex');

function blocked(code) {
  const error = new Error(code);
  error.h02Code = code;
  throw error;
}

function buildLinks(input) {
  return { buildSha256: input.buildSha256, buildRecordSha256: input.buildRecordSha256 };
}

function assertSameBuild(input, evidence) {
  if (evidence.buildSha256 !== input.buildSha256 || evidence.buildRecordSha256 !== input.buildRecordSha256) {
    blocked('H02_EVIDENCE_BUILD_MISMATCH');
  }
}

async function captureFrames(html) {
  const browser = await chromium.launch({ timeout: 15000 });
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce', deviceScaleFactor: 1, serviceWorkers: 'block' });
    const page = await context.newPage();
    let requestedExternalResource = false;
    let pageFailed = false;
    page.on('pageerror', () => { pageFailed = true; });
    page.on('console', message => { if (message.type() === 'error') pageFailed = true; });
    await context.route('**/*', route => {
      if (route.request().url() === CAPTURE_DOCUMENT && route.request().isNavigationRequest()) {
        return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html });
      }
      requestedExternalResource = true;
      return route.abort();
    });
    const frames = [];
    for (const { id, width, height } of VIEWPORTS) {
      await page.setViewportSize({ width, height });
      const response = await page.goto(CAPTURE_DOCUMENT, { waitUntil: 'load', timeout: 10000 });
      if (!response?.ok() || digest(await response.body()) !== digest(html)) blocked('H02_EVIDENCE_INTEGRITY');
      const size = await page.evaluate(() => {
        const sections = document.querySelectorAll('main > section');
        const visibleBlocks = Array.from(sections[0]?.children ?? []).flatMap(block => {
          const { top, left, width, height } = block.getBoundingClientRect();
          return width > 0 && height > 0 && block.checkVisibility({ opacityProperty: true, visibilityProperty: true })
            ? [{ top, left, part: block.getAttribute('data-h02-part') ?? '' }]
            : [];
        });
        return {
          width: document.documentElement.scrollWidth,
          height: document.documentElement.scrollHeight,
          sections: sections.length,
          brokenImages: Array.from(document.images).some(image => !image.complete || !image.naturalWidth),
          visualOrder: visibleBlocks.sort((a, b) => a.top - b.top || a.left - b.left).map(block => block.part)
        };
      });
      if (requestedExternalResource) blocked('H02_CAPTURE_EXTERNAL_ASSETS');
      if (pageFailed || size.sections !== 1 || size.width > width || size.height > 6000 || size.brokenImages) {
        blocked('H02_CAPTURE_RENDER_FAILED');
      }
      const png = await page.screenshot({ type: 'png', fullPage: true, animations: 'disabled', timeout: 10000 });
      if (requestedExternalResource) blocked('H02_CAPTURE_EXTERNAL_ASSETS');
      if (pageFailed) blocked('H02_CAPTURE_RENDER_FAILED');
      frames.push({ id, width, height, visualOrder: size.visualOrder, sha256: digest(png), pngBase64: png.toString('base64') });
    }
    return frames;
  } finally {
    await browser.close();
  }
}

function createH02PromotionService({ dataDir }) {
  const registry = createArtifactRegistry({ rootDir: path.join(dataDir, 'h02-artifacts') });

  function read(input, type, sha256, missingCode, integrityCode = 'H02_EVIDENCE_INTEGRITY') {
    if (!sha256) blocked(missingCode);
    const { clientScope: clientId, workspaceId: runId } = input;
    try {
      return registry.read({ clientId, runId, type, sha256, relativePath: `${clientId}/${runId}/artifacts/${type}/${sha256}.json` });
    } catch (error) {
      if (error.code === 'ARTIFACT_NOT_FOUND') blocked(missingCode);
      blocked(integrityCode);
    }
  }

  function store(input, type, value, sources) {
    return registry.putJson({ clientId: input.clientScope, runId: input.workspaceId, type, value, sources }).sha256;
  }

  function readBuild(input) {
    const stored = read(input, 'h02-section', input.buildRecordSha256, 'H02_BUILD_REQUIRED');
    if (typeof stored?.value?.html !== 'string' || stored.sources?.audit !== 'N0_FAST_STATIC' ||
        digest(stored.value.html) !== stored.value.sha256) blocked('H02_EVIDENCE_INTEGRITY');
    if (stored.value.sha256 !== input.buildSha256) blocked('H02_EVIDENCE_BUILD_MISMATCH');
    const mediaError = verifyFrozenMedia(stored.value, (recordSha256) =>
      read(input, 'h02-media', recordSha256, 'H02_FROZEN_MEDIA_MISSING', 'H02_FROZEN_MEDIA_INTEGRITY').value);
    if (mediaError) blocked(mediaError);
    return stored;
  }

  function readCaptures(input) {
    const stored = read(input, 'h02-capture', input.captureRecordSha256, 'H02_CAPTURE_REQUIRED');
    const parsed = schemas.captureValue.safeParse(stored?.value);
    if (!parsed.success) blocked('H02_EVIDENCE_INTEGRITY');
    assertSameBuild(input, parsed.data);
    for (const [index, viewport] of VIEWPORTS.entries()) {
      const frame = parsed.data.frames[index];
      const png = Buffer.from(frame.pngBase64, 'base64');
      if (frame.id !== viewport.id || frame.width !== viewport.width || frame.height !== viewport.height ||
          png.length < 24 || png.subarray(0, 8).toString('hex') !== PNG_HEADER ||
          png.readUInt32BE(16) !== viewport.width || png.readUInt32BE(20) < viewport.height ||
          digest(png) !== frame.sha256) blocked('H02_EVIDENCE_INTEGRITY');
    }
    return parsed.data.frames;
  }

  const actions = {
    async capture(input) {
      const { value: build } = readBuild(input);
      const links = buildLinks(input);
      const frames = await captureFrames(build.html);
      const parsed = schemas.captureValue.safeParse({ ...links, frames });
      if (!parsed.success) blocked('H02_CAPTURE_RENDER_FAILED');
      const captureRecordSha256 = store(input, 'h02-capture', parsed.data, { buildRecordSha256: input.buildRecordSha256 });
      return { ...parsed.data, captureRecordSha256 };
    },
    review(input) {
      readBuild(input);
      readCaptures(input);
      const { captureRecordSha256, reviewer, decision, notes } = input;
      const value = { ...buildLinks(input), captureRecordSha256, reviewer, decision, notes };
      const reviewRecordSha256 = store(input, 'h02-review', value, {
        buildRecordSha256: input.buildRecordSha256, captureRecordSha256
      });
      return { ...value, reviewRecordSha256 };
    },
    async promote(input) {
      const { value: build, sources } = readBuild(input);
      const captures = readCaptures(input);
      const stored = read(input, 'h02-review', input.reviewRecordSha256, 'H02_REVIEW_REQUIRED');
      const parsed = schemas.reviewValue.safeParse(stored?.value);
      if (!parsed.success) blocked('H02_EVIDENCE_INTEGRITY');
      assertSameBuild(input, parsed.data);
      if (parsed.data.captureRecordSha256 !== input.captureRecordSha256) blocked('H02_REVIEW_CAPTURE_MISMATCH');
      if (parsed.data.decision !== 'approved') blocked('H02_REVIEW_REJECTED');

      const order = sources.order;
      if (!matchesH02Hierarchy(inspectH02Hierarchy(build.html), build.sectionId, order, Boolean(build.frozenMedia?.length))) {
        blocked('H02_BUILD_HIERARCHY_REGRESSION');
      }
      const measured = captures.some(frame => !frame.visualOrder) ? await captureFrames(build.html) : captures;
      if (measured.some(frame => !isDeepStrictEqual(frame.visualOrder, order))) blocked('H02_BUILD_HIERARCHY_REGRESSION');
      let hierarchyGateSha256;
      try {
        hierarchyGateSha256 = runH02MetamorphicGate();
      } catch {
        blocked('H02_METAMORPHIC_REGRESSION');
      }

      const { captureRecordSha256, reviewRecordSha256, buildRecordSha256 } = input;
      const value = schemas.promotionValue.parse({
        ...buildLinks(input), sectionId: build.sectionId, status: 'verified',
        captureRecordSha256, reviewRecordSha256, hierarchyGateSha256
      });
      const promotionRecordSha256 = store(input, 'h02-promotion', value, {
        buildRecordSha256, captureRecordSha256, reviewRecordSha256, hierarchyGateSha256
      });
      return { ...value, promotionRecordSha256 };
    }
  };

  return async function handlePromotion(action, raw) {
    const schema = action === 'capture' ? schemas.build : schemas[action];
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return { status: 422, body: { error: 'H02_INVALID_EVIDENCE_REQUEST' } };
    try {
      return { status: 200, body: await actions[action](parsed.data) };
    } catch (error) {
      if (error.h02Code) return { status: 409, body: { error: error.h02Code } };
      return { status: 502, body: { error: action === 'capture' ? 'H02_CAPTURE_FAILED' : 'H02_EVIDENCE_WRITE_FAILED' } };
    }
  };
}

module.exports = { createH02PromotionService };
