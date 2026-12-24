# SkinAura E2E, Security & Load Testing Suite (Node.js)

Unified Node.js testing framework covering:

- **400 Selenium Web E2E test cases** (`selenium/test-cases.js`, `selenium/run-selenium.js`)
- **400 Appium Android E2E test cases** (`appium/test-cases.js`, `appium/run-appium.js`)
- **Security & Vulnerability Audit** (`security/run-security.js` — SAST config checks, `npm audit`, live HTTP header & SQLi/auth probes)
- **Load Testing** (`load/run-load.js` — `autocannon` RPS, latency, p99, error counts)
- **GitHub Actions CI Workflow** (`.github/workflows/e2e-tests.yml`) with downloadable HTML/JSON reports, logs, and failure screenshots.

## Run Locally

```powershell
cd e2e-tests
npm install

# 400 Selenium Web tests (requires Django on :8000 and Vite on :5173)
npm run test:web

# Security & Vulnerability Audit
npm run test:security

# Load Testing (default: 25 concurrent users, 10s per endpoint)
npm run test:load

# Export 400-case Appium Android catalog without an emulator
npm run test:android:dry

# Run Appium Android tests against a running Appium 2 server + emulator/device
npm run test:android
# Manually rebuild the auto-updated Master Excel Report
npm run report:excel
```

Reports are written to `e2e-tests/reports/` as `.html`, `.json`, and the auto-updated **`SkinAura-Master-Test-Report.xlsx`** (containing `Summary`, `All Results`, and one tab per test suite).

## Download Artifacts from GitHub Actions

1. Open your repository on GitHub → **Actions** tab.
2. Select the latest **SkinAura E2E, Security & Load Tests** run.
3. Scroll to **Artifacts** at the bottom and download:
   - `skinaura-web-security-load-reports`
   - `skinaura-android-appium-reports`
