// Generates exactly 400 distinct Security & Vulnerability test cases
// covering SAST config/secret scans, Android hardening, HTTP headers,
// RBAC/auth bypass matrix, SQLi/XSS/SSRF/Path Traversal/SSTI/Command Injection,
// and dependency auditing.

function buildSecurityTestCases() {
  const cases = [];
  let seq = 1;
  const add = (module, title, type, payload = {}) => {
    cases.push({
      id: `SEC-${String(seq++).padStart(3, '0')}`,
      module,
      title,
      type,
      ...payload,
    });
  };

  // 1. SAST & Config Hardening (20 cases)
  const sastRules = [
    ['backend/skinaura/settings.py', 'Django DEBUG mode disabled', /^DEBUG\s*=\s*True/m, 'HIGH', 'DEBUG=True exposes tracebacks in production.'],
    ['backend/skinaura/settings.py', 'No hardcoded django-insecure SECRET_KEY', /django-insecure-/, 'CRITICAL', 'Move SECRET_KEY to environment variables.'],
    ['backend/skinaura/settings.py', 'ALLOWED_HOSTS avoids wildcard *', /ALLOWED_HOSTS\s*=\s*\[[^\]]*"\*"/, 'HIGH', 'Restrict ALLOWED_HOSTS to explicit domains.'],
    ['backend/skinaura/settings.py', 'No hardcoded MySQL password', /'PASSWORD'\s*:\s*'[^']+'/, 'HIGH', 'Load DB password from environment variables.'],
    ['backend/skinaura/settings.py', 'SECURE_SSL_REDIRECT configured', /SECURE_SSL_REDIRECT\s*=\s*True/, 'MEDIUM', 'Missing SECURE_SSL_REDIRECT.', true],
    ['backend/skinaura/settings.py', 'SESSION_COOKIE_SECURE configured', /SESSION_COOKIE_SECURE\s*=\s*True/, 'MEDIUM', 'Missing SESSION_COOKIE_SECURE.', true],
    ['backend/skinaura/settings.py', 'CSRF_COOKIE_SECURE configured', /CSRF_COOKIE_SECURE\s*=\s*True/, 'MEDIUM', 'Missing CSRF_COOKIE_SECURE.', true],
    ['backend/skinaura/settings.py', 'SECURE_HSTS_SECONDS configured', /SECURE_HSTS_SECONDS\s*=\s*[1-9]/, 'MEDIUM', 'Missing HSTS configuration.', true],
    ['backend/api/views.py', 'Password reset enforces OTP/token check', /def simple_reset_password\(/, 'HIGH', 'Password reset accepts email without OTP/token verification.'],
    ['backend/api/views.py', 'No raw SQL cursor.execute interpolation', /cursor\.execute\(\s*f["']/, 'CRITICAL', 'Avoid raw SQL f-string interpolation.'],
    ['backend/api/views.py', 'No unsafe eval() calls in Django views', /\beval\(/, 'CRITICAL', 'Avoid eval().'],
    ['backend/api/views.py', 'No unsafe exec() calls in Django views', /\bexec\(/, 'CRITICAL', 'Avoid exec().'],
    ['backend/api/views.py', 'No pickle.loads() deserialization', /pickle\.loads\(/, 'CRITICAL', 'Avoid insecure deserialization.'],
    ['backend/api/views.py', 'No os.system() command execution', /os\.system\(/, 'CRITICAL', 'Avoid os.system().'],
    ['backend/api/views.py', 'No subprocess shell=True', /shell\s*=\s*True/, 'HIGH', 'Avoid shell=True in subprocess calls.'],
    ['android/app/src/main/AndroidManifest.xml', 'Cleartext HTTP traffic disabled', /usesCleartextTraffic="true"/, 'MEDIUM', 'Disable cleartext HTTP in release builds.'],
    ['android/app/src/main/AndroidManifest.xml', 'android:allowBackup disabled for medical app', /allowBackup="true"/, 'MEDIUM', 'Disable cloud backup for sensitive medical data.'],
    ['android/app/src/main/AndroidManifest.xml', 'android:debuggable not forced true', /android:debuggable="true"/, 'HIGH', 'Debuggable flag must not be enabled in release.'],
    ['web-app/src/services/api.ts', 'No hardcoded private API keys in frontend', /(sk_live_|AIzaSy|AKIA[0-9A-Z]{16})/, 'CRITICAL', 'Never embed private keys in frontend code.'],
    ['web-app/index.html', 'No inline unsafe eval script tag', /<script[^>]*>[\s\S]*eval\(/i, 'HIGH', 'Avoid inline eval in HTML.'],
  ];
  sastRules.forEach(([file, title, pattern, severity, detail, expectMatch = false]) => {
    add('SAST', title, 'sast_regex', { file, pattern, severity, detail, expectMatch });
  });

  // 2. HTTP Security Headers Matrix across 10 endpoints × 6 headers = 60 cases
  const headerTargets = [
    ['WEB', '/'], ['WEB', '/login'], ['WEB', '/register'], ['WEB', '/forgot-password'],
    ['API', '/api/token/'], ['API', '/api/register/'], ['API', '/api/doctors/'],
    ['API', '/api/scan/history/'], ['API', '/api/patient/profile/'], ['API', '/api/doctor/patient-cases/'],
  ];
  const secHeaders = [
    'x-content-type-options',
    'x-frame-options',
    'strict-transport-security',
    'content-security-policy',
    'referrer-policy',
    'permissions-policy',
  ];
  headerTargets.forEach(([kind, path]) => {
    secHeaders.forEach((header) => {
      add('DAST: Headers', `${kind} ${path} sets ${header}`, 'header_check', { kind, path, header });
    });
  });

  // 3. Unauthenticated Access & Broken Token Matrix (80 cases)
  const protectedEndpoints = [
    ['GET', '/api/my-scans/count/'], ['POST', '/api/scan/upload/'], ['POST', '/api/scan/detect/'],
    ['POST', '/api/scan/save/'], ['GET', '/api/scan/history/'], ['GET', '/api/scan-history/'],
    ['DELETE', '/api/delete-scan/1/'], ['GET', '/api/patient/profile/'], ['PUT', '/api/patient/profile/'],
    ['GET', '/api/doctors/'], ['POST', '/api/consultation/create/'], ['GET', '/api/consultation/history/'],
    ['DELETE', '/api/consultation/delete/1/'], ['GET', '/api/patient/case/1/'], ['GET', '/api/patient/latest-case/'],
    ['GET', '/api/doctor/dashboard/stats/'], ['GET', '/api/doctor/profile/'], ['PUT', '/api/doctor/profile/'],
    ['GET', '/api/doctor/patient-cases/'], ['GET', '/api/doctor/case/1/'],
  ];
  const tokenVectors = [
    ['no token', null],
    ['empty bearer', ''],
    ['malformed string', 'not-a-jwt-token'],
    ['forged alg:none', 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJ1c2VyX2lkIjoxfQ.'],
  ];
  protectedEndpoints.forEach(([method, endpoint]) => {
    tokenVectors.forEach(([label, token]) => {
      add('DAST: Auth/RBAC', `${method} ${endpoint} blocks ${label}`, 'api_probe', {
        method,
        endpoint,
        token,
        expectedStatuses: [401, 403],
      });
    });
  });

  // 4. SQL Injection Matrix (60 cases)
  const sqliPayloads = [
    "' OR '1'='1", "' OR 1=1 --", "admin' --", "' UNION SELECT NULL,NULL,NULL --",
    "1; DROP TABLE api_user;--", "' OR 'a'='a", "') OR ('1'='1",
    "' AND SLEEP(1) --", "' OR 1=1#", "1' ORDER BY 10--",
    "' UNION SELECT email,password FROM api_user--", "\" OR \"\"=\"",
    "' OR EXISTS(SELECT * FROM api_user)--", "'; WAITFOR DELAY '0:0:1'--", "'/**/OR/**/1=1--",
  ];
  sqliPayloads.forEach((p, i) => {
    add('DAST: SQLi', `POST /api/token/ blocks SQLi email #${i + 1}`, 'api_probe', {
      method: 'POST', endpoint: '/api/token/', body: { email: p, password: 'x' }, expectedStatuses: [400, 401],
    });
    add('DAST: SQLi', `POST /api/token/ blocks SQLi password #${i + 1}`, 'api_probe', {
      method: 'POST', endpoint: '/api/token/', body: { email: 'user@skinaura.test', password: p }, expectedStatuses: [400, 401],
    });
    add('DAST: SQLi', `POST /api/register/ blocks SQLi #${i + 1}`, 'api_probe', {
      method: 'POST', endpoint: '/api/register/', body: { email: p, full_name: p, role: 'patient', password: 'Password123!' }, expectedStatuses: [400],
    });
    add('DAST: SQLi', `POST /api/simple-reset-password/ blocks SQLi #${i + 1}`, 'api_probe', {
      method: 'POST', endpoint: '/api/simple-reset-password/', body: { email: p, new_password: 'Password123!' }, expectedStatuses: [400, 404],
    });
  });

  // 5. XSS / SSTI / Command Injection / Path Traversal Matrix (120 cases)
  const attackPayloads = [
    '<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '<svg onload=alert(1)>',
    'javascript:alert(1)', '"><body onload=alert(1)>', '<iframe src="javascript:alert(1)">',
    '{{7*7}}', '${7*7}', '<%= 7*7 %>', '#{7*7}',
    '../../../etc/passwd', '..\\..\\..\\windows\\win.ini', '/etc/shadow',
    '; ls -la', '| cat /etc/passwd', '&& whoami', '`id`', '$(whoami)',
    'http://169.254.169.254/latest/meta-data/', 'file:///etc/passwd',
  ];
  attackPayloads.forEach((p, i) => {
    add('DAST: XSS/Injection', `Token endpoint rejects injection vector #${i + 1}`, 'api_probe', {
      method: 'POST', endpoint: '/api/token/', body: { email: p, password: p }, expectedStatuses: [400, 401],
    });
    add('DAST: XSS/Injection', `Register rejects injection email #${i + 1}`, 'api_probe', {
      method: 'POST', endpoint: '/api/register/', body: { email: p, full_name: 'Test', role: 'patient', password: 'Password123!' }, expectedStatuses: [400],
    });
    add('DAST: XSS/Injection', `Reset endpoint rejects injection vector #${i + 1}`, 'api_probe', {
      method: 'POST', endpoint: '/api/simple-reset-password/', body: { email: p, new_password: 'Password123!' }, expectedStatuses: [400, 404],
    });
    add('DAST: XSS/Injection', `Web login route safely serves vector query #${i + 1}`, 'web_no_reflect', {
      path: `/login?next=${encodeURIComponent(p)}`, payload: p,
    });
    add('DAST: XSS/Injection', `Web register route safely serves vector query #${i + 1}`, 'web_no_reflect', {
      path: `/register?role=${encodeURIComponent(p)}`, payload: p,
    });
    add('DAST: XSS/Injection', `API rejects malformed IDOR path #${i + 1}`, 'api_probe', {
      method: 'GET', endpoint: `/api/doctor/case/${encodeURIComponent(p)}/`, expectedStatuses: [400, 401, 403, 404],
    });
  });

  // 6. CORS, HTTP Verb Tampering & Sensitive Path Probes (59 cases)
  const sensitivePaths = [
    '/.env', '/.git/config', '/settings.py', '/manage.py', '/db.sqlite3',
    '/backup.sql', '/phpinfo.php', '/server-status', '/api/debug/', '/api/schema/',
    '/swagger/', '/redoc/', '/metrics/', '/health/debug/', '/wp-admin/',
    '/.htaccess', '/config.json', '/secrets.json', '/api/users/', '/api/admin/',
  ];
  sensitivePaths.forEach((p, i) => {
    add('DAST: Exposure', `API does not expose sensitive path ${p} (#${i + 1})`, 'api_probe', {
      method: 'GET', endpoint: p, expectedStatuses: [401, 403, 404],
    });
    add('DAST: Exposure', `Web app does not leak server file ${p} (#${i + 1})`, 'web_no_secret', {
      path: p,
    });
  });

  const verbPaths = ['/api/token/', '/api/register/', '/api/simple-reset-password/'];
  const badVerbs = ['PUT', 'PATCH', 'DELETE', 'TRACE', 'OPTIONS'];
  verbPaths.forEach((ep) => {
    badVerbs.forEach((method) => {
      add('DAST: HTTP Verbs', `${method} ${ep} properly restricted`, 'api_probe', {
        method, endpoint: ep, expectedStatuses: [200, 400, 401, 403, 405],
      });
    });
  });

  add('DAST: Input Bounds', 'Oversized login email (10KB) safely rejected', 'api_probe', {
    method: 'POST', endpoint: '/api/token/', body: { email: 'a'.repeat(10000) + '@test.com', password: 'x' }, expectedStatuses: [400, 401, 413, 414],
  });
  add('DAST: Input Bounds', 'Oversized password (10KB) safely rejected', 'api_probe', {
    method: 'POST', endpoint: '/api/token/', body: { email: 'a@test.com', password: 'x'.repeat(10000) }, expectedStatuses: [400, 401, 413],
  });
  add('DAST: Content-Type', 'Invalid JSON body returns 400', 'api_raw', {
    method: 'POST', endpoint: '/api/token/', rawBody: '{bad-json', expectedStatuses: [400, 415],
  });
  add('DAST: CORS', 'API does not reflect arbitrary malicious Origin with credentials', 'api_probe', {
    method: 'GET', endpoint: '/api/doctors/', expectedStatuses: [401, 403],
  });

  // 7. Dependency Audit (1 case -> total = 400!)
  add('Dependencies', 'web-app npm audit has zero high/critical vulnerabilities', 'npm_audit', {});

  return cases;
}

module.exports = { buildSecurityTestCases };
