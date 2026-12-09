'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createElyseComparison } = require('../../workbench/elyse-comparison');
const { readJsonBody } = require('../security');

const BASE = '/workbench/elyse';
const files = { '': 'elyse-comparison.html', '/style.css': 'elyse-comparison.css', '/app.js': 'elyse-comparison-browser.js' };
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

function createElyseComparisonRoute(workspace, { baselineBuildId } = {}) {
  const comparison = createElyseComparison({ ...workspace, vaultDir: workspace.designVaultDir, baselineBuildId });
  function json(res, status, payload) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(payload));
  }
  return async function handle(req, res, pathname) {
    if (pathname !== BASE && !pathname.startsWith(`${BASE}/`)) return false;
    const route = pathname.slice(BASE.length);
    try {
      const origin = new URL(`http://${req.headers.host}`);
      if (!['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname)) {
        json(res, 403, { error: 'COMPARISON_LOCAL_ONLY' });
        return true;
      }
      if (req.method === 'GET' && Object.hasOwn(files, route)) {
        const file = files[route];
        res.writeHead(200, { 'Content-Type': mime[path.extname(file)], 'Cache-Control': 'no-store',
          'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'" });
        res.end(fs.readFileSync(path.join(__dirname, '../../workbench', file)));
        return true;
      }
      if (req.method === 'GET' && route === '/state') {
        json(res, 200, comparison.view());
        return true;
      }
      const artifact = /^\/artifact\/([a-f0-9]{64})\/([a-z-]+)\/(.+)$/.exec(route);
      if (req.method === 'GET' && artifact) {
        const [, buildId, variantId, file] = artifact;
        const bytes = comparison.readFile(buildId, variantId, file);
        res.writeHead(200, { 'Content-Type': mime[path.extname(file)], 'Cache-Control': 'no-store',
          'Cross-Origin-Resource-Policy': 'same-origin', 'X-Content-Type-Options': 'nosniff' });
        res.end(bytes);
        return true;
      }
      const writes = { '/recompile': comparison.change, '/rollback': comparison.rollback, '/choose': comparison.choose };
      if (req.method === 'POST' && Object.hasOwn(writes, route)) {
        if (req.headers.origin !== origin.origin || !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
          json(res, 403, { error: 'COMPARISON_ORIGIN_REQUIRED' });
          return true;
        }
        const input = await readJsonBody(req, { limitBytes: 4096 });
        json(res, 200, writes[route](input));
        return true;
      }
      json(res, 404, { error: 'COMPARISON_ROUTE_NOT_FOUND' });
    } catch (error) {
      if (!res.headersSent && !res.destroyed) json(res, error.statusCode || (error.code === 'ENOENT' ? 404 : 500),
        { error: error.statusCode ? error.message : error.code === 'ENOENT' ? 'COMPARISON_BUILD_NOT_FOUND' : 'COMPARISON_FAILED' });
    }
    return true;
  };
}

module.exports = { createElyseComparisonRoute };
