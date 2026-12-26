#!/usr/bin/env node
/**
 * Generate or refresh assets/common/locales/fa.json from en.json.
 * Uses MyMemory public API (en|fa) with glossary post-processing.
 * Preserves {0} placeholders, brands, and URLs.
 */
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '../assets/common/locales');
const en = require(path.join(dir, 'en.json'));
const ar = fs.existsSync(path.join(dir, 'ar.json'))
  ? require(path.join(dir, 'ar.json'))
  : null;
const terminology = require(path.join(__dirname, 'fa-terminology.json'));
const overridesPath = path.join(__dirname, 'fa-overrides.json');
const outPath = path.join(dir, 'fa.json');

const PROTECTED = [
  'ghazal yaar',
  'Ghazal POS',
  'Ghazal Cloud',
  'KOT',
  'Wi-Fi',
  'WiFi',
  'PIN',
  'POS',
  'Community',
  '₹',
  'http://',
  'https://',
  '.posnic.io',
  'azure.posnic.io',
];

const existing = fs.existsSync(outPath)
  ? JSON.parse(fs.readFileSync(outPath, 'utf8'))
  : {};
const overrides = fs.existsSync(overridesPath)
  ? JSON.parse(fs.readFileSync(overridesPath, 'utf8'))
  : {};

const placeholders = new Map();
function shield(text) {
  let out = text;
  const tokens = [];
  out = out.replace(/\{\d+\}/g, (m) => {
    const id = `__PH${tokens.length}__`;
    tokens.push(m);
    return id;
  });
  for (const term of PROTECTED) {
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    out = out.replace(re, (m) => {
      const id = `__PRT${tokens.length}__`;
      tokens.push(m);
      return id;
    });
  }
  return { text: out, tokens };
}
function unshield(text, tokens) {
  let out = text;
  tokens.forEach((token, i) => {
    out = out.replace(`__PH${i}__`, token);
    out = out.replace(`__PRT${i}__`, token);
  });
  return out;
}

function applyGlossary(text) {
  const pairs = Object.entries(terminology).sort((a, b) => b[0].length - a[0].length);
  let out = text;
  for (const [enTerm, faTerm] of pairs) {
    const re = new RegExp(`\\b${enTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
    out = out.replace(re, faTerm);
  }
  return out.replace(/\u064A/g, '\u06CC').replace(/\u0643/g, '\u06A9');
}

async function translate(text, pair = 'en|fa', attempt = 0) {
  const { text: shielded, tokens } = shield(text);
  const url =
    'https://api.mymemory.translated.net/get?q=' +
    encodeURIComponent(shielded.slice(0, 480)) +
    '&langpair=' +
  pair;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  const translated = body?.responseData?.translatedText;
  if (body.responseStatus === 429 && attempt < 8) {
    await sleep(15000 * (attempt + 1));
    return translate(text, pair, attempt + 1);
  }
  if (!translated) {
    throw new Error(body?.responseDetails || 'translation failed');
  }
  return applyGlossary(unshield(translated, tokens));
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const keys = Object.keys(en);
  const out = { ...existing };
  let done = 0;
  let skipped = 0;
  for (const key of keys) {
    if (overrides[key]) {
      out[key] = overrides[key];
      continue;
    }
    if (
      out[key] &&
      out[key].trim() &&
      out[key] !== key &&
      Object.hasOwn(out, key)
    ) {
      skipped++;
      continue;
    }
    try {
      try {
        out[key] = await translate(key, 'en|fa');
      } catch {
        const viaAr = ar && ar[key] && ar[key] !== key ? ar[key] : null;
        out[key] = viaAr ? await translate(viaAr, 'ar|fa') : await translate(key, 'en|fa');
      }
      done++;
      if (done % 25 === 0) {
        fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
        process.stderr.write(`… ${done} translated (${skipped} kept)\n`);
      }
      await sleep(1200);
    } catch (err) {
      process.stderr.write(`fail ${key.slice(0, 60)}: ${err.message}\n`);
      out[key] = applyGlossary(key).replace(/\b([A-Za-z]{3,})\b/g, (word) => terminology[word] || word);
    }
  }
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
  console.log(`fa.json: ${keys.length} keys (${done} new, ${skipped} kept)`);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
}

module.exports = { applyGlossary, shield, unshield, translate };