const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { bundle } = require('../scripts/build-languages');
const { applyGlossary } = require('../scripts/bootstrap-fa-locale');

const root = path.join(__dirname, '..');

function contextWithGhazal() {
  const context = vm.createContext({});
  context.window = context;
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/common/app-identity.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/common/i18n.js'), 'utf8'), context);
  vm.runInContext(bundle(), context);
  return context;
}

test('Ghazal defaults to Persian fa-IR without English fallback', () => {
  const context = contextWithGhazal();
  const storage = new Map();
  context.localStorage = {
    getItem: (k) => storage.get(k),
    setItem: (k, v) => storage.set(k, v),
  };
  context.document = {
    documentElement: { lang: '', dir: '', dataset: {} },
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    hidden: false,
  };
  context.I18N.register('fa', { 'Known line': 'خط شناخته‌شده' });
  context.I18N.use('fa', { remember: false });
  assert.equal(context.I18N.language(), 'fa');
  assert.equal(context.I18N.localeTag('fa'), 'fa-IR');
  assert.equal(context.I18N.t('Known line'), 'خط شناخته‌شده');
  assert.equal(context.I18N.t('Completely unknown sentence'), '…');
  assert.ok(context.I18N.missingKeys().includes('Completely unknown sentence'));
});

test('Persian-only mode exposes a single language in the picker list', () => {
  const context = contextWithGhazal();
  assert.equal(context.GHAZAL_APP.PERSIAN_ONLY, true);
  assert.equal(context.I18N.languages().length, 1);
  assert.equal(context.I18N.languages()[0].code, 'fa');
});

test('fa catalog preserves interpolation and uses Persian letters', () => {
  const fa = require('../assets/common/locales/fa.json');
  const en = require('../assets/common/locales/en.json');
  assert.deepEqual(Object.keys(fa).sort(), Object.keys(en).sort());
  assert.notEqual(fa['Send to kitchen'], 'Send to kitchen');
  assert.notEqual(fa.Add, 'Add');
  assert.equal(applyGlossary('Arabic\u064Aeh'), 'Arabic\u06CCeh');
  assert.ok(!/\u064A|\u0643/.test(fa['Send to kitchen'] || ''), 'Persian ی/ک');
  assert.match(fa[', trying again in {0}s'] || '', /\{0\}/);
});

test('manifest registers Persian as RTL', () => {
  const manifest = require('../assets/common/locales/manifest.json');
  const fa = manifest.find((l) => l.code === 'fa');
  assert.ok(fa);
  assert.equal(fa.dir, 'rtl');
});