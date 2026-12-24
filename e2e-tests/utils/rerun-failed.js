const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const config = require('../config');
const { updateMasterExcelReport } = require('./excel-reporter');

function findFailedBySuite(reportsDir) {
  if (!fs.existsSync(reportsDir)) return {};
  const map = {};
  for (const file of fs.readdirSync(reportsDir)) {
    if (!file.endsWith('-report.json')) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(reportsDir, file), 'utf8'));
      const failed = (parsed.results || []).filter((r) => r.status === 'failed');
      if (failed.length > 0 && parsed.summary?.suite) {
        map[parsed.summary.suite] = failed.map((r) => r.id);
      }
    } catch {
      // ignore invalid JSON
    }
  }
  return map;
}

async function main() {
  const failed = findFailedBySuite(config.REPORTS_DIR);
  const suites = Object.keys(failed);

  if (suites.length === 0) {
    console.log('[Rerun] No failed test cases found across current reports.');
    await updateMasterExcelReport(config.REPORTS_DIR);
    return;
  }

  const suiteCommands = {
    'selenium-web': 'node selenium/run-selenium.js',
    'appium-android': 'node appium/run-appium.js',
    'security-vulnerability': 'node security/run-security.js',
    'load-test': 'node load/run-load.js',
  };

  for (const suite of suites) {
    const ids = failed[suite];
    console.log(`[Rerun] Suite "${suite}" has ${ids.length} failed case(s): ${ids.slice(0, 10).join(', ')}${ids.length > 10 ? '...' : ''}`);
    const cmd = suiteCommands[suite];
    if (!cmd) continue;
    try {
      execSync(cmd, {
        cwd: path.resolve(__dirname, '..'),
        stdio: 'inherit',
        env: { ...process.env, RERUN_ONLY_FAILED: 'true' },
      });
    } catch {
      console.warn(`[Rerun] Suite "${suite}" exited with failures after retry.`);
    }
  }

  const outPath = await updateMasterExcelReport(config.REPORTS_DIR);
  console.log(`[Rerun] Master Excel report refreshed: ${outPath}`);
}

main().catch((err) => {
  console.error('[Rerun] Fatal error:', err);
  process.exit(1);
});
