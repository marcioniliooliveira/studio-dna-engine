#!/usr/bin/env node
'use strict';

/**
 * Component Library Harvest CLI
 *
 *   node scripts/harvest/cli.js recon  <url> [--out dir]
 *   node scripts/harvest/cli.js run    <adapter> [--out dir] [--skip-decompile] [--verify]
 *   node scripts/harvest/cli.js verify <adapter|dir> [--concurrency 6] [--variants all|default,x] [--limit N]
 *   node scripts/harvest/cli.js serve  <adapter|dir> [--port 4173]
 *   node scripts/harvest/cli.js list
 *
 * <adapter> = file name in scripts/harvest/adapters without `.adapter.js`, or a path.
 */

const fs = require('node:fs');
const path = require('node:path');
const { recon, run, verify, resolveOutDir, REPO_ROOT } = require('./lib/pipeline');
const { startStaticServer } = require('./lib/server');

const ADAPTER_DIR = path.join(__dirname, 'adapters');

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { positional.push(a); continue; }
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) flags[key] = true;
    else { flags[key] = next; i++; }
  }
  return { positional, flags };
}

function loadAdapter(name) {
  const candidates = [
    path.resolve(name),
    path.join(ADAPTER_DIR, `${name}.adapter.js`),
    path.join(ADAPTER_DIR, name)
  ];
  const file = candidates.find(f => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file) throw new Error(`Adapter not found: ${name}. Try \`list\`.`);
  return require(file);
}

function resolveTargetDir(target, flags) {
  const asDir = path.resolve(REPO_ROOT, target);
  if (fs.existsSync(path.join(asDir, 'CATALOG.json'))) return asDir;
  return resolveOutDir(loadAdapter(target), flags.out);
}

async function main() {
  const [cmd, target] = process.argv.slice(2, 4);
  const { flags } = parseArgs(process.argv.slice(4));

  switch (cmd) {
    case 'recon': {
      if (!target) throw new Error('Usage: recon <url>');
      const { outDir, report } = await recon(target, flags.out);
      const wp = report.webpack;
      console.log(`[recon] ${wp ? `webpack ${wp.registry}: ${wp.moduleCount} modules, runtime ${JSON.stringify(wp.runtime)}` : 'no webpack registry'}`);
      if (wp) console.log(`[recon] catalog candidates: ${wp.candidates.catalogs.length}, loader candidates: ${wp.candidates.loaders.length}`);
      console.log(`[recon] report: ${path.join(outDir, 'RECON.md')}`);
      break;
    }
    case 'run': {
      const adapter = loadAdapter(target);
      const result = await run(adapter, { outDir: flags.out, skipDecompile: !!flags['skip-decompile'] });
      if (flags.verify) {
        const report = await verify(result.outDir, { concurrency: Number(flags.concurrency) || 6 });
        if (report.failed.length) process.exitCode = 1;
      }
      break;
    }
    case 'verify': {
      const report = await verify(resolveTargetDir(target, flags), {
        concurrency: Number(flags.concurrency) || 6,
        variants: flags.variants || 'all',
        limit: Number(flags.limit) || 0
      });
      if (report.failed.length) process.exitCode = 1;
      break;
    }
    case 'serve': {
      const dir = resolveTargetDir(target, flags);
      const { url } = await startStaticServer(dir, Number(flags.port) || 4173);
      console.log(`[serve] ${dir}\n[serve] Listening on ${url}`);
      break;
    }
    case 'list': {
      for (const f of fs.readdirSync(ADAPTER_DIR).filter(f => f.endsWith('.adapter.js') && !f.startsWith('_'))) {
        const a = require(path.join(ADAPTER_DIR, f));
        console.log(`${f.replace('.adapter.js', '')}\t${a.entryUrl}`);
      }
      break;
    }
    default:
      console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]);
  }
}

main().catch(err => {
  console.error(`\n[harvest] FAILED: ${err.message}`);
  process.exit(1);
});
