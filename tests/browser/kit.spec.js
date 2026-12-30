'use strict';
// The shared parts in kit.js, beta.js and the feedback form, which stays off until an address is set.
const http = require('node:http'), { test, expect, menu } = require('./site.js');

/* Turns feedback on in this test's own copy of the app, and answers it from a small server on this computer.
   A real server is needed: in WebKit, Playwright can't answer requests for a page that has a service worker. */
async function withInbox(site, answer) {
  const got = [], server = http.createServer((request, response) => {
    let body = ''; request.on('data', part => { body += part; });
    request.on('end', () => {
      got.push(JSON.parse(body)); const reply = answer?.(got.length); if (reply === 'offline') { request.socket.destroy(); return; }
      response.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', Connection: 'close' }); response.end(JSON.stringify(reply ?? { ok: true }));
    });
  });
  await new Promise(done => server.listen(0, 'localhost', done)); servers.push(server); const inbox = `http://localhost:${server.address().port}`;
  site.allow(inbox); site.edit('version.js', /inbox: '[^']*'/, `inbox: '${inbox}/exec'`); site.edit('index.html', /connect-src 'self'[^;]*/, `connect-src 'self' ${inbox}`); return got;
}
const servers = []; test.afterEach(() => { for (const s of servers.splice(0)) { s.closeAllConnections(); s.close(); } });

test('feedback sends only what the form says', async ({ page, site }) => {
  const got = await withInbox(site); await site.open(page); await menu(page, 'Feedback'); await expect(page.locator('#fb .seg span')).toHaveText(['Idea', 'Problem', 'Question', 'Comment']);
  await page.getByRole('button', { name: 'Send', exact: true }).click(); await expect(page.locator('#fb .err')).toHaveText('Tap a star or write a comment.'); expect(got).toEqual([]);
  await page.getByRole('radio', { name: '4 stars: Good' }).check(); await page.getByRole('radio', { name: 'Comment', exact: true }).check(); await page.getByRole('textbox', { name: 'Comment' }).fill('I like it'); await page.getByRole('button', { name: 'Send', exact: true }).click(); await expect(page.locator('dialog.working')).toContainText('Sent. Thank you!');
  expect(got).toHaveLength(1); expect(Object.keys(got[0]).sort()).toEqual(['admin', 'app', 'comment', 'id', 'kind', 'phone', 'stars', 'version']); expect(got[0]).toMatchObject({ app: site.app.id, version: site.app.version, stars: 4, kind: 'Comment', comment: 'I like it\n\n[Screen: My list]', admin: false }); expect(got[0].phone).not.toBe(got[0].id);
});

test('the screen name is left out when the box is unticked', async ({ page, site }) => {
  const got = await withInbox(site); await site.open(page); await menu(page, 'Feedback'); await page.getByRole('textbox', { name: 'Comment' }).fill('Short'); await page.getByRole('checkbox', { name: /Include where I was/ }).uncheck(); await page.getByRole('button', { name: 'Send', exact: true }).click(); await expect.poll(() => got.length).toBe(1); expect(got[0].comment).toBe('Short');
});

test('feedback waits when there is no signal, and is sent once later', async ({ page, site, errors }) => {
  // Firefox tries again by itself when a connection drops, so the pretend signal stays off until it is turned on.
  let signal = false; const received = [], tried = await withInbox(site, () => (signal ? { ok: true } : 'offline'));
  await site.open(page); await menu(page, 'Feedback'); await page.getByRole('textbox', { name: 'Comment' }).fill('Later'); await page.getByRole('button', { name: 'Send', exact: true }).click(); await expect(page.locator('dialog.working')).toContainText('It will be sent later');
  const box = () => page.evaluate(id => JSON.parse(localStorage.getItem(`${id}.outbox`)), site.app.id); const [waiting] = await box(); expect(waiting.comment).toContain('Later'); expect(new Set(tried.map(m => m.id))).toEqual(new Set([waiting.id]));
  const before = tried.length; signal = true; await page.reload(); await expect.poll(box).toEqual([]); received.push(...tried.slice(before)); expect(received).toEqual([waiting]);
  await page.reload(); await page.locator('#main').waitFor(); await page.waitForTimeout(300); expect(tried).toHaveLength(before + 1); errors.length = 0;
});

test('versions are compared as numbers, and unsafe words are made safe', async ({ page, site }) => {
  await site.open(page); expect(await page.evaluate(() => [Kit.newer('1.10.0', '1.9.0'), Kit.newer('1.0.0', '1.0.0'), Kit.newer('2.0.0', '10.0.0'), Kit.esc('<a href="x">\'&'), Kit.esc(null)])).toEqual([true, false, false, '&lt;a href=&quot;x&quot;&gt;&#39;&amp;', '']); expect(await page.evaluate(() => typeof Kit.VERSION)).toBe('string');
});

test('closing one sheet to open another runs only the right follow-up', async ({ page, site }) => {
  await site.open(page); await page.evaluate(() => { self.ran = []; Kit.open('One', ''); Kit.whenClosed(() => self.ran.push('one')); Kit.close(); Kit.open('Two', ''); Kit.whenClosed(() => self.ran.push('two')); }); await page.waitForTimeout(200); expect(await page.evaluate(() => self.ran)).toEqual([]); await page.keyboard.press('Escape'); await expect.poll(() => page.evaluate(() => self.ran)).toEqual(['two']);
});

test('the QR code is drawn for this app’s own address', async ({ page, site }) => {
  test.skip(!site.app.share, 'This app isn’t shared.');
  await site.open(page); await menu(page, 'Share'); await expect(page.getByRole('img', { name: /QR code/ })).toBeVisible(); expect(await page.evaluate(() => { const count = u => (Kit.qr(u).match(/M\d/g) || []).length; return count(APP.url) > 200 && Kit.qr(APP.url) !== Kit.qr(APP.url + '?'); })).toBe(true);
});

test('an app without qrcode.js can still be shared', async ({ page, site }) => { await site.open(page); await page.evaluate(() => { self.qrcode = undefined; Kit.ACTIONS.share(); }); await expect(page.getByRole('button', { name: 'Send the link' })).toBeVisible(); });

test('read aloud uses only a voice that is on the device', async ({ page, site }) => {
  await page.addInitScript(() => { const all = [{ name: 'Far', lang: 'en-US', localService: false, default: true }, { name: 'Here', lang: 'en-US', localService: true, default: false }], said = []; self.said = said; self.all = all;
    const fake = { getVoices: () => self.all, speak: u => { said.push([u.voice.name, u.text]); setTimeout(() => u.onend?.()); }, cancel() {}, addEventListener() {} }; Object.defineProperty(self, 'speechSynthesis', { get: () => fake }); self.SpeechSynthesisUtterance = function Words(text) { this.text = text; }; });
  await site.open(page); await menu(page, 'Privacy'); await page.getByRole('button', { name: 'Read this aloud' }).click(); await expect.poll(() => page.evaluate(() => self.said.length)).toBeGreaterThan(3); expect(await page.evaluate(() => [...new Set(self.said.map(s => s[0]))])).toEqual(['Here']);
  await page.addInitScript(() => { self.all = self.all.slice(0, 1); }); await page.reload(); await expect(page.locator('#main')).toBeVisible(); await expect(page.getByRole('button', { name: 'Read this screen aloud' })).toBeHidden();
});

test('tester marks are kept, and an issue stays on the device while feedback is off', async ({ page, site }) => {
  test.skip(!site.app.testing || !!site.app.inbox, 'This app isn’t in testing, or has feedback turned on.');
  await site.open(page); await menu(page, 'Tester checklist'); const first = page.locator('#ksheet .chk').first(); await first.getByRole('button', { name: /^Looks good/ }).click(); await expect(first).toHaveClass(/is-good/); const second = page.locator('#ksheet .chk').nth(1); await second.getByRole('button', { name: /^Issue/ }).click();
  await page.getByRole('button', { name: 'Save the issue' }).click(); await expect(page.locator('#bi .err')).toContainText('Write a few words'); await page.getByLabel('What happened?').fill('It <b>vanished</b>'); await page.getByRole('button', { name: 'Save the issue' }).click(); await expect(second).toContainText('You reported: It <b>vanished</b>');
  await page.reload(); await menu(page, 'Tester checklist'); await expect(first).toHaveClass(/is-good/); await expect(second).toHaveClass(/is-issue/); await second.getByRole('button', { name: /^Works now/ }).click(); await expect(second).toHaveClass(/is-good/);
});

test('a reported issue is sent once feedback is on', async ({ page, site }) => {
  test.skip(!site.app.testing, 'This app isn’t in testing.');
  const got = await withInbox(site); await site.open(page); await menu(page, 'Tester checklist'); await page.locator('#ksheet .chk').first().getByRole('button', { name: /^Issue/ }).click(); await page.getByLabel('What happened?').fill('Nothing happened'); await page.getByRole('button', { name: 'Send the issue' }).click(); await expect.poll(() => got.length).toBe(1); expect(got[0].kind).toBe('Problem'); expect(got[0].comment).toMatch(/^Test for version [\d.]+: .*\nWhat happened: Nothing happened$/s);
});

test('the app works without the optional parts', async ({ page, site }) => {
  for (const name of ['checks', 'beta', 'theme', 'qrcode']) site.edit('index.html', `<script src="${name}.js"></script>\n`, ''); await site.open(page); await expect(page.locator('#items')).toBeAttached(); await page.getByRole('button', { name: 'Menu', exact: true }).click(); await expect(page.locator('#ksheet .line').first()).toHaveText('Colors and text size'); await expect(page.locator('#ksheet')).not.toContainText('Tester');
});
