const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('vm');
const { bundle } = require('../scripts/build-languages');

const root = path.join(__dirname, '..');
const appPages = [
  'index.html',
  'kot-management.html',
  'order-history.html',
  'me.html',
  'discount.html',
  'products.html',
  'cart.html',
  'thankyou.html',
  'pending.html',
  'access-denied.html',
  'help.html',
  'tables.html',
  'payment-settings.html',
  'branch-details.html',
  'kitchen-message.html',
  'my-sales.html',
  'number-card.html',
];

test('application HTML declares fa-IR RTL and loads rtl.css', () => {
  assert.ok(fs.existsSync(path.join(root, 'assets/common/rtl.css')));
  for (const page of appPages) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    assert.match(html, /lang="fa-IR"/, page);
    assert.match(html, /dir="rtl"/, page);
    assert.match(html, /assets\/common\/rtl\.css/, page);
    assert.doesNotMatch(html, /href="assets\/common\/i18n\.css"\s*<link/, `${page}: broken i18n link`);
  }
});

test('application HTML loads app-identity before i18n', () => {
  for (const page of appPages) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    if (!html.includes('assets/common/i18n.js')) continue;
    const identityAt = html.indexOf('assets/common/app-identity.js');
    const i18nAt = html.indexOf('assets/common/i18n.js');
    assert.notEqual(identityAt, -1, `${page}: missing app-identity.js`);
    assert.ok(identityAt < i18nAt, `${page}: app-identity must load before i18n.js`);
  }
});

test('GHAZAL_APP bootstraps document dir before I18N.start', () => {
  const context = vm.createContext({});
  context.window = context;
  context.document = { documentElement: { lang: '', dir: '', dataset: {} } };
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/common/app-identity.js'), 'utf8'), context);
  assert.equal(context.document.documentElement.lang, 'fa-IR');
  assert.equal(context.document.documentElement.dir, 'rtl');
  assert.equal(context.document.documentElement.dataset.ghazalPersianOnly, 'true');
});

test('I18N.use(fa) keeps html dir rtl and lang fa-IR', () => {
  const context = vm.createContext({});
  context.window = context;
  context.addEventListener = () => {};
  context.setInterval = () => 0;
  context.document = {
    documentElement: { lang: '', dir: '', dataset: {} },
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    hidden: false,
  };
  context.localStorage = { getItem: () => null, setItem: () => {} };
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/common/app-identity.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/common/i18n.js'), 'utf8'), context);
  vm.runInContext(bundle(), context);
  context.I18N.use('fa', { remember: false });
  assert.equal(context.document.documentElement.dir, 'rtl');
  assert.equal(context.document.documentElement.lang, 'fa-IR');
});