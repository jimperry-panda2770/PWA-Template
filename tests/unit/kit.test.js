'use strict';
// The shared kit has to be the same in every app. These tests change a copy, and expect to be caught.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { ROOT } = require('./helpers.js'), { checkKit, seal, FILES } = require('../../scripts/check-kit.js');

const LIST = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/kit-versions.json'), 'utf8')), VERSION = /const VERSION = '([\d.]+)'/.exec(fs.readFileSync(path.join(ROOT, 'kit.js'), 'utf8'))[1];
function app(t) { const to = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-')); t.after(() => fs.rmSync(to, { recursive: true, force: true })); fs.mkdirSync(path.join(to, 'scripts')); for (const f of FILES) fs.copyFileSync(path.join(ROOT, f), path.join(to, f)); fs.copyFileSync(path.join(ROOT, 'scripts/kit-versions.json'), path.join(to, 'scripts/kit-versions.json')); return to; }
const problems = (root, more = {}) => checkKit(root, { list: LIST, ...more }).problems.join('\n');

test('this copy of the kit is the shared one', () => assert.equal(problems(ROOT), ''));
for (const name of FILES) test(`a change to ${name} is caught`, t => { const root = app(t); fs.appendFileSync(path.join(root, name), '\n'); assert.match(problems(root), new RegExp(`${name.replace('.', '\\.')} is the shared one`)); });
test('line endings changed by Windows are not a change', t => { const root = app(t), file = path.join(root, 'kit.js'); fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\n/g, '\r\n')); assert.equal(problems(root), ''); });
test('saves.js and beta.js can be left out, but the other parts go together', t => { const root = app(t); for (const f of ['saves.js', 'beta.js']) fs.rmSync(path.join(root, f)); assert.equal(problems(root), ''); fs.rmSync(path.join(root, 'kit.css')); assert.match(problems(root), /kit\.css is missing/); });
test('an app without the kit is fine, and an older kit is named', t => { const root = app(t); fs.writeFileSync(path.join(root, 'kit.js'), '// An older kit'); assert.match(problems(root), /older kit/); fs.rmSync(path.join(root, 'kit.js')); assert.equal(problems(root), ''); });
test('a version made up inside an app is caught', t => { const root = app(t), file = path.join(root, 'kit.js'); fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(`VERSION = '${VERSION}'`, "VERSION = '99.0.0'")); assert.match(problems(root), /a version the template made/); });
test('changing the list inside an app is caught by asking the template', t => { const root = app(t), list = structuredClone(LIST); list[VERSION]['kit.js'] = 'made up'; assert.match(checkKit(root, { list, official: LIST }).problems.join('\n'), /list of kit versions is the real one/); assert.match(problems(root, { official: {} }), /on GitHub has kit/); });
test('a newer kit is mentioned, without failing', t => { const { passed, problems: bad } = checkKit(app(t), { list: LIST, official: { ...LIST, '99.0.0': {} } }); assert.deepEqual(bad, []); assert.match(passed.join('\n'), /newer kit is ready: 99\.0\.0/); });
test('a released version can’t be changed later', t => { const before = structuredClone(LIST); before[VERSION]['kit.js'] = 'as released'; assert.match(problems(app(t), { before }), /was not changed/); });
test('only the template can record a kit version', t => { const root = app(t); assert.throws(() => seal(root, { repo: 'fun-roulette' }), /Only PWA-Template/); assert.equal(seal(root, { repo: 'PWA-Template' }), VERSION); });
