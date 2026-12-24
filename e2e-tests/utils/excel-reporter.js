const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const MASTER_FILENAME = 'SkinAura-Master-Test-Report.xlsx';

function safeSheetName(name) {
  return String(name || 'Suite')
    .replace(/[\\/?*[\]:]/g, '-')
    .slice(0, 31);
}

function styleHeaderRow(row, fillColor = 'FF6200EA') {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillColor } };
  row.alignment = { vertical: 'middle', horizontal: 'left' };
  row.height = 24;
}

function styleStatusCell(cell, status) {
  const s = String(status || '').toLowerCase();
  if (s === 'passed' || s === 'pass') {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F5E9' } };
    cell.font = { bold: true, color: { argb: 'FF2E7D32' } };
  } else if (s === 'failed' || s === 'fail') {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF2F2' } };
    cell.font = { bold: true, color: { argb: 'FFB91C1C' } };
  } else if (s === 'skipped' || s === 'partial') {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
    cell.font = { bold: true, color: { argb: 'FF92400E' } };
  }
}

async function updateMasterExcelReport(reportsDir) {
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const reportFiles = fs
    .readdirSync(reportsDir)
    .filter((f) => f.endsWith('-report.json'))
    .filter((f) => !(f.includes('-catalog-report.json') && fs.existsSync(path.join(reportsDir, 'appium-android-report.json'))))
    .sort();

  const suites = [];
  for (const file of reportFiles) {
    try {
      const raw = fs.readFileSync(path.join(reportsDir, file), 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.summary && Array.isArray(parsed.results)) {
        suites.push(parsed);
      }
    } catch {
      // Skip malformed JSON
    }
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SkinAura E2E Test Suite';
  workbook.created = new Date();
  workbook.modified = new Date();

  // 1. Summary Sheet
  const summarySheet = workbook.addWorksheet('Summary', {
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  summarySheet.mergeCells('A1:H1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = 'SkinAura — Master Test Execution Report';
  titleCell.font = { bold: true, size: 16, color: { argb: 'FF1A1A2E' } };
  titleCell.alignment = { vertical: 'middle' };
  summarySheet.getRow(1).height = 30;

  summarySheet.mergeCells('A2:H2');
  const subCell = summarySheet.getCell('A2');
  subCell.value = `Last Updated: ${new Date().toISOString()}  |  Suites Included: ${suites.length}`;
  subCell.font = { italic: true, size: 10, color: { argb: 'FF757575' } };
  summarySheet.getRow(2).height = 20;

  summarySheet.addRow([]);
  const sumHeader = summarySheet.addRow([
    'Suite',
    'Total Cases',
    'Passed',
    'Failed',
    'Skipped',
    'Pass Rate (%)',
    'Duration (s)',
    'Last Run (UTC)',
  ]);
  styleHeaderRow(sumHeader, 'FF6200EA');

  let grandTotal = 0;
  let grandPassed = 0;
  let grandFailed = 0;
  let grandSkipped = 0;
  let grandDurationMs = 0;

  for (const s of suites) {
    const sum = s.summary;
    const total = sum.total || 0;
    const passed = sum.passed || 0;
    const failed = sum.failed || 0;
    const skipped = sum.skipped || 0;
    const durationMs = sum.durationMs || 0;
    const passRate = total > 0 ? Number(((passed / total) * 100).toFixed(1)) : 0;

    grandTotal += total;
    grandPassed += passed;
    grandFailed += failed;
    grandSkipped += skipped;
    grandDurationMs += durationMs;

    summarySheet.addRow([
      sum.suite,
      total,
      passed,
      failed,
      skipped,
      passRate,
      Number((durationMs / 1000).toFixed(2)),
      sum.generatedAt || '',
    ]);
  }

  const grandRate = grandTotal > 0 ? Number(((grandPassed / grandTotal) * 100).toFixed(1)) : 0;
  const totalRow = summarySheet.addRow([
    'GRAND TOTAL',
    grandTotal,
    grandPassed,
    grandFailed,
    grandSkipped,
    grandRate,
    Number((grandDurationMs / 1000).toFixed(2)),
    new Date().toISOString(),
  ]);
  totalRow.font = { bold: true, size: 11, color: { argb: 'FF1A1A2E' } };
  totalRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3E5F5' } };

  summarySheet.columns = [
    { width: 28 }, { width: 14 }, { width: 12 }, { width: 12 },
    { width: 12 }, { width: 15 }, { width: 14 }, { width: 26 },
  ];

  // 2. Flow Table Sheet (grouped by Suite -> Module)
  const flowSheet = workbook.addWorksheet('Flow Table', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  const flowHeader = flowSheet.addRow([
    'Flow ID',
    'Platform / Suite',
    'Module / Flow Name',
    'Total Cases',
    'Passed',
    'Failed',
    'Skipped',
    'Pass Rate (%)',
    'Overall Status',
  ]);
  styleHeaderRow(flowHeader, 'FF06B6D4');

  let flowSeq = 1;
  for (const s of suites) {
    const groups = new Map();
    for (const r of s.results) {
      const key = r.module || 'General';
      if (!groups.has(key)) {
        groups.set(key, { total: 0, passed: 0, failed: 0, skipped: 0 });
      }
      const g = groups.get(key);
      g.total++;
      if (r.status === 'passed') g.passed++;
      else if (r.status === 'failed') g.failed++;
      else g.skipped++;
    }

    for (const [modName, g] of groups.entries()) {
      const rate = g.total > 0 ? Number(((g.passed / g.total) * 100).toFixed(1)) : 0;
      const overall =
        g.failed > 0 ? 'FAILED' : g.skipped === g.total ? 'SKIPPED' : g.skipped > 0 ? 'PARTIAL' : 'PASSED';
      const row = flowSheet.addRow([
        `FLOW-${String(flowSeq++).padStart(3, '0')}`,
        s.summary.suite,
        modName,
        g.total,
        g.passed,
        g.failed,
        g.skipped,
        rate,
        overall,
      ]);
      styleStatusCell(row.getCell(9), overall);
    }
  }

  flowSheet.autoFilter = 'A1:I1';
  flowSheet.columns = [
    { width: 12 }, { width: 24 }, { width: 32 }, { width: 12 },
    { width: 10 }, { width: 10 }, { width: 10 }, { width: 14 }, { width: 15 },
  ];

  // 3. Combined All Results Sheet
  const allSheet = workbook.addWorksheet('All Results', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  const allHeader = allSheet.addRow([
    'Suite', 'ID', 'Module', 'Test Case', 'Status', 'Duration (ms)', 'Details / Error',
  ]);
  styleHeaderRow(allHeader, 'FF1A1A2E');

  for (const s of suites) {
    const suiteName = s.summary.suite;
    for (const r of s.results) {
      const row = allSheet.addRow([
        suiteName,
        r.id,
        r.module,
        r.title,
        String(r.status || '').toUpperCase(),
        r.durationMs ?? 0,
        r.error || r.notes || '',
      ]);
      styleStatusCell(row.getCell(5), r.status);
    }
  }

  allSheet.autoFilter = 'A1:G1';
  allSheet.columns = [
    { width: 24 }, { width: 12 }, { width: 24 }, { width: 54 },
    { width: 12 }, { width: 14 }, { width: 56 },
  ];

  // 4. Individual Suite Tabs
  const usedNames = new Set(['Summary', 'Flow Table', 'All Results']);
  for (const s of suites) {
    let tabName = safeSheetName(s.summary.suite);
    if (usedNames.has(tabName)) {
      tabName = safeSheetName(`${s.summary.suite}-${usedNames.size}`);
    }
    usedNames.add(tabName);

    const ws = workbook.addWorksheet(tabName, {
      views: [{ state: 'frozen', ySplit: 1 }],
    });
    const header = ws.addRow(['ID', 'Module', 'Test Case', 'Status', 'Duration (ms)', 'Details / Error']);
    const color = s.summary.suite.includes('appium')
      ? 'FF06B6D4'
      : s.summary.suite.includes('security')
        ? 'FFB91C1C'
        : s.summary.suite.includes('load')
          ? 'FF2E7D32'
          : 'FF8C45FF';
    styleHeaderRow(header, color);

    for (const r of s.results) {
      const row = ws.addRow([
        r.id,
        r.module,
        r.title,
        String(r.status || '').toUpperCase(),
        r.durationMs ?? 0,
        r.error || r.notes || '',
      ]);
      styleStatusCell(row.getCell(4), r.status);
    }

    ws.autoFilter = 'A1:F1';
    ws.columns = [
      { width: 12 }, { width: 24 }, { width: 54 },
      { width: 12 }, { width: 14 }, { width: 56 },
    ];
  }

  const outPath = path.join(reportsDir, MASTER_FILENAME);
  await workbook.xlsx.writeFile(outPath);

  // Also generate the exact Markdown summary table for GitHub Actions ($GITHUB_STEP_SUMMARY)
  const executed = grandPassed + grandFailed;
  const passRateExecuted = executed > 0 ? ((grandPassed / executed) * 100).toFixed(2) : '0.00';
  const mdLines = [
    '## SkinAura — Master Test Report',
    '',
    '| Metric | Value |',
    '| :--- | :--- |',
    `| Total Unique Designed | ${grandTotal} |`,
    `| Executed | ${executed} |`,
    `| Passed | ${grandPassed} |`,
    `| Failed | ${grandFailed} |`,
    '| Blocked | 0 |',
    `| Skipped | ${grandSkipped} |`,
    `| Pass Rate | ${passRateExecuted}% |`,
    '',
    '### Suite Breakdown',
    '',
    '| Suite | Total | Passed | Failed | Skipped | Pass Rate |',
    '| :--- | :---: | :---: | :---: | :---: | :---: |',
    ...suites.map((s) => {
      const sum = s.summary;
      const tot = sum.total || 0;
      const pass = sum.passed || 0;
      const fail = sum.failed || 0;
      const skip = sum.skipped || 0;
      const ex = pass + fail;
      const rate = ex > 0 ? `${((pass / ex) * 100).toFixed(1)}%` : '0.0%';
      return `| ${sum.suite} | ${tot} | ${pass} | ${fail} | ${skip} | ${rate} |`;
    }),
    '',
  ];
  const markdown = mdLines.join('\n');
  fs.writeFileSync(path.join(reportsDir, 'MASTER-SUMMARY.md'), markdown, 'utf8');

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`, 'utf8');
  }

  return outPath;
}

module.exports = { updateMasterExcelReport, MASTER_FILENAME };

if (require.main === module) {
  const reportsDir = path.resolve(__dirname, '..', 'reports');
  updateMasterExcelReport(reportsDir)
    .then((outPath) => console.log(`[Excel] Master report updated: ${outPath}`))
    .catch((err) => {
      console.error('[Excel] Failed to update master report:', err);
      process.exit(1);
    });
}
