// Which state of the app each store picture shows, and its caption. Controls by their id, as in the mirrors (`src/mirrors/`). The words on the posters are made up.
// A caption has at most four words, and they stand word for word in the running text of the description in listing.md, where only the first letter may differ: tests/store.test.mjs looks.

/** A poster of rstr: a style, four seeds, and words with no real place or name in them. */
const poster = async (a, style, [layout, colour, graphic, type], headline, subhead) => {
  await a.set({ style });
  await a.page.evaluate(({ seeds, headline, subhead }) => suite.run.put(s => ({ ...s, work: { ...s.work, seeds, text: s.work.text.map(t => ({ ...t, v: { headline, subhead, data: [{ k: 'Where', v: 'Room 2' }, { k: 'When', v: '14 March' }, { k: 'Doors', v: '19:30' }], caption: 'Free entry' }[t.level] })) } })), { seeds: { layout, colour, graphic, type }, headline, subhead });
  await a.wait(3);
};
const font = async a => { await a.go('fnt'); await a.set({ weight: 82, contrast: 55, serifs: 60, width: 42, text: 'Night garden' }); await a.wait(3); };
const button = (a, name) => a.page.getByRole('button', { name }).tap();
const start = async (a, id) => { await a.go(id); await a.wait(3); await a.main(); };

const film = async a => { await font(a); await button(a, 'Use in rstr'); await a.wait(4); await poster(a, 'Swiss', [5, 2, 9, 1], 'Night garden', 'Six short films'); };

const LETTERS = 'Make your own letters', POSTER = 'Shuffle the poster', MOVE = 'Make it move', VIBE = 'Pick a vibe', RINGS = 'Each dot plays', CALM = 'A pan to touch', MOVING = 'Scenes that go on', SIX = 'Six small tools';
const shot = (size, file, caption, make) => ({ size, file, caption, make });
/** The best first: Play shows them in the order of their names. */
export const SHOTS = [
  shot('phone', '1-poster', POSTER, async a => { await film(a); await a.word('pairing'); await a.wait(2); }),
  shot('phone', '2-font', LETTERS, async a => { await font(a); await a.word('serifs'); await a.wait(1); }),
  shot('phone', '3-film', MOVE, async a => { await film(a); await button(a, 'Use in vdo'); await a.wait(4); await a.set({ way: 'Wave', amount: 100 }); await a.main(); await a.wait(7); }),
  shot('phone', '4-grv', VIBE, async a => { await start(a, 'grv'); await a.wait(4); }),
  shot('phone', '5-rdr', RINGS, async a => { await start(a, 'rdr'); await a.wait(4); }),
  shot('phone', '6-vdo', MOVING, async a => { await a.go('vdo'); await a.wait(2); await a.set({ theme: 'Liquid', scene: 'Tunnel' }); await a.word('scene'); await a.wait(12); }),
  shot('phone', '7-esc', CALM, async a => { await start(a, 'esc'); await a.wait(4); }),
  shot('phone', '8-apps', SIX, async a => { await a.go('rstr'); await a.wait(3); await poster(a, 'Postmodern', [2079, 786, 183, 55], 'Second wind', 'A run before breakfast'); await a.page.evaluate(() => suite.gridEl.click()); await a.wait(1); await a.page.evaluate(() => document.activeElement?.blur()); await a.wait(1); }),
  shot('tablet-7', '1-poster', POSTER, async a => { await a.go('rstr'); await a.wait(3); await poster(a, 'Brutalist', [1116, 575, 130, 42], 'Second wind', 'A run before breakfast'); await a.word('offer'); await a.wait(1); }),
  shot('tablet-7', '2-rings', RINGS, async a => { await start(a, 'rdr'); await a.wait(4); }),
  shot('tablet-10', '1-font', LETTERS, async a => { await font(a); await a.part('Strokes', 'Strokes'); await a.wait(3); }),
  shot('tablet-10', '2-beats', VIBE, async a => { await start(a, 'grv'); await a.wait(4); }),
];
