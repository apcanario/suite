// The keys are one more finger of a surface that is played, the picture or a field of a panel: the arrows move a mark, Enter or Space holds it down.
import { el } from './panel.ts';

export function playKeys(c: HTMLCanvasElement, t: { on(): boolean; down(x: number, y: number): void; move(x: number, y: number): void; up(): void }) {
  const mark = el('i', 'mark'); let x = .5, y = .5, held = false; c.tabIndex = 0;
  const show = () => { const p = c.parentElement!; if (mark.parentNode !== p) p.append(mark); const a = c.getBoundingClientRect(), b = p.getBoundingClientRect(); mark.style.transform = `translate(${a.x - b.x + x * a.width}px,${a.y - b.y + y * a.height}px)`; }, lift = () => { if (held) { held = false; t.up(); } };
  c.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || (!held && !t.on())) return; const z = e.shiftKey ? .1 : .02, d = ({ ArrowLeft: [-z, 0], ArrowRight: [z, 0], ArrowUp: [0, -z], ArrowDown: [0, z] } as Record<string, number[]>)[e.key];
    if (d) { e.preventDefault(); x = Math.max(0, Math.min(1, x + d[0])); y = Math.max(0, Math.min(1, y + d[1])); show(); if (held) t.move(x, y); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat && !held) { held = true; show(); t.down(x, y); } }
  });
  c.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') lift(); }); c.addEventListener('blur', () => { lift(); mark.remove(); }); c.addEventListener('pointerdown', () => mark.remove());
}
