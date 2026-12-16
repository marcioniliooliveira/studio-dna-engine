'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

// Exercise the shipped React component. No copied page, CDNs or network stubs.
test('Chat Orb opens, sends, responds, closes and reopens offline', { timeout: 30000 }, async t => {
  const bundle = require('esbuild').buildSync({
    stdin: { contents: `
      import React from 'react';
      import { createRoot } from 'react-dom/client';
      import ChatOrb from './ChatOrb';
      createRoot(document.getElementById('root')).render(<ChatOrb position="inline"
        onOpenChange={value => window.changes.push(value)} />);
    `, loader: 'tsx', resolveDir: path.resolve(__dirname, '../../src/components/ChatOrb') },
    define: { 'process.env.NODE_ENV': '"production"' }, write: false, bundle: true, platform: 'browser'
  });
  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  const context = await browser.newContext({ offline: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const errors = [];
  context.on('request', request => errors.push(request.url()));
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.setContent('<!doctype html><main id="root"></main><script>window.changes=[]</script>');
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const open = page.getByRole('button', { name: 'Open chat' });
  const dialog = page.getByRole('dialog');
  await open.click();
  const input = dialog.getByRole('textbox');
  await input.fill('Optimistic updates?');
  await dialog.getByRole('button', { name: 'Send message' }).click();
  await dialog.getByText('Optimistic updates?', { exact: true }).waitFor();
  assert.equal(await input.inputValue(), '');
  await dialog.getByText('Reasoning Trace').waitFor();
  await dialog.getByText(/only reconcile once the server responds/).waitFor();
  await dialog.getByRole('button', { name: 'Close chat' }).click();
  await dialog.waitFor({ state: 'detached' });
  await open.click();
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  assert.deepEqual(await page.evaluate(() => window.changes), [true, false, true, false]);
  assert.deepEqual(errors, []);
});
