const test = require('node:test');
const assert = require('node:assert/strict');

global.GHAZAL_APP = { PERSIAN_ONLY: true, LOCALE_BCP47: 'fa-IR' };
const Ghazal = require('../assets/common/ghazal-format');
const jalaali = require('../assets/common/jalaali.js');

test('Persian digits and grouping for numbers', () => {
  assert.equal(Ghazal.formatNumber(12), '۱۲');
  assert.equal(Ghazal.formatNumber(1250), '۱٬۲۵۰');
  assert.equal(Ghazal.toPersianDigits('table 5 order 99'), 'table ۵ order ۹۹');
  assert.equal(Ghazal.fromPersianDigits('۱۲۳'), '123');
});

test('currency display uses Toman label without decimals', () => {
  assert.equal(Ghazal.formatCurrency(0), '۰\u00a0تومان');
  assert.equal(Ghazal.formatCurrency(15000), '۱۵٬۰۰۰\u00a0تومان');
  assert.equal(Ghazal.formatCurrency(1250000), '۱٬۲۵۰٬۰۰۰\u00a0تومان');
  assert.equal(Ghazal.formatCurrency(15000.4), '۱۵٬۰۰۰\u00a0تومان');
  assert.equal(Ghazal.formatCurrency(15000.6), '۱۵٬۰۰۱\u00a0تومان');
  assert.equal(Ghazal.formatCurrency(-42), '−۴۲\u00a0تومان');
  assert.equal(Ghazal.formatCurrency(null), '۰\u00a0تومان');
});

test('currency adapter keeps conversion disabled until verified', () => {
  assert.equal(Ghazal.CURRENCY_ADAPTER.conversionEnabled, false);
  assert.equal(Ghazal.CURRENCY_ADAPTER.verified, false);
  assert.equal(Ghazal.roundDisplayAmount(1000), 1000);
});

test('Jalali conversion: Nowruz and Gregorian year boundary', () => {
  const nowruz = jalaali.toJalaali(2024, 3, 20);
  assert.deepEqual(nowruz, { jy: 1403, jm: 1, jd: 1 });
  assert.equal(Ghazal.formatJalaliDate(new Date(2024, 2, 20), 'long'), 'فروردین ۱ ۱۴۰۳');
  const gYear = jalaali.toJalaali(2025, 1, 1);
  assert.equal(gYear.jy, 1403);
  assert.equal(gYear.jm, 10);
});

test('Jalali leap year month length', () => {
  assert.equal(jalaali.jalaaliMonthLength(1403, 12), 30);
  assert.ok(jalaali.isLeapJalaaliYear(1403));
});

test('API date parse and Gregorian day key for myDay', () => {
  const ms = Date.UTC(2024, 5, 15, 12, 0, 0);
  const parsed = Ghazal.parseApiDate({ $date: ms });
  assert.ok(parsed instanceof Date);
  const key = Ghazal.gregorianDayKey(new Date(2024, 5, 15));
  assert.match(key, /^\d{4}-\d{2}-\d{2}$/);
  const roundTrip = jalaali.toGregorian(1403, 4, 1);
  const gDate = Ghazal.jalaliToDate(1403, 4, 1);
  assert.equal(gDate.getFullYear(), roundTrip.gy);
});

test('formatDateTime includes Jalali date parts', () => {
  const text = Ghazal.formatDateTime(new Date(2024, 2, 20, 14, 30));
  assert.match(text, /۱۴۰۳/);
  assert.match(text, /۱۴/);
});

test('CaptainMoney display patch when Persian UI', () => {
  const CaptainMoney = {
    current() {
      return { currencyCode: 'INR', currencyDigits: 2, currencySymbol: '₹' };
    },
    _ghazalPatched: false,
    format() {
      return 'old';
    },
    display() {
      return 'old';
    },
    html() {
      return 'old';
    },
  };
  global.CaptainMoney = CaptainMoney;
  Ghazal.installCaptainMoneyPatch(global);
  assert.equal(CaptainMoney.display(100), '۱۰۰\u00a0تومان');
  assert.equal(CaptainMoney.html(50), '۵۰\u00a0تومان');
});