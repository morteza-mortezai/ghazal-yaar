#!/usr/bin/env node
/*
 * Missing Persian UI copy — markup catalog coverage (same idea as tamil-gaps).
 */
const path = require('node:path');
const { fromMarkup, decoded } = require('./tamil-gaps');
const en = require('../assets/common/locales/en.json');
const fa = require('../assets/common/locales/fa.json');
const ignore = new Set(require('./translation-source-exclusions.json'));

const missingCatalog = [...fromMarkup().keys()].filter(
  key => !en[key] && !ignore.has(key),
);
const weakFa = [...fromMarkup().keys()].filter(key => {
  if (!en[key] || ignore.has(key)) return false;
  const value = fa[key];
  if (!value || value === key) return true;
  return /[a-zA-Z]{5,}/.test(
    value.replace(
      /ghazal yaar|ghazal|Ghazal Cloud|Ghazal POS|POSNIC|KOT|Wi-Fi|WiFi|PIN|POS\b|Community|http|Cloud|azure|system tray/gi,
      '',
    ),
  );
});

console.log('--- Markup sentences missing from en.json ---');
console.log(missingCatalog.length ? missingCatalog.join('\n') : '(none)');
console.log('\n--- Markup sentences with weak or English fa.json values ---');
console.log(weakFa.length ? weakFa.slice(0, 120).join('\n') : '(none)');
if (weakFa.length > 120) console.log(`… and ${weakFa.length - 120} more`);
if (missingCatalog.length) process.exitCode = 1;