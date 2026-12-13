package com.lulu.run;

import android.accessibilityservice.AccessibilityService;
import android.app.Activity;
import android.app.Instrumentation;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import java.io.FileOutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;

/** Runs inside the test APK. Read the displayed page, drive input through Android. */
public final class RunSmokeTest extends Instrumentation {
    private WebView browser;

    @Override
    public void onCreate(Bundle arguments) {
        super.onCreate(arguments);
        start();
    }

    private WebView findBrowser(View view) {
        if (view instanceof WebView) return (WebView) view;
        if (view instanceof ViewGroup group) {
            for (int i = 0; i < group.getChildCount(); i++) {
                WebView child = findBrowser(group.getChildAt(i));
                if (child != null) return child;
            }
        }
        return null;
    }

    private String read(String expression) throws Exception {
        CountDownLatch done = new CountDownLatch(1);
        String[] result = new String[1];
        runOnMainSync(() -> browser.evaluateJavascript(
            "(()=>{const el=id=>document.getElementById(id);return (" + expression + ")})()",
            value -> { result[0] = value; done.countDown(); }));
        if (!done.await(10, TimeUnit.SECONDS)) throw new AssertionError("WebView timed out");
        return result[0];
    }

    private void expect(String condition, int seconds) throws Exception {
        long deadline = SystemClock.elapsedRealtime() + seconds * 1000L;
        do {
            if ("true".equals(read(condition))) return;
            SystemClock.sleep(120);
        } while (SystemClock.elapsedRealtime() < deadline);
        throw new AssertionError(condition + " failed at " + read("document.body?.innerText.slice(0,350)"));
    }

    private void tap(String id) throws Exception {
        JSONArray point = new JSONArray(read("(()=>{const button=el('" + id + "'),b=button.getBoundingClientRect();" +
            "const x=b.x+b.width/2,y=b.y+b.height/2;" +
            "return [x/innerWidth,y/innerHeight,!button.disabled && button.contains(document.elementFromPoint(x,y))]})()"));
        if (!point.getBoolean(2)) throw new AssertionError("Unreachable button: " + id);
        int[] position = new int[4];
        runOnMainSync(() -> {
            browser.getLocationOnScreen(position);
            position[2] = browser.getWidth();
            position[3] = browser.getHeight();
        });
        float x = position[0] + (float) point.getDouble(0) * position[2];
        float y = position[1] + (float) point.getDouble(1) * position[3];
        Log.i("LuLuRunTest", "Tap " + id + " at " + x + ", " + y);
        // A system gesture monitor (e.g. Taskbar) can share the touch stream with
        // the game. Inject on the display instead of targeting just the app UID.
        long down = SystemClock.uptimeMillis();
        for (int action : new int[]{MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP}) {
            MotionEvent event = MotionEvent.obtain(down, SystemClock.uptimeMillis(), action, x, y, 0);
            event.setSource(InputDevice.SOURCE_TOUCHSCREEN);
            try {
                if (!getUiAutomation().injectInputEvent(event, true)) {
                    throw new AssertionError("Android rejected touch for " + id);
                }
            } finally { event.recycle(); }
            SystemClock.sleep(55);
        }
    }

    private void capture(String name) throws Exception {
        // Reading the DOM may complete before WebView has painted the new page.
        CountDownLatch painted = new CountDownLatch(1);
        runOnMainSync(() -> browser.postVisualStateCallback(0, new WebView.VisualStateCallback() {
            @Override public void onComplete(long requestId) { painted.countDown(); }
        }));
        if (!painted.await(10, TimeUnit.SECONDS)) throw new AssertionError("No frame for " + name);
        SystemClock.sleep(300);
        Bitmap screen = getUiAutomation().takeScreenshot();
        if (screen == null || screen.getWidth() >= screen.getHeight()) {
            throw new AssertionError("Expected portrait screenshot");
        }
        try (FileOutputStream file = getTargetContext().openFileOutput(name + ".png", Context.MODE_PRIVATE)) {
            if (!screen.compress(Bitmap.CompressFormat.PNG, 100, file)) throw new AssertionError(name);
        } finally { screen.recycle(); }
    }

    private void systemBack() {
        if (!getUiAutomation().performGlobalAction(AccessibilityService.GLOBAL_ACTION_BACK)) {
            throw new AssertionError("Could not issue Android Back");
        }
    }

    private void selectCharacter(String entry, String id) throws Exception {
        tap(entry);
        expect("!el('character-screen').hidden", 5);
        SystemClock.sleep(300);
        if ("character-open".equals(entry)) capture("characters");
        tap("select-" + id);
        expect("el('character-screen').hidden && el('app').dataset.character==='" + id + "'", 5);
        expect("JSON.parse(localStorage.getItem('lulu.run.v1'))?.character==='" + id + "'", 5);
    }

    @Override
    public void onStart() {
        Bundle result = new Bundle();
        try {
            Intent launch = new Intent(getTargetContext(), MainActivity.class);
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            Activity game = startActivitySync(launch);
            runOnMainSync(() -> browser = findBrowser(game.findViewById(android.R.id.content)));
            if (browser == null) throw new AssertionError("Missing WebView");
            expect("el('start') && !el('start').disabled && !el('home').hidden", 45);
            expect("location.origin==='https://lulu.local' && el('load-error').hidden", 3);
            capture("home");
            tap("settings-open");
            expect("!el('settings-screen').hidden", 5);
            SystemClock.sleep(300);
            tap("sound-toggle");
            expect("JSON.parse(localStorage.getItem('lulu.run.v1'))?.sound===false", 5);
            systemBack();
            expect("el('settings-screen').hidden", 5);
            selectCharacter("character-open", "lumei");
            capture("lumei");
            tap("start");
            expect("!el('hud').hidden && Number(el('distance').textContent)>0", 5);
            tap("board-action");
            expect("el('board-action').dataset.state==='active'", 4);
            capture("running");
            systemBack();
            expect("!el('pause-screen').hidden", 5);
            String paused = read("el('distance').textContent");
            expect("el('pause-pet').getAttribute('aria-label')==='噜妹'", 5);
            capture("paused");
            selectCharacter("pause-character", "lulu");
            expect("!el('pause-screen').hidden && el('pause-pet').getAttribute('aria-label')==='噜噜'", 5);
            if (!paused.equals(read("el('distance').textContent"))) throw new AssertionError("Pause moved");
            tap("resume");
            expect("!el('countdown').hidden", 3);
            expect("el('countdown').hidden && el('distance').textContent!==" + paused, 20);
            expect("!el('result-screen').hidden && Number(el('result-score').textContent)>0", 45);
            expect("JSON.parse(localStorage.getItem('lulu.run.v1')).runs===1", 5);
            capture("result");
            selectCharacter("result-character", "lumei");
            expect("el('result-pet').getAttribute('aria-label')==='噜妹'", 5);
            tap("retry");
            expect("el('result-screen').hidden && !el('hud').hidden", 5);
            expect("el('app').dataset.character==='lumei' && JSON.parse(localStorage.getItem('lulu.run.v1')).runs===1", 5);
            result.putString("status", "LuLuRun offline game passed");
            finish(Activity.RESULT_OK, result);
        } catch (Throwable failure) {
            result.putString("failure", Log.getStackTraceString(failure));
            try { capture("failure"); } catch (Exception | AssertionError ignored) { /* Keep the first failure. */ }
            finish(Activity.RESULT_CANCELED, result);
        }
    }
}
