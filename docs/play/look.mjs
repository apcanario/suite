// The look of the store pictures, the same as in the six apps: one ground, a caption, six circles and the screen of the app. Only numbers and SVG here, no browser.
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL(f, import.meta.url));
export const GROUND = '#1c1d1f', DOTS = ['#F2C14E', '#FF6B4A', '#5AA9E6', '#7BD389', '#C79BF2', '#4FD1C5'];
/** Every size of a picture: the whole picture, and how many of its pixels one pixel of the page has. A tablet is held upright. */
export const SIZES = { phone: { width: 1080, height: 1920, scale: 2 }, 'tablet-7': { width: 1296, height: 2304, scale: 1.6 }, 'tablet-10': { width: 1620, height: 2880, scale: 5 / 3 } };

/** Where all stands in a picture. The numbers are those of a phone, and a wider picture takes them all times its width / 1080. The screen ends one margin above the lower edge. */
export const frame = ({ width, height, scale }) => {
  const k = width / 1080, x = 80 * k, y = 320 * k, w = width - 2 * x, h = height - y - x;
  return { caption: { x, y: 160 * k, size: 76 * k }, dots: DOTS.map((fill, i) => ({ fill, cx: (114 + i * 170.4) * k, cy: 240 * k, r: 34 * k })), screen: { x, y, w, h, corner: 24 * k }, page: { width: Math.round(w / scale), height: Math.round(h / scale) } };
};
const circles = l => l.map(c => `<circle cx="${+c.cx.toFixed(3)}" cy="${+c.cy.toFixed(3)}" r="${+c.r.toFixed(3)}" fill="${c.fill}"/>`).join('');
const page = (width, height, inside, style = '') => `<!doctype html><style>${style}*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${inside}</svg>`;
const font = () => `@font-face{font-family:"DM Sans";font-weight:800;src:url(data:font/woff2;base64,${read('../../node_modules/@fontsource/dm-sans/files/dm-sans-latin-800-normal.woff2').toString('base64')})}`;

/** A picture: the caption, the circles, and the screen `shot` (PNG) in its own size, so nothing is cut or stretched. */
export const picture = (size, caption, shot) => {
  const { width, height } = size, f = frame(size), s = f.screen;
  return page(width, height, `<rect width="100%" height="100%" fill="${GROUND}"/><text x="${f.caption.x}" y="${f.caption.y}" fill="#fff" font-family="DM Sans" font-weight="800" font-size="${f.caption.size}">${caption}</text>${circles(f.dots)}
    <clipPath id="c"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.corner}"/></clipPath><image x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" clip-path="url(#c)" href="data:image/png;base64,${shot.toString('base64')}"/>`, font());
};
/** The icon as it is in public/icon.svg, with a size: without one a browser guesses. */
export const icon = () => read('../../public/icon.svg').toString().replace('<svg ', '<svg width="512" height="512" ');
/** The banner, 1024 x 500: the word of the icon large, and the circles below it. */
export const banner = () => {
  const word = read('../../public/icon.svg').toString().match(/<path[^>]*\/>/)[0];
  return page(1024, 500, `<rect width="100%" height="100%" fill="${GROUND}"/><g transform="translate(9.5424 -77.3429) scale(6.24729)">${word}</g>${circles(DOTS.map((fill, i) => ({ fill, cx: 106 + i * 162.4, cy: 400, r: 34 })))}`);
};
