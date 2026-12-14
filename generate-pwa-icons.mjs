import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const crcVal = crc32(Buffer.concat([typeBuf, data]));
  crcBuf.writeUInt32BE(crcVal, 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filter none
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function drawSMIcon(size, maskable = false) {
  const rgba = Buffer.alloc(size * size * 4);
  const padScale = maskable ? 0.68 : 0.84;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      // Gradient navy background (#0B1F3A -> #14325C)
      const t = (x + y) / (2 * size);
      let r = Math.round(11 + t * 9);
      let g = Math.round(31 + t * 19);
      let b = Math.round(58 + t * 34);
      let a = 255;

      if (!maskable) {
        // Rounded square corner alpha
        const rad = size * 0.18;
        const cx = x < rad ? rad - x : x >= size - rad ? x - (size - rad - 1) : 0;
        const cy = y < rad ? rad - y : y >= size - rad ? y - (size - rad - 1) : 0;
        if (cx > 0 && cy > 0) {
          const dist = Math.sqrt(cx * cx + cy * cy);
          if (dist > rad) a = 0;
        }
      }

      // Normalized coordinate in [-0.5, 0.5] scaled by padScale
      const nx = (x / size - 0.5) / padScale + 0.5;
      const ny = (y / size - 0.5) / padScale + 0.5;

      // Gold roof chevron: top at (0.5, 0.17), wings at (0.14, 0.47) and (0.86, 0.47)
      const roofSlope = Math.abs(nx - 0.5) * 0.83;
      const roofTop = 0.17 + roofSlope;
      const roofBot = roofTop + 0.068;
      const inRoof = nx >= 0.14 && nx <= 0.86 && ny >= roofTop && ny <= roofBot;

      // Three pillars: left white, center gold, right white
      const inLeftPillar = nx >= 0.23 && nx <= 0.31 && ny >= 0.48 && ny <= 0.78;
      const inMidPillar = nx >= 0.45 && nx <= 0.55 && ny >= 0.38 && ny <= 0.78;
      const inRightPillar = nx >= 0.69 && nx <= 0.77 && ny >= 0.48 && ny <= 0.78;

      // Base foundation beam gold
      const inBase = nx >= 0.18 && nx <= 0.82 && ny >= 0.78 && ny <= 0.84;

      if (inRoof || inMidPillar || inBase) {
        // Brushed Gold (#E5C158 -> #C89B2B)
        const gt = (nx + ny) * 0.5;
        r = Math.round(240 - gt * 36);
        g = Math.round(205 - gt * 42);
        b = Math.round(98 - gt * 46);
      } else if (inLeftPillar || inRightPillar) {
        r = 255;
        g = 255;
        b = 255;
      }

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = a;
    }
  }

  return encodePNG(size, size, rgba);
}

const pubDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(pubDir, { recursive: true });
fs.writeFileSync(path.join(pubDir, 'pwa-192x192.png'), drawSMIcon(192, false));
fs.writeFileSync(path.join(pubDir, 'pwa-512x512.png'), drawSMIcon(512, false));
fs.writeFileSync(path.join(pubDir, 'pwa-maskable-512x512.png'), drawSMIcon(512, true));
fs.writeFileSync(path.join(pubDir, 'apple-touch-icon.png'), drawSMIcon(180, true));
console.log('Generated PWA PNG icons in public/');
