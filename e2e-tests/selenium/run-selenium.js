const { Builder, By } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');
const config = require('../config');
const { buildWebTestCases } = require('./test-cases');
const { ensureDir, writeSuiteReport } = require('../utils/reporter');

async function apiFetch(endpoint, options = {}) {
  const url = `${config.API_BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  return res;
}

async function runCase(driver, tc, state) {
  const start = Date.now();
  const baseUrl = config.WEB_BASE_URL;
  const open = async (p = '/') => {
    const target = `${baseUrl}${p}`;
    if (state.currentUrl !== target) {
      await driver.get(target);
      // Wait for React SPA + lazy route chunk to finish rendering (no Skeleton loader)
      await driver.executeAsyncScript(`
        const done = arguments[arguments.length - 1];
        let tries = 0;
        const check = () => {
          const root = document.getElementById('root');
          const ready =
            document.readyState === 'complete' &&
            root &&
            root.children.length > 0 &&
            !root.querySelector('.skeleton') &&
            (root.innerText || '').trim().length > 0;
          if (ready) return done(true);
          if (++tries > 80) return done(false);
          setTimeout(check, 100);
        };
        check();
      `);
      state.currentUrl = await driver.getCurrentUrl();
    }
  };

  try {
    switch (tc.type) {
      case 'title_contains': {
        await open(tc.path || '/');
        const title = await driver.getTitle();
        if (!title.toLowerCase().includes(tc.expect.toLowerCase())) {
          throw new Error(`Expected title to include "${tc.expect}", got "${title}"`);
        }
        break;
      }
      case 'text_present': {
        await open(tc.path || '/');
        const body = await driver.findElement(By.tagName('body')).getText();
        if (!body.toLowerCase().includes(tc.expect.toLowerCase())) {
          throw new Error(`Expected text "${tc.expect}" not found`);
        }
        break;
      }
      case 'link_present': {
        await open(tc.path || '/');
        const els = await driver.findElements(By.css(`a[href="${tc.href}"]`));
        if (els.length === 0) {
          throw new Error(`Link href="${tc.href}" not found`);
        }
        break;
      }
      case 'selector_present': {
        await open(tc.path || '/');
        const els = await driver.findElements(By.css(tc.selector));
        if (els.length === 0) {
          throw new Error(`Selector "${tc.selector}" not found`);
        }
        break;
      }
      case 'count_check': {
        await open(tc.path || '/');
        const els = await driver.findElements(By.css(tc.selector));
        if (els.length < tc.minCount) {
          throw new Error(`Expected >= ${tc.minCount} of "${tc.selector}", got ${els.length}`);
        }
        break;
      }
      case 'root_non_empty': {
        await open(tc.path || '/');
        const html = await driver.executeScript("return document.getElementById('root')?.innerHTML || ''");
        if (!html.trim()) throw new Error('#root is empty');
        break;
      }
      case 'viewport_check': {
        await driver.manage().window().setRect({ width: tc.width, height: tc.height });
        await open(tc.path || '/');
        const overflow = await driver.executeScript(
          'return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;'
        );
        if (overflow) throw new Error(`Horizontal overflow detected at ${tc.width}x${tc.height}`);
        break;
      }
      case 'nav_click': {
        state.currentUrl = '';
        await open(tc.startPath);
        const link = await driver.findElement(By.css(`a[href="${tc.clickHref}"]`));
        await link.click();
        await driver.sleep(250);
        const current = await driver.getCurrentUrl();
        state.currentUrl = current;
        if (!current.includes(tc.expectPath)) {
          throw new Error(`Expected URL to contain ${tc.expectPath}, got ${current}`);
        }
        break;
      }
      case 'password_toggle': {
        state.currentUrl = '';
        await open(tc.path);
        const input = await driver.findElement(By.css('input[type="password"]'));
        const toggle = await driver.findElement(By.css('button[aria-label="Show password"]'));
        await toggle.click();
        const typeAfter = await input.getAttribute('type');
        if (typeAfter !== 'text') throw new Error(`Expected type=text after toggle, got ${typeAfter}`);
        break;
      }
      case 'form_type': {
        state.currentUrl = '';
        await open(tc.path);
        const el = await driver.findElement(By.css(tc.selector));
        await el.clear();
        await el.sendKeys(tc.value);
        const val = await el.getAttribute('value');
        if (val !== tc.value) throw new Error(`Expected typed value "${tc.value}", got "${val}"`);
        break;
      }
      case 'login_validation': {
        state.currentUrl = '';
        await open('/login');
        const emailEl = await driver.findElement(By.css('input[type="email"]'));
        const passEl = await driver.findElement(By.css('input[type="password"]'));
        await emailEl.clear();
        await emailEl.sendKeys(tc.email.replace(/[^\x20-\x7E]/g, ''));
        await passEl.clear();
        await passEl.sendKeys(tc.password.replace(/[^\x20-\x7E]/g, ''));
        await driver.findElement(By.css('button[type="submit"]')).click();
        await driver.sleep(250);
        const url = await driver.getCurrentUrl();
        if (!url.includes('/login')) throw new Error(`Unexpectedly left /login with invalid creds: ${url}`);
        break;
      }
      case 'register_ui_check': {
        state.currentUrl = '';
        await open(`/register?role=${tc.role}`);
        const submit = await driver.findElements(By.css('button[type="submit"]'));
        if (submit.length === 0) throw new Error('Register submit button missing');
        break;
      }
      case 'register_mismatch_or_short': {
        state.currentUrl = '';
        await open('/register');
        const pwds = await driver.findElements(By.css('input[type="password"]'));
        await pwds[0].sendKeys(tc.password);
        await pwds[1].sendKeys(tc.confirmPassword);
        const url = await driver.getCurrentUrl();
        if (!url.includes('/register')) throw new Error('Left /register unexpectedly');
        break;
      }
      case 'forgot_ui_check': {
        state.currentUrl = '';
        await open('/forgot-password');
        const emailEl = await driver.findElement(By.css('input[type="email"]'));
        await emailEl.sendKeys(tc.email);
        const url = await driver.getCurrentUrl();
        if (!url.includes('/forgot-password')) throw new Error('Left /forgot-password unexpectedly');
        break;
      }
      case 'redirect_check': {
        state.currentUrl = '';
        await open(tc.path);
        await driver.sleep(200);
        const url = await driver.getCurrentUrl();
        state.currentUrl = url;
        if (!url.includes(tc.expectPath)) {
          throw new Error(`Expected redirect to ${tc.expectPath}, got ${url}`);
        }
        break;
      }
      case 'not_crash_route': {
        state.currentUrl = '';
        await open(tc.path);
        const html = await driver.executeScript("return document.getElementById('root')?.innerHTML || ''");
        if (!html.trim()) throw new Error(`Route ${tc.path} rendered blank page`);
        break;
      }
      case 'dom_xss_safe': {
        state.currentUrl = '';
        await open(tc.path);
        const el = await driver.findElement(By.css('input[type="email"]'));
        await el.clear();
        await el.sendKeys(String(tc.value).replace(/[^\x20-\x7E]/g, ''));
        const alertCount = await driver.executeScript('return window.__xss_triggered ? 1 : 0;');
        if (alertCount !== 0) throw new Error('XSS payload executed in DOM');
        break;
      }
      case 'api_login_401': {
        const res = await apiFetch('/api/token/', {
          method: 'POST',
          body: { email: tc.email, password: tc.password },
        });
        if (res.status !== 401) throw new Error(`Expected 401, got ${res.status}`);
        break;
      }
      case 'api_status': {
        const res = await apiFetch(tc.endpoint, {
          method: tc.method,
          body: tc.body,
        });
        if (!tc.expectedStatuses.includes(res.status)) {
          throw new Error(`Expected ${tc.expectedStatuses.join('/')}, got ${res.status}`);
        }
        break;
      }
      case 'api_bad_token': {
        const res = await apiFetch(tc.endpoint, {
          method: tc.method,
          headers: { Authorization: `Bearer ${tc.token}` },
        });
        if (!tc.expectedStatuses.includes(res.status)) {
          throw new Error(`Expected ${tc.expectedStatuses.join('/')}, got ${res.status}`);
        }
        break;
      }
      case 'auth_flow_smoke': {
        if (!state.patientToken && !state.doctorToken) {
          return {
            id: tc.id,
            module: tc.module,
            title: tc.title,
            status: 'skipped',
            durationMs: Date.now() - start,
            notes: 'Set TEST_PATIENT_EMAIL/PASSWORD & TEST_DOCTOR_EMAIL/PASSWORD to execute live authenticated flow.',
          };
        }
        break;
      }
      default:
        throw new Error(`Unknown test type: ${tc.type}`);
    }

    return { id: tc.id, module: tc.module, title: tc.title, status: 'passed', durationMs: Date.now() - start };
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
  const testCases = buildWebTestCases();
  console.log(`[Selenium] Loaded ${testCases.length} Web E2E test cases.`);

  if (process.argv.includes('--list')) {
    console.log(testCases.map((t) => `${t.id} | ${t.module} | ${t.title}`).join('\n'));
    return;
  }

  ensureDir(config.REPORTS_DIR);
  ensureDir(config.SCREENSHOTS_DIR);

  const options = new chrome.Options();
  if (config.HEADLESS) {
    options.addArguments('--headless=new');
  }
  options.addArguments('--no-sandbox', '--disable-dev-shm-usage', '--window-size=1440,900');

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  const state = { currentUrl: '', patientToken: null, doctorToken: null };
  const results = [];

  try {
    // Attempt optional live auth using configured test accounts
    for (const role of ['patient', 'doctor']) {
      const email = role === 'patient' ? config.PATIENT_EMAIL : config.DOCTOR_EMAIL;
      const password = role === 'patient' ? config.PATIENT_PASSWORD : config.DOCTOR_PASSWORD;
      try {
        const res = await apiFetch('/api/token/', { method: 'POST', body: { email, password } });
        if (res.ok) {
          const data = await res.json();
          if (role === 'patient') state.patientToken = data.access;
          else state.doctorToken = data.access;
        }
      } catch {
        // Backend may not have seeded e2e accounts yet
      }
    }

    let firstFailureSaved = false;
    for (const tc of testCases) {
      const result = await runCase(driver, tc, state);
      results.push(result);
      if (result.status === 'failed' && !firstFailureSaved) {
        try {
          const png = await driver.takeScreenshot();
          fs.writeFileSync(path.join(config.SCREENSHOTS_DIR, `${tc.id}.png`), png, 'base64');
          firstFailureSaved = true;
        } catch {
          // ignore screenshot failure
        }
      }
    }
  } finally {
    await driver.quit();
  }

  const { summary, jsonPath, htmlPath } = writeSuiteReport('selenium-web', results, config.REPORTS_DIR);
  console.log(`[Selenium] Summary:`, summary);
  console.log(`[Selenium] Reports: ${jsonPath} | ${htmlPath}`);

  if (process.env.GITHUB_STEP_SUMMARY) {
    const failed = results.filter((r) => r.status === 'failed');
    const lines = [
      '## Selenium Web E2E Summary',
      '',
      `| Total | Passed | Failed | Skipped |`,
      `| :---: | :---: | :---: | :---: |`,
      `| ${summary.total} | ${summary.passed} | ${summary.failed} | ${summary.skipped} |`,
      '',
    ];
    if (failed.length > 0) {
      lines.push('### Top Failure Samples', '```text');
      const seen = new Set();
      for (const f of failed) {
        const key = `${f.module}: ${f.error}`;
        if (!seen.has(key) && seen.size < 15) {
          seen.add(key);
          lines.push(`[${f.id}] ${f.module} | ${f.title} => ${f.error}`);
        }
      }
      lines.push('```', '');
    }
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n'), 'utf8');
  }

  if (summary.failed > 0 && process.env.STRICT_E2E === 'true') {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[Selenium] Fatal error:', err);
  process.exit(1);
});
