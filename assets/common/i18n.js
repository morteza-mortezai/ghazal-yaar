/* Offline interface translations. Shop content is excluded with translate="no". */
(function (root) {
  'use strict';
  const packs = {}, patterns = {}, originals = new WeakMap(), attributes = new WeakMap();
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const SKIP = 'script,style,noscript,textarea,[translate="no"],[data-i18n-ignore],[contenteditable="true"]';
  const ghazal = () => root.GHAZAL_APP;
  const persianOnly = () => !!ghazal()?.PERSIAN_ONLY;
  const defaultLanguage = () =>
    persianOnly() ? ghazal().DEFAULT_LOCALE || 'fa' : 'en';
  const localeTag = code =>
    code === 'fa' ? ghazal()?.LOCALE_BCP47 || 'fa-IR' : code;
  const missingKeys = new Set();
  let current = 'en', watching = false, wording = null, wordingScope = '';
  const wordingKeys = { Takeaway: 'lang_takeaway', 'Take away': 'lang_take_away', 'Take Away': 'lang_take_away_2', Product: 'lang_product', Products: 'lang_products', 'Add product': 'lang_add_product' };
  function profileScope() { try { return [root.POSNIC?.server?.baseUrl || '', root.POSNIC?.session?.shopKey || '', localStorage.getItem('branch_id') || '', current].join('|'); } catch { return ''; } }
  function profileWord(source) {
    if (wordingScope !== profileScope() || wording?.locale !== current) return null;
    const key = wordingKeys[source];
    if (key && Object.prototype.hasOwnProperty.call(wording.values, key)) return wording.values[key];
    return Object.prototype.hasOwnProperty.call(wording.sourceValues || {}, source) ? wording.sourceValues[source] : null;
  }
  function showWordingStatus() {
    const name = document.getElementById?.('me-wording-profile'), status = document.getElementById?.('me-wording-status');
    const active = root.POSNIC?.session?.active && wordingScope === profileScope() && wording?.locale === current ? wording : null;
    if (name) name.textContent = active?.profileName || t(active?.profileId ? 'Custom wording' : 'Standard wording');
    if (status) status.textContent = t(active?.profileId ? 'Managed by your shop. Saved wording works offline.' : 'Uses the standard app language.');
  }
  async function refreshWording() {
    if (!root.POSNIC?.session?.active || !root.POSNIC?.api) { wording = null; showWordingStatus(); return; }
    const scope = profileScope(), branch = localStorage.getItem('branch_id');
    if (!branch) { wording = null; showWordingStatus(); return; }
    const textMap = value => value && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every(text => typeof text === 'string');
    const valid = bundle => bundle?.schemaVersion === 1 && bundle.locale === current && String(bundle.branchId) === branch && textMap(bundle.values) && (bundle.sourceValues === undefined || textMap(bundle.sourceValues));
    if (wordingScope !== scope) {
      wordingScope = scope; wording = null;
      try { const cached = JSON.parse(localStorage.getItem('posnic.wording.v1:' + scope)); if (valid(cached)) wording = cached; } catch {}
      apply(document.documentElement);
      showWordingStatus();
    }
    try {
      const result = await root.POSNIC.api.get('/settings/wording/bundle?locale=' + encodeURIComponent(current), { headers: { 'X-Branch-Id': branch }, timeout: 4000 });
      if (scope !== profileScope() || !valid(result.data)) return;
      wording = result.data;
      try { localStorage.setItem('posnic.wording.v1:' + scope, JSON.stringify(wording)); } catch {}
      apply(document.documentElement);
      showWordingStatus();
    } catch { /* Optional wording never prevents local ordering on an old/offline till. */ }
  }
  const normalize = value => String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function register(code, words) {
    packs[code] = Object.assign(packs[code] || {}, words);
    patterns[code] = Object.keys(packs[code]).filter(key => /\{\d+\}/.test(key))
      .filter(key => key.replace(/\{\d+\}/g, '').replace(/[^a-z]/gi, '').length >= 2)
      .sort((a, b) => b.replace(/\{\d+\}/g, '').length - a.replace(/\{\d+\}/g, '').length)
      .map(key => {
        const ids = [];
        const chunks = key.split(/(\{\d+\})/g).map(part => {
          if (/^\{\d+\}$/.test(part)) { ids.push(part); return '(.*?)'; }
          return escape(part);
        });
        return { key, ids, re: new RegExp('^' + chunks.join('') + '$') };
      });
  }
  function t(sentence, fallback) {
    const source = normalize(sentence);
    const custom = profileWord(source);
    if (typeof custom === 'string') return custom;
    if (current === 'en') return fallback == null ? String(sentence ?? '') : fallback;
    const words = packs[current] || {};
    if (words[source]) return words[source];
    for (const entry of patterns[current] || []) {
      // Generic table/name placeholders must not swallow another status on a
      // combined line. Translate those segments separately below instead.
      if (source.includes(' · ') && !entry.key.split(' · ').slice(1).some(part => /[a-z]{2}/i.test(part))) continue;
      const match = source.match(entry.re);
      if (!match) continue;
      const values = Object.fromEntries(entry.ids.map((id, i) => [id, match[i + 1]]));
      return words[entry.key].replace(/\{\d+\}/g, id => values[id] ?? id);
    }
    if (source.includes(' · ')) return source.split(' · ').map(part => t(part)).join(' · ');
    const counted = source.match(/^(\d+(?:\.\d+)?)\s+(.+)$/);
    if (counted && words[counted[2]]) return counted[1] + ' ' + words[counted[2]];
    if (persianOnly() && current === 'fa') {
      missingKeys.add(source);
      if (fallback != null) return fallback;
      return '…';
    }
    return fallback == null ? String(sentence ?? '') : fallback;
  }
  function format(sentence, values) {
    return t(sentence).replace(/\{(\d+)\}/g, (all, index) => values[index] == null ? all : String(values[index]));
  }
  function skipped(node) {
    return !!(node.nodeType === 1 ? node : node.parentElement)?.closest?.(SKIP);
  }
  /** True when the string is an English catalog key for the active locale (not rendered output). */
  function isCatalogKey(source) {
    const text = normalize(source);
    if (!text) return false;
    const words = packs[current] || {};
    if (Object.prototype.hasOwnProperty.call(words, text)) return true;
    for (const entry of patterns[current] || []) {
      if (entry.re.test(text)) return true;
    }
    if (text.includes(' · ')) return text.split(' · ').every(part => isCatalogKey(part));
    const counted = text.match(/^(\d+(?:\.\d+)?)\s+(.+)$/);
    if (counted) return isCatalogKey(counted[2]);
    return false;
  }
  function renderFromKey(source, key, result) {
    return result === key ? source : source.replace(source.trim(), result);
  }
  function translateText(node) {
    if (skipped(node)) return;
    let saved = originals.get(node);
    const live = node.nodeValue;
    if (saved?.foreign) {
      if (live === saved.rendered || live === saved.source) return;
      saved = null;
    }
    if (saved?.key && live === saved.rendered) {
      const result = t(saved.key);
      const rendered = renderFromKey(saved.source, saved.key, result);
      if (rendered !== saved.rendered) {
        saved.rendered = rendered;
        node.nodeValue = rendered;
      }
      originals.set(node, saved);
      return;
    }
    if (!saved || live !== saved.rendered) {
      const text = normalize(live);
      if (!isCatalogKey(text)) {
        originals.set(node, { source: live, rendered: live, foreign: true });
        return;
      }
      saved = { source: live, key: text };
    }
    const result = t(saved.key);
    saved.rendered = renderFromKey(saved.source, saved.key, result);
    originals.set(node, saved);
    if (node.nodeValue !== saved.rendered) node.nodeValue = saved.rendered;
  }
  function translateAttributeValue(element, name) {
    const value = element.getAttribute(name);
    const saved = attributes.get(element) || {};
    let entry = saved[name];
    if (entry?.foreign) {
      if (value === entry.rendered || value === entry.source) return;
      entry = null;
    }
    if (entry?.key && value === entry.rendered) {
      entry = { ...entry, rendered: t(entry.key) };
      saved[name] = entry;
      attributes.set(element, saved);
      if (value !== entry.rendered) element.setAttribute(name, entry.rendered);
      return;
    }
    const text = normalize(value);
    if (!isCatalogKey(text)) {
      entry = { source: value, rendered: value, foreign: true };
      saved[name] = entry;
      attributes.set(element, saved);
      return;
    }
    entry = { source: value, key: text, rendered: t(text) };
    saved[name] = entry;
    attributes.set(element, saved);
    if (value !== entry.rendered) element.setAttribute(name, entry.rendered);
  }
  function translateAttributes(element) {
    if (!element.hasAttribute || skipped(element)) return;
    for (const name of ATTRS) {
      if (!element.hasAttribute(name)) continue;
      translateAttributeValue(element, name);
    }
  }
  function apply(node) {
    if (!node || skipped(node)) return;
    if (node.nodeType === 3) { translateText(node); return; }
    if (node.nodeType !== 1) return;
    translateAttributes(node);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    let text;
    while ((text = walker.nextNode())) translateText(text);
    node.querySelectorAll(ATTRS.map(name => '[' + name + ']').join(',')).forEach(translateAttributes);
  }
  function languages() {
    const list = root.CAPTAIN_LANGUAGES || [{code:'en',name:'English'}, {code:'ta',name:'தமிழ்'}];
    if (!persianOnly()) return list;
    return list.filter(language => language.code === defaultLanguage());
  }
  function syncPersianOnlyUi() {
    if (!persianOnly() || typeof document === 'undefined') return;
    document.documentElement.dataset.ghazalPersianOnly = 'true';
    document.querySelectorAll?.('[data-language-picker],#app-language,#setup-language').forEach(node => {
      node.hidden = true;
      node.setAttribute('aria-hidden', 'true');
    });
    document.querySelectorAll?.('a[href="#language"]').forEach(node => {
      const row = node.closest('.me-row') || node;
      row.hidden = true;
    });
    const languageSection = document.querySelector?.('[data-me-page="language"]');
    if (languageSection) languageSection.hidden = true;
  }
  function populate(select) {
    if (!select || select.dataset.languagesReady) return;
    select.dataset.languagesReady = 'true';
    select.setAttribute('translate', 'no');
    select.replaceChildren(...languages().map(language => {
      const option = document.createElement('option');
      option.value = language.code;
      option.textContent = language.name;
      option.lang = language.code;
      option.dir = language.dir || 'ltr';
      return option;
    }));
    select.value = current;
  }
  function use(code, options) {
    const fallbackCode = defaultLanguage();
    current =
      code === 'en' || packs[code]
        ? code
        : packs[fallbackCode]
          ? fallbackCode
          : 'en';
    if (persianOnly() && current === 'en' && packs[fallbackCode]) current = fallbackCode;
    if (!options || options.remember !== false) {
      try { localStorage.setItem('posnic.language', current); } catch {}
    }
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = localeTag(current);
      document.documentElement.dir = languages().find(language => language.code === current)?.dir || (current === 'fa' ? 'rtl' : 'ltr');
      syncPersianOnlyUi();
      apply(document.documentElement);
      document.querySelectorAll('[data-language-picker],#app-language,#me-language').forEach(select => {
        populate(select); select.value = current;
      });
      globalThis.dispatchEvent?.(new CustomEvent('posnic:language-changed', {detail: current}));
      refreshWording();
    }
    return current;
  }
  function start() {
    if (root.POSNIC_LANG_TA) { register('ta', root.POSNIC_LANG_TA); delete root.POSNIC_LANG_TA; }
    let language = defaultLanguage();
    try {
      const saved = localStorage.getItem('posnic.language');
      if (saved && (saved === 'en' || packs[saved])) language = saved;
      if (persianOnly()) language = defaultLanguage();
    } catch {}
    use(language, {remember:false});
    document.querySelectorAll('[data-language-picker]').forEach(select => {
      populate(select);
      select.addEventListener('change', () => use(select.value));
    });
    if (watching || typeof MutationObserver !== 'function') return;
    watching = true;
    new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) apply(node);
        if (record.type === 'characterData') apply(record.target);
        if (record.type === 'attributes') translateAttributes(record.target);
      }
    }).observe(document.documentElement, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
    for (const name of ['alert', 'confirm', 'prompt']) {
      if (typeof root[name] !== 'function') continue;
      const original = root[name].bind(root);
      root[name] = (message, ...args) => original(t(message), ...args);
    }
  }
  root.I18N = {
    register,
    t,
    format,
    use,
    start,
    apply,
    populate,
    languages,
    refreshWording,
    known: () => ['en', ...Object.keys(packs).filter(code => code !== 'en')],
    language: () => current,
    missingKeys: () => [...missingKeys],
    defaultLanguage,
    localeTag,
  };
  if (typeof document !== 'undefined') {
    root.addEventListener('online', refreshWording);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshWording(); });
    root.setInterval(() => { if (!document.hidden) refreshWording(); }, 60000);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})(typeof window !== 'undefined' ? window : globalThis);
