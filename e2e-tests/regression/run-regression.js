const config = require('../config');
const { writeSuiteReport } = require('../utils/reporter');

async function check(id, module, title, fn) {
  const start = Date.now();
  try {
    const notes = await fn();
    return { id, module, title, status: 'passed', durationMs: Date.now() - start, notes };
  } catch (err) {
    return { id, module, title, status: 'failed', durationMs: Date.now() - start, error: err.message };
  }
}

async function main() {
  const results = [];

  const endpoints = [
    ['GET', '/api/my-scans/count/', [401]],
    ['POST', '/api/scan/upload/', [401]],
    ['POST', '/api/scan/detect/', [401]],
    ['POST', '/api/scan/save/', [401]],
    ['GET', '/api/scan/history/', [401]],
    ['GET', '/api/scan-history/', [401]],
    ['DELETE', '/api/delete-scan/1/', [401]],
    ['GET', '/api/patient/profile/', [401]],
    ['PUT', '/api/patient/profile/', [401]],
    ['GET', '/api/doctors/', [401]],
    ['POST', '/api/consultation/create/', [401]],
    ['GET', '/api/consultation/history/', [401]],
    ['DELETE', '/api/consultation/delete/1/', [401]],
    ['GET', '/api/patient/case/1/', [401]],
    ['GET', '/api/patient/latest-case/', [401]],
    ['GET', '/api/doctor/dashboard/stats/', [401]],
    ['GET', '/api/doctor/profile/', [401]],
    ['PUT', '/api/doctor/profile/', [401]],
    ['GET', '/api/doctor/patient-cases/', [401]],
    ['GET', '/api/doctor/case/1/', [401]],
    ['PUT', '/api/doctor/case/1/', [401]],
  ];

  let seq = 1;
  for (const [method, endpoint, expected] of endpoints) {
    results.push(
      await check(
        `REG-${String(seq++).padStart(3, '0')}`,
        'API Contract',
        `${method} ${endpoint} enforces auth (${expected.join('/')})`,
        async () => {
          const res = await fetch(`${config.API_BASE_URL}${endpoint}`, { method });
          if (!expected.includes(res.status)) {
            throw new Error(`Expected ${expected.join('/')}, got ${res.status}`);
          }
          return `HTTP ${res.status}`;
        }
      )
    );
  }

  // Web routes regression
  const webRoutes = ['/', '/login', '/register', '/forgot-password'];
  for (const route of webRoutes) {
    results.push(
      await check(
        `REG-${String(seq++).padStart(3, '0')}`,
        'Web Routes',
        `GET ${route} serves SPA index cleanly (200)`,
        async () => {
          const res = await fetch(`${config.WEB_BASE_URL}${route}`);
          if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
          const html = await res.text();
          if (!html.includes('root')) throw new Error('Missing #root container in HTML');
          return 'HTTP 200 + #root OK';
        }
      )
    );
  }

  // Auth endpoint contract regression
  results.push(
    await check(`REG-${String(seq++).padStart(3, '0')}`, 'Auth Regression', 'POST /api/token/ rejects wrong creds (401)', async () => {
      const res = await fetch(`${config.API_BASE_URL}/api/token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'reg@skinaura.test', password: 'wrong' }),
      });
      if (res.status !== 401) throw new Error(`Expected 401, got ${res.status}`);
      return 'HTTP 401';
    })
  );

  results.push(
    await check(`REG-${String(seq++).padStart(3, '0')}`, 'Auth Regression', 'POST /api/simple-reset-password/ rejects empty body (400)', async () => {
      const res = await fetch(`${config.API_BASE_URL}/api/simple-reset-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
      return 'HTTP 400';
    })
  );

  const { summary, jsonPath, htmlPath } = writeSuiteReport('regression', results, config.REPORTS_DIR);
  console.log('[Regression] Summary:', summary);
  console.log(`[Regression] Reports: ${jsonPath} | ${htmlPath}`);
}

main().catch((err) => {
  console.error('[Regression] Fatal error:', err);
  process.exit(1);
});
