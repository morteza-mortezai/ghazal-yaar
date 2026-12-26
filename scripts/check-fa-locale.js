#!/usr/bin/env node
/**
 * Ghazal Persian catalog checks — run after check:translations.
 */
const fs = require('node:fs');
const path = require('node:path');
const en = require('../assets/common/locales/en.json');
const faPath = path.join(__dirname, '../assets/common/locales/fa.json');

if (!fs.existsSync(faPath)) {
  console.error('fa.json is missing — run scripts/bootstrap-fa-locale.js or add the catalog.');
  process.exitCode = 1;
  process.exit();
}

const fa = JSON.parse(fs.readFileSync(faPath, 'utf8'));
const errors = [];
const ARABIC_YEH = /\u064A/g;
const ARABIC_KAF = /\u0643/g;
const REQUIRED_PRIMARY = ['ADD', 'Add', 'Send to kitchen', 'Connect to shop'];

for (const key of Object.keys(en)) {
  const value = fa[key];
  if (!value || !String(value).trim()) errors.push(`fa: missing value for ${JSON.stringify(key).slice(0, 80)}`);
  if (fields(key) !== fields(value)) errors.push(`fa: placeholder mismatch for ${key}`);
  if (ARABIC_YEH.test(value) || ARABIC_KAF.test(value)) {
    errors.push(`fa: use Persian ی/ک in ${key.slice(0, 60)}`);
  }
}

for (const key of REQUIRED_PRIMARY) {
  if (!fa[key] || fa[key] === key) errors.push(`fa: primary action not translated: ${key}`);
}

function fields(s) {
  return (String(s).match(/\{\d+\}/g) || []).sort().join(',');
}

const ALLOW_LATIN =
  /ghazal yaar|ghazal|Ghazal Cloud|Ghazal POS|POSNIC|KOT|Wi-Fi|WiFi|PIN|POS\b|Community|http|UPI|INR|QR|API|Cloud|azure|system tray|markup/gi;
const ignoreKeys = new Set(require('./translation-source-exclusions.json'));
let englishLeaks = 0;
for (const key of Object.keys(en)) {
  if (ignoreKeys.has(key)) continue;
  const value = fa[key];
  if (!value || value === key) continue;
  if (/[a-zA-Z]{5,}/.test(String(value).replace(ALLOW_LATIN, ''))) {
    englishLeaks++;
    if (englishLeaks <= 8) errors.push(`fa: probable English leak in ${key.slice(0, 70)}`);
  }
}
if (englishLeaks > 8) errors.push(`fa: … and ${englishLeaks - 8} more probable English leaks`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`fa locale: ${Object.keys(fa).length} keys; Persian typography checks passed.`);
}