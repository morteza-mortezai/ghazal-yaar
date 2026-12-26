(function (root) {
  'use strict';
  const NAME = 'ghazal yaar';
  const BRAND = 'Ghazal';
  const SUBTITLE = 'Ghazal POS';
  const DEV_LABEL = NAME + ' dev build';

  function versionLine(build) {
    if (build && build.version) {
      return NAME + ' ' + build.version + (build.commit ? ' (' + build.commit + ')' : '');
    }
    return DEV_LABEL;
  }

  const PERSIAN_ONLY = true;
  const DEFAULT_LOCALE = 'fa';
  const LOCALE_BCP47 = 'fa-IR';

  root.GHAZAL_APP = {
    NAME,
    BRAND,
    SUBTITLE,
    DEV_LABEL,
    PERSIAN_ONLY,
    DEFAULT_LOCALE,
    LOCALE_BCP47,
    versionLine,
  };
})(window);