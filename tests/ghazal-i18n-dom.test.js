const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { bundle } = require('../scripts/build-languages');

const root = path.join(__dirname, '..');

function createDomHarness(context) {
  function text(value) {
    return { nodeType: 3, nodeValue: value, parentElement: null };
  }
  function element(tag = 'div') {
    const node = {
      nodeType: 1,
      tagName: tag.toUpperCase(),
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
          if (cursor.hasAttribute?.('data-i18n-ignore')) return cursor;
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
    createTreeWalker(rootNode) {
      const queue = [...(rootNode.childNodes || [])];
      return {
        nextNode() {
          const node = queue.shift();
          if (node?.childNodes?.length) queue.unshift(...node.childNodes);
          return node || null;
        },
      };
    },
  };
  return { text, element };
}

function contextWithGhazal(extraRegisters) {
  const context = vm.createContext({});
  context.window = context;
  const storage = new Map();
  context.localStorage = {
    getItem: (k) => storage.get(k),
    setItem: (k, v) => storage.set(k, v),
  };
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/common/app-identity.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/common/i18n.js'), 'utf8'), context);
  vm.runInContext(bundle(), context);
  if (extraRegisters) extraRegisters(context);
  context.I18N.use('fa', { remember: false });
  return context;
}

test('Persian-only DOM walker preserves pre-translated Persian output', () => {
  const context = contextWithGhazal((ctx) => {
    ctx.I18N.register('fa', { 'Find your shop': 'فروشگاه خود را پیدا کنید' });
  });
  const { text } = createDomHarness(context);
  const translated = context.I18N.t('Find your shop');
  const node = text(translated);
  context.I18N.apply(node);
  assert.equal(node.nodeValue, translated);
  context.I18N.apply(node);
  assert.equal(node.nodeValue, translated);
});

test('Persian-only DOM walker preserves step numbers', () => {
  const context = contextWithGhazal();
  const { text, element } = createDomHarness(context);
  const root = element();
  for (const digit of ['1', '2', '3']) {
    root.append(text(digit));
  }
  context.I18N.apply(root);
  assert.deepEqual(
    root.childNodes.map((node) => node.nodeValue),
    ['1', '2', '3'],
  );
});

test('Persian-only DOM walker preserves Persian strings with embedded numbers', () => {
  const context = contextWithGhazal();
  const { text } = createDomHarness(context);
  const line = 'میز ۳ از ۵ آماده است';
  const node = text(line);
  context.I18N.apply(node);
  assert.equal(node.nodeValue, line);
});

test('Persian-only DOM walker translates dynamic English catalog keys', () => {
  const context = contextWithGhazal((ctx) => {
    ctx.I18N.register('fa', { Add: 'افزودن' });
  });
  const { text } = createDomHarness(context);
  const node = text('Add');
  context.I18N.apply(node);
  assert.equal(node.nodeValue, 'افزودن');
});

test('translate=no still skips pre-translated subtrees', () => {
  const context = contextWithGhazal((ctx) => {
    ctx.I18N.register('fa', { 'Find your shop': 'فروشگاه خود را پیدا کنید' });
  });
  const { text, element } = createDomHarness(context);
  const wrapper = element();
  wrapper.setAttribute('translate', 'no');
  const kept = text(context.I18N.t('Find your shop'));
  wrapper.append(kept);
  context.I18N.apply(wrapper);
  assert.equal(kept.nodeValue, 'فروشگاه خود را پیدا کنید');
});

test('repeated apply after translation does not loop or erase content', () => {
  const context = contextWithGhazal((ctx) => {
    ctx.I18N.register('fa', { Save: 'ذخیره' });
  });
  const { text } = createDomHarness(context);
  const node = text('Save');
  for (let i = 0; i < 5; i++) context.I18N.apply(node);
  assert.equal(node.nodeValue, 'ذخیره');
});

test('characterData re-entry keeps stable catalog translations', () => {
  const context = contextWithGhazal((ctx) => {
    ctx.I18N.register('fa', { Retry: 'تلاش دوباره' });
  });
  const { text } = createDomHarness(context);
  const node = text('Retry');
  context.I18N.apply(node);
  assert.equal(node.nodeValue, 'تلاش دوباره');
  context.I18N.apply(node);
  assert.equal(node.nodeValue, 'تلاش دوباره');
});

test('multilingual mode still translates catalog keys when Persian-only is off', () => {
  const context = vm.createContext({});
  context.window = context;
  context.localStorage = { getItem: () => null, setItem: () => {} };
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/common/i18n.js'), 'utf8'), context);
  context.I18N.register('ta', { Add: 'சேர்' });
  const { text } = createDomHarness(context);
  context.I18N.use('ta', { remember: false });
  const node = text('Add');
  context.I18N.apply(node);
  assert.equal(node.nodeValue, 'சேர்');
  const persian = text('فقط متن');
  context.I18N.apply(persian);
  assert.equal(persian.nodeValue, 'فقط متن');
});