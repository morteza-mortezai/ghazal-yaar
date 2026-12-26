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

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`fa locale: ${Object.keys(fa).length} keys; Persian typography checks passed.`);
}