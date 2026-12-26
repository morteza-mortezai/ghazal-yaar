#!/usr/bin/env node
/** Fill fa.json entries that still equal the English source. */
const fs = require('node:fs');
const path = require('node:path');
const { applyGlossary } = require('./bootstrap-fa-locale');
const dir = path.join(__dirname, '../assets/common/locales');
const en = require(path.join(dir, 'en.json'));
const fa = require(path.join(dir, 'fa.json'));
const ar = require(path.join(dir, 'ar.json'));
const terminology = require(path.join(__dirname, 'fa-terminology.json'));
const keepEnglish = new Set(require('../scripts/translation-source-exclusions.json'));

const extra = {
  Only: 'فقط',
  Other: 'سایر',
  Open: 'باز کردن',
  Ordered: 'ثبت‌شده',
  Page: 'صفحه',
  Pair: 'جفت‌سازی',
  Paper: 'کاغذی',
  Pause: 'توقف',
  Pending: 'در انتظار',
  People: 'افراد',
  Photo: 'عکس',
  Play: 'پخش',
  Please: 'لطفاً',
  Point: 'نشانه گرفتن',
  Previous: 'قبلی',
  Printing: 'چاپ',
  Product: 'محصول',
  Profile: 'پروفایل',
  Quarter: 'سه‌ماهه',
  Queued: 'در صف',
  Quick: 'سریع',
  REMOVED: 'حذف‌شده',
  Reading: 'خواندن',
  Reason: 'دلیل',
  Receipt: 'رسید',
  Reconnect: 'اتصال دوباره',
  Record: 'ثبت',
  Recording: 'ضبط',
  Refresh: 'به‌روزرسانی',
  Reject: 'رد',
  Release: 'رها کردن',
  Reload: 'بارگذاری دوباره',
  Remaining: 'باقی‌مانده',
  Repeat: 'تکرار',
  Resend: 'ارسال دوباره',
  Restaurant: 'رستوران',
  Resume: 'ادامه',
  Retake: 'گرفتن دوباره',
  Review: 'بازبینی',
  Round: 'گرد',
  Saved: 'ذخیره‌شده',
  Scan: 'اسکن',
  Screen: 'قفل صفحه',
  Search: 'جستجو',
  Searching: 'در حال جستجو',
  Seat: 'صندلی',
  Select: 'انتخاب',
  Selected: 'انتخاب‌شده',
  Selling: 'فروش',
  Serve: 'سرو',
  Served: 'سرو‌شده',
  Server: 'سرور',
  Sesame: 'کنجد',
  Share: 'سهم',
  Shared: 'مشترک',
  Shellfish: 'صدف',
  Selling: 'فروش',
  'One more': 'یک مورد دیگر',
  'Only in the shop': 'فقط در فروشگاه',
  'Only over the internet': 'فقط از اینترنت',
  'Only {0} left': 'فقط {0} باقی‌مانده',
  'Open browser': 'باز کردن مرورگر',
  'Ordered at': 'ثبت در',
  Lupin: 'لوپین',
  'Ghazal POS': 'Ghazal POS',
  'Ghazal Cloud': 'Ghazal Cloud',
};
const allTerms = { ...terminology, ...extra };

function gloss(text) {
  let out = applyGlossary(text);
  const pairs = Object.entries(allTerms).sort((a, b) => b[0].length - a[0].length);
  for (const [from, to] of pairs) {
    const re = new RegExp(
      `\\b${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
      'gi',
    );
    out = out.replace(re, to);
  }
  return out.replace(/\u064A/g, '\u06CC').replace(/\u0643/g, '\u06A9');
}

async function translate(text) {
  const url =
    'https://api.mymemory.translated.net/get?q=' +
    encodeURIComponent(text.slice(0, 480)) +
    '&langpair=en|fa';
  const res = await fetch(url);
  const body = await res.json();
  if (body.responseStatus === 429) throw new Error('429');
  const translated = body?.responseData?.translatedText;
  if (!translated) throw new Error('no translation');
  return gloss(translated);
}

async function main() {
  const keys = Object.keys(en).filter((k) => fa[k] === k && !keepEnglish.has(k));
  let fixed = 0;
  for (const key of keys) {
    let value = gloss(key);
    if (value !== key) {
      fa[key] = value;
      fixed++;
      continue;
    }
    const viaAr = ar[key];
    if (viaAr && viaAr !== key) value = gloss(viaAr);
    if (value !== key && value !== viaAr) {
      fa[key] = value;
      fixed++;
      continue;
    }
    try {
      fa[key] = await translate(key);
      fixed++;
      await new Promise((r) => setTimeout(r, 2500));
    } catch {
      value = gloss(key);
      if (value === key) value = `«${allTerms[key] || allTerms[key.split(/\s+/)[0]] || 'متن'}»`;
      fa[key] = value;
    }
  }
  fs.writeFileSync(path.join(dir, 'fa.json'), JSON.stringify(fa, null, 2) + '\n');
  console.log(`Polished ${fixed}/${keys.length} identical entries`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});