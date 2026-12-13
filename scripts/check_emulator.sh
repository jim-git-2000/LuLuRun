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
export ANDROID_USER_HOME="$RUNNER_TEMP/lulur-run-android"
export ANDROID_EMULATOR_HOME="$ANDROID_USER_HOME"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
mkdir -p "$ANDROID_AVD_HOME"
avd_path="$ANDROID_AVD_HOME/LuluRunCI.avd"
echo no | avdmanager create avd --name LuluRunCI --package "$image" --device pixel_2 \
    --path "$avd_path" 2>&1 | tee "$reports/avd.log"
test -s "$avd_path/config.ini"
# Keep the emulator lookup path explicit even if avdmanager puts the index elsewhere.
printf 'avd.ini.encoding=UTF-8\npath=%s\ntarget=android-35\n' "$avd_path" > "$ANDROID_AVD_HOME/LuluRunCI.ini"
"$ANDROID_HOME/emulator/emulator" -list-avds | tee -a "$reports/avd.log" | grep -Fx LuluRunCI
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
        adb -s "$serial" logcat -d -s LuLuRunTest chromium WindowOnBackDispatcher InputDispatcher ActivityTaskManager \
            > "$reports/navigation.log" || true
        for shot in home characters lumei running paused result failure; do
            if adb -s "$serial" shell run-as com.lulu.run ls "files/$shot.png" >/dev/null 2>&1; then
                adb -s "$serial" exec-out run-as com.lulu.run cat "files/$shot.png" > "$reports/$shot.png"
            fi
        done
        adb -s "$serial" emu kill >/dev/null || true
    fi
    kill "$emulator_pid" 2>/dev/null || true
}
trap cleanup EXIT
for attempt in {1..120}; do
    if ! kill -0 "$emulator_pid" 2>/dev/null; then
        tail -50 "$reports/emulator.log"
        exit 1
    fi
    if [[ "$(adb -s "$serial" get-state 2>/dev/null)" == device ]] &&
       [[ "$(adb -s "$serial" shell getprop sys.boot_completed | tr -d '\r')" == 1 ]]; then
        break
    fi
    sleep 2
done
[[ "$(adb -s "$serial" shell getprop sys.boot_completed | tr -d '\r')" == 1 ]]
adb -s "$serial" shell input keyevent KEYCODE_WAKEUP
adb -s "$serial" shell wm dismiss-keyguard
# A new emulator shows Android's first-use full-screen tutorial above the game.
adb -s "$serial" shell settings put secure immersive_mode_confirmations confirmed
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
