#!/usr/bin/env node
/**
 * Re-translate fa.json values that still contain English (partial bootstrap gloss).
 */
const fs = require('node:fs');
const path = require('node:path');
const { translate: mt, applyGlossary } = require('./bootstrap-fa-locale');
const { decoded } = require('./tamil-gaps');

const dir = path.join(__dirname, '../assets/common/locales');
const en = require(path.join(dir, 'en.json'));
const fa = require(path.join(dir, 'fa.json'));
const ignore = new Set(require('./translation-source-exclusions.json'));

const ALLOW_LATIN =
  /ghazal yaar|ghazal|Ghazal Cloud|Ghazal POS|POSNIC|KOT|Wi-Fi|WiFi|PIN|POS\b|Community|http|UPI|INR|QR|API|HTML|PDF|SKU|HTTP|Cloud|azure|system tray|markup/i;

function leaksEnglish(value) {
  const v = String(value || '');
  if (!v || v.trim() === '') return true;
  return /[a-zA-Z]{5,}/.test(v.replace(ALLOW_LATIN, ''));
}

function needsRefresh(key) {
  if (ignore.has(key)) return false;
  const value = fa[key];
  if (!value || value === key) return true;
  return leaksEnglish(value);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const keys = Object.keys(en).filter(needsRefresh);
  const limit = Number(process.env.FA_REFRESH_LIMIT || 0);
  const batch = limit > 0 ? keys.slice(0, limit) : keys;
  let done = 0;
  for (const key of batch) {
    try {
      fa[key] = await mt(key, 'en|fa');
      done++;
      if (done % 20 === 0) {
        fs.writeFileSync(path.join(dir, 'fa.json'), JSON.stringify(fa, null, 2) + '\n');
        process.stderr.write(`… ${done}/${batch.length}\n`);
      }
      await sleep(900);
    } catch (err) {
      process.stderr.write(`fail ${decoded(key).slice(0, 50)}: ${err.message}\n`);
      const glossed = applyGlossary(key);
      if (glossed !== key && !leaksEnglish(glossed)) fa[key] = glossed;
    }
  }
  fs.writeFileSync(path.join(dir, 'fa.json'), JSON.stringify(fa, null, 2) + '\n');
  const remaining = Object.keys(en).filter(needsRefresh).length;
  console.log(`Refreshed ${done} keys; ${remaining} still weak (run again if needed).`);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
}

module.exports = { leaksEnglish, needsRefresh };