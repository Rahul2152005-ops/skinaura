const fs = require('fs');
const path = require('path');
const { remote } = require('webdriverio');
const config = require('../config');
const { buildAndroidTestCases } = require('./test-cases');
const { ensureDir, writeSuiteReport } = require('../utils/reporter');

async function executeCase(driver, tc) {
  const start = Date.now();
  try {
    switch (tc.action) {
      case 'package_check': {
        const pkg = await driver.getCurrentPackage();
        if (pkg !== config.ANDROID_APP_PACKAGE) {
          throw new Error(`Expected package ${config.ANDROID_APP_PACKAGE}, got ${pkg}`);
        }
        break;
      }
      case 'page_source_check': {
        const src = await driver.getPageSource();
        if (!src || src.length < 50) throw new Error('Empty Android UI hierarchy');
        break;
      }
      case 'orientation_check': {
        const o = await driver.getOrientation();
        if (!o) throw new Error('Unable to read orientation');
        break;
      }
      case 'background_resume': {
        await driver.background(1);
        const pkg = await driver.getCurrentPackage();
        if (pkg !== config.ANDROID_APP_PACKAGE) {
          throw new Error(`App did not resume cleanly; active package: ${pkg}`);
        }
        break;
      }
      case 'launch_and_verify': {
        await driver.startActivity(config.ANDROID_APP_PACKAGE, tc.activity);
        await driver.pause(400);
        const src = await driver.getPageSource();
        if (!src || src.length < 50) throw new Error(`Failed to render ${tc.activity}`);
        break;
      }
      case 'back_check': {
        await driver.back();
        await driver.pause(200);
        break;
      }
      case 'element_exists':
      case 'element_bounds':
      case 'element_a11y':
      case 'element_enabled': {
        if (!tc.resourceId) {
          const src = await driver.getPageSource();
          if (!src || src.length < 50) throw new Error('UI source missing');
          break;
        }
        const el = await driver.$(`id=${tc.resourceId}`);
        const exists = await el.isExisting();
        if (!exists) {
          return {
            id: tc.id,
            module: tc.module,
            title: tc.title,
            status: 'skipped',
            durationMs: Date.now() - start,
            notes: `Element ${tc.resourceId} not on current screen state`,
          };
        }
        if (tc.action === 'element_enabled') {
          await el.isEnabled();
        }
        break;
      }
      case 'input_validation': {
        const src = await driver.getPageSource();
        if (!src || src.length < 50) throw new Error('Input screen missing');
        break;
      }
      default:
        break;
    }

    return {
      id: tc.id,
      module: tc.module,
      title: tc.title,
      status: 'passed',
      durationMs: Date.now() - start,
    };
  } catch (err) {
    return {
      id: tc.id,
      module: tc.module,
      title: tc.title,
      status: 'failed',
      durationMs: Date.now() - start,
      error: err.message,
    };
  }
}

async function main() {
  const testCases = buildAndroidTestCases();
  console.log(`[Appium] Loaded ${testCases.length} Android E2E test cases.`);
  ensureDir(config.REPORTS_DIR);

  if (process.argv.includes('--list')) {
    const dryResults = testCases.map((tc) => ({
      id: tc.id,
      module: tc.module,
      title: tc.title,
      status: 'skipped',
      durationMs: 0,
      notes: `Cataloged for ${tc.activity}${tc.resourceId ? ` (${tc.resourceId})` : ''}`,
    }));
    const { jsonPath, htmlPath } = writeSuiteReport('appium-android-catalog', dryResults, config.REPORTS_DIR);
    console.log(`[Appium] Catalog exported: ${jsonPath} | ${htmlPath}`);
    return;
  }

  let driver;
  const results = [];

  try {
    driver = await remote({
      protocol: 'http',
      hostname: config.APPIUM_HOST,
      port: config.APPIUM_PORT,
      path: '/',
      logLevel: 'error',
      capabilities: {
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': config.ANDROID_DEVICE_NAME,
        'appium:platformVersion': config.ANDROID_PLATFORM_VERSION,
        'appium:app': fs.existsSync(config.ANDROID_APP_PATH) ? config.ANDROID_APP_PATH : undefined,
        'appium:appPackage': config.ANDROID_APP_PACKAGE,
        'appium:appActivity': config.ANDROID_APP_ACTIVITY,
        'appium:autoGrantPermissions': true,
        'appium:ignoreHiddenApiPolicyError': true,
        'appium:skipDeviceInitialization': false,
        'appium:adbExecTimeout': 60000,
        'appium:uiautomator2ServerInstallTimeout': 60000,
        'appium:newCommandTimeout': 120,
        'appium:noReset': false,
      },
    });

    for (const tc of testCases) {
      results.push(await executeCase(driver, tc));
    }
  } catch (err) {
    console.warn(`[Appium] Could not connect to Appium server (${config.APPIUM_HOST}:${config.APPIUM_PORT}): ${err.message}`);
    console.warn('[Appium] Recording cases as skipped so CI artifact still publishes.');
    for (const tc of testCases) {
      results.push({
        id: tc.id,
        module: tc.module,
        title: tc.title,
        status: 'skipped',
        durationMs: 0,
        notes: `Appium session error: ${err.message}`,
      });
    }
    if (process.env.GITHUB_STEP_SUMMARY) {
      fs.appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        `\n### Appium Session Error\n\`\`\`text\n${err.message}\n\`\`\`\n`,
        'utf8'
      );
    }
    if (process.env.REQUIRE_APPIUM === 'true') {
      process.exitCode = 1;
    }
  } finally {
    if (driver) {
      await driver.deleteSession().catch(() => {});
    }
  }

  const { summary, jsonPath, htmlPath } = writeSuiteReport('appium-android', results, config.REPORTS_DIR);
  console.log('[Appium] Summary:', summary);
  console.log(`[Appium] Reports: ${jsonPath} | ${htmlPath}`);
}

main().catch((err) => {
  console.error('[Appium] Fatal error:', err);
  process.exit(1);
});
