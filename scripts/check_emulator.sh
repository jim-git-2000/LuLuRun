#!/usr/bin/env bash
# CI only. Drive an isolated Android 15 emulator, never a connected phone.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "${LULU_RUNNER:-}" == github-hosted ]] || {
    echo "Use the Android APK workflow on a GitHub-hosted runner."
    exit 1
}
reports=app/build/reports/emulator
mkdir -p "$reports"
image="system-images;android-35;google_apis;x86_64"
sdkmanager "emulator" "$image"
echo no | avdmanager create avd --name LuluRunCI --package "$image" --device pixel_2
serial=emulator-5554
adb start-server
# Only grant the runner's group access to KVM for this ephemeral VM.
sudo chgrp "$(id -gn)" /dev/kvm
sudo chmod g+rw /dev/kvm
"$ANDROID_HOME/emulator/emulator" -avd LuluRunCI -port 5554 -no-window -no-snapshot \
    -gpu swiftshader_indirect -noaudio -no-boot-anim -camera-back none -camera-front none \
    >"$reports/emulator.log" 2>&1 &
emulator_pid=$!
cleanup() {
    if adb -s "$serial" get-state >/dev/null 2>&1; then
        adb -s "$serial" logcat -d -b crash > "$reports/crash.log" || true
        for shot in home running paused result failure; do
            if adb -s "$serial" shell run-as com.lulu.run ls "files/$shot.png" >/dev/null 2>&1; then
                adb -s "$serial" exec-out run-as com.lulu.run cat "files/$shot.png" > "$reports/$shot.png"
            fi
        done
        adb -s "$serial" emu kill >/dev/null || true
    fi
    kill "$emulator_pid" 2>/dev/null || true
}
trap cleanup EXIT
timeout 150 adb -s "$serial" wait-for-device
for attempt in {1..120}; do
    if [[ "$(adb -s "$serial" shell getprop sys.boot_completed | tr -d '\r')" == 1 ]]; then
        break
    fi
    kill -0 "$emulator_pid"
    sleep 2
done
[[ "$(adb -s "$serial" shell getprop sys.boot_completed | tr -d '\r')" == 1 ]]
adb -s "$serial" shell input keyevent KEYCODE_WAKEUP
adb -s "$serial" shell wm dismiss-keyguard
adb -s "$serial" shell cmd connectivity airplane-mode enable
adb -s "$serial" shell svc wifi disable
[[ "$(adb -s "$serial" shell settings get global airplane_mode_on | tr -d '\r')" == 1 ]]
adb -s "$serial" install app/build/outputs/apk/debug/app-debug.apk
adb -s "$serial" install app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb -s "$serial" shell dumpsys webviewupdate > "$reports/webview.txt"
timeout 210 adb -s "$serial" shell am instrument -w -r com.lulu.run.test/com.lulu.run.RunSmokeTest \
    | tee "$reports/instrumentation.txt"
grep -q 'LuLuRun offline game passed' "$reports/instrumentation.txt"
grep -q 'INSTRUMENTATION_CODE: -1' "$reports/instrumentation.txt"
