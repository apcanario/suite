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
