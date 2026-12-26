// Which state of the app each store picture shows. Controls by their id, as in the mirrors (`src/mirrors/`). The words on the posters are made up.
import { readFileSync } from 'node:fs';

/** A poster of rstr: a style, four seeds, and words with no real place or name in them. */
const poster = async (a, style, [layout, colour, graphic, type], headline, subhead) => {
  await a.set({ style });
  await a.page.evaluate(({ seeds, headline, subhead }) => suite.run.put(s => ({ ...s, work: { ...s.work, seeds, text: s.work.text.map(t => ({ ...t, v: { headline, subhead, data: [{ k: 'Where', v: 'Room 2' }, { k: 'When', v: '14 March' }, { k: 'Doors', v: '19:30' }], caption: 'Free entry' }[t.level] })) } })), { seeds: { layout, colour, graphic, type }, headline, subhead });
  await a.wait(3);
};
const font = async a => { await a.go('fnt'); await a.set({ weight: 82, contrast: 55, serifs: 60, width: 42, text: 'Night garden' }); await a.wait(3); };
const button = (a, name) => a.page.getByRole('button', { name }).tap();
const start = async (a, id) => { await a.go(id); await a.wait(3); await a.main(); };

export const SHOTS = [
  ['1-font', 'phone', async a => { await font(a); await a.word('serifs'); await a.wait(1); }],
  ['2-poster', 'phone', async a => { await font(a); await button(a, 'Use in rstr'); await a.wait(4); await poster(a, 'Swiss', [5, 2, 9, 1], 'Night garden', 'Six short films'); await a.word('pairing'); await a.wait(2); }],
  ['3-film', 'phone', async a => { await font(a); await button(a, 'Use in rstr'); await a.wait(4); await poster(a, 'Swiss', [5, 2, 9, 1], 'Night garden', 'Six short films'); await button(a, 'Use in vdo'); await a.wait(4); await a.set({ way: 'Slice', amount: 100 }); await a.main(); await a.wait(7); }],
  ['4-grv', 'phone', async a => { await start(a, 'grv'); await a.wait(4); }],
  ['5-rdr', 'phone', async a => { await start(a, 'rdr'); await a.wait(4); }],
  ['6-esc', 'phone', async a => { await start(a, 'esc'); await a.wait(4); }],
  ['7-vdo', 'phone', async a => { await a.go('vdo'); await a.wait(2); await a.set({ theme: 'Liquid', scene: 'Tunnel' }); await a.word('scene'); await a.wait(12); }],
  ['8-apps', 'phone', async a => { await a.go('rstr'); await a.wait(3); await poster(a, 'Postmodern', [2079, 786, 183, 55], 'Second wind', 'A run before breakfast'); await a.page.evaluate(() => suite.gridEl.click()); await a.wait(1); await a.page.evaluate(() => document.activeElement?.blur()); await a.wait(1); }],
  ['1-poster', 'tablet-7', async a => { await a.go('rstr'); await a.wait(3); await poster(a, 'Brutalist', [1116, 575, 130, 42], 'Second wind', 'A run before breakfast'); await a.word('offer'); await a.wait(1); }],
  ['2-rings', 'tablet-7-side', async a => { await start(a, 'rdr'); await a.wait(4); }],
  ['1-poster', 'tablet-10', async a => { await a.go('rstr'); await a.wait(3); await poster(a, 'Postmodern', [2079, 786, 183, 55], 'Second wind', 'A run before breakfast'); await a.word('offer'); await a.wait(1); }],
  ['2-beats', 'tablet-10', async a => { await start(a, 'grv'); await a.wait(4); }],
  ['3-font', 'tablet-10', async a => { await font(a); await a.part('Strokes', 'Strokes'); await a.wait(3); }],
];
/** Four of the pictures above, cut to what was made in them: letters, a poster with them, rings, a film. No words of ours, and no icon while it is a placeholder. */
export const FEATURE = async ({ browser, here }) => {
  const png = f => `data:image/png;base64,${readFileSync(new URL(f, import.meta.url)).toString('base64')}`, page = await browser.newPage({ viewport: { width: 1024, height: 500 } });
  const part = (f, high, x, y) => `<i style="background:url(${png(f)}) ${x}px ${y}px/auto ${high}px no-repeat"></i>`;
  await page.setContent(`<style>*{margin:0}body{display:flex;width:1024px;height:500px;background:#161618}i{width:256px;height:500px;display:block}</style>
    ${part('phone/1-font.png', 2880, -107, -985)}${part('phone/2-poster.png', 1010, -74, -156)}${part('phone/5-rdr.png', 960, -142, -78)}${part('phone/7-vdo.png', 1190, -60, -140)}`);
  await page.waitForTimeout(500); await page.screenshot({ path: `${here}feature-graphic-1024x500.png` }); console.log('feature-graphic-1024x500.png'); await page.close();
};
