// Every file of the icon, from public/icon.svg and public/icon-maskable.svg (the same drawing, smaller, for a mask of the phone). Run `npm run icons` after a change of them.
// Then docs/icon.png: how they look, also in a round mask and at the size of a tab.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const exe = process.env.VERIFY_CHROMIUM, b = await chromium.launch(exe ? { executablePath: exe } : {}), p = await b.newPage(), read = f => readFileSync(f, 'utf8'), url = f => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
for (const [size, from, to] of [[192, 'public/icon.svg', 'public/icon-192.png'], [512, 'public/icon.svg', 'public/icon-512.png'], [512, 'public/icon-maskable.svg', 'public/icon-maskable-512.png'], [512, 'public/icon.svg', 'docs/play/icon-512.png']]) {
  await p.setViewportSize({ width: size, height: size }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${read(from)}`); writeFileSync(to, await p.screenshot()); console.log(`icons: ${to}`);
}
await p.setViewportSize({ width: 760, height: 240 }); await p.setContent(`<body style="margin:0;padding:24px;display:flex;gap:24px;align-items:end;background:#8a8a90"><img width=192 src="${url('public/icon-512.png')}"><img width=192 src="${url('public/icon-maskable-512.png')}"><img width=192 style="clip-path:circle(40%)" src="${url('public/icon-maskable-512.png')}"><img width=48 src="${url('public/icon-192.png')}"><img width=16 src="data:image/svg+xml;base64,${Buffer.from(read('public/icon.svg')).toString('base64')}">`); await p.waitForTimeout(200); await p.screenshot({ path: 'docs/icon.png' });
await b.close();
