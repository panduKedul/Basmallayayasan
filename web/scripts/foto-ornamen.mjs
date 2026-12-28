// Tangkapan layar beranda pada tema gelap dan terang untuk memeriksa ornamen. Pemakaian: node scripts/foto-ornamen.mjs <folder>
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const keluar = process.argv[2];
mkdirSync(keluar, { recursive: true });
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
for (const [tema, w] of [['dark', 1440], ['light', 1440], ['dark', 390]]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: tema });
  const p = await c.newPage();
  await p.goto(process.argv[3] ?? 'http://localhost:4321/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `${keluar}/orn-${tema}-${w}.png` });
  await c.close();
}
await b.close();
