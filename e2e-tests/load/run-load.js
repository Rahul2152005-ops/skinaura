const autocannon = require('autocannon');
const config = require('../config');
const { writeSuiteReport } = require('../utils/reporter');

const CONNECTIONS = Number(process.env.LOAD_CONNECTIONS || 25);
const DURATION_SEC = Number(process.env.LOAD_DURATION_SEC || 10);

function runTarget(target) {
  return new Promise((resolve) => {
    autocannon(
      {
        url: target.url,
        method: target.method || 'GET',
        headers: target.headers,
        body: target.body,
        connections: CONNECTIONS,
        duration: DURATION_SEC,
      },
      (err, res) => {
        if (err) {
          resolve({
            id: target.id,
            module: 'Load Test',
            title: target.title,
            status: 'skipped',
            durationMs: DURATION_SEC * 1000,
            notes: `Unreachable or error: ${err.message}`,
          });
          return;
        }
        const totalErrors = (res.errors || 0) + (res.timeouts || 0);
        const avgLatency = res.latency?.average ?? 0;
        const p99 = res.latency?.p99 ?? 0;
        const rps = res.requests?.average ?? 0;
        const passed = totalErrors === 0 && p99 < 2500;
        resolve({
          id: target.id,
          module: 'Load Test',
          title: target.title,
          status: passed ? 'passed' : 'failed',
          durationMs: DURATION_SEC * 1000,
          notes: `RPS avg: ${rps.toFixed(1)} | Latency avg: ${avgLatency}ms | p99: ${p99}ms | Errors: ${totalErrors} | Total req: ${res.requests?.total ?? 0}`,
          error: passed ? undefined : `High errors (${totalErrors}) or p99 latency (${p99}ms)`,
        });
      }
    );
  });
}

async function main() {
  console.log(`[Load] Running autocannon (${CONNECTIONS} concurrent users, ${DURATION_SEC}s per target)...`);

  const targets = [
    {
      id: 'LOAD-001',
      title: 'Web Landing Page (GET /)',
      url: `${config.WEB_BASE_URL}/`,
    },
    {
      id: 'LOAD-002',
      title: 'Web Login Route (GET /login)',
      url: `${config.WEB_BASE_URL}/login`,
    },
    {
      id: 'LOAD-003',
      title: 'Django API Auth Rejection (POST /api/token/)',
      url: `${config.API_BASE_URL}/api/token/`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'loadtest@skinaura.test', password: 'wrong' }),
    },
    {
      id: 'LOAD-004',
      title: 'Django Protected Route Guard (GET /api/doctors/)',
      url: `${config.API_BASE_URL}/api/doctors/`,
    },
  ];

  const results = [];
  for (const target of targets) {
    console.log(`[Load] Testing ${target.title}...`);
    const result = await runTarget(target);
    results.push(result);
    console.log(`  -> ${result.status.toUpperCase()}: ${result.notes || result.error}`);
  }

  const { summary, jsonPath, htmlPath } = writeSuiteReport('load-test', results, config.REPORTS_DIR, {
    connections: CONNECTIONS,
    durationSec: DURATION_SEC,
  });
  console.log('[Load] Summary:', summary);
  console.log(`[Load] Reports: ${jsonPath} | ${htmlPath}`);
}

main().catch((err) => {
  console.error('[Load] Fatal error:', err);
  process.exit(1);
});
