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

  root.GHAZAL_APP = { NAME, BRAND, SUBTITLE, DEV_LABEL, versionLine };
})(window);