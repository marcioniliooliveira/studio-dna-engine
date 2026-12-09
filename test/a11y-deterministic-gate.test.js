'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');

const {
  auditAccessibilityHtml,
  auditAccessibilityPage
} = require('../src/qa/a11y-deterministic-gate');
const { UnifiedQualityGate } = require('../src/qa/unified-quality-gate');

test('a11y-deterministic-gate: passes clean semantic HTML', () => {
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Clean Semantic Page</title>
</head>
<body>
  <main>
    <h1>Título Principal</h1>
    <section>
      <h2>Seção Secundária</h2>
      <form>
        <label for="email">E-mail</label>
        <input id="email" type="email" />
        <input type="hidden" name="csrf" value="abc" />
        <button type="submit">Enviar</button>
      </form>
    </section>
  </main>
</body>
</html>`;

  const res = auditAccessibilityHtml(html);
  assert.equal(res.passed, true);
  assert.equal(res.violationsCount, 0);
});

test('a11y-deterministic-gate: flags global page defects (missing lang, empty title, disabled zoom)', () => {
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no, maximum-scale=1">
  <title>   </title>
</head>
<body><main><h1>Hello</h1></main></body>
</html>`;

  const res = auditAccessibilityHtml(html);
  assert.equal(res.passed, false);
  const rules = new Set(res.violations.map(v => v.ruleId));
  assert.ok(rules.has('missing-html-lang'));
  assert.ok(rules.has('missing-document-title'));
  assert.ok(rules.has('viewport-zoom-disabled'));
});

test('a11y-deterministic-gate: flags orphaned form inputs and ignores hidden or labeled inputs', () => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head><title>Forms</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body>
  <main>
    <h1>Cadastro</h1>
    <form>
      <input type="hidden" name="token" value="1" />
      <label><span>Nome</span><input type="text" name="name" /></label>
      <input type="text" id="orphan-input" placeholder="Sem label" />
      <select id="orphan-select"><option>A</option></select>
      <textarea aria-label="Observações"></textarea>
    </form>
  </main>
</body>
</html>`;

  const res = auditAccessibilityHtml(html);
  assert.equal(res.passed, false);
  assert.equal(res.checks.orphanedInputs.count, 2);
});

test('a11y-deterministic-gate: flags skipped heading levels and missing h1', () => {
  const skippedHtml = `<!DOCTYPE html>
<html lang="en">
<head><title>Headings</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body><main><h1>Top</h1><h3>Skipped H2</h3></main></body>
</html>`;
  const skippedRes = auditAccessibilityHtml(skippedHtml);
  assert.equal(skippedRes.passed, false);
  assert.ok(skippedRes.violations.some(v => v.ruleId === 'skipped-heading-level'));

  const noH1Html = `<!DOCTYPE html>
<html lang="en">
<head><title>No H1</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body><main><h2>Only H2</h2></main></body>
</html>`;
  const noH1Res = auditAccessibilityHtml(noH1Html);
  assert.equal(noH1Res.passed, false);
  assert.ok(noH1Res.violations.some(v => v.ruleId === 'missing-h1'));
});

test('a11y-deterministic-gate: flags icon-only buttons and links with empty accessible names', () => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head><title>Controls</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body>
  <main>
    <h1>Actions</h1>
    <button><svg width="16" height="16"></svg></button>
    <button aria-label="Fechar"><svg width="16" height="16"></svg></button>
    <a href="/next"><svg width="16" height="16"></svg></a>
  </main>
</body>
</html>`;

  const res = auditAccessibilityHtml(html);
  assert.equal(res.passed, false);
  assert.equal(res.checks.interactiveNames.count, 2);
});

test('a11y-deterministic-gate (Playwright): enforces >=48px on mobile controls, checks Tab focusability, and ignores inline prose links on desktop', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    // 1. Desktop with inline prose link (must NOT false-positive on inline <a>)
    const desktopPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await desktopPage.setContent(`<!DOCTYPE html>
<html lang="pt-BR">
<head><title>Desktop</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body>
  <main>
    <h1>Editorial</h1>
    <p>Leia os <a href="#termos" style="font-size:14px;line-height:18px;">termos completos</a> antes de continuar.</p>
    <button style="min-width:120px;min-height:46px;">Continuar</button>
  </main>
</body>
</html>`);

    const desktopRes = await auditAccessibilityPage(desktopPage, { viewport: { width: 1440, height: 900 } });
    assert.equal(desktopRes.passed, true, `Unexpected desktop violations: ${JSON.stringify(desktopRes.violations)}`);
    assert.equal(desktopRes.checks.keyboard.focusMoved, true);

    // 2. Mobile with tiny 28x28 primary button (must flag tap target < 48px)
    const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await mobilePage.setContent(`<!DOCTYPE html>
<html lang="pt-BR">
<head><title>Mobile</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body>
  <main>
    <h1>Mobile Action</h1>
    <button style="width:28px;height:28px;padding:0;font-size:10px;">Go</button>
  </main>
</body>
</html>`);

    const mobileRes = await auditAccessibilityPage(mobilePage, { viewport: { width: 390, height: 844 } });
    assert.equal(mobileRes.passed, false);
    assert.ok(mobileRes.violations.some(v => v.ruleId === 'small-tap-target'));
  } finally {
    await browser.close();
  }
});

test('UnifiedQualityGate: populates gates.accessibility (diagnosticOnly by default, failing when enforceAccessibility=true)', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uqg-a11y-optin-'));
  const siteDir = path.join(tmpDir, 'site');
  fs.mkdirSync(siteDir, { recursive: true });

  // HTML without lang and with an orphaned input + user-scalable=no
  fs.writeFileSync(path.join(siteDir, 'index.html'), `<!DOCTYPE html>
<html>
<head>
  <title>A11y Opt-In Test</title>
  <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
</head>
<body>
  <main>
    <h1>Empreendimento Exclusivo</h1>
    <input type="text" placeholder="Seu nome" />
  </main>
</body>
</html>`, 'utf8');

  try {
    const diagReport = await UnifiedQualityGate.auditSite({
      siteDir,
      clientSlug: 'test-a11y-diag',
      headless: true
    });

    assert.ok(diagReport.gates.accessibility);
    assert.equal(diagReport.gates.accessibility.diagnosticOnly, true);
    assert.equal(diagReport.gates.accessibility.passed, false);
    assert.equal(diagReport.passed, true, 'Default diagnosticOnly mode must preserve backward compatibility');

    const enforcedReport = await UnifiedQualityGate.auditSite({
      siteDir,
      clientSlug: 'test-a11y-enforced',
      headless: true,
      enforceAccessibility: true
    });

    assert.equal(enforcedReport.gates.accessibility.diagnosticOnly, false);
    assert.equal(enforcedReport.gates.accessibility.passed, false);
    assert.equal(enforcedReport.passed, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
