import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright';

const server = await preview({ preview: { host: '127.0.0.1', port: 5188, strictPort: true } });
let browser;

try {
  browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox', '--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 950, height: 650 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:5188/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__game, { timeout: 120000 });

  const state = await page.evaluate(() => ({
    stats: window.__game.stats(),
    skinned: window.__game.avatar.body.isSkinnedMesh,
    tools: document.querySelectorAll('#hotbar .slot').length,
    title: document.querySelector('#overlay h1').textContent,
    width: document.getElementById('game').getBoundingClientRect().width,
  }));
  assert(state.skinned && state.stats.avatarVisible && state.stats.view === 'third');
  assert.equal(state.tools, 6);
  assert.equal(state.title, 'SMASHDOWN');
  assert.equal(state.width, 950);

  assert(await page.locator('#settingsBtn').isVisible(), 'settings cog missing from production menu');
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.waitForFunction(() => window.__game.stats().settingsOpen, null, { timeout: 20000 });
  await page.evaluate(() => {
    const el = document.getElementById('fovRange');
    el.value = '90';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForFunction(() => window.__game.stats().fov === 90, null, { timeout: 20000 });
  await page.getByRole('button', { name: 'Close settings' }).click();
  await page.waitForFunction(() => !window.__game.stats().settingsOpen, null, { timeout: 20000 });
  await page.evaluate(() => window.__game.setSettings({ fov: 75 }));

  await page.getByText('CLICK TO PLAY').click();
  await page.waitForFunction(() => window.__game.stats().locked, null, { timeout: 20000 });
  await page.keyboard.press('v');
  assert.equal((await page.evaluate(() => window.__game.stats())).view, 'first');
  assert.deepEqual(errors, []);
  console.log('Production build passed Chromium WebGL, character, pointer-lock, and view-toggle checks.');
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.httpServer.close(resolve));
}