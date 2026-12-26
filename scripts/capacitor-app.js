'use strict';

const path = require('node:path');

const config = require(path.join(__dirname, '..', 'capacitor.config.json'));

const appId = config.appId;
const appName = config.appName;

/** Capacitor lays Java sources under java/<segments of appId>/. */
function javaSourceDir(androidRoot) {
  return path.join(androidRoot, 'app', 'src', 'main', 'java', ...appId.split('.'));
}

function mainActivityComponent() {
  return `${appId}/.MainActivity`;
}

module.exports = { appId, appName, javaSourceDir, mainActivityComponent };