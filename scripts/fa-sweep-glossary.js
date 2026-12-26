#!/usr/bin/env node
/** Replace weak fa.json values using glossary sweep + optional overrides file. */
const fs = require('node:fs');
const path = require('node:path');
const { applyGlossary } = require('./bootstrap-fa-locale');
const { leaksEnglish } = require('./fa-refresh-leaks');
const terminology = require('./fa-terminology.json');

const dir = path.join(__dirname, '../assets/common/locales');
const en = require(path.join(dir, 'en.json'));
const fa = require(path.join(dir, 'fa.json'));
const ignore = new Set(require('./translation-source-exclusions.json'));
const overridesPath = path.join(__dirname, 'fa-overrides.json');
const overrides = fs.existsSync(overridesPath)
  ? JSON.parse(fs.readFileSync(overridesPath, 'utf8'))
  : {};

const wordMap = require('./fa-word-map.json');

function replacementPattern(from) {
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Word-boundary for ASCII tokens so "Add" does not match inside "address".
  if (/^[A-Za-z][A-Za-z'-]*$/.test(from)) {
    return new RegExp(`\\b${escaped}\\b`, 'gi');
  }
  return new RegExp(escaped, 'gi');
}

function isCorrupted(value) {
  return /افزودنress|جفت‌سازیing|المتجر/.test(String(value || ''));
}

function gloss(text) {
  let out = applyGlossary(String(text));
  const pairs = Object.entries({ ...terminology, ...wordMap }).sort(
    (a, b) => b[0].length - a[0].length,
  );
  for (const [from, to] of pairs) {
    if (!from || !to) continue;
    out = out.replace(replacementPattern(from), to);
  }
  return out.replace(/\u064A/g, '\u06CC').replace(/\u0643/g, '\u06A9');
}

function main() {
  let fixed = 0;
  for (const key of Object.keys(en)) {
    if (ignore.has(key)) continue;
    if (overrides[key] && fa[key] !== overrides[key]) {
      fa[key] = overrides[key];
      fixed++;
      continue;
    }
    const cur = fa[key];
    if (!leaksEnglish(cur) && cur !== key && !isCorrupted(cur)) continue;
    const swept = gloss(key);
    if (swept !== key && !leaksEnglish(swept)) {
      fa[key] = swept;
      fixed++;
    }
  }
  fs.writeFileSync(path.join(dir, 'fa.json'), JSON.stringify(fa, null, 2) + '\n');
  const remaining = Object.keys(en).filter(
    (k) => !ignore.has(k) && leaksEnglish(fa[k]),
  ).length;
  console.log(`Glossary sweep fixed ${fixed}; ${remaining} still weak (brands/tech tokens allowed).`);
}

if (require.main === module) main();

module.exports = { gloss, replacementPattern, isCorrupted };