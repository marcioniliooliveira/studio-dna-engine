const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { UnifiedQualityGate } = require('../src/qa/unified-quality-gate');
const { runImpeccableGate } = require('../src/qa/impeccable-gate');

test('scroll audit executes modules and distinguishes visible overlapping stages from their layers', async t => {
  const clientDir = await fs.mkdtemp(path.join(os.tmpdir(), 'stage-audit-'));
  t.after(() => fs.rm(clientDir, { recursive: true, force: true }));
  const siteDir = path.join(clientDir, 'site');
  await fs.mkdir(siteDir);
  const index = path.join(siteDir, 'index.html');
  const fixture = `<!doctype html><html lang="pt-BR"><head><title>Scenes</title>
    <style>
      .stage { position: fixed; inset: 0; }
      .stage-hud { position: fixed; inset: 0; }
      .hidden { visibility: hidden; opacity: 0; }
      .hidden > .stage { visibility: visible; }
      .offscreen { transform: translateX(200vw); }
    </style></head><body><main>
      <div data-scroll-blocker class="stage" id="intro">Abertura</div>
      <script>setTimeout(() => { document.getElementById('intro').hidden = true; }, 750);</script>
      <section class="stage" id="first"><div class="stage-hud">Cena editorial</div>
        <div class="stage" id="internal">Camada interna</div>
      </section>
      <div class="hidden"><section class="stage" id="hidden">Cena oculta</section></div>
      <section class="stage offscreen" id="offscreen">Cena fora da tela</section>
      MODULE
    </main></body></html>`;
  await fs.writeFile(index, fixture.replace('MODULE', ''));
  const clean = await UnifiedQualityGate.auditSite({ siteDir });
  assert.equal(clean.gates.scrollDynamics.passed, true);

  await fs.writeFile(path.join(siteDir, 'second.mjs'), `document.querySelector('main').insertAdjacentHTML(
    'beforeend', '<section class="stage" id="second">Outra cena editorial</section>');`);
  await fs.writeFile(index, fixture.replace('MODULE', '<script type="module" src="second.mjs"></script>'));
  const overlapping = await UnifiedQualityGate.auditSite({ siteDir });
  assert.equal(overlapping.gates.scrollDynamics.passed, false);
  assert.deepEqual(overlapping.gates.scrollDynamics.overlaps[0].stageIds, ['first', 'second']);
});

test('approved font waiver excuses only the exact font on the approved selector', async () => {
  const html = `<!doctype html><html><head><title>Portfolio</title></head><body>
    ${'<h2 style="font-family: Instrument Serif">Editorial heading</h2>'.repeat(10)}
    ${'<p style="font-family: Inter">Editorial description</p>'.repeat(10)}
  </body></html>`;
  const report = await runImpeccableGate(html, {
    artisticWaivers: [{
      dataDs: 'body',
      ruleId: 'overused-font',
      fontFamily: 'Instrument Serif',
      approvedByRole: 'human_art_director',
      reason: 'Approved display face'
    }]
  });
  assert.equal(report.passed, false);
  assert.equal(report.appliedWaivers.length, 1);
  assert.match(report.appliedWaivers[0].suppressedFinding.detail, /instrument serif/i);
  assert.equal(report.violations.length, 1);
  assert.match(report.violations[0], /Primary font: inter\b/i);
});
