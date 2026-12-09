'use strict';

const dns = require('node:dns').promises;
const https = require('node:https');
const { isIPv4 } = require('node:net');
const { assertSafeExternalUrl } = require('./security');
const { MAX_IMAGE_BYTES } = require('../../schemas/v4/h02-media');

const REDIRECTS = new Set([301, 302, 303, 307, 308]);

function mediaUrl(value, base) {
  let url;
  try {
    url = new URL(value, base);
  } catch {
    throw new Error('H02_MEDIA_URL_REQUIRED');
  }
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('H02_MEDIA_URL_REQUIRED');
  url.hash = '';
  return url;
}

function resolveBeforeAbort(promise, signal) {
  return new Promise((resolve, reject) => {
    const abort = () => reject(new Error('H02_MEDIA_FETCH_FAILED'));
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
  });
}

function createH02MediaDownloader({ lookup = dns.lookup, get = https.get } = {}) {
  return async function download(initialUrl, signal) {
    let url = initialUrl;
    for (let count = 0; count <= 3; count += 1) {
      try {
        signal.throwIfAborted();
        let pinned;
        await assertSafeExternalUrl(url.href, {
          lookup: async (hostname) => {
            const records = await resolveBeforeAbort(lookup(hostname, { all: true, family: 4 }), signal);
            [pinned] = records;
            return records;
          }
        });
        if (!pinned || pinned.family !== 4 || !isIPv4(pinned.address)) throw new Error('H02_MEDIA_FETCH_FAILED');

        const response = await new Promise((resolve, reject) => {
          const request = get(url, {
            agent: false,
            signal,
            headers: { Accept: 'image/png,image/jpeg,image/webp', 'Accept-Encoding': 'identity' },
            lookup: (_hostname, options, done) => {
              if (options.all) done(null, [pinned]);
              else done(null, pinned.address, pinned.family);
            }
          }, resolve);
          request.once('error', reject);
        });
        if (REDIRECTS.has(response.statusCode) && response.headers.location) {
          response.destroy();
          url = mediaUrl(response.headers.location, url);
          continue;
        }
        if (response.statusCode !== 200 || Number(response.headers['content-length']) > MAX_IMAGE_BYTES) {
          response.destroy();
          throw new Error('H02_MEDIA_FETCH_FAILED');
        }

        const chunks = [];
        let size = 0;
        for await (const chunk of response) {
          size += chunk.length;
          if (size > MAX_IMAGE_BYTES) throw new Error('H02_MEDIA_FETCH_FAILED');
          chunks.push(chunk);
        }
        return Buffer.concat(chunks, size);
      } catch {
        throw new Error('H02_MEDIA_FETCH_FAILED');
      }
    }
    throw new Error('H02_MEDIA_FETCH_FAILED');
  };
}

module.exports = { createH02MediaDownloader, mediaUrl };
