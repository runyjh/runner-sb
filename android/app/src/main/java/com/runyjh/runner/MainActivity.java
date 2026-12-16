package com.runyjh.runner;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.FileProvider;

import org.json.JSONObject;

import java.io.File;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.List;

/**
 * 러너 앱 화면 = 지금 기사앱(웹) 그대로. 앱 안에서는 웹 알림 대신 앱 알림(PushService)을 쓴다.
 *  웹 화면은 window.RunnerApp(아래 Bridge)으로 앱 알림 토큰을 받아 서버에 등록한다.
 *  러너 주소(같은 호스트 · /runner-sb/ 아래)만 앱 안에서 열고, 전화 · 지도 · 다른 사이트는 휴대폰의 다른 앱으로.
 */
public class MainActivity extends Activity {
    private static WeakReference<MainActivity> CUR = new WeakReference<>(null);
    private static volatile boolean FRONT = false;
    private static final int RQ_FILE = 11, RQ_NOTI = 12;

    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private Uri camUri;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        CUR = new WeakReference<>(this);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setSupportMultipleWindows(false);
        s.setUserAgentString(s.getUserAgentString() + " RunnerApp/" + BuildConfig.VERSION_NAME);
        web.addJavascriptInterface(new Bridge(), "RunnerApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return outside(r.getUrl()); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { return pickFile(cb, p); }
        });
        if (b != null) web.restoreState(b);
        else web.loadUrl(startUrl(getIntent()));
        askNotify();
    }

    /** 처음 열 주소: 알림을 눌러 열었으면 그 일감 (?pm=) */
    private String startUrl(Intent i) {
        String job = i == null ? null : i.getStringExtra("jobId");
        String mid = i == null ? null : i.getStringExtra("mid");
        if (mid != null && !mid.isEmpty()) PushService.rcv(mid, "c");
        return BuildConfig.appUrl + (job != null && !job.isEmpty() ? "?pm=" + Uri.encode(job) : "");
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String job = i.getStringExtra("jobId");
        String mid = i.getStringExtra("mid");
        if (mid != null && !mid.isEmpty()) PushService.rcv(mid, "c");
        if (job != null && !job.isEmpty()) js("window.runnerNativeOpen && runnerNativeOpen(" + JSONObject.quote(job) + ")");
    }

    /** 러너 주소가 아니면 휴대폰의 다른 앱으로 (전화 · 문자 · 지도 · 크롬 등) */
    private boolean outside(Uri u) {
        String sc = u.getScheme() == null ? "" : u.getScheme();
        if (("https".equals(sc)) && BuildConfig.appHost.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(BuildConfig.appPath) && !u.getPath().startsWith(BuildConfig.appPath + "admin/")) return false;
        try {
            Intent it = "intent".equals(sc) ? Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME) : new Intent(Intent.ACTION_VIEW, u);
            it.addCategory(Intent.CATEGORY_BROWSABLE);
            it.setComponent(null);
            it.setSelector(null);
            startActivity(it);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "열 수 있는 앱이 없습니다.", Toast.LENGTH_SHORT).show();
        } catch (Exception e) { /* 무시 */ }
        return true;
    }

    /** 파일 고르기 · 사진 찍기 (서류 제출 등) */
    private boolean pickFile(ValueCallback<Uri[]> cb, WebChromeClient.FileChooserParams p) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb;
        Intent pick;
        try { pick = p.createIntent(); } catch (Exception e) { pick = new Intent(Intent.ACTION_GET_CONTENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE); }
        if (p.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE) pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        List<Intent> extra = new ArrayList<>();
        camUri = null;
        boolean img = false;
        for (String a : p.getAcceptTypes()) if (a == null || a.isEmpty() || a.startsWith("image") || a.equals("*/*")) img = true;
        if (img) {
            try {
                File dir = new File(getCacheDir(), "cam");
                if (!dir.exists()) dir.mkdirs();
                File f = new File(dir, "cam_" + System.currentTimeMillis() + ".jpg");
                camUri = FileProvider.getUriForFile(this, getPackageName() + ".files", f);
                Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, camUri)
                        .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                extra.add(cam);
            } catch (Exception e) { camUri = null; }
        }
        Intent ch = Intent.createChooser(pick, "파일 고르기");
        if (!extra.isEmpty()) ch.putExtra(Intent.EXTRA_INITIAL_INTENTS, extra.toArray(new Intent[0]));
        try { startActivityForResult(ch, RQ_FILE); }
        catch (Exception e) { fileCb = null; return false; }
        return true;
    }

    @Override
    protected void onActivityResult(int rq, int rs, Intent data) {
        super.onActivityResult(rq, rs, data);
        if (rq != RQ_FILE || fileCb == null) return;
        Uri[] res = null;
        if (rs == RESULT_OK) {
            if (data != null && data.getClipData() != null) {
                int n = data.getClipData().getItemCount();
                res = new Uri[n];
                for (int i = 0; i < n; i++) res[i] = data.getClipData().getItemAt(i).getUri();
            } else if (data != null && data.getData() != null) res = new Uri[]{data.getData()};
            else if (camUri != null) res = new Uri[]{camUri};
        }
        fileCb.onReceiveValue(res);
        fileCb = null;
    }

    private void askNotify() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, RQ_NOTI);
    }

    @Override
    public void onRequestPermissionsResult(int rq, String[] p, int[] r) {
        super.onRequestPermissionsResult(rq, p, r);
        if (rq == RQ_NOTI) js("window.runnerNativeToken && runnerNativeToken()");
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override protected void onResume() { super.onResume(); FRONT = true; CUR = new WeakReference<>(this); }
    @Override protected void onPause() { super.onPause(); FRONT = false; }
    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); if (web != null) web.saveState(o); }
    @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }

    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    static boolean isFront() { return FRONT && CUR.get() != null; }

    /** 새 토큰을 받으면 화면에 알려 서버에 다시 등록 */
    static void tokenChanged() {
        MainActivity a = CUR.get();
        if (a != null) a.js("window.runnerNativeToken && runnerNativeToken()");
    }

    /** 알림이 오면 화면의 알림 목록도 바로 새로 */
    static void pushArrived(String jobId, String kind, String title, String body) {
        MainActivity a = CUR.get();
        if (a == null) return;
        try {
            JSONObject o = new JSONObject().put("type", "pm-push").put("jobId", jobId).put("kind", kind).put("title", title).put("body", body);
            a.js("window.runnerNativePush && runnerNativePush(" + o + ")");
        } catch (Exception e) { /* 무시 */ }
    }

    /** 웹 화면에서 부르는 앱 기능 (window.RunnerApp) */
    class Bridge {
        @JavascriptInterface public String version() { return BuildConfig.VERSION_NAME; }
        @JavascriptInterface public boolean pushReady() { return RunnerApp.fbReady(); }
        @JavascriptInterface public String pushToken() { return RunnerApp.prefs(MainActivity.this).getString(RunnerApp.K_TOKEN, ""); }
        @JavascriptInterface public boolean notifyOn() { return NotificationManagerCompat.from(MainActivity.this).areNotificationsEnabled(); }
        @JavascriptInterface public void askNotify() { runOnUiThread(MainActivity.this::askNotify); }
        @JavascriptInterface public void openNotifySettings() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); } catch (Exception e) { /* 무시 */ }
            });
        }
        @JavascriptInterface public boolean batteryOk() {
            PowerManager pm = getSystemService(PowerManager.class);
            return pm == null || pm.isIgnoringBatteryOptimizations(getPackageName());
        }
        @SuppressLint("BatteryLife")
        @JavascriptInterface public void askBattery() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); }
                catch (Exception e) { try { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } catch (Exception x) { /* 무시 */ } }
            });
        }
        @JavascriptInterface public void clearNotifs() {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.cancelAll();
        }
        /** 화면에서 만든 파일(data: 주소)을 휴대폰 「다운로드」에 저장 */
        @JavascriptInterface public boolean saveFile(String dataUrl, String name) {
            try {
                int c = dataUrl.indexOf(',');
                String head = dataUrl.substring(0, c), mime = head.substring(5, head.indexOf(';') > 0 ? head.indexOf(';') : head.length());
                byte[] bytes = Base64.decode(dataUrl.substring(c + 1), Base64.DEFAULT);
                String nm = (name == null || name.isEmpty() ? "runner_file" : name).replaceAll("[\\\\/:*?\"<>|]", "_");
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, nm);
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (u == null) return false;
                try (OutputStream os = getContentResolver().openOutputStream(u)) { if (os == null) return false; os.write(bytes); }
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "다운로드 폴더에 저장했습니다: " + nm, Toast.LENGTH_SHORT).show());
                return true;
            } catch (Exception e) { return false; }
        }
    }
}
