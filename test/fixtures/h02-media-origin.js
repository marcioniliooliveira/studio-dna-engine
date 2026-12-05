'use strict';

const http = require('node:http');
const { once } = require('node:events');
const { createPngRgba } = require('../v2.6/fixtures/sample-png');

const MEDIA_URL = 'https://media.example.org/archive.png';
const IMG_BYTES = createPngRgba(48, 24, () => [40, 95, 76, 255]);
const PUBLIC_FIXTURE_IP = '93.184.216.34';

async function startH02MediaOrigin() {
  let requested = 0;
  let archiveRequests = 0;
  const server = http.createServer((req, res) => {
    requested += 1;
    if (req.url === '/archive.png') archiveRequests += 1;
    const archiveAvailable = req.url === '/archive.png' && archiveRequests === 1;
    if (archiveAvailable || req.url === '/regression-board.png') {
      res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': IMG_BYTES.length });
      res.end(IMG_BYTES);
    } else {
      res.writeHead(410);
      res.end();
    }
  });
  const ready = once(server, 'listening');
  server.listen(0, '127.0.0.1');
  await ready;
  return {
    server,
    requests: () => requested,
    transport: {
      lookup: async () => [{ address: PUBLIC_FIXTURE_IP, family: 4 }],
      get(url, options, onResponse) {
        options.lookup(url.hostname, { all: true }, (error, results) => {
          if (error) throw error;
          if (results[0].address !== PUBLIC_FIXTURE_IP) throw new Error('Expected the validated address to be pinned');
        });
        return http.get({
          hostname: '127.0.0.1', port: server.address().port,
          path: url.pathname, signal: options.signal
        }, onResponse);
      }
    }
  };
}

module.exports = { MEDIA_URL, IMG_BYTES, startH02MediaOrigin };
