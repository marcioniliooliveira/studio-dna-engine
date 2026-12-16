'use strict';

const path = require('node:path');
const { spotlightRawBriefing, compileAndValidateIntakeContract } = require('../../intake/intake-shield');
const { generateThreeVisualDirections } = require('../../design/art-direction-ir');
const { createH02SectionGate } = require('../../design/h02-section-gate');
const { harmonizeScopedDonation } = require('../../design/dna-harmonizer');
const { ELYSE_SLUG, loadContract, readApproval, requiresElyseArtDirection } = require('../../design/reference-art-direction');
const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\.0\.0\.0$/,
  /^\[?::1\]?$/,
  /\.local$/i
];

function isSafeProxyTargetUrl(rawUrl, options = {}) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, reason: 'PROTOCOL_NOT_ALLOWED' };
    }
    if (!options.allowLocalTestOrigin) {
      const host = parsed.hostname;
      if (PRIVATE_HOST_PATTERNS.some((rx) => rx.test(host))) {
        return { ok: false, reason: 'SSRF_PRIVATE_HOST_BLOCKED' };
      }
    }
    return { ok: true, parsed };
  } catch {
    return { ok: false, reason: 'INVALID_URL' };
  }
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('BODY_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('INVALID_JSON_BODY'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Injeta <base href="..."> e o script de Highlight Box no HTML proxied para o Workbench.
 */
function injectWorkbenchHighlightOverlay(html, baseUrl, highlightScriptPath = '/workbench/inpage-highlight-box.js') {
  const baseTag = `<base href="${baseUrl.replace(/"/g, '&quot;')}">`;
  const overlayScript = `<script src="${highlightScriptPath}" data-dna-highlight-overlay="true"></script>`;
  let out = String(html || '');

  if (/<head[^>]*>/i.test(out)) {
    out = out.replace(/<head[^>]*>/i, (m) => `${m}\n${baseTag}`);
  } else {
    out = `${baseTag}\n${out}`;
  }

  if (/<\/body>/i.test(out)) {
    out = out.replace(/<\/body>/i, `${overlayScript}\n</body>`);
  } else {
    out = `${out}\n${overlayScript}`;
  }
  return out;
}

/**
 * Cria middleware/handler compatível com http.createServer e preview-server.js.
 * Retorna `true` se a rota foi tratada, `false` caso contrário.
 */
function createV4WorkbenchApiHandler(options = {}) {
  const workspaceRoot = options.workspaceRoot || process.cwd();
  const dataDir = options.dataDir || path.join(workspaceRoot, 'data');
  const g9 = require('../../quality/g9-service').createG9Service({ dataDir });
  const variations = require('../../quality/mechanism-variation-service').createVariationService({ dataDir });
  const vaultDir = options.vaultDir || path.join(workspaceRoot, 'design-vault');
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const h02 = createH02SectionGate();
  const allowLocalTestOrigin = Boolean(options.allowLocalTestOrigin);

  function reviewFor(body) {
    if (!requiresElyseArtDirection(body)) return null;
    let contract;
    try {
      contract = loadContract(path.join(vaultDir, ELYSE_SLUG, 'art-direction.json'));
      if (contract.referenceSlug !== ELYSE_SLUG) return { error: 'ART_DIRECTION_CONTRACT_INVALID' };
    } catch (error) {
      return { error: error.code === 'ENOENT' ? 'ART_DIRECTION_CONTRACT_REQUIRED' : 'ART_DIRECTION_CONTRACT_INVALID' };
    }
    const clientScope = body.clientScope ?? body.h02?.input?.clientScope;
    const receipt = readApproval({ dataDir, contract, clientScope });
    return { contract, receipt, error: receipt ? null : 'ART_DIRECTION_APPROVAL_REQUIRED' };
  }

  function sendReviewConflict(res, review) {
    sendJson(res, 409, { error: review.error, referenceSlug: ELYSE_SLUG,
      contractHash: review.contract?.contractHash ?? null });
  }

  return async function handleV4WorkbenchRoute(req, res) {
    const parsedUrl = new URL(req.url, 'http://127.0.0.1');
    const pathname = parsedUrl.pathname;

    if (!pathname.startsWith('/api/v4/')) return false;

    try {
      if (req.method === 'GET' && pathname === '/api/v4/mechanisms/variation-evaluation') {
        sendJson(res, 200, variations.status(Object.fromEntries(parsedUrl.searchParams))); return true;
      }
      const variationOperations = { '/api/v4/mechanisms/variation-plans': 'plan', '/api/v4/mechanisms/planned-variants': 'generate',
        '/api/v4/mechanisms/variation-evaluations': 'evaluate' };
      if (req.method === 'POST' && variationOperations[pathname]) {
        if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
          sendJson(res, 415, { error: 'JSON_CONTENT_TYPE_REQUIRED' }); return true;
        }
        if (options.canExecuteSection && !options.canExecuteSection(req)) {
          sendJson(res, 403, { error: 'MUTATION_AUTH_REQUIRED' }); return true;
        }
        sendJson(res, 200, await variations[variationOperations[pathname]](await readJsonBody(req))); return true;
      }
      if (req.method === 'GET' && pathname === '/api/v4/mechanisms/readiness') {
        sendJson(res, 200, g9.status(Object.fromEntries(parsedUrl.searchParams))); return true;
      }
      const artifactMatch = /^\/api\/v4\/mechanisms\/artifacts\/([a-z0-9-]+)\/([a-f0-9]{64})\/([a-f0-9]{64})\/(.*)$/.exec(pathname);
      if (req.method === 'GET' && artifactMatch) {
        const [, clientScope, readiness, proposal, file] = artifactMatch;
        const artifact = g9.artifact({ clientScope, readinessId: `sha256:${readiness}`, proposalHash: `sha256:${proposal}` });
        const bytes = artifact.files.get(file || artifact.manifest.entry);
        if (!bytes) { sendJson(res, 404, { error: 'G9_ARTIFACT_FILE_NOT_FOUND' }); return true; }
        const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
        res.writeHead(200, { 'Content-Type': mime[path.extname(file || artifact.manifest.entry)] ?? 'application/octet-stream',
          'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(bytes); return true;
      }
      if (req.method === 'POST' && ['/api/v4/mechanisms/variants', '/api/v4/section/variants'].includes(pathname)) {
        if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
          sendJson(res, 415, { error: 'JSON_CONTENT_TYPE_REQUIRED' }); return true;
        }
        if (options.canExecuteSection && !options.canExecuteSection(req)) {
          sendJson(res, 403, { error: 'MUTATION_AUTH_REQUIRED' }); return true;
        }
        sendJson(res, 200, g9.generate(await readJsonBody(req))); return true;
      }
      if (req.method === 'POST' && ['/api/v4/section/authorize', '/api/v4/section/lock', '/api/v4/section/promote'].includes(pathname)) {
        require('../../quality/mechanism-readiness').denyLegacy(pathname);
      }
      // 1. POST /api/v4/intake/compile
      if (req.method === 'POST' && pathname === '/api/v4/intake/compile') {
        const body = await readJsonBody(req);
        const spotlight = body.rawBriefing ? spotlightRawBriefing(body.rawBriefing) : null;
        const contractInput = {
          ...(body.contract || {}),
          readOnlyRequested: body.contract?.readOnlyRequested ?? spotlight?.readOnlyRequested ?? false,
          negativeConstraints: Array.from(
            new Set([
              ...(body.contract?.negativeConstraints || []),
              ...(spotlight?.negativeConstraints || [])
            ])
          )
        };
        const compiled = compileAndValidateIntakeContract(contractInput);
        sendJson(res, compiled.valid ? 200 : 422, { spotlight, ...compiled });
        return true;
      }

      if (req.method === 'POST' && pathname === '/api/v4/direction/evidence') {
        const body = await readJsonBody(req);
        const review = reviewFor(body);
        if (review?.error) { sendReviewConflict(res, review); return true; }
        const result = h02.propose(body, review?.contract.contractHash);
        sendJson(res, result.status, result.payload);
        return true;
      }

      if (req.method === 'POST' && pathname === '/api/v4/direction/revoke') {
        const result = h02.revoke(await readJsonBody(req));
        sendJson(res, result.status, result.payload);
        return true;
      }

      const evidenceAction = /^\/api\/v4\/section\/(capture|review)$/.exec(pathname)?.[1];
      if (req.method === 'POST' && evidenceAction && options.sectionPromotion) {
        if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
          sendJson(res, 415, { error: 'SECTION_JSON_REQUIRED' });
          return true;
        }
        if (options.canExecuteSection && !options.canExecuteSection(req)) {
          sendJson(res, 403, { error: 'SECTION_EXECUTION_DISABLED' });
          return true;
        }
        const result = await options.sectionPromotion(evidenceAction, await readJsonBody(req, 16 * 1024));
        sendJson(res, result.status, result.body);
        return true;
      }

      // 2. POST /api/v4/direction/propose (presets para rascunho)
      if (req.method === 'POST' && pathname === '/api/v4/direction/propose') {
        const body = await readJsonBody(req);
        const review = reviewFor(body);
        if (review) {
          if (!review.contract) { sendReviewConflict(res, review); return true; }
          sendJson(res, 200, { checkpoint: 'H02', contract: review.contract,
            approval: { status: review.receipt ? 'approved' : 'pending' }, directions: [] });
          return true;
        }
        if (!body.clientScope || !body.referenceSlug) {
          sendJson(res, 400, { error: 'MISSING_CLIENT_SCOPE_OR_REFERENCE_SLUG' });
          return true;
        }
        const directions = generateThreeVisualDirections({
          clientScope: body.clientScope,
          brandName: body.brandName,
          referenceSlug: body.referenceSlug,
          brandAccentHex: body.brandAccentHex,
          brandPrimaryHueOklch: body.brandPrimaryHueOklch
        });
        sendJson(res, 200, { checkpoint: 'H02', directions });
        return true;
      }

      // 3. POST /api/v4/section/harmonize (Regra 70/30 + Reconciliação de Cardinalidade)
      if (req.method === 'POST' && pathname === '/api/v4/section/harmonize') {
        const body = await readJsonBody(req);
        const harmonized = harmonizeScopedDonation(body);
        sendJson(res, 200, { harmonized });
        return true;
      }

      // 6. GET /api/v4/reference-proxy?url=... (Contorna X-Frame-Options/CSP com trava SSRF)
      if (req.method === 'GET' && pathname === '/api/v4/reference-proxy') {
        const targetUrl = parsedUrl.searchParams.get('url');
        const check = isSafeProxyTargetUrl(targetUrl, { allowLocalTestOrigin });
        if (!check.ok) {
          sendJson(res, 403, { error: check.reason });
          return true;
        }

        const upstream = await fetchImpl(check.parsed.href, {
          headers: { 'User-Agent': 'StudioDNA-Workbench-Inspector/4.0' },
          redirect: 'follow'
        });

        const contentType = upstream.headers.get('content-type') || 'text/html; charset=utf-8';
        if (!contentType.includes('text/html')) {
          const buf = Buffer.from(await upstream.arrayBuffer());
          res.writeHead(upstream.status, { 'Content-Type': contentType, 'Cache-Control': 'no-store' });
          res.end(buf);
          return true;
        }

        const rawHtml = await upstream.text();
        const originBase = `${check.parsed.origin}${check.parsed.pathname}`;
        const injectedHtml = injectWorkbenchHighlightOverlay(rawHtml, originBase);

        // Remove propositalmente X-Frame-Options / frame-ancestors apenas na resposta local do Workbench
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-DNA-Proxied-Origin': check.parsed.origin
        });
        res.end(injectedHtml);
        return true;
      }

      sendJson(res, 404, { error: 'V4_ROUTE_NOT_FOUND', pathname });
      return true;
    } catch (err) {
      sendJson(res, /^(G9_|G10_|VARIATION_)/.test(err.message) ? 409 : 500, { error: err instanceof Error ? err.message : String(err) });
      return true;
    }
  };
}

module.exports = {
  isSafeProxyTargetUrl,
  injectWorkbenchHighlightOverlay,
  createV4WorkbenchApiHandler
};
