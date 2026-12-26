// The signs of the apps, drawn as lines, all of one weight (src/mirrors/faces.ts), and the grid that opens the switch of apps.
import { FACES } from '../mirrors/faces.ts';

const NS = 'http://www.w3.org/2000/svg';
const make = (tag: string, at: Record<string, string | number>, ...inside: (SVGElement | string)[]) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, String(v)); e.append(...inside); return e; };
/** The sign of an app in its own colour; one with no face has the first letter of its name. */
export function sign(id: string, px: number): SVGElement {
  const f = FACES[id], s = make('svg', { viewBox: '0 0 24 24', width: px, height: px, 'aria-hidden': 'true', class: 'sign', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.75, 'data-sign': id }) as SVGSVGElement;
  if (f) { s.style.setProperty('--sign-dark', f.dark); s.style.setProperty('--sign-light', f.light); s.append(make('path', { d: f.sign })); } else s.append(make('text', { x: 12, y: 18, 'text-anchor': 'middle', 'font-size': 17, fill: 'currentColor', stroke: 'none' }, id[0]));
  return s;
}
/** Nine points: all apps. */
export const grid = (): SVGElement => make('svg', { viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': 'true', fill: 'currentColor' }, ...[4, 10.5, 17].flatMap(y => [4, 10.5, 17].map(x => make('rect', { x, y, width: 3.5, height: 3.5 }))));
/** The page on which the suite begins. */
export const house = () => line('M4 11.5L12 4.5l8 7V20h-5.5v-5.5h-5V20H4z');
const line = (d: string): SVGElement => make('svg', { viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.75 }, make('path', { d }));
/** The settings, in the line weight of the signs: the sun and the moon, and an arrow to the side where the strip stands. */
export const MARKS = {
  light: () => line('M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1'),
  dark: () => line('M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z'),
  left: () => line('M4 4v16M21 12H8.5M13 7.5L8.5 12l4.5 4.5'),
  right: () => line('M20 4v16M3 12h12.5M11 7.5l4.5 4.5l-4.5 4.5'),
};
/** The way back out of a page that has no wrapper. */
export const cross = () => line('M5 5l14 14M19 5L5 19');
/** Eight keys: a mode that is played. */
export const keys = (): SVGElement => make('svg', { viewBox: '0 0 24 24', width: 22, height: 22, 'aria-hidden': 'true', fill: 'currentColor' }, ...[7, 13.5].flatMap(y => [1.5, 7.3, 13.1, 18.9].map(x => make('rect', { x, y, width: 3.6, height: 3.6 }))));
/** The square key on a picture: open it, and bring the controls back. */
export const square = { whole: () => line('M4 9.5V4h5.5M14.5 4H20v5.5M20 14.5V20h-5.5M9.5 20H4v-5.5'), controls: () => line('M3 7h9M18 7h3M3 17h3M12 17h9M12 4h6v6h-6zM6 14h6v6H6z') };
