#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '../assets/common/locales');
const en = require(path.join(dir, 'en.json'));
const fa = require(path.join(dir, 'fa.json'));
const { applyGlossary } = require('./bootstrap-fa-locale');
const terminology = require(path.join(__dirname, 'fa-terminology.json'));

function gloss(text) {
  let out = applyGlossary(text);
  for (const [from, to] of Object.entries(terminology).sort((a, b) => b[0].length - a[0].length)) {
    out = out.replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), to);
  }
  return out;
}

const fields = (s) => (String(s).match(/\{\d+\}/g) || []).sort().join(',');
let fixed = 0;
for (const key of Object.keys(en)) {
  if (fields(key) === fields(fa[key])) continue;
  fa[key] = key.split(/(\{\d+\})/).map((part) => (/^\{\d+\}$/.test(part) ? part : gloss(part))).join('');
  fixed++;
}
fs.writeFileSync(path.join(dir, 'fa.json'), JSON.stringify(fa, null, 2) + '\n');
console.log(`Aligned placeholders on ${fixed} keys`);