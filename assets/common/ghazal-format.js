/* Persian digits, Toman display, and Jalali dates for ghazal yaar (fa-IR). */
(function (host) {
  'use strict';

  const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  const GROUP_SEP = '\u066c'; /* ٬ */
  const DISPLAY_UNIT = 'تومان';
  const PERSIAN_MONTHS = [
    'فروردین',
    'اردیبهشت',
    'خرداد',
    'تیر',
    'مرداد',
    'شهریور',
    'مهر',
    'آبان',
    'آذر',
    'دی',
    'بهمن',
    'اسفند',
  ];

  /**
   * Backend monetary unit for Posnic-compatible APIs in this repo.
   * Verified: minor-unit fields (totalMinor, amountMinor) use branch currencyDigits (typically 2)
   * with major display amounts in rupees/shop currency — NOT Iranian Rial/Toman.
   * Ghazal POS unit remains unverified; conversion stays disabled until documented.
   */
  const CURRENCY_ADAPTER = Object.freeze({
    verified: false,
    backendMajorUnit: 'posnic_shop_currency_major',
    backendMinorUnit: 'posnic_shop_currency_minor_via_currencyDigits',
    displayLabel: DISPLAY_UNIT,
    /** Multiply major-unit amounts before display when conversion is enabled (e.g. Rial→Toman: 0.1). */
    displayScale: 1,
    displayDecimals: 0,
    conversionEnabled: false,
    conversionNote:
      'Set conversionEnabled and displayScale only after Ghazal POS documents stored units.',
  });

  let jalaali;
  if (typeof module === 'object' && module.exports) {
    try {
      jalaali = require('./jalaali.js');
    } catch {
      jalaali = require('jalaali-js');
    }
  }

  function resolveJalaali() {
    if (jalaali && typeof jalaali.toJalaali === 'function') return jalaali;
    const live = host && host.jalaali;
    if (live && typeof live.toJalaali === 'function') {
      jalaali = live;
      return jalaali;
    }
    return null;
  }

  function persianUi() {
    if (host.GHAZAL_APP && host.GHAZAL_APP.PERSIAN_ONLY) return true;
    const lang = host.document?.documentElement?.lang || '';
    return lang.toLowerCase().startsWith('fa');
  }

  function toPersianDigits(text) {
    return String(text ?? '').replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
  }

  function fromPersianDigits(text) {
    return String(text ?? '').replace(/[۰-۹]/g, (d) => PERSIAN_DIGITS.indexOf(d));
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  /**
   * Format a number for fa-IR UI. Does not alter non-numeric strings.
   */
  function formatNumber(value, options = {}) {
    if (value == null || value === '') return persianUi() ? '۰' : '0';
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value);
    const useGrouping = options.useGrouping !== false;
    const minFrac = options.minimumFractionDigits ?? 0;
    const maxFrac = options.maximumFractionDigits ?? minFrac;
    let rounded = num;
    if (maxFrac === 0) {
      rounded = num < 0 ? -Math.round(Math.abs(num)) : Math.round(num);
    } else {
      const factor = 10 ** maxFrac;
      rounded = Math.round(num * factor) / factor;
    }
    const negative = rounded < 0;
    const abs = Math.abs(rounded);
    let intPart = Math.trunc(abs);
    let fracPart = '';
    if (maxFrac > 0) {
      fracPart = abs.toFixed(maxFrac).split('.')[1] || '';
      while (fracPart.length > minFrac && fracPart.endsWith('0')) fracPart = fracPart.slice(0, -1);
    }
    let intStr = String(intPart);
    if (useGrouping && intStr.length > 3) {
      intStr = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, GROUP_SEP);
    }
    let out = (negative ? '−' : '') + intStr;
    if (fracPart) out += '\u066b' + fracPart;
    return persianUi() ? toPersianDigits(out) : out;
  }

  function roundDisplayAmount(amount) {
    if (amount == null || amount === '') return 0;
    const num = Number(amount);
    if (!Number.isFinite(num)) return 0;
    const scaled = CURRENCY_ADAPTER.conversionEnabled ? num * CURRENCY_ADAPTER.displayScale : num;
    return num < 0 ? -Math.round(Math.abs(scaled)) : Math.round(scaled);
  }

  function formatCurrency(amount, _setting) {
    const rounded = roundDisplayAmount(amount);
    const body = formatNumber(rounded, { useGrouping: true, maximumFractionDigits: 0 });
    return body + '\u00a0' + DISPLAY_UNIT;
  }

  function escapeHtml(text) {
    return String(text).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]
    );
  }

  function parseApiDate(value) {
    const raw = value?.$date ?? value;
    if (raw === undefined || raw === null || raw === '') return null;
    const scalar = raw?.$numberLong !== undefined ? Number(raw.$numberLong) : raw;
    const date = scalar instanceof Date ? scalar : new Date(scalar);
    return Number.isFinite(date.getTime()) ? date : null;
  }

  /** Gregorian YYYY-MM-DD in local calendar (for /sales/myDay and similar APIs). */
  function gregorianDayKey(date = new Date()) {
    const d = date instanceof Date ? date : new Date(date);
    if (!Number.isFinite(d.getTime())) return '';
    return [d.getFullYear(), pad2(d.getMonth() + 1), pad2(d.getDate())].join('-');
  }

  function jParts(date) {
    const lib = resolveJalaali();
    if (!lib) return null;
    return lib.toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
  }

  function formatJalaliDate(date, style = 'short') {
    const d = parseApiDate(date) || (date instanceof Date ? date : new Date(date));
    if (!d || !Number.isFinite(d.getTime())) return '—';
    const parts = jParts(d);
    if (!parts) {
      try {
        return d.toLocaleDateString(persianUi() ? 'fa-IR' : undefined);
      } catch {
        return gregorianDayKey(d);
      }
    }
    const { jy, jm, jd } = parts;
    if (style === 'long') {
      return (
        PERSIAN_MONTHS[jm - 1] +
        ' ' +
        formatNumber(jd, { useGrouping: false }) +
        ' ' +
        formatNumber(jy, { useGrouping: false })
      );
    }
    const dateCore =
      (persianUi() ? formatNumber(jy, { useGrouping: false }) : String(jy)) +
      '/' +
      (persianUi() ? formatNumber(pad2(jm), { useGrouping: false }) : pad2(jm)) +
      '/' +
      (persianUi() ? formatNumber(pad2(jd), { useGrouping: false }) : pad2(jd));
    return dateCore;
  }

  function formatTime(date, options = {}) {
    const d = parseApiDate(date) || (date instanceof Date ? date : new Date(date));
    if (!d || !Number.isFinite(d.getTime())) return '';
    const hour24 = options.hour12 === true ? undefined : true;
    try {
      const lang = persianUi() ? 'fa-IR' : host.I18N?.language?.() || undefined;
      let text = d.toLocaleTimeString(lang, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: hour24 === true ? false : options.hour12,
      });
      if (persianUi()) text = toPersianDigits(text);
      return text;
    } catch {
      const h = d.getHours();
      const m = d.getMinutes();
      const text = pad2(h) + ':' + pad2(m);
      return persianUi() ? toPersianDigits(text) : text;
    }
  }

  function formatDateTime(date, options = {}) {
    const d = parseApiDate(date) || (date instanceof Date ? date : new Date(date));
    if (!d || !Number.isFinite(d.getTime())) return '—';
    const datePart = formatJalaliDate(d, options.dateStyle || 'short');
    const timePart = options.time === false ? '' : formatTime(d, options);
    if (!timePart) return datePart;
    return datePart + '، ' + timePart;
  }

  /** Jalali y/m/d → Gregorian Date at local midnight. */
  function jalaliToDate(jy, jm, jd) {
    const lib = resolveJalaali();
    if (!lib || !lib.isValidJalaaliDate(jy, jm, jd)) return null;
    const g = lib.toGregorian(jy, jm, jd);
    return new Date(g.gy, g.gm - 1, g.gd);
  }

  /** Attach a simple Jalali day picker to a text input (`data-jalali-date` or call directly). */
  function attachDatePicker(input, options = {}) {
    if (!input || input.dataset.ghazalJalaliPicker) return;
    input.dataset.ghazalJalaliPicker = 'true';
    input.setAttribute('inputmode', 'numeric');
    input.setAttribute('autocomplete', 'off');
    const open = () => {
      const now = new Date();
      const initial = parseApiDate(options.value) || now;
      const { jy, jm, jd } = jParts(initial);
      const dlg = document.createElement('dialog');
      dlg.className = 'ghazal-jalali-picker';
      const title = document.createElement('p');
      title.textContent = options.title || 'انتخاب تاریخ';
      dlg.append(title);
      const row = document.createElement('div');
      row.className = 'ghazal-jalali-picker-row';
      const year = document.createElement('input');
      year.type = 'number';
      year.min = '1300';
      year.max = '1500';
      year.value = String(jy);
      year.setAttribute('aria-label', 'سال');
      const month = document.createElement('select');
      PERSIAN_MONTHS.forEach((name, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx + 1);
        opt.textContent = name;
        if (idx + 1 === jm) opt.selected = true;
        month.append(opt);
      });
      const day = document.createElement('input');
      day.type = 'number';
      day.min = '1';
      day.max = '31';
      day.value = String(jd);
      day.setAttribute('aria-label', 'روز');
      row.append(year, month, day);
      const actions = document.createElement('div');
      actions.className = 'ghazal-jalali-picker-actions';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = options.cancelLabel || 'انصراف';
      const ok = document.createElement('button');
      ok.type = 'button';
      ok.textContent = options.okLabel || 'تأیید';
      actions.append(cancel, ok);
      dlg.append(row, actions);
      document.body.append(dlg);
      dlg.showModal();
      const done = (accept) => {
        if (accept) {
          const jyN = Number(fromPersianDigits(year.value));
          const jmN = Number(month.value);
          const jdN = Number(fromPersianDigits(day.value));
          const gDate = jalaliToDate(jyN, jmN, jdN);
          if (gDate) {
            input.value = formatJalaliDate(gDate, 'iso');
            input.dataset.gregorianDay = gregorianDayKey(gDate);
            options.onChange?.(gDate, { jy: jyN, jm: jmN, jd: jdN });
          }
        }
        dlg.close();
        dlg.remove();
      };
      cancel.onclick = () => done(false);
      ok.onclick = () => done(true);
      dlg.addEventListener('cancel', () => done(false));
    };
    input.addEventListener('focus', open);
    input.addEventListener('click', open);
  }

  function enhanceDatePickers(rootEl = document) {
    if (!rootEl?.querySelectorAll) return;
    rootEl.querySelectorAll('[data-jalali-date]').forEach((el) => attachDatePicker(el));
  }

  function installCaptainMoneyPatch(root) {
    if (!persianUi() || !root.CaptainMoney) return;
    const base = root.CaptainMoney;
    if (base._ghazalPatched) return;
    const origFormat = base.format.bind(base);
    base.format = (value, setting, locale) =>
      formatCurrency(value, setting || (base.current && base.current()));
    base.display = (value) => formatCurrency(value, base.current && base.current());
    base.html = (value) => escapeHtml(formatCurrency(value, base.current && base.current()));
    base._ghazalPatched = true;
    base._ghazalCurrencyAdapter = CURRENCY_ADAPTER;
    base.formatMajor = origFormat;
  }

  function installI18nPatch(root) {
    if (!persianUi() || !root.I18N || root.I18N._ghazalFormatPatched) return;
    const orig = root.I18N.format.bind(root.I18N);
    root.I18N.format = (sentence, values) => {
      const formatted = values?.map?.((v) =>
        typeof v === 'number' || (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim()))
          ? formatNumber(v)
          : v
      );
      return orig(sentence, formatted || values);
    };
    root.I18N.formatNumber = formatNumber;
    root.I18N._ghazalFormatPatched = true;
  }

  const api = {
    CURRENCY_ADAPTER,
    persianUi,
    toPersianDigits,
    fromPersianDigits,
    formatNumber,
    formatCurrency,
    roundDisplayAmount,
    escapeHtml,
    parseApiDate,
    gregorianDayKey,
    formatJalaliDate,
    formatTime,
    formatDateTime,
    jalaliToDate,
    PERSIAN_MONTHS,
    installCaptainMoneyPatch,
    installI18nPatch,
    attachDatePicker,
    enhanceDatePickers,
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (host) {
    host.GhazalFormat = api;
    host.GhazalDate = {
      parseApiDate,
      gregorianDayKey,
      formatDate: formatJalaliDate,
      formatTime,
      formatDateTime,
      jalaliToDate,
      attachDatePicker,
      enhanceDatePickers,
      PERSIAN_MONTHS,
    };
    installCaptainMoneyPatch(host);
    installI18nPatch(host);
    if (host.document && host.document.readyState !== 'loading') {
      enhanceDatePickers(host.document);
    } else if (host.document) {
      host.document.addEventListener('DOMContentLoaded', () => enhanceDatePickers(host.document));
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : global);