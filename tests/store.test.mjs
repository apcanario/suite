// The pictures of the store page, as Google Play takes them: number, size and format of the files in docs/play/, and the words over them. `npm run store` makes them.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { DOTS, SIZES, banner, frame } from '../docs/play/look.mjs';
import { SHOTS } from '../docs/play/states.mjs';

const at = f => new URL(`../docs/play/${f}`, import.meta.url), read = f => readFileSync(at(f));
/** Width, height, bits of a channel, and the kind of colour: 2 has no alpha, 6 has it. */
const png = f => { const b = read(f); expect(b.subarray(1, 4).toString(), f).toBe('PNG'); return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), bits: b[24], colour: b[25], bytes: b.length }; };

test('the icon is 512 x 512 with 32 bits and under 1 MB, and the banner is 1024 x 500 with no alpha', () => {
  const icon = png('icon-512.png'); expect(icon).toMatchObject({ width: 512, height: 512, bits: 8, colour: 6 }); expect(icon.bytes).toBeLessThan(1024 * 1024);
  expect(png('feature-graphic-1024x500.png')).toMatchObject({ width: 1024, height: 500, bits: 8, colour: 2 });
});

test('the pictures: 6 to 8 for a phone and 2 for each tablet, each in its size and in the limits of Play', () => {
  for (const [size, { width, height }] of Object.entries(SIZES)) {
    const files = readdirSync(at(size)).sort(); expect(files, size).toEqual(SHOTS.filter(s => s.size === size).map(s => `${s.file}.png`).sort());
    if (size === 'phone') { expect(files.length).toBeGreaterThanOrEqual(6); expect(files.length).toBeLessThanOrEqual(8); } else expect(files.length, size).toBe(2);
    for (const f of files) {
      const p = png(`${size}/${f}`), sides = [p.width, p.height]; expect(p, f).toMatchObject({ width, height, bits: 8, colour: 2 }); expect(p.bytes, f).toBeLessThan(8 * 1024 * 1024);
      expect(Math.min(...sides), f).toBeGreaterThanOrEqual(320); expect(Math.max(...sides), f).toBeLessThanOrEqual(3840); expect(Math.max(...sides) / Math.min(...sides), f).toBeLessThanOrEqual(2);
    }
  }
});

test('the frame is the one of the six apps, and a tablet has it times its width', () => {
  const p = frame(SIZES.phone); expect(p.screen).toEqual({ x: 80, y: 320, w: 920, h: 1520, corner: 24 }); expect(p.caption).toEqual({ x: 80, y: 160, size: 76 }); expect(p.dots.map(d => [+d.cx.toFixed(1), d.cy, d.r, d.fill])).toEqual([114, 284.4, 454.8, 625.2, 795.6, 966].map((x, i) => [x, 240, 34, DOTS[i]]));
  for (const [name, z] of Object.entries(SIZES)) { const f = frame(z), s = f.screen; expect(s.x + s.w, name).toBeCloseTo(z.width - s.x); expect(s.y + s.h, name).toBeCloseTo(z.height - s.x); expect([f.page.width * z.scale, f.page.height * z.scale], name).toEqual([expect.closeTo(s.w), expect.closeTo(s.h)]); }
  expect(banner()).toContain('<g transform="translate(9.5424 -77.3429) scale(6.24729)">'); expect(banner().match(/<circle[^>]*>/g)).toEqual([106, 268.4, 430.8, 593.2, 755.6, 918].map((x, i) => `<circle cx="${x}" cy="400" r="34" fill="${DOTS[i]}"/>`));
  expect(DOTS).toEqual(['#F2C14E', '#FF6B4A', '#5AA9E6', '#7BD389', '#C79BF2', '#4FD1C5']);
});

test('a caption has at most four words, and they stand word for word in the description', () => {
  const text = read('listing.md').toString().match(/\*\*Full description\*\*[^]*?```\n([^]*?)```/)[1];
  for (const { caption, file } of SHOTS) { expect(caption.split(' ').length, file).toBeLessThanOrEqual(4); expect(text, file).toMatch(new RegExp(`\\b[${caption[0]}${caption[0].toLowerCase()}]${caption.slice(1)}\\b`)); }
  const table = read('listing.md').toString(); for (const { size, file, caption } of SHOTS) expect(table, file).toMatch(new RegExp(`\`${size}/${file}\\.png\` \\| ${caption} \\|`));
});
