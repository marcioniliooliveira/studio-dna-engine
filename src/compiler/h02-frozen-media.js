'use strict';

const { createHash } = require('node:crypto');
const { load } = require('cheerio');
const { MAX_BUILD_MEDIA_BYTES, frozenMediaManifest, frozenMediaRecord } = require('../../schemas/v4/h02-media');
const { mediaUrl } = require('../server/h02-media-download');

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const PNG_SIGNATURE = '89504e470d0a1a0a';

function imageType(bytes) {
  if (bytes.length >= 33 && bytes.subarray(0, 8).toString('hex') === PNG_SIGNATURE &&
      bytes.toString('ascii', 12, 16) === 'IHDR') return 'image/png';
  if (bytes.length >= 4 && bytes.subarray(0, 3).toString('hex') === 'ffd8ff') return 'image/jpeg';
  if (bytes.length >= 20 && bytes.toString('ascii', 0, 4) === 'RIFF' &&
      bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

function imageSource({ mimeType, base64 }) {
  return `data:${mimeType};base64,${base64}`;
}

async function freezeMedia(sources, download) {
  const signal = AbortSignal.timeout(30000);
  const seen = new Map();
  const media = [];
  let total = 0;
  for (const source of sources) {
    const url = mediaUrl(source);
    if (!seen.has(url.href)) {
      const bytes = await download(url, signal);
      const mimeType = imageType(bytes);
      if (!mimeType) throw new Error('H02_MEDIA_TYPE_UNSUPPORTED');
      seen.set(url.href, {
        mimeType, byteLength: bytes.length, sha256: digest(bytes), base64: bytes.toString('base64')
      });
    }
    const record = seen.get(url.href);
    total += record.byteLength;
    if (total > MAX_BUILD_MEDIA_BYTES) throw new Error('H02_MEDIA_BUDGET_EXCEEDED');
    media.push(record);
  }
  return media;
}

function verifyFrozenMedia(build, readMedia) {
  const document = load(build.html);
  const images = document('img');
  const parsed = frozenMediaManifest.safeParse(build.frozenMedia === undefined ? [] : build.frozenMedia);
  if (!parsed.success) return 'H02_FROZEN_MEDIA_INTEGRITY';
  if (images.length > parsed.data.length) return 'H02_FROZEN_MEDIA_MISSING';
  if (images.length !== parsed.data.length) return 'H02_FROZEN_MEDIA_INTEGRITY';

  const checked = new Map();
  for (const [index, entry] of parsed.data.entries()) {
    if (!checked.has(entry.recordSha256)) {
      const record = frozenMediaRecord.safeParse(readMedia(entry.recordSha256));
      if (!record.success) return 'H02_FROZEN_MEDIA_INTEGRITY';
      const { base64, byteLength, mimeType, sha256 } = record.data;
      const bytes = Buffer.from(base64, 'base64');
      if (bytes.length !== byteLength || digest(bytes) !== sha256 ||
          imageType(bytes) !== mimeType) return 'H02_FROZEN_MEDIA_INTEGRITY';
      checked.set(entry.recordSha256, record.data);
    }
    const record = checked.get(entry.recordSha256);
    const image = images.eq(index);
    if (record.sha256 !== entry.sha256 || record.mimeType !== entry.mimeType ||
        record.byteLength !== entry.byteLength || image.attr('srcset') !== undefined ||
        image.attr('src') !== imageSource(record)) return 'H02_FROZEN_MEDIA_INTEGRITY';
  }
  return null;
}

module.exports = { freezeMedia, imageSource, verifyFrozenMedia };
