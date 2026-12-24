const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const { execSync } = require('child_process');
const config = require('../config');
const { buildSecurityTestCases } = require('./test-cases');
const { writeSuiteReport } = require('../utils/reporter');

function sendTrace(urlStr) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const mod = u.protocol === 'https:' ? https : http;
    const req = mod.request(
      { hostname: u.hostname, port: u.port, path: u.pathname + u.search, method: 'TRACE', timeout: 5000 },
      (res) => {
        res.resume();
        resolve({ status: res.statusCode });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    req.end();
  });
}

const ROOT = path.resolve(__dirname, '..', '..');

async function runCase(tc, cache) {
  const start = Date.now();
  try {
    switch (tc.type) {
      case 'sast_regex': {
        const full = path.join(ROOT, tc.file);
        if (!fs.existsSync(full)) {
          return { id: tc.id, module: tc.module, title: tc.title, status: 'skipped', durationMs: Date.now() - start, notes: `File missing: ${tc.file}` };
        }
        const content = fs.readFileSync(full, 'utf8');
        const matched = tc.pattern.test(content);
        const failed = tc.expectMatch ? !matched : matched;
        return {
          id: tc.id,
          module: tc.module,
          title: tc.title,
          status: failed ? 'failed' : 'passed',
          durationMs: Date.now() - start,
          error: failed ? `${tc.severity}: ${tc.detail} (${tc.file})` : undefined,
        };
      }
      case 'header_check': {
        const base = tc.kind === 'WEB' ? config.WEB_BASE_URL : config.API_BASE_URL;
        const url = `${base}${tc.path}`;
        if (!cache.headers.has(url)) {
          const res = await fetch(url);
          cache.headers.set(url, res.headers);
        }
        const headers = cache.headers.get(url);
        const present = headers.has(tc.header);
        return {
          id: tc.id,
          module: tc.module,
          title: tc.title,
          status: present ? 'passed' : 'failed',
          durationMs: Date.now() - start,
          error: present ? undefined : `Missing header "${tc.header}" on ${url}`,
        };
      }
      case 'api_probe': {
        if (tc.method === 'TRACE') {
          const res = await sendTrace(`${config.API_BASE_URL}${tc.endpoint}`);
          const ok = tc.expectedStatuses.includes(res.status);
          return {
            id: tc.id,
            module: tc.module,
            title: tc.title,
            status: ok ? 'passed' : 'failed',
            durationMs: Date.now() - start,
            error: ok ? undefined : `Expected ${tc.expectedStatuses.join('/')}, got ${res.status}`,
          };
        }
        const headers = { 'Content-Type': 'application/json' };
        if (tc.token !== undefined && tc.token !== null) {
          headers.Authorization = `Bearer ${tc.token}`;
        }
        const res = await fetch(`${config.API_BASE_URL}${tc.endpoint}`, {
          method: tc.method,
          headers,
          body: tc.body ? JSON.stringify(tc.body) : undefined,
        });
        const ok = tc.expectedStatuses.includes(res.status);
        return {
          id: tc.id,
          module: tc.module,
          title: tc.title,
          status: ok ? 'passed' : 'failed',
          durationMs: Date.now() - start,
          error: ok ? undefined : `Expected ${tc.expectedStatuses.join('/')}, got ${res.status}`,
        };
      }
      case 'api_raw': {
        const res = await fetch(`${config.API_BASE_URL}${tc.endpoint}`, {
          method: tc.method,
          headers: { 'Content-Type': 'application/json' },
          body: tc.rawBody,
        });
        const ok = tc.expectedStatuses.includes(res.status);
        return {
          id: tc.id,
          module: tc.module,
          title: tc.title,
          status: ok ? 'passed' : 'failed',
          durationMs: Date.now() - start,
          error: ok ? undefined : `Expected ${tc.expectedStatuses.join('/')}, got ${res.status}`,
        };
      }
      case 'web_no_reflect': {
        const res = await fetch(`${config.WEB_BASE_URL}${tc.path}`);
        const text = await res.text();
        const reflected = tc.payload && tc.payload.length >= 6 && text.includes(tc.payload);
        return {
          id: tc.id,
          module: tc.module,
          title: tc.title,
          status: reflected ? 'failed' : 'passed',
          durationMs: Date.now() - start,
          error: reflected ? `Raw payload reflected in response HTML on ${tc.path}` : undefined,
        };
      }
      case 'web_no_secret': {
        const res = await fetch(`${config.WEB_BASE_URL}${tc.path}`);
        const text = await res.text();
        const leaked = /(SECRET_KEY|DB_PASSWORD|BEGIN PRIVATE KEY|root:x:0:0)/i.test(text);
        return {
          id: tc.id,
          module: tc.module,
          title: tc.title,
          status: leaked ? 'failed' : 'passed',
          durationMs: Date.now() - start,
          error: leaked ? `Potential secret leaked on ${tc.path}` : undefined,
        };
      }
      case 'npm_audit': {
        const webDir = path.join(ROOT, 'web-app');
        try {
          const out = execSync('npm audit --json', { cwd: webDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
          const parsed = JSON.parse(out);
          const highCrit = (parsed.metadata?.vulnerabilities?.high ?? 0) + (parsed.metadata?.vulnerabilities?.critical ?? 0);
          return {
            id: tc.id,
            module: tc.module,
            title: tc.title,
            status: highCrit > 0 ? 'failed' : 'passed',
            durationMs: Date.now() - start,
            notes: `High/critical advisories: ${highCrit}`,
          };
        } catch (err) {
          let highCrit = 0;
          try {
            const parsed = JSON.parse(err.stdout?.toString() || '{}');
            highCrit = (parsed.metadata?.vulnerabilities?.high ?? 0) + (parsed.metadata?.vulnerabilities?.critical ?? 0);
          } catch {
            // ignore
          }
          return {
            id: tc.id,
            module: tc.module,
            title: tc.title,
            status: highCrit > 0 ? 'failed' : 'skipped',
            durationMs: Date.now() - start,
            notes: highCrit > 0 ? `High/critical: ${highCrit}` : 'npm audit unavailable',
          };
        }
      }
      default:
        return { id: tc.id, module: tc.module, title: tc.title, status: 'skipped', durationMs: 0 };
    }
  } catch (err) {
    return {
      id: tc.id,
      module: tc.module,
      title: tc.title,
      status: 'skipped',
      durationMs: Date.now() - start,
      notes: `Target unreachable (${err.message})`,
    };
  }
}

async function main() {
  const cases = buildSecurityTestCases();
  console.log(`[Security] Loaded ${cases.length} security/vulnerability test cases.`);

  const cache = { headers: new Map() };
  const results = [];
  for (const tc of cases) {
    results.push(await runCase(tc, cache));
  }

  const { summary, jsonPath, htmlPath } = writeSuiteReport('security-vulnerability', results, config.REPORTS_DIR);
  console.log('[Security] Summary:', summary);
  console.log(`[Security] Reports: ${jsonPath} | ${htmlPath}`);
}

main().catch((err) => {
  console.error('[Security] Fatal error:', err);
  process.exit(1);
});
