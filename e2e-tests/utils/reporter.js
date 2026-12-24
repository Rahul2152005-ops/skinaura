const fs = require('fs');
const path = require('path');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function writeSuiteReport(suiteName, results, reportsDir, extraSummary = {}) {
  ensureDir(reportsDir);

  const summary = {
    suite: suiteName,
    generatedAt: new Date().toISOString(),
    total: results.length,
    passed: results.filter((r) => r.status === 'passed').length,
    failed: results.filter((r) => r.status === 'failed').length,
    skipped: results.filter((r) => r.status === 'skipped').length,
    durationMs: results.reduce((sum, r) => sum + (r.durationMs || 0), 0),
    ...extraSummary,
  };

  const jsonPath = path.join(reportsDir, `${suiteName}-report.json`);
  fs.writeFileSync(jsonPath, JSON.stringify({ summary, results }, null, 2), 'utf8');

  const rows = results
    .map(
      (r) => `
      <tr class="${r.status}">
        <td>${escapeHtml(r.id)}</td>
        <td>${escapeHtml(r.module)}</td>
        <td>${escapeHtml(r.title)}</td>
        <td><span class="badge ${r.status}">${escapeHtml(r.status.toUpperCase())}</span></td>
        <td>${r.durationMs ?? 0} ms</td>
        <td>${escapeHtml(r.error || r.notes || '')}</td>
      </tr>`
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>SkinAura Report — ${escapeHtml(suiteName)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 24px; background: #f9fafb; color: #1a1a2e; }
    h1 { margin: 0 0 8px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin: 16px 0 24px; }
    .card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 14px; }
    .card .label { font-size: 12px; color: #757575; text-transform: uppercase; }
    .card .val { font-size: 26px; font-weight: 800; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb; }
    th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid #f1f5f9; font-size: 13px; vertical-align: top; }
    th { background: #f3e5f5; color: #4a148c; font-weight: 700; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .badge.passed { background: #e8f5e9; color: #2e7d32; }
    .badge.failed { background: #fef2f2; color: #b91c1c; }
    .badge.skipped { background: #fef3c7; color: #92400e; }
  </style>
</head>
<body>
  <h1>SkinAura — ${escapeHtml(suiteName)} Report</h1>
  <p>Generated: ${escapeHtml(summary.generatedAt)}</p>
  <div class="cards">
    <div class="card"><div class="label">Total Cases</div><div class="val">${summary.total}</div></div>
    <div class="card"><div class="label">Passed</div><div class="val" style="color:#2e7d32">${summary.passed}</div></div>
    <div class="card"><div class="label">Failed</div><div class="val" style="color:#b91c1c">${summary.failed}</div></div>
    <div class="card"><div class="label">Skipped</div><div class="val" style="color:#92400e">${summary.skipped}</div></div>
    <div class="card"><div class="label">Duration</div><div class="val">${(summary.durationMs / 1000).toFixed(2)}s</div></div>
  </div>
  <table>
    <thead>
      <tr><th>ID</th><th>Module</th><th>Test Case</th><th>Status</th><th>Duration</th><th>Details</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;

  const htmlPath = path.join(reportsDir, `${suiteName}-report.html`);
  fs.writeFileSync(htmlPath, html, 'utf8');

  const excelPath = path.join(reportsDir, 'SkinAura-Master-Test-Report.xlsx');
  try {
    const { updateMasterExcelReport } = require('./excel-reporter');
    updateMasterExcelReport(reportsDir)
      .then((p) => console.log(`[Excel] Master report updated: ${p}`))
      .catch((err) => console.warn(`[Excel] Could not update master report: ${err.message}`));
  } catch {
    console.warn('[Excel] exceljs not installed yet — run "npm install" in e2e-tests/ to generate .xlsx');
  }

  return { summary, jsonPath, htmlPath, excelPath };
}

module.exports = { ensureDir, writeSuiteReport };
