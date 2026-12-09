'use strict';

const cheerio = require('cheerio');

function escapeAttrValue(val) {
  return String(val || '').replace(/["\\]/g, '\\$&');
}

function getSelector($, el) {
  const $el = $(el);
  const tag = el.tagName ? el.tagName.toLowerCase() : 'element';
  const id = $el.attr('id') ? `#${$el.attr('id')}` : '';
  const cls = $el.attr('class')
    ? `.${$el.attr('class').trim().split(/\s+/).slice(0, 2).join('.')}`
    : '';
  return `${tag}${id}${cls}`;
}

function isHiddenInStaticDom($, el) {
  const $el = $(el);
  return Boolean(
    $el.closest('[aria-hidden="true"], [hidden], [style*="display: none"], [style*="display:none"]').length
  );
}

/**
 * Deterministic static HTML accessibility audit (Cheerio, zero browser needed).
 * Covers: global document settings, orphaned form controls, heading hierarchy,
 * and empty accessible names on interactive elements.
 */
function auditAccessibilityHtml(htmlContent) {
  if (typeof htmlContent !== 'string' || !htmlContent.trim()) {
    return {
      passed: false,
      violationsCount: 1,
      violations: [{ ruleId: 'empty-document', severity: 'error', message: 'HTML content is empty', selector: 'html' }],
      checks: {
        globalPage: { passed: false, issues: ['empty-document'] },
        orphanedInputs: { count: 0, items: [] },
        headingHierarchy: { passed: true, levels: [] },
        interactiveNames: { count: 0, items: [] }
      }
    };
  }

  const $ = cheerio.load(htmlContent, { decodeEntities: false });
  const violations = [];

  // 1. Global Page Checks
  const globalIssues = [];
  const lang = ($('html').attr('lang') || '').trim();
  if (!lang) {
    globalIssues.push('missing-html-lang');
    violations.push({
      ruleId: 'missing-html-lang',
      severity: 'error',
      message: 'Document <html> is missing a non-empty lang attribute',
      selector: 'html'
    });
  }

  const title = ($('head title').first().text() || $('title').first().text() || '').trim();
  if (!title) {
    globalIssues.push('missing-document-title');
    violations.push({
      ruleId: 'missing-document-title',
      severity: 'error',
      message: 'Document <title> is missing or empty',
      selector: 'head > title'
    });
  }

  const viewportMeta = ($('meta[name="viewport"]').attr('content') || '').toLowerCase();
  if (
    viewportMeta &&
    (/user-scalable\s*=\s*(?:no|0)\b/.test(viewportMeta) ||
      /maximum-scale\s*=\s*1(?:\.0+)?\b/.test(viewportMeta))
  ) {
    globalIssues.push('viewport-zoom-disabled');
    violations.push({
      ruleId: 'viewport-zoom-disabled',
      severity: 'error',
      message: 'Viewport meta disables user pinch-zoom (user-scalable=no or maximum-scale=1)',
      selector: 'meta[name="viewport"]'
    });
  }

  // 2. Orphaned Form Inputs
  const orphanedItems = [];
  $('input, select, textarea').each((_, el) => {
    const $el = $(el);
    const type = ($el.attr('type') || '').toLowerCase();
    if (type === 'hidden' || type === 'submit' || type === 'button' || type === 'reset') return;
    if (isHiddenInStaticDom($, el)) return;

    const ariaLabel = ($el.attr('aria-label') || '').trim();
    const ariaLabelledby = ($el.attr('aria-labelledby') || '').trim();
    const hasWrappingLabel = $el.closest('label').length > 0;
    const id = ($el.attr('id') || '').trim();
    const hasForLabel = id ? $(`label[for="${escapeAttrValue(id)}"]`).length > 0 : false;

    if (!ariaLabel && !ariaLabelledby && !hasWrappingLabel && !hasForLabel) {
      const selector = getSelector($, el);
      orphanedItems.push({ selector, tag: el.tagName.toLowerCase(), id: id || null, name: $el.attr('name') || null });
      violations.push({
        ruleId: 'orphaned-form-input',
        severity: 'error',
        message: `Form control <${selector}> has no associated <label>, aria-label, or aria-labelledby`,
        selector
      });
    }
  });

  // 3. Heading Hierarchy
  const headingLevels = [];
  let headingPassed = true;
  $('h1, h2, h3, h4, h5, h6').each((_, el) => {
    if (isHiddenInStaticDom($, el)) return;
    const level = parseInt(el.tagName.slice(1), 10);
    if (Number.isFinite(level)) {
      headingLevels.push({ level, selector: getSelector($, el) });
    }
  });

  if (headingLevels.length > 0 && !headingLevels.some((h) => h.level === 1)) {
    headingPassed = false;
    violations.push({
      ruleId: 'missing-h1',
      severity: 'error',
      message: 'Page has headings but no visible <h1> landmark heading',
      selector: headingLevels[0].selector
    });
  }

  for (let i = 1; i < headingLevels.length; i += 1) {
    const prev = headingLevels[i - 1].level;
    const curr = headingLevels[i].level;
    if (curr - prev > 1) {
      headingPassed = false;
      violations.push({
        ruleId: 'skipped-heading-level',
        severity: 'error',
        message: `Heading level skipped from <h${prev}> to <h${curr}>`,
        selector: headingLevels[i].selector
      });
    }
  }

  // 4. Interactive Accessible Names
  const emptyNameItems = [];
  $('button, a[href], [role="button"]').each((_, el) => {
    if (isHiddenInStaticDom($, el)) return;
    const $el = $(el);
    const text = $el.text().replace(/\s+/g, ' ').trim();
    const ariaLabel = ($el.attr('aria-label') || '').trim();
    const ariaLabelledby = ($el.attr('aria-labelledby') || '').trim();
    const titleAttr = ($el.attr('title') || '').trim();
    const imgAlt = ($el.find('img[alt]').first().attr('alt') || '').trim();
    const svgLabel = ($el.find('svg[aria-label], svg title').first().attr('aria-label') || $el.find('svg title').first().text() || '').trim();

    if (!text && !ariaLabel && !ariaLabelledby && !titleAttr && !imgAlt && !svgLabel) {
      const selector = getSelector($, el);
      emptyNameItems.push({ selector, tag: el.tagName.toLowerCase() });
      violations.push({
        ruleId: 'empty-accessible-name',
        severity: 'error',
        message: `Interactive element <${selector}> has no accessible text, aria-label, or alt text`,
        selector
      });
    }
  });

  return {
    passed: violations.length === 0,
    violationsCount: violations.length,
    violations,
    checks: {
      globalPage: { passed: globalIssues.length === 0, issues: globalIssues },
      orphanedInputs: { count: orphanedItems.length, items: orphanedItems },
      headingHierarchy: { passed: headingPassed, levels: headingLevels.map((h) => h.level) },
      interactiveNames: { count: emptyNameItems.length, items: emptyNameItems }
    }
  };
}

/**
 * Live Playwright DOM accessibility audit:
 * Combines live DOM checks (global, orphaned inputs, headings, names) with
 * keyboard Tab focusability and viewport-calibrated tap targets.
 */
async function auditAccessibilityPage(page, options = {}) {
  const htmlContent = await page.content();
  const staticReport = auditAccessibilityHtml(htmlContent);
  const violations = [...staticReport.violations];

  const viewportSize = options.viewport || (typeof page.viewportSize === 'function' ? page.viewportSize() : null) || { width: 1440, height: 900 };
  const isMobile = viewportSize.width < 768;
  const minTouchPx = Number.isFinite(options.minTouchPx) ? options.minTouchPx : (isMobile ? 48 : 44);

  const liveMetrics = await page.evaluate(({ isMobile: mobile, minTouchPx: minPx }) => {
    const isVisible = (el) => {
      if (!el) return false;
      if (el.closest('[aria-hidden="true"], [hidden]')) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const cs = window.getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    };

    const describe = (el) => {
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : '';
      const cls = typeof el.className === 'string' && el.className.trim()
        ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}`
        : '';
      return `${tag}${id}${cls}`;
    };

    const focusableSelector = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ].join(', ');

    const focusableElements = Array.from(document.querySelectorAll(focusableSelector)).filter(isVisible);

    const smallTapTargets = [];
    const targetSelector = mobile
      ? 'button, input:not([type="hidden"]), select, textarea, [role="button"], a[href]'
      : 'button, input:not([type="hidden"]), select, textarea, [role="button"]';

    for (const el of document.querySelectorAll(targetSelector)) {
      if (!isVisible(el)) continue;
      if (el.tagName === 'A' && el.closest('p, li, span, blockquote, figcaption, td, th')) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width < minPx || rect.height < minPx) {
        smallTapTargets.push({
          selector: describe(el),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          minRequired: minPx
        });
      }
    }

    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    return {
      focusableCount: focusableElements.length,
      smallTapTargets
    };
  }, { isMobile, minTouchPx });

  let focusMoved = liveMetrics.focusableCount === 0;
  let activeTag = null;
  if (liveMetrics.focusableCount > 0) {
    try {
      await page.keyboard.press('Tab');
      const focusState = await page.evaluate(() => {
        const ae = document.activeElement;
        return {
          moved: Boolean(ae && ae !== document.body && ae !== document.documentElement),
          tag: ae ? ae.tagName.toLowerCase() : null
        };
      });
      focusMoved = focusState.moved;
      activeTag = focusState.tag;
    } catch (_) {
      focusMoved = false;
    }
  }

  if (liveMetrics.focusableCount > 0 && !focusMoved) {
    violations.push({
      ruleId: 'keyboard-focus-unreached',
      severity: 'error',
      message: 'Pressing Tab did not move focus to any visible interactive control',
      selector: 'body'
    });
  }

  for (const target of liveMetrics.smallTapTargets) {
    violations.push({
      ruleId: 'small-tap-target',
      severity: 'error',
      message: `Interactive target <${target.selector}> is ${target.width}x${target.height}px (< ${target.minRequired}px minimum)`,
      selector: target.selector
    });
  }

  return {
    passed: violations.length === 0,
    violationsCount: violations.length,
    violations,
    checks: {
      ...staticReport.checks,
      keyboard: {
        focusableCount: liveMetrics.focusableCount,
        focusMoved,
        firstFocusedTag: activeTag
      },
      tapTargets: {
        viewportWidth: viewportSize.width,
        minTouchPx,
        violationsCount: liveMetrics.smallTapTargets.length,
        items: liveMetrics.smallTapTargets
      }
    }
  };
}

module.exports = {
  auditAccessibilityHtml,
  auditAccessibilityPage
};
