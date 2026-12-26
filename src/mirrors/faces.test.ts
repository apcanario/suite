import { expect, test } from 'vitest';
import { FACES } from './faces.ts';
import { ORDER } from './index.ts';

const lum = (c: string) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
test('each app has a face, and no two are alike', () => { expect(Object.keys(FACES).sort()).toEqual([...ORDER].sort()); for (const k of ['for', 'dark', 'light', 'sign'] as const) expect(new Set(Object.values(FACES).map(f => f[k])).size).toBe(ORDER.length); });
// the page, the hand and the field of src/strip/strip.css, in both looks
test.each(Object.entries(FACES))('%s: its colour is seen on dark and on light', (_, f) => { for (const g of ['#161618', '#1f1f22', '#2c2c31']) expect(ratio(f.dark, g)).toBeGreaterThan(3); for (const g of ['#e4e3df', '#d9d8d3', '#f6f5f1']) expect(ratio(f.light, g)).toBeGreaterThan(3); });
