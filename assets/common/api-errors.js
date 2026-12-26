(function (root) {
  'use strict';
  const builtin = {
    codes: {
      CAPTAIN_DISABLED: 'دسترسی غزل‌یار روی صندوق غیرفعال است. از مدیر بخواهید آن را فعال کند.',
      CONNECTION_SIGNIN: 'دوباره وارد شوید تا اتصال ادامه یابد.',
      CONNECTION_SETUP: 'ابتدا این گوشی را به فروشگاه وصل کنید.',
      CSRF_TOKEN_MISMATCH: 'نشست منقضی شد. دوباره وارد شوید.',
      PIN_LOCKED: 'پین قفل شده است. از مدیر کمک بگیرید.',
      PAIR_EXPIRED: 'کد جفت‌سازی منقضی شده است. دوباره اسکن کنید.',
      SESSION_AUTHORITY: 'این گوشی دیگر مجاز نیست. دوباره وصل شوید.',
      WRONG_AUTHORITY: 'فروشگاه یا حساب اشتباه است. اتصال را بررسی کنید.',
      UNKNOWN_AUTHORITY: 'آدرس فروشگاه شناخته نشد. تنظیمات اتصال را بررسی کنید.',
    },
    generic: 'خطایی رخ داد. دوباره تلاش کنید.',
  };
  let catalog = null;

  function load() {
    if (catalog) return catalog;
    try {
      if (root.GHAZAL_FA_API_ERRORS) catalog = root.GHAZAL_FA_API_ERRORS;
    } catch {}
    catalog = catalog || builtin;
    return catalog;
  }

  function messageFor(error, genericKey) {
    const code = error && (error.code || error.errorCode);
    const pack = load();
    if (code && pack.codes && pack.codes[code]) return pack.codes[code];
    if (root.GHAZAL_APP?.PERSIAN_ONLY && root.I18N?.language?.() === 'fa') {
      if (genericKey && root.I18N) return root.I18N.t(genericKey);
      return pack.generic || root.I18N?.t('Something went wrong.') || 'خطایی رخ داد.';
    }
    return (error && error.message) || '';
  }

  root.GhazalApiErrors = { messageFor, load };
})(typeof window !== 'undefined' ? window : globalThis);