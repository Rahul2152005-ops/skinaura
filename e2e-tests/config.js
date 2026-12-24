const path = require('path');

module.exports = {
  // Target URLs (override via environment variables for CI or staging)
  WEB_BASE_URL: (process.env.WEB_BASE_URL || 'http://localhost:5173').replace(/\/$/, ''),
  API_BASE_URL: (process.env.API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, ''),

  // Test credentials (supplied via env vars in CI or .env locally — never hardcode prod secrets)
  PATIENT_EMAIL: process.env.TEST_PATIENT_EMAIL || 'e2e_patient@skinaura.test',
  PATIENT_PASSWORD: process.env.TEST_PATIENT_PASSWORD || 'SkinAura@1234',
  DOCTOR_EMAIL: process.env.TEST_DOCTOR_EMAIL || 'e2e_doctor@skinaura.test',
  DOCTOR_PASSWORD: process.env.TEST_DOCTOR_PASSWORD || 'SkinAura@1234',

  // Appium Android config
  APPIUM_HOST: process.env.APPIUM_HOST || '127.0.0.1',
  APPIUM_PORT: Number(process.env.APPIUM_PORT || 4723),
  ANDROID_DEVICE_NAME: process.env.ANDROID_DEVICE_NAME || 'emulator-5554',
  ANDROID_PLATFORM_VERSION: process.env.ANDROID_PLATFORM_VERSION || '14',
  ANDROID_APP_PATH:
    process.env.ANDROID_APP_PATH ||
    path.resolve(__dirname, '..', 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk'),
  ANDROID_APP_PACKAGE: process.env.ANDROID_APP_PACKAGE || 'com.example.skinaura',
  ANDROID_APP_ACTIVITY: process.env.ANDROID_APP_ACTIVITY || '.SplashActivity',

  // Output directories for downloadable CI artifacts
  REPORTS_DIR: path.resolve(__dirname, 'reports'),
  SCREENSHOTS_DIR: path.resolve(__dirname, 'reports', 'screenshots'),
  HEADLESS: process.env.HEADLESS !== 'false',
};
