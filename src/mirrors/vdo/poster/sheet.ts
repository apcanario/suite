// The worker that lays a finish over the pictures of the film: it draws the parts and gives them to the graphics card, in one pass. What it lays is measured on the
// engine of rstr (finish.ts). It runs beside the page, for to make a sheet takes a second and to lay it, with no graphics card, longer than a finger may wait.
import type { Part, Parts } from '../../../contract.ts';
import { paint, type G, type Shot, type What } from './film.ts';
import { field, greysOf, hold, kindsOf, shifts, smear, stamp, tone, under, type Recipe } from './finish.ts';

const VERT = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }`;
const FRAG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp isampler2D;
uniform sampler2D film, big, small, tones; uniform sampler2DArray fields; uniform isampler2D rows; uniform vec2 size, page; uniform vec3 to; /* px of the sheet for one of the picture, and where the picture begins on it */
uniform int n, kinds, over; uniform float knots[5]; uniform ivec3 from, till; uniform float much, ghost, faint, stamped, rim, spare; out vec4 colour;
const vec3 L = vec3(.299, .587, .114);
vec3 at(vec2 p) { return textureLod(film, p / size, 0.).rgb; }
/* how much ink of a layer is within r px. Most places are far from any: a coarse look says so */
float near(sampler2D s, vec2 p, float r) { if (r < 7. && textureLod(s, p / size, 3.).a == 0.) return 0.; float m = textureLod(s, p / size, 0.).a; for (int i = 0; i < 12; i++) { float a = float(i) * .5236; vec2 d = vec2(cos(a), sin(a)) * r; m = max(m, max(textureLod(s, (p + d) / size, 0.).a, textureLod(s, (p + d * .5) / size, 0.).a)); } return m; }
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), f = p * to.x + to.yz; float px = 1. / to.x; vec3 bare = at(p), c = bare;
  if (over == 0) {
    ivec3 s = texelFetch(rows, ivec2(0, clamp(int(f.y), 0, int(page.y) - 1)), 0).rgb; vec2 q = p + vec2(float(s.g) * px, 0);
    c = s.r == s.g && s.b == s.g ? at(q) : vec3(at(p + vec2(float(s.r) * px, 0)).r, at(q).g, at(p + vec2(float(s.b) * px, 0)).b);
    if (much > 0.) {
      vec3 sum = vec3(0); int a = min(from.x, min(from.y, from.z)), b = max(till.x, max(till.y, till.z));
      vec3 many = vec3(0); /* one look between two px is both of them */
      for (int i = a; i <= b; i += 2) { vec3 t = at(q + vec2((float(i) + .5) * px, 0)), on = vec3(greaterThanEqual(ivec3(i), from)) * vec3(lessThanEqual(ivec3(i), till)); sum += (t - dot(t, L)) * on; many += on; }
      c = mix(c, dot(c, L) + sum / max(many, vec3(1)), much);
    }
    if (faint > 0.) c = mix(c, at(q - vec2(ghost * px, 0)), faint);
  }
  /* the tone, then what the sheet has at this place for a grey as bright as this one */
  float l = dot(c, L); vec4 t = texelFetch(tones, ivec2(int(l * 255. + .5), 0), 0); float g = dot(t.rgb, L), lod = max(0., log2(to.x)); int kind = 0;
  if (kinds > 1) kind = near(small, p, spare * px) > .5 ? 2 : near(big, p, spare * px) > .5 ? 1 : 0;
  float v[5]; vec2 uv = f / page; for (int i = 0; i < n; i++) v[i] = textureLod(fields, vec3(uv, float(kind * n + i)), lod).r * 255.;
  int k = 0; for (int i = 1; i < n - 1; i++) if (g > knots[i]) k = i; float d = v[k] + (v[k + 1] - v[k]) * clamp((g - knots[k]) / (knots[k + 1] - knots[k]), 0., 1.);
  int a = n > 3 ? 1 : 0, b = n - 1 - a; /* a speck takes the colour away. The uneven toner of grunge lies the same on all three channels and takes none: up to a fifth of the slope is its own */
  float keeps = clamp((v[b] - v[a]) / (knots[b] - knots[a]) / (kinds > 1 ? .8 : 1.), 0., kinds > 1 ? 1. : 1.2), q = clamp((d - knots[0]) / (knots[n - 1] - knots[0]), 0., 1.);
  vec3 dark = texelFetch(tones, ivec2(0), 0).rgb, light = texelFetch(tones, ivec2(255, 0), 0).rgb; /* the paper has a colour of its own */
  vec3 o = (d + mix(dark - dot(dark, L), light - dot(light, L), q)) / 255. + (c - l) * t.a * keeps;
  if (over == 1) { if (stamped > 0.) o = mix(o, bare, stamped * near(big, p, rim * px)); } else o = mix(o, bare, near(big, p, spare * px));
  colour = vec4(clamp(o, 0., 1.), 1);
}`;
const NAMES = ['film', 'big', 'small', 'tones', 'fields', 'rows', 'size', 'page', 'to', 'n', 'kinds', 'over', 'knots', 'from', 'till', 'much', 'ghost', 'faint', 'stamped', 'rim', 'spare'] as const;

export type ToSheet = { do: 'poster'; of: number; parts: Parts; recipe: Recipe } | { do: 'part'; of: number; part: Part } | { do: 'make' | 'gone'; of: number } | { do: 'draw'; of: number; n: number; shot: Shot };
export type FromSheet = { made: number } | /* this browser cannot */ { none: true } | /* the card was taken away: another worker can */ { lost: true } | { n: number; picture: ImageBitmap | null };

interface Made { fields: WebGLTexture; tones: WebGLTexture; rows: WebGLTexture; knots: Float32Array; smear: ReturnType<typeof smear> }
interface One { parts: Parts; r: Recipe; made: Made | null }
type Pen = OffscreenCanvasRenderingContext2D;
/** Rows in one go: each call of a kernel has a start that costs. */ const STRIP = 64;
class Sheets {
  private gl: WebGL2RenderingContext; private c = new OffscreenCanvas(8, 8); private at = {} as Record<typeof NAMES[number], WebGLUniformLocation | null>; private pens = new Map<string, Pen>(); private inks: WebGLTexture[];
  constructor() {
    const gl = this.c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false }); if (!gl) throw new Error('no WebGL 2'); this.gl = gl;
    const p = gl.createProgram(); for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'no program');
    gl.useProgram(p); for (const n of NAMES) this.at[n] = gl.getUniformLocation(p, n); (['film', 'big', 'small', 'fields', 'tones', 'rows'] as const).forEach((n, i) => gl.uniform1i(this.at[n], i)); this.inks = [0, 1, 2].map(i => this.texture(i, gl.TEXTURE_2D, i ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR));
  }
  lost(f: () => void) { this.c.addEventListener('webglcontextlost', f); } get gone() { return this.gl.isContextLost(); }
  private texture(unit: number, of: number, how: number) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(of, t); gl.texParameteri(of, gl.TEXTURE_MIN_FILTER, how); gl.texParameteri(of, gl.TEXTURE_MAG_FILTER, how === gl.NEAREST ? how : gl.LINEAR); gl.texParameteri(of, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(of, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }

  /** The sheet of a finish. `on` says whether it is still wanted. */
  async make(r: Recipe, on: () => boolean): Promise<Made | null> {
    const gl = this.gl, { w, h } = r, greys = greysOf(r), many = greys.length * kindsOf(r), F = gl.TEXTURE_2D_ARRAY, t = tone(r), move = new Int16Array(h * 4), fields = this.texture(3, F, gl.LINEAR_MIPMAP_LINEAR); gl.texStorage3D(F, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.R8, w, h, many);
    for (let y = 0; y < h; y += STRIP) {
      const n = Math.min(STRIP, h - y); move.set(shifts(r, y, n), y * 4); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(F, fields); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); for (let i = 0; i < many; i++) gl.texSubImage3D(F, 0, 0, y, i, w, n, 1, gl.RED, gl.UNSIGNED_BYTE, field(r, greys[i % greys.length], Math.floor(i / greys.length), y, n));
      // what was asked meanwhile comes in between
      await new Promise(ok => setTimeout(ok)); if (!on()) { gl.deleteTexture(fields); return null; }
    }
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(F, fields); gl.generateMipmap(F); const tones = this.texture(4, gl.TEXTURE_2D, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 256, 1, 0, gl.RGBA, gl.FLOAT, t); const rows = this.texture(5, gl.TEXTURE_2D, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16I, 1, h, 0, gl.RGBA_INTEGER, gl.SHORT, move);
    return { fields, tones, rows, knots: Float32Array.from({ length: 5 }, (_, i) => { const v = greys[Math.min(i, greys.length - 1)] * 4; return .299 * t[v] + .587 * t[v + 1] + .114 * t[v + 2]; }), smear: smear(r) };
  }
  drop(m: Made) { for (const t of [m.fields, m.tones, m.rows]) this.gl.deleteTexture(t); }

  private pen(name: string, w: number, h: number): Pen { let g = this.pens.get(name); if (!g) this.pens.set(name, g = new OffscreenCanvas(w, h).getContext('2d', { alpha: name !== 'film' })!); const c = g.canvas; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); } return g; }
  /** One picture. The sheet of the poster covers all of it, as a sheet of paper does. */
  lay({ parts, r }: One, m: Made, shot: Shot): ImageBitmap {
    const { w, h } = shot, gl = this.gl, at = this.at, low = under(r), z = Math.min(r.w / w, r.h / h), u = Math.ceil(w / 2), v = Math.ceil(h / 2), c = this.c;
    const put = (i: number, what: What, name: string, w: number, h: number) => { const p = this.pen(name, w, h); paint(p as G, w, h, parts, shot, what); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.inks[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.canvas); if (i) gl.generateMipmap(gl.TEXTURE_2D); };
    // where the text stands is asked with half the px: enough for a rim
    put(0, low ? 'under' : 'all', 'film', w, h); put(1, low ? 'text' : 'title', 'big', u, v); if (r.finish === 'grunge') put(2, 'small', 'small', u, v);
    for (const [i, of, t] of [[3, gl.TEXTURE_2D_ARRAY, m.fields], [4, gl.TEXTURE_2D, m.tones], [5, gl.TEXTURE_2D, m.rows]] as const) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(of, t); }
    const s = m.smear, [much, rim] = stamp(r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h);
    gl.uniform2f(at.size, w, h); gl.uniform2f(at.page, r.w, r.h); gl.uniform3f(at.to, z, (r.w - w * z) / 2, (r.h - h * z) / 2); gl.uniform1i(at.n, greysOf(r).length); gl.uniform1i(at.kinds, kindsOf(r)); gl.uniform1i(at.over, low ? 0 : 1); gl.uniform1fv(at.knots, m.knots); gl.uniform3iv(at.from, s.from); gl.uniform3iv(at.till, s.to);
    gl.uniform1f(at.much, s.much); gl.uniform1f(at.ghost, s.ghost); gl.uniform1f(at.faint, s.faint); gl.uniform1f(at.stamped, much); gl.uniform1f(at.rim, rim); gl.uniform1f(at.spare, hold(r)); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!low) return c.transferToImageBitmap();
    // VHS and glitch: the text comes last, sharp
    const g = this.pen('film', w, h); g.drawImage(c, 0, 0); paint(g as G, w, h, parts, shot, 'text'); return g.canvas.transferToImageBitmap();
  }
}
/** The worker's own name: the bundle is one, and the bench and vdo have workers of it too. */ export const NAME = 'finish';
export function serveSheets() {
  const say = (m: FromSheet, l: Transferable[] = []) => (postMessage as (m: FromSheet, l: Transferable[]) => void)(m, l), all = new Map<number, One>(); let s: Sheets | null = null; const lost = () => say({ lost: true });
  addEventListener('message', async (e: MessageEvent<ToSheet>) => {
    const q = e.data, one = all.get(q.of);
    try {
      if (q.do === 'poster') all.set(q.of, { parts: q.parts, r: q.recipe, made: null }); else if (q.do === 'part') one?.parts.parts.push(q.part);
      else if (q.do === 'make' && one) { if (!s) { s = new Sheets(); s.lost(lost); } const m = await s.make(one.r, () => all.has(q.of)); if (m) { one.made = m; say({ made: q.of }); } }
      else if (q.do === 'gone' && one) { all.delete(q.of); if (one.made) s!.drop(one.made); for (const p of one.parts.parts) if (p.picture instanceof ImageBitmap) p.picture.close(); }
      else if (q.do === 'draw') { const p = one?.made ? s!.lay(one, one.made, q.shot) : null; if (s?.gone) { p?.close(); lost(); return; } say({ n: q.n, picture: p }, p ? [p] : []); }
    } catch { if (s?.gone) lost(); else say({ none: true }); }
  });
}
