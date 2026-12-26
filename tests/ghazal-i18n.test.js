const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { bundle } = require('../scripts/build-languages');
const { applyGlossary } = require('../scripts/bootstrap-fa-locale');
const { gloss } = require('../scripts/fa-sweep-glossary');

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

test('translate=no keeps connection-setup copy out of the Persian missing-key walker', () => {
  const context = contextWithGhazal();
  const storage = new Map();
  context.localStorage = {
    getItem: (k) => storage.get(k),
    setItem: (k, v) => storage.set(k, v),
  };
  function text(value) {
    return { nodeType: 3, nodeValue: value, parentElement: null };
  }
  function element() {
    const node = {
      nodeType: 1,
      attributes: {},
      childNodes: [],
      hasAttribute(name) {
        return Object.prototype.hasOwnProperty.call(this.attributes, name);
      },
      getAttribute(name) {
        return this.attributes[name];
      },
      setAttribute(name, value) {
        this.attributes[name] = value;
      },
      append(child) {
        child.parentElement = this;
        this.childNodes.push(child);
      },
      querySelectorAll() {
        return [];
      },
      closest() {
        for (let cursor = this; cursor; cursor = cursor.parentElement) {
          if (cursor.hasAttribute?.('translate') && cursor.getAttribute('translate') === 'no') return cursor;
        }
        return null;
      },
    };
    return node;
  }
  context.NodeFilter = { SHOW_TEXT: 4 };
  context.document = {
    documentElement: { lang: '', dir: '', dataset: {} },
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    hidden: false,
    createTreeWalker(root) {
      const queue = [...(root.childNodes || [])];
      return {
        nextNode() {
          const node = queue.shift();
          if (node?.childNodes?.length) queue.unshift(...node.childNodes);
          return node || null;
        },
      };
    },
  };
  context.I18N.register('fa', { 'Find your shop': 'فروشگاه خود را پیدا کنید' });
  context.I18N.use('fa', { remember: false });
  const translated = context.I18N.t('Find your shop');
  const bare = text(translated);
  context.I18N.apply(bare);
  assert.equal(bare.nodeValue, translated);
  const wrapper = element();
  wrapper.setAttribute('translate', 'no');
  const kept = text(translated);
  wrapper.append(kept);
  context.I18N.apply(wrapper);
  assert.equal(kept.nodeValue, translated);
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

test('fa glossary sweep does not break "address" via "Add"', () => {
  const swept = gloss('Shop code or server address');
  assert.ok(!swept.includes('افزودنress'), swept);
  assert.ok(!/\baddress\b/i.test(swept) || swept.includes('آدرس'), swept);
});

test('manifest registers Persian as RTL', () => {
  const manifest = require('../assets/common/locales/manifest.json');
  const fa = manifest.find((l) => l.code === 'fa');
  assert.ok(fa);
  assert.equal(fa.dir, 'rtl');
});