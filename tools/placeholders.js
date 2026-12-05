#!/usr/bin/env node
// Writes the placeholder images of the static template: solid-colour PNGs with
// no dependencies (zlib + a CRC table). `node tools/placeholders.js` regenerates them.
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const table = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  table[n] = c >>> 0;
}
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = table[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};
// width, height, [r, g, b, a]; a soft diagonal band so the image is not one flat colour
function png(width, height, [r, g, b, a], band) {
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 4);
    for (let x = 0; x < width; x++) {
      const onBand = band && Math.abs((x / width) - (y / height)) < 0.08;
      const [pr, pg, pb, pa] = onBand ? band : [r, g, b, a];
      row[1 + x * 4] = pr; row[2 + x * 4] = pg; row[3 + x * 4] = pb; row[4 + x * 4] = pa;
    }
    rows.push(row);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(rows), { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const root = path.join(__dirname, '..', 'templates', 'static', 'public');
const images = path.join(root, 'assets', 'images');
const dark = [22, 22, 26, 255], gold = [200, 169, 126, 255], glow = [200, 169, 126, 60];
const files = {
  [path.join(root, 'apple-touch-icon.png')]: png(180, 180, dark, gold),
  [path.join(images, 'og-image.png')]: png(1280, 720, [8, 8, 10, 255], glow),
  [path.join(images, 'hero-cutout.png')]: png(600, 800, [0, 0, 0, 0], glow),
  [path.join(images, 'about.png')]: png(800, 1000, dark, glow),
  [path.join(images, 'gallery-1.png')]: png(800, 1000, dark, glow),
  [path.join(images, 'gallery-2.png')]: png(800, 800, [28, 28, 34, 255], glow),
  [path.join(images, 'gallery-3.png')]: png(800, 800, [17, 17, 20, 255], glow),
};
for (const [file, data] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  console.log(path.relative(root, file), data.length, 'bytes');
}
