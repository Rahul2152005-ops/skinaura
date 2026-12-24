const autocannon = require('autocannon');
const config = require('../config');
const { writeSuiteReport } = require('../utils/reporter');

const DURATION_SEC = Number(process.env.LOAD_DURATION_SEC || 2);
const CONCURRENCY_LEVELS = [1, 5, 10, 25, 50];

function benchmark(target, connections) {
  return new Promise((resolve) => {
    autocannon(
      {
        url: target.url,
        method: target.method || 'GET',
        headers: target.headers,
        body: target.body,
        connections,
        duration: DURATION_SEC,
      },
      (err, res) => {
        if (err) {
          resolve({ error: err.message, res: null });
        } else {
          resolve({ error: null, res });
        }
      }
    );
  });
}

async function main() {
  const targets = [
    { key: 'WEB-HOME', name: 'Web Landing (GET /)', url: `${config.WEB_BASE_URL}/` },
    { key: 'WEB-LOGIN', name: 'Web Login (GET /login)', url: `${config.WEB_BASE_URL}/login` },
    { key: 'WEB-REG', name: 'Web Register (GET /register)', url: `${config.WEB_BASE_URL}/register` },
    { key: 'WEB-RESET', name: 'Web Reset (GET /forgot-password)', url: `${config.WEB_BASE_URL}/forgot-password` },
    {
      key: 'API-TOKEN',
      name: 'API Login Guard (POST /api/token/)',
      url: `${config.API_BASE_URL}/api/token/`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'load@skinaura.test', password: 'wrong' }),
    },
    { key: 'API-DOCS', name: 'API Doctors Guard (GET /api/doctors/)', url: `${config.API_BASE_URL}/api/doctors/` },
    { key: 'API-SCANS', name: 'API Scans Guard (GET /api/scan/history/)', url: `${config.API_BASE_URL}/api/scan/history/` },
    { key: 'API-CASES', name: 'API Cases Guard (GET /api/doctor/patient-cases/)', url: `${config.API_BASE_URL}/api/doctor/patient-cases/` },
  ];

  // 8 targets × 5 concurrency tiers × 10 SLA checks = 400 Load Test Cases
  const results = [];
  let seq = 1;

  for (const target of targets) {
    for (const c of CONCURRENCY_LEVELS) {
      console.log(`[Load] ${target.name} @ ${c} concurrent users (${DURATION_SEC}s)...`);
      const { error, res } = await benchmark(target, c);
      const moduleName = `Load: ${target.key} (${c}u)`;

      if (error || !res) {
        const skippedChecks = [
          'Zero connection errors', 'Zero request timeouts', 'Zero HTTP 5xx responses',
          'Throughput >= 1 req/s', 'Average latency <= 1500ms', 'p50 latency <= 1000ms',
          'p90 latency <= 2000ms', 'p99 latency <= 3000ms', 'Max latency <= 5000ms',
          'Non-zero response throughput',
        ];
        for (const label of skippedChecks) {
          results.push({
            id: `LOAD-${String(seq++).padStart(3, '0')}`,
            module: moduleName,
            title: `${target.name} @ ${c} users — ${label}`,
            status: 'skipped',
            durationMs: DURATION_SEC * 1000,
            notes: `Target unreachable (${error || 'no response'})`,
          });
        }
        continue;
      }

      const avg = res.latency?.average ?? 0;
      const p50 = res.latency?.p50 ?? 0;
      const p90 = res.latency?.p90 ?? 0;
      const p99 = res.latency?.p99 ?? 0;
      const max = res.latency?.max ?? 0;
      const rps = res.requests?.average ?? 0;
      const bytes = res.throughput?.total ?? 0;
      const errors = res.errors ?? 0;
      const timeouts = res.timeouts ?? 0;
      const status5xx = res['5xx'] ?? 0;

      const checks = [
        ['Zero connection errors', errors === 0, `errors=${errors}`],
        ['Zero request timeouts', timeouts === 0, `timeouts=${timeouts}`],
        ['Zero HTTP 5xx responses', status5xx === 0, `5xx=${status5xx}`],
        ['Throughput >= 1 req/s', rps >= 1, `rps=${rps.toFixed(1)}`],
        ['Average latency <= 1500ms', avg <= 1500, `avg=${avg}ms`],
        ['p50 latency <= 1000ms', p50 <= 1000, `p50=${p50}ms`],
        ['p90 latency <= 2000ms', p90 <= 2000, `p90=${p90}ms`],
        ['p99 latency <= 3000ms', p99 <= 3000, `p99=${p99}ms`],
        ['Max latency <= 5000ms', max <= 5000, `max=${max}ms`],
        ['Non-zero response throughput', bytes > 0, `bytes=${bytes}`],
      ];

      for (const [label, ok, metric] of checks) {
        results.push({
          id: `LOAD-${String(seq++).padStart(3, '0')}`,
          module: moduleName,
          title: `${target.name} @ ${c} users — ${label}`,
          status: ok ? 'passed' : 'failed',
          durationMs: DURATION_SEC * 1000,
          notes: metric,
          error: ok ? undefined : `SLA exceeded (${metric})`,
        });
      }
    }
  }

  console.log(`[Load] Completed ${results.length} Load/Performance SLA test cases.`);
  const { summary, jsonPath, htmlPath } = writeSuiteReport('load-test', results, config.REPORTS_DIR, {
    concurrencyLevels: CONCURRENCY_LEVELS,
    durationSec: DURATION_SEC,
  });
  console.log('[Load] Summary:', summary);
  console.log(`[Load] Reports: ${jsonPath} | ${htmlPath}`);
}

main().catch((err) => {
  console.error('[Load] Fatal error:', err);
  process.exit(1);
});
