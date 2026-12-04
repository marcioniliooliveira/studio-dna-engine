const path = require('path');
const fs = require('fs');
const { UnifiedQualityGate } = require('../src/qa/unified-quality-gate');

function formatUnifiedGateReport(report) {
  const gates = (report && report.gates) || {};
  const consoleGate = gates.console || { passed: true, errorsCount: 0, errors: [] };
  const networkGate = gates.network || { passed: true, failedRequestsCount: 0, failures: [] };
  const structuralGate = gates.structural || { passed: true, brokenImagesCount: 0, totalImages: 0, brokenImages: [] };
  const scrollGate = gates.scrollDynamics || { passed: true, overlapsCount: 0, overlaps: [] };
  const antiSlopGate = gates.antiSlop || { passed: true, violations: [] };
  const impeccableGate = gates.impeccable || gates.tier4AntiPatterns || { passed: true, violationsCount: 0, violations: [] };
  const impeccableCount = Number.isFinite(impeccableGate.violationsCount)
    ? impeccableGate.violationsCount
    : (Array.isArray(impeccableGate.violations) ? impeccableGate.violations.length : 0);

  const lines = [
    '',
    '================ UNIFIED QUALITY GATE REPORT ================',
    `Status Geral: ${String(report.status || 'failed').toUpperCase()} (Passed: ${Boolean(report.passed)})`,
    `Console Gate (JS Errors): Passed=${Boolean(consoleGate.passed)}, Errors=${consoleGate.errorsCount || 0}`,
    `Network Gate (Failed Requests): Passed=${Boolean(networkGate.passed)}, Failed=${networkGate.failedRequestsCount || 0}`,
    `Structural Gate (Broken Images): Passed=${Boolean(structuralGate.passed)}, Broken=${structuralGate.brokenImagesCount || 0}, Total=${structuralGate.totalImages || 0}`,
    `Scroll Dynamics Gate (Overlaps): Passed=${Boolean(scrollGate.passed)}, Overlaps=${scrollGate.overlapsCount || 0}`,
    `Anti-Slop Gate: Passed=${Boolean(antiSlopGate.passed)}, Violations=${Array.isArray(antiSlopGate.violations) ? antiSlopGate.violations.length : 0}`,
    `Impeccable Gate (Tier-4 Craft Floor): Passed=${Boolean(impeccableGate.passed)}, Violations=${impeccableCount}`,
    '=============================================================',
    ''
  ];

  if (!report.passed) {
    lines.push('🔍 Evidência das Falhas Detectadas:');
    if (Array.isArray(consoleGate.errors) && consoleGate.errors.length) {
      lines.push(` - JS Errors: ${JSON.stringify(consoleGate.errors, null, 2)}`);
    }
    if (Array.isArray(networkGate.failures) && networkGate.failures.length) {
      lines.push(` - Network Failures: ${JSON.stringify(networkGate.failures, null, 2)}`);
    }
    if (Array.isArray(structuralGate.brokenImages) && structuralGate.brokenImages.length) {
      lines.push(` - Broken Images: ${JSON.stringify(structuralGate.brokenImages, null, 2)}`);
    }
    if (Array.isArray(scrollGate.overlaps) && scrollGate.overlaps.length) {
      lines.push(` - Scroll Dynamics Overlaps: ${JSON.stringify(scrollGate.overlaps, null, 2)}`);
    }
    if (Array.isArray(antiSlopGate.violations) && antiSlopGate.violations.length) {
      lines.push(` - Anti-Slop Violations: ${JSON.stringify(antiSlopGate.violations, null, 2)}`);
    }
    if (Array.isArray(impeccableGate.violations) && impeccableGate.violations.length) {
      lines.push(` - Impeccable Violations: ${JSON.stringify(impeccableGate.violations, null, 2)}`);
    }
  }

  return lines.join('\n');
}

async function main(argv = process.argv.slice(2)) {
  const jsonMode = argv.includes('--json');
  const clientSlug = argv.find((arg) => !arg.startsWith('-')) || 'negocia-bem';

  if (!jsonMode) {
    console.log(`🧪 Iniciando auditoria do UnifiedQualityGate no cliente: ${clientSlug}...`);
  }

  const clientDir = path.resolve(__dirname, '..', 'clientes', clientSlug);
  const siteDir = path.join(clientDir, 'site');

  let refDir = null;
  const originalKeywords = [];
  const refSelectionPath = path.join(clientDir, 'reference-selection.json');
  if (fs.existsSync(refSelectionPath)) {
    try {
      const refSelection = JSON.parse(fs.readFileSync(refSelectionPath, 'utf8'));
      if (refSelection.selectedRefSlug) {
        refDir = path.resolve(__dirname, '..', 'copias', refSelection.selectedRefSlug);
        originalKeywords.push(refSelection.selectedRefSlug);
      }
    } catch (e) {}
  }

  const report = await UnifiedQualityGate.auditSite({
    siteDir,
    clientSlug,
    refDir,
    originalBrandKeywords: originalKeywords,
    headless: true
  });

  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatUnifiedGateReport(report));
  }

  return report;
}

if (require.main === module) {
  main().then(report => {
    if (!report.passed) process.exitCode = 1;
  }).catch(err => {
    console.error('❌ Erro na execução do UnifiedQualityGate:', err);
    process.exitCode = 1;
  });
}

module.exports = { main, formatUnifiedGateReport };
