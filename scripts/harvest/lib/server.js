'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jsx': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
};

function resolveRequestPath(root, url) {
  const reqPath = decodeURIComponent((url || '/').split('?')[0]);
  let filePath = path.resolve(root, '.' + reqPath);
  if (!filePath.startsWith(path.resolve(root))) return null;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    const candidates = ['index.html', 'capsule.html'].map(f => path.join(filePath, f));
    filePath = candidates.find(f => fs.existsSync(f)) || filePath;
  }
  return fs.existsSync(filePath) && fs.statSync(filePath).isFile() ? filePath : null;
}

function startStaticServer(root, port = 0, host = '127.0.0.1') {
  const server = http.createServer((req, res) => {
    const filePath = resolveRequestPath(root, req.url);
    if (!filePath) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve({ server, url: `http://${host}:${server.address().port}` }));
  });
}

module.exports = { startStaticServer };
