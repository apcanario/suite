// docs/finish.png: the four finishes of a poster, and the film of it before and after. After `npm run build`: node tools/finish.mjs <dist of before> [file]
import { chromium } from '@playwright/test';
import { serve } from 'toolkit/verify';
import { same } from '../tests/page/hand.mjs';

const b = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined }), KINDS = [['grain', 'swiss', 1], ['grunge', 'bauhaus', 1], ['vhs', 'destijl', 1], ['glitch', 'swiss', 2]];
const shots = async (dist, only) => {
  const site = await serve(dist), p = await b.newPage(), out = []; await same(p); await p.goto(`${site.origin}/#rstr`); await p.waitForFunction(() => suite.run.settled); await p.evaluate(() => { suite.go('vdo'); suite.run.put(s => ({ ...s, work: { ...s.work, show: 'poster' } })); });
  for (const [finish, style, n] of KINDS) out.push(await p.evaluate(async ([finish, style, n, only]) => {
    const W = 1080, H = 1440, r = suite.runs.get('rstr'), c = r.control('style'), y = c.steps(r.s, r.n).findIndex(q => q.id === style), work = { ...c.set({ ...r.s, work: { ...r.s.work, format: '3:4', seeds: { layout: n * 37 + 1, colour: n * 11, graphic: n * 53 + 5, type: n * 17 } } }, y, r.n).work, finish }, sheet = () => Object.assign(document.createElement('canvas'), { width: W, height: H }), ear = { beat: .5, bass: .5, middle: .5, high: .5, all: .5, none: 0 };
    const film = async beat => { const q = sheet(), s = suite.run.s; await suite.m.work.draw({ g: q.getContext('2d'), w: W, h: H, s: { ...s, work: { ...s.work, poster: { ...s.work.poster, at: beat === null ? null : { beat, beats: 16, long: .5, ears: ear, slow: ear }, poster: work } } }, for: 'kept', ink: null, t: 0 }); return q.toDataURL('image/png'); };
    if (only) return [await film(5.3)]; const q = sheet(); q.getContext('2d').drawImage(await createImageBitmap(new Blob([(await r.give('picture', work)).bytes])), 0, 0); return [q.toDataURL('image/png'), await film(null), await film(5.3)];
  }, [finish, style, n, only])); await p.close(); site.close(); return out;
};
const [was, now] = await Promise.all([shots(process.argv[2], true), shots('dist', false)]), all = await b.newPage({ viewport: { width: 1400, height: 1000 } });
await all.setContent(`<body style="margin:0;padding:24px;box-sizing:border-box;display:grid;grid-template-columns:80px repeat(4,1fr);gap:16px;background:#161618;color:#e8e8ea;font:18px system-ui"><b></b>${['The poster in rstr', 'Film before, in motion', 'Film now, at rest', 'Film now, in motion'].map(t => `<span>${t}</span>`).join('')}${KINDS.map(([f], i) => `<span>${f}</span>${[now[i][0], was[i][0], now[i][1], now[i][2]].map(s => `<img style="width:100%;display:block" src="${s}">`).join('')}`).join('')}`);
await all.waitForTimeout(600); await all.screenshot({ path: process.argv[3] ?? 'docs/finish.png', fullPage: true }); await b.close();
