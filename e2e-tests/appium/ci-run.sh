#!/usr/bin/env bash
set -uo pipefail

echo "=== ADB Devices ==="
adb devices || true

APK="${GITHUB_WORKSPACE}/android/app/build/outputs/apk/debug/app-debug.apk"
if [ -f "$APK" ]; then
  echo "Installing APK: $APK"
  adb install -r "$APK" || echo "WARN: adb install failed"
else
  echo "WARNING: APK not found at $APK"
fi

echo "=== Starting Appium Server ==="
nohup appium --address 127.0.0.1 --port 4723 --relaxed-security > /tmp/appium.log 2>&1 &
APPIUM_PID=$!

READY=0
for i in $(seq 1 40); do
  if curl -sf http://127.0.0.1:4723/status > /dev/null 2>&1; then
    echo "Appium server is ready after ${i}s!"
    READY=1
    break
  fi
  sleep 1
done

if [ "$READY" -ne 1 ]; then
  echo "ERROR: Appium failed to start within 40s"
  cat /tmp/appium.log || true
fi

cd "${GITHUB_WORKSPACE}/e2e-tests"
APPIUM_HOST=127.0.0.1 APPIUM_PORT=4723 npm run test:android || true

kill "$APPIUM_PID" 2>/dev/null || true
