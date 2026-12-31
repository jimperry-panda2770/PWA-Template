'use strict';
/* For a page that isn't an app, such as the app list. Copy it to scripts/check-page.js, and checks.yml to .github/workflows.
   Run with: node scripts/check-page.js
   Every file the page opens is here, scripts open without mistakes, nothing runs from another site, and no secrets are in it. */
const fs = require('node:fs'), path = require('node:path'), { spawnSync } = require('node:child_process');
const SKIP = new Set(['.git', 'node_modules']);
const SECRETS = [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})/, /\bAIza[0-9A-Za-z_-]{35}\b/, /\bsk-[A-Za-z0-9_-]{20,}/, /\bAKIA[0-9A-Z]{16}\b/];
const files = (root, folder = '') => fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap(e => (SKIP.has(e.name) ? [] : e.isDirectory() ? files(root, path.join(folder, e.name)) : [path.join(folder, e.name)]));

function checkPage(root) {
  const found = [], all = files(root), pages = all.filter(f => f.endsWith('.html')), read = f => fs.readFileSync(path.join(root, f), 'utf8');
  if (!pages.includes('index.html')) found.push('There is no index.html.');
  for (const page of pages) {
    const html = read(page), policy = /http-equiv="Content-Security-Policy"\s+content="([^"]*)"/i.exec(html)?.[1] || '';
    if (!/script-src 'self'(;|$)/.test(policy) || /unsafe-/.test(policy)) found.push(`${page} needs a security policy that only allows its own scripts.`);
    for (const [, tag] of html.matchAll(/<script\b([^>]*)>/gi)) if (!/\ssrc="(?!https?:|\/\/)[^"]+"/i.test(tag)) found.push(`${page}: scripts have to be files in this repository.`);
    if (/\son[a-z]+\s*=\s*["']/i.test(html)) found.push(`${page}: code is written inside the page.`);
    for (const [, file] of html.matchAll(/<(?:script|link|img)\b[^>]*?\s(?:src|href)="([^"#?:]+)"/gi)) if (!file.startsWith('/') && !all.includes(path.normalize(path.join(path.dirname(page), file)))) found.push(`${page} opens ${file}, and it isn’t here.`);
  }
  for (const file of all) {
    if (/\.(js|mjs|cjs)$/.test(file) && spawnSync(process.execPath, ['--check', path.join(root, file)]).status !== 0) found.push(`${file} has a mistake in it, and won’t run.`);
    if (/\.(js|html|css|json|md|ya?ml|txt)$/.test(file) && SECRETS.some(s => s.test(read(file)))) found.push(`${file} may hold a password or key.`);
  }
  return found;
}

module.exports = { checkPage };
if (require.main === module) {
  const found = checkPage(path.join(__dirname, '..')); for (const words of found) console.error(`FAIL  ${words}`);
  if (found.length) process.exitCode = 1; else console.log('The page is ready.');
}
