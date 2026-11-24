'use strict';

const zlib = require('node:zlib');

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

/**
 * Codifica um frame RGBA cru `{ width, height, data: Uint8Array }` em PNG válido.
 */
function encodeRgbaToPng({ width, height, data }) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error('PNG_INVALID_DIMENSIONS');
  }
  const stride = width * 4;
  if (!data || data.length < stride * height) {
    throw new Error('PNG_BUFFER_TOO_SMALL');
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // Filter type 0 (None)
    const srcStart = y * stride;
    Buffer.from(data.buffer, data.byteOffset + srcStart, stride).copy(raw, y * (stride + 1) + 1);
  }

  const compressed = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

/**
 * Aplica box-blur separável (horizontal + vertical) em buffer RGBA para comparação estocástica.
 */
function boxBlurRgba(frame, radius = 2) {
  const { width, height, data } = frame;
  if (radius <= 0) return { width, height, data: new Uint8Array(data) };

  const temp = new Uint8Array(data.length);
  const out = new Uint8Array(data.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, a = 0, count = 0;
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = Math.min(width - 1, Math.max(0, x + dx));
        const idx = (y * width + nx) * 4;
        r += data[idx];
        g += data[idx + 1];
        b += data[idx + 2];
        a += data[idx + 3];
        count++;
      }
      const o = (y * width + x) * 4;
      temp[o] = Math.round(r / count);
      temp[o + 1] = Math.round(g / count);
      temp[o + 2] = Math.round(b / count);
      temp[o + 3] = Math.round(a / count);
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, a = 0, count = 0;
      for (let dy = -radius; dy <= radius; dy++) {
        const ny = Math.min(height - 1, Math.max(0, y + dy));
        const idx = (ny * width + x) * 4;
        r += temp[idx];
        g += temp[idx + 1];
        b += temp[idx + 2];
        a += temp[idx + 3];
        count++;
      }
      const o = (y * width + x) * 4;
      out[o] = Math.round(r / count);
      out[o + 1] = Math.round(g / count);
      out[o + 2] = Math.round(b / count);
      out[o + 3] = Math.round(a / count);
    }
  }

  return { width, height, data: out };
}

/**
 * Compara dois frames RGBA com suporte opcional a blur (para partículas/shaders estocásticos).
 * Retorna fração de mismatch [0..1] e buffer visual de diff (magenta sobre cinza atenuado).
 */
function computeFrameDiff(refFrame, candFrame, options = {}) {
  if (refFrame.width !== candFrame.width || refFrame.height !== candFrame.height) {
    throw new Error('FRAME_DIMENSION_MISMATCH');
  }
  const blurRadius = options.blurRadius ?? 0;
  const threshold = options.channelThreshold ?? 18;

  const a = blurRadius > 0 ? boxBlurRgba(refFrame, blurRadius) : refFrame;
  const b = blurRadius > 0 ? boxBlurRgba(candFrame, blurRadius) : candFrame;

  const totalPixels = a.width * a.height;
  const diffData = new Uint8Array(totalPixels * 4);
  let mismatchedPixels = 0;

  for (let i = 0; i < totalPixels; i++) {
    const o = i * 4;
    const dr = Math.abs(a.data[o] - b.data[o]);
    const dg = Math.abs(a.data[o + 1] - b.data[o + 1]);
    const db = Math.abs(a.data[o + 2] - b.data[o + 2]);
    const maxDelta = Math.max(dr, dg, db);

    if (maxDelta > threshold) {
      mismatchedPixels++;
      diffData[o] = 255;
      diffData[o + 1] = 45;
      diffData[o + 2] = 85;
      diffData[o + 3] = 255;
    } else {
      const lum = Math.round((b.data[o] + b.data[o + 1] + b.data[o + 2]) / 9);
      diffData[o] = lum;
      diffData[o + 1] = lum;
      diffData[o + 2] = lum;
      diffData[o + 3] = 255;
    }
  }

  return {
    mismatchRatio: Number((mismatchedPixels / Math.max(1, totalPixels)).toFixed(5)),
    mismatchedPixels,
    totalPixels,
    diffFrame: { width: a.width, height: a.height, data: diffData }
  };
}

/**
 * Compila múltiplos frames RGBA em uma grade Contact Sheet PNG única para crítica VLM econômica.
 */
function buildContactSheetPng(frames, options = {}) {
  if (!Array.isArray(frames) || frames.length === 0) {
    throw new Error('CONTACT_SHEET_NO_FRAMES');
  }
  const cols = Math.max(1, options.columns || Math.min(4, frames.length));
  const gap = options.gapPx ?? 4;
  const tileW = frames[0].width;
  const tileH = frames[0].height;
  const rows = Math.ceil(frames.length / cols);

  const sheetW = cols * tileW + (cols + 1) * gap;
  const sheetH = rows * tileH + (rows + 1) * gap;
  const sheetData = new Uint8Array(sheetW * sheetH * 4);

  // Fundo grafite neutro (#141414)
  for (let i = 0; i < sheetW * sheetH; i++) {
    const o = i * 4;
    sheetData[o] = 20;
    sheetData[o + 1] = 20;
    sheetData[o + 2] = 20;
    sheetData[o + 3] = 255;
  }

  frames.forEach((frame, index) => {
    const c = index % cols;
    const r = Math.floor(index / cols);
    const ox = gap + c * (tileW + gap);
    const oy = gap + r * (tileH + gap);

    for (let y = 0; y < Math.min(tileH, frame.height); y++) {
      for (let x = 0; x < Math.min(tileW, frame.width); x++) {
        const src = (y * frame.width + x) * 4;
        const dst = ((oy + y) * sheetW + (ox + x)) * 4;
        sheetData[dst] = frame.data[src];
        sheetData[dst + 1] = frame.data[src + 1];
        sheetData[dst + 2] = frame.data[src + 2];
        sheetData[dst + 3] = frame.data[src + 3];
      }
    }
  });

  return {
    width: sheetW,
    height: sheetH,
    tileCount: frames.length,
    pngBuffer: encodeRgbaToPng({ width: sheetW, height: sheetH, data: sheetData })
  };
}

/**
 * Compila tríptico visual [Referência | Candidato | Diff] em PNG único.
 */
function buildTriptychPng(refFrame, candFrame, options = {}) {
  const diff = computeFrameDiff(refFrame, candFrame, options);
  const sheet = buildContactSheetPng([refFrame, candFrame, diff.diffFrame], {
    columns: 3,
    gapPx: options.gapPx ?? 4
  });
  return {
    ...sheet,
    mismatchRatio: diff.mismatchRatio,
    mismatchedPixels: diff.mismatchedPixels
  };
}

module.exports = {
  encodeRgbaToPng,
  boxBlurRgba,
  computeFrameDiff,
  buildContactSheetPng,
  buildTriptychPng
};
