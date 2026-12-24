const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const config = require('../config');
const { writeSuiteReport } = require('../utils/reporter');

const ROOT = path.resolve(__dirname, '..', '..');

function scanFile(relPath, rules, results) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return;
  const content = fs.readFileSync(full, 'utf8');
  for (const rule of rules) {
    const start = Date.now();
    const matched = rule.pattern.test(content);
    results.push({
      id: rule.id,
      module: 'SAST',
      title: rule.title,
      status: matched ? 'failed' : 'passed',
      durationMs: Date.now() - start,
      error: matched ? `${rule.severity}: ${rule.detail} (${relPath})` : undefined,
      notes: matched ? undefined : 'No issue detected',
    });
  }
}

async function runLiveHeaderChecks(results) {
  const targets = [
    { name: 'Django API', url: `${config.API_BASE_URL}/api/token/` },
    { name: 'Web Frontend', url: `${config.WEB_BASE_URL}/` },
  ];

  const requiredHeaders = [
    'x-content-type-options',
    'x-frame-options',
    'strict-transport-security',
    'content-security-policy',
  ];

  let idx = 1;
  for (const target of targets) {
    try {
      const res = await fetch(target.url);
      for (const header of requiredHeaders) {
        const present = res.headers.has(header);
        results.push({
          id: `SEC-HDR-${idx++}`,
          module: 'DAST: Headers',
          title: `${target.name} sets ${header} header`,
          status: present ? 'passed' : 'failed',
          durationMs: 0,
          error: present ? undefined : `Missing security header "${header}" on ${target.url}`,
        });
      }
    } catch (err) {
      results.push({
        id: `SEC-HDR-${idx++}`,
        module: 'DAST: Headers',
        title: `${target.name} reachable for header audit`,
        status: 'skipped',
        durationMs: 0,
        notes: `${target.url} unreachable (${err.message})`,
      });
    }
  }

  // Live unauthenticated access & SQLi probe
  const probes = [
    { id: 'SEC-API-1', title: 'GET /api/doctor/patient-cases/ denies unauthenticated access', method: 'GET', path: '/api/doctor/patient-cases/', expect: [401, 403] },
    { id: 'SEC-API-2', title: 'GET /api/scan/history/ denies unauthenticated access', method: 'GET', path: '/api/scan/history/', expect: [401, 403] },
    { id: 'SEC-API-3', title: 'GET /api/patient/profile/ denies unauthenticated access', method: 'GET', path: '/api/patient/profile/', expect: [401, 403] },
    { id: 'SEC-API-4', title: 'GET /api/doctors/ denies unauthenticated access', method: 'GET', path: '/api/doctors/', expect: [401, 403] },
    { id: 'SEC-API-5', title: 'POST /api/token/ blocks SQLi login bypass', method: 'POST', path: '/api/token/', body: { email: "' OR 1=1 --", password: "' OR '1'='1" }, expect: [400, 401] },
  ];

  for (const probe of probes) {
    const start = Date.now();
    try {
      const res = await fetch(`${config.API_BASE_URL}${probe.path}`, {
        method: probe.method,
        headers: { 'Content-Type': 'application/json' },
        body: probe.body ? JSON.stringify(probe.body) : undefined,
      });
      const ok = probe.expect.includes(res.status);
      results.push({
        id: probe.id,
        module: 'DAST: Auth/SQLi',
        title: probe.title,
        status: ok ? 'passed' : 'failed',
        durationMs: Date.now() - start,
        error: ok ? undefined : `Expected HTTP ${probe.expect.join('/')}, got ${res.status}`,
      });
    } catch (err) {
      results.push({
        id: probe.id,
        module: 'DAST: Auth/SQLi',
        title: probe.title,
        status: 'skipped',
        durationMs: Date.now() - start,
        notes: `Backend unreachable (${err.message})`,
      });
    }
  }
}

function runNpmAudit(results) {
  const webDir = path.join(ROOT, 'web-app');
  if (!fs.existsSync(path.join(webDir, 'package.json'))) return;

  const start = Date.now();
  try {
    const out = execSync('npm audit --json', { cwd: webDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const parsed = JSON.parse(out);
    const totalVulns = parsed.metadata?.vulnerabilities?.total ?? 0;
    const highCrit =
      (parsed.metadata?.vulnerabilities?.high ?? 0) +
      (parsed.metadata?.vulnerabilities?.critical ?? 0);
    results.push({
      id: 'SEC-DEP-1',
      module: 'Dependencies',
      title: 'web-app npm audit has zero high/critical vulnerabilities',
      status: highCrit > 0 ? 'failed' : 'passed',
      durationMs: Date.now() - start,
      notes: `Total advisories: ${totalVulns}, high/critical: ${highCrit}`,
    });
  } catch (err) {
    let highCrit = 0;
    let totalVulns = 0;
    try {
      const parsed = JSON.parse(err.stdout?.toString() || '{}');
      totalVulns = parsed.metadata?.vulnerabilities?.total ?? 0;
      highCrit =
        (parsed.metadata?.vulnerabilities?.high ?? 0) +
        (parsed.metadata?.vulnerabilities?.critical ?? 0);
    } catch {
      // non-JSON output
    }
    results.push({
      id: 'SEC-DEP-1',
      module: 'Dependencies',
      title: 'web-app npm audit has zero high/critical vulnerabilities',
      status: highCrit > 0 ? 'failed' : 'skipped',
      durationMs: Date.now() - start,
      notes: highCrit > 0 ? `High/critical: ${highCrit} (total: ${totalVulns})` : 'Could not run npm audit cleanly',
    });
  }
}

async function main() {
  const results = [];

  scanFile('backend/skinaura/settings.py', [
    { id: 'SEC-SAST-1', title: 'Django DEBUG mode disabled for production', pattern: /^DEBUG\s*=\s*True/m, severity: 'HIGH', detail: 'DEBUG=True exposes tracebacks and config in production.' },
    { id: 'SEC-SAST-2', title: 'No hardcoded django-insecure SECRET_KEY', pattern: /django-insecure-/, severity: 'CRITICAL', detail: 'Move SECRET_KEY to an environment variable.' },
    { id: 'SEC-SAST-3', title: 'ALLOWED_HOSTS does not use wildcard *', pattern: /ALLOWED_HOSTS\s*=\s*\[[^\]]*"\*"/, severity: 'HIGH', detail: 'Restrict ALLOWED_HOSTS to explicit domains.' },
    { id: 'SEC-SAST-4', title: 'No hardcoded database password in settings.py', pattern: /'PASSWORD'\s*:\s*'[^']+'/, severity: 'HIGH', detail: 'Load DB password from environment variables.' },
  ], results);

  scanFile('backend/api/views.py', [
    { id: 'SEC-SAST-5', title: 'Password reset endpoint enforces OTP/auth check', pattern: /def simple_reset_password\(/, severity: 'HIGH', detail: 'simple_reset_password changes passwords by email without verification token/OTP.' },
  ], results);

  scanFile('android/app/src/main/AndroidManifest.xml', [
    { id: 'SEC-SAST-6', title: 'Android cleartext HTTP traffic disabled', pattern: /usesCleartextTraffic="true"/, severity: 'MEDIUM', detail: 'Use HTTPS in production builds.' },
  ], results);

  runNpmAudit(results);
  await runLiveHeaderChecks(results);

  const { summary, jsonPath, htmlPath } = writeSuiteReport('security-vulnerability', results, config.REPORTS_DIR);
  console.log('[Security] Summary:', summary);
  console.log(`[Security] Reports: ${jsonPath} | ${htmlPath}`);
}

main().catch((err) => {
  console.error('[Security] Fatal error:', err);
  process.exit(1);
});
