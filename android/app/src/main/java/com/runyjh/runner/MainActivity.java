package com.runyjh.runner;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentResolver;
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
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebMessageCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONObject;

import java.io.File;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

/**
 * 러너 앱 화면 = 지금 기사앱(웹) 그대로. 앱 안에서는 웹 알림 대신 앱 알림(PushService)을 쓴다.
 *  (S760-2) 웹 ↔ 앱 연결은 window.RunnerApp 메시지(러너 주소 · 맨 위 화면에서만) — 다른 사이트 · 안쪽 틀(iframe)에는 열리지 않음
 *  러너 주소(같은 호스트 · /runner-sb/ 아래 · 관리자 화면 제외)만 앱 안에서 열고, 전화 · 지도 · 다른 사이트는 휴대폰의 다른 앱으로.
 */
public class MainActivity extends Activity {
    private static WeakReference<MainActivity> CUR = new WeakReference<>(null);
    private static volatile boolean FRONT = false;
    private static final int RQ_FILE = 11, RQ_NOTI = 12;
    private static final long SAVE_MAX = 28L * 1024 * 1024; // data: 주소 글자 수 (파일 약 20MB)

    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private Uri camUri;
    private File camFile;
    private JavaScriptReplyProxy page; // 지금 화면(맨 위 · 러너 주소)으로 보내는 통로
    private String pendingJob = ""; // 알림을 눌러 열 일감 (화면 준비 · 로그인 뒤 화면이 가져감)
    private Object backCb;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        CUR = new WeakReference<>(this);
        final boolean edge = Build.VERSION.SDK_INT >= 30; // (S760-2 · S760-3) 안드로이드 11 이상만 화면 끝까지 → 상태바 · 아래 막대 · 키보드만큼 직접 비움 (8~10 은 예전 방식 그대로)
        if (edge) {
            WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
            if (Build.VERSION.SDK_INT < 35) { getWindow().setStatusBarColor(android.graphics.Color.TRANSPARENT); getWindow().setNavigationBarColor(android.graphics.Color.TRANSPARENT); } // (S760-4) 11~14 는 막대가 저절로 투명해지지 않음
            try { androidx.core.view.WindowInsetsControllerCompat ic = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()); ic.setAppearanceLightStatusBars(true); ic.setAppearanceLightNavigationBars(true); } catch (Exception e) { /* 무시 */ }
        }
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFFFFFFFF);
        web = new WebView(this);
        if (BuildConfig.ADMIN) root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        else { // (S760-18) 기사앱: 당겨서 새로고침 — 화면(웹)이 「당겨도 되는 자리」라고 알린 손짓만 받음
            androidx.swiperefreshlayout.widget.SwipeRefreshLayout pl = new androidx.swiperefreshlayout.widget.SwipeRefreshLayout(this);
            pull = pl;
            pl.addView(web, new android.view.ViewGroup.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.MATCH_PARENT));
            pl.setOnChildScrollUpCallback((p, c) -> web == null || web.getScrollY() > 0 || (!pullDown && (!pullOk || pullBad))); // (S760-19) 화면이 내려가 있으면 늘 안 받음 · 손을 댄 순간(pullDown)에는 시작점만 적게 둠
            pl.setOnRefreshListener(() -> { pullOk = false; pl.removeCallbacks(pullOff); if (page != null && web != null) { send("pull", null); pl.postDelayed(pullOff, 10000); } else pl.setRefreshing(false); }); // (S760-20) 새로고침은 화면(웹)이 함 (쓰던 내용이 있으면 먼저 물어봄) · 다 뜨면(onPageFinished) 또는 그만두면(pullEnd) 돌림표를 끔 · 10초는 만일용
            root.addView(pl, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        }
        setContentView(root);
        lockFlag(); // (S765-2)
        if (lockOn()) { // (S765-3) 잠금을 켠 앱은 가린 채로 시작 (확인이 끝나야 보임) · 화면이 다시 만들어져도 방금 푼 것은 기억
            lockShow(false);
            if (b != null) { lockOk = b.getBoolean("lkOk", false); lockAt = b.getLong("lkAt", 0); if (lockAt > android.os.SystemClock.elapsedRealtime()) { lockOk = false; lockAt = 0; } } // (휴대폰을 껐다 켠 뒤의 예전 값은 버림)
        }
        if (edge) ViewCompat.setOnApplyWindowInsetsListener(root, (v, ins) -> {
            Insets i = ins.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setSupportMultipleWindows(false);
        if (!BuildConfig.ADMIN) { s.setSupportZoom(true); s.setBuiltInZoomControls(true); s.setDisplayZoomControls(false); } // (S760-15) 기사앱: 두 손가락으로 화면 확대 (글씨가 작게 보이는 분)
        s.setTextZoom(100); // (S760-15) 기사앱 · (S878) 관리자 앱도: 폰의 글씨 크기 설정을 따르지 않음 (폰마다 글자가 칸 밖으로 넘치던 것 · 크게 보려면 올인원 설정 › 화면 글자 크기)
        s.setUserAgentString(s.getUserAgentString() + (BuildConfig.ADMIN ? " RunnerAdmin/" : " RunnerApp/") + BuildConfig.VERSION_NAME); // (S765) 관리자 앱은 RunnerAdmin
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "RunnerApp", Collections.singleton("https://" + BuildConfig.appHost), (v, msg, origin, main, proxy) -> onPage(v, msg, main, proxy));
        } else { // (S760-3) 아주 오래된 화면 부품(WebView) → 앱 알림을 못 씀
            try { new android.app.AlertDialog.Builder(this).setTitle("업데이트가 필요합니다").setMessage("플레이스토어에서 「Android 시스템 WebView」와 「Chrome」을 업데이트한 뒤 러너 앱을 다시 열어 주세요.")
                    .setPositiveButton("업데이트", (d, w) -> openOut(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + wvPkg())))).setNegativeButton("닫기", null).show(); } catch (Exception e) { /* 무시 */ }
        }
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return outside(r.getUrl(), r.isForMainFrame()); }
            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(null, OFFLINE, "text/html", "utf-8", null);
            }
            @Override
            public void onPageFinished(WebView v, String url) { pullOff.run(); } // (S760-19)
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // 화면이 메모리 부족 등으로 죽으면 앱을 끄지 않고 새로 띄움
                if (web == v) { if (v.getParent() instanceof android.view.ViewGroup) ((android.view.ViewGroup) v.getParent()).removeView(v); v.destroy(); web = null; page = null; recreate(); }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { return pickFile(cb, p); }
        });
        web.setDownloadListener((url, ua, cd, mime, len) -> { // 일반 파일 링크는 휴대폰 브라우저로
            Uri u = Uri.parse(url);
            if ("https".equalsIgnoreCase(u.getScheme())) openOut(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
        });
        if (Build.VERSION.SDK_INT >= 33) {
            android.window.OnBackInvokedCallback cb = this::back;
            backCb = cb;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, cb);
        }
        cleanCam();
        if (b == null || web.restoreState(b) == null) web.loadUrl(BuildConfig.appUrl); // (S765-4) 되살릴 화면이 없으면(화면 엔진이 죽어 다시 만든 때) 처음 주소를 엶 — 예전: 흰 화면에 멈춤
        takeIntent(getIntent()); // (S760-3) 화면을 되살린 경우에도 (같은 알림은 nonce 를 지워 두 번 안 받음)
    }

    private String wvPkg() { try { android.content.pm.PackageInfo p = WebViewCompat.getCurrentWebViewPackage(this); if (p != null && p.packageName != null) return p.packageName; } catch (Exception e) { /* 무시 */ } return "com.google.android.webview"; }

    private static void wipe(File f) { File[] in = f.listFiles(); if (in != null) for (File x : in) wipe(x); f.delete(); }

    private static final String OFFLINE = "<!doctype html><meta name=viewport content='width=device-width'><body style='font-family:sans-serif;text-align:center;padding:30vh 20px 0'>"
            + "<p style='font-size:18px'>인터넷 연결을 확인해 주세요</p><button style='font-size:17px;padding:12px 28px;border:0;border-radius:10px;background:#1B64DA;color:#fff' onclick=\"location.href='" + BuildConfig.appUrl + "'\">다시 시도</button></body>";

    /** 알림을 눌러 열렸을 때: 이 앱이 만든 알림만 (다른 앱이 보낸 화면 열기 · 최근 앱에서 다시 연 것은 무시) */
    private void takeIntent(Intent i) {
        if (i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        if (!RunnerApp.nonce(this).equals(i.getStringExtra("nonce"))) return;
        String job = i.getStringExtra("jobId"), mid = i.getStringExtra("mid");
        i.removeExtra("nonce");
        if (mid != null && !mid.isEmpty()) PushService.rcv(mid, "c");
        if (job != null && !job.isEmpty()) { pendingJob = job; send("open", null); }
    }

    @Override
    protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); takeIntent(i); }

    private void back() {
        if (web != null && web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() { back(); } // 안드로이드 12 이하

    /** 러너 주소(앱 안에서 열 곳)인지 — https · 기본 포트 · 로그인 정보 없음 · 풀어 쓴 경로를 칸칸이 봐서 ( . .. 빈칸 \\ 없음) /runner-sb/ 아래 · 관리자 화면 아님 */
    static boolean allowed(String url) {
        try {
            Uri u = Uri.parse(url);
            String au = u.getEncodedAuthority(); // (S760-4) 호스트 칸 전체가 딱 맞아야 (로그인 정보 · 다른 포트 · \\ 섞인 것 안 됨)
            if (!"https".equalsIgnoreCase(u.getScheme()) || au == null || !(BuildConfig.appHost.equalsIgnoreCase(au) || (BuildConfig.appHost + ":443").equalsIgnoreCase(au))) return false;
            String p = u.getPath(); // %2e 등은 풀린 글자
            if (p == null || !p.startsWith(BuildConfig.appPath) || p.indexOf('\\') >= 0 || p.indexOf('%') >= 0) return false;
            String[] seg = p.substring(BuildConfig.appPath.length()).split("/", -1);
            for (int i = 0; i < seg.length; i++) {
                String g = seg[i].trim();
                if (g.equals(".") || g.equals("..") || (g.isEmpty() && i < seg.length - 1)) return false;
            }
            return BuildConfig.ADMIN == seg[0].trim().toLowerCase(Locale.ROOT).equals("admin"); // (S765) 관리자 앱은 관리자 화면만 · 기사 앱은 관리자 화면 빼고
        } catch (Exception e) { return false; }
    }

    private static final java.util.Set<String> OUT_APPS = new java.util.HashSet<>(java.util.Arrays.asList("kakaomap", "tmap", "nmap", "market")); // 지도 · 스토어

    /** 러너 주소가 아니면 휴대폰의 다른 앱으로 (전화 · 문자 · 지도 · 크롬 등) · 안쪽 틀(iframe)의 다른 주소는 막음 */
    private boolean outside(Uri u, boolean main) {
        if (allowed(u.toString())) return false;
        if (!main) return true;
        String sc = u.getScheme() == null ? "" : u.getScheme().toLowerCase(Locale.ROOT);
        switch (sc) {
            case "http": case "https": case "geo": openOut(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); return true;
            case "tel": openOut(new Intent(Intent.ACTION_DIAL, u)); return true;
            case "sms": case "smsto": case "mailto": openOut(new Intent(Intent.ACTION_SENDTO, u)); return true;
            case "intent": openIntentUri(u); return true;
            default: if (OUT_APPS.contains(sc)) openOut(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); return true; // 그 밖의 주소(file · content · 모르는 앱)는 열지 않음
        }
    }

    /** intent:// → 주소와 앱 이름만 꺼내 새로 만듦 (다른 동작 · 권한 · 부품 지정은 버림) · 앱이 없으면 https 대체 주소 또는 스토어 */
    private void openIntentUri(Uri u) {
        Intent p;
        try { p = Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME); } catch (Exception e) { return; }
        String ds = p.getData() == null || p.getData().getScheme() == null ? "" : p.getData().getScheme().toLowerCase(Locale.ROOT);
        if (!(ds.equals("https") || ds.equals("http") || ds.equals("geo") || OUT_APPS.contains(ds))) return; // (S760-3) 안에 든 주소도 같은 기준
        Intent it = new Intent(Intent.ACTION_VIEW, p.getData()).addCategory(Intent.CATEGORY_BROWSABLE);
        if (p.getPackage() != null) it.setPackage(p.getPackage());
        try { if (p.getData() != null) { startActivity(it); return; } } catch (ActivityNotFoundException e) { /* 대체로 */ } catch (Exception e) { return; }
        String fb = p.getStringExtra("browser_fallback_url");
        if (fb != null && fb.toLowerCase(Locale.ROOT).startsWith("https://")) { openOut(new Intent(Intent.ACTION_VIEW, Uri.parse(fb)).addCategory(Intent.CATEGORY_BROWSABLE)); return; }
        if (p.getPackage() != null && p.getPackage().matches("[\\w.]+")) openOut(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + p.getPackage())));
    }

    private void openOut(Intent it) {
        try { startActivity(it); }
        catch (ActivityNotFoundException e) { Toast.makeText(this, "열 수 있는 앱이 없습니다.", Toast.LENGTH_SHORT).show(); }
        catch (Exception e) { /* 무시 */ }
    }

    /** 파일 고르기 · 사진 찍기 (서류 제출 등) — 사진은 카메라 앱에 맡김 (앱에 카메라 권한 없음) */
    private boolean pickFile(ValueCallback<Uri[]> cb, WebChromeClient.FileChooserParams p) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb;
        Intent pick;
        try { pick = p.createIntent(); } catch (Exception e) { pick = new Intent(Intent.ACTION_GET_CONTENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE); }
        if (p.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE) pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        camUri = null; camFile = null;
        String[] acc = p.getAcceptTypes();
        boolean img = acc == null || acc.length == 0;
        if (acc != null) for (String a : acc) {
            String x = a == null ? "" : a.trim().toLowerCase(Locale.ROOT);
            if (x.isEmpty() || x.startsWith("image") || x.equals("*/*") || x.matches("\\.(jpe?g|png|heic|heif|webp)")) img = true;
        }
        Intent cam = null;
        if (img) {
            try {
                File dir = new File(getCacheDir(), "cam");
                if (!dir.exists()) dir.mkdirs();
                camFile = new File(dir, "cam_" + System.currentTimeMillis() + ".jpg");
                camUri = FileProvider.getUriForFile(this, getPackageName() + ".files", camFile);
                cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, camUri)
                        .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                cam.setClipData(ClipData.newRawUri(null, camUri));
            } catch (Exception e) { camUri = null; camFile = null; cam = null; }
        }
        Intent go;
        if (cam != null && p.isCaptureEnabled()) go = cam; // <input capture> → 바로 카메라
        else {
            go = Intent.createChooser(pick, "파일 고르기");
            if (cam != null) go.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
        }
        try { startActivityForResult(go, RQ_FILE); }
        catch (Exception e) { fileCb = null; return false; }
        return true;
    }

    /** 고른 파일: 다른 앱이 준 content:// 만 (이 앱 자신의 파일 통로는 방금 찍은 사진만) */
    private boolean okPick(Uri u) {
        if (u == null || !ContentResolver.SCHEME_CONTENT.equals(u.getScheme())) return false;
        String own = getPackageName() + ".files";
        return !own.equals(u.getAuthority()) || u.equals(camUri);
    }

    /* (S765) 관리자 앱 잠금: 켜 두면 앱을 처음 열 때와 5분 넘게 다른 앱을 보다 돌아올 때 휴대폰 화면 잠금(지문 · 얼굴 · PIN)으로 확인 */
    private static final String K_LOCK = "lock";
    private static final int RQ_LOCK = 13;
    private static final long LOCK_MS = 5 * 60 * 1000L;
    private long lockAt = 0; // 마지막으로 앱을 떠난 때 (0 = 처음 엶)
    private boolean lockOk = false, lockAsking = false;
    private long lockBackAt = 0; // 못 풀어서 뒤로 보낸 때 (그 직후 1.5초는 다시 묻지 않음 · onStop 에서도 풀림) — (S765-3) 시각으로: 나눠 보기 화면처럼 onStop 이 안 오는 때에도 풀리게
    private boolean lockOn() { return BuildConfig.ADMIN && RunnerApp.prefs(this).getBoolean(K_LOCK, false); }
    private void lockShow(boolean v) { if (web != null) web.setVisibility(v ? android.view.View.VISIBLE : android.view.View.INVISIBLE); }
    /** (S765-3) 앱을 떠나 있는 채로 5분이 지나면 화면을 가림 (나눠 보기 화면에서 계속 보이던 것) → 돌아오면 다시 물음 */
    private final Runnable lockHide = () -> { if (lockOn() && (!FRONT || !this.lockTop)) { lockOk = false; lockShow(false); } };
    private static final String K_LOCKP = "lockProven"; // (S765-4) 이 폰에서 잠금 확인이 한 번이라도 성공했는지 — 한 번도 안 됐는데 확인 창이 안 뜨면 잠금을 끔 (켜 놓고 못 들어가는 일 없게) · 된 적이 있으면 열지 않음
    private boolean lockTop = true; // 화면 나눠 보기에서 지금 만지는 쪽인지 (안드로이드 10 이상)
    private void lockOff() { RunnerApp.prefs(this).edit().putBoolean(K_LOCK, false).putBoolean(K_LOCKP, false).apply(); lockAsking = false; lockBackAt = 0; lockOk = true; lockFlag(); lockShow(true); send("resume", null); }
    /** 확인 창을 띄울 수 없음 → true = 화면을 열지 않음 */
    private boolean lockFail() {
        if (!RunnerApp.prefs(this).getBoolean(K_LOCKP, false)) { Toast.makeText(this, "이 휴대폰에서는 앱 잠금을 쓸 수 없어 껐습니다.", Toast.LENGTH_LONG).show(); lockOff(); return false; }
        Toast.makeText(this, "잠금 확인 창을 열 수 없습니다.", Toast.LENGTH_SHORT).show(); lockAway(); return true;
    }
    /** 떠나 있는 동안 5분이 지났으면 가림 (타이머는 휴대폰이 잠든 동안 멈추므로 다시 보일 때도 확인) */
    private void lockStale() { if (lockOn() && lockOk && lockAt > 0 && (!FRONT || !lockTop) && android.os.SystemClock.elapsedRealtime() - lockAt >= LOCK_MS) { lockOk = false; lockShow(false); } }
    private void lockLeft() { if (!lockAsking && lockBackAt == 0 && lockOk) { lockAt = android.os.SystemClock.elapsedRealtime(); if (lockOn() && web != null) { web.removeCallbacks(lockHide); web.postDelayed(lockHide, LOCK_MS); } } }
    /** (S765-4) 화면 나눠 보기 · 팝업 화면(안드로이드 10 이상): 다른 쪽 앱을 만지는 동안은 onPause 가 오지 않음 → 여기서 떠난 때를 적고, 돌아오면 다시 확인 */
    @Override public void onTopResumedActivityChanged(boolean top) {
        super.onTopResumedActivityChanged(top);
        if (!BuildConfig.ADMIN) return;
        if (!top) { lockTop = false; if (FRONT) lockLeft(); return; }
        lockStale(); lockTop = true;
        if (web != null) web.removeCallbacks(lockHide);
        if (FRONT) lockNeed();
    }
    @Override protected void onStart() { super.onStart(); SHOWN = true; lockStale(); }
    /** 잠금 확인 창 (휴대폰에 화면 잠금이 없거나 창을 만들 수 없으면 null) */
    @SuppressWarnings("deprecation")
    private Intent lockIntent() {
        try {
            android.app.KeyguardManager k = getSystemService(android.app.KeyguardManager.class);
            return k == null || !k.isDeviceSecure() ? null : k.createConfirmDeviceCredentialIntent(getString(R.string.app_name), "잠금을 풀면 관리자 화면이 열립니다");
        } catch (Exception e) { return null; }
    }
    /** (S765-2) 잠금을 켠 동안에는 최근 앱 목록 · 화면 캡처에 관리자 화면이 보이지 않게 */
    private void lockFlag() {
        if (!BuildConfig.ADMIN) return;
        try {
            if (RunnerApp.prefs(this).getBoolean(K_LOCK, false)) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
            else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
        } catch (Exception e) { /* 무시 */ }
    }
    private void lockAway() { lockAsking = false; lockOk = false; lockAt = 0; lockBackAt = android.os.SystemClock.elapsedRealtime(); lockShow(false); try { if (!moveTaskToBack(true)) finish(); } catch (Exception e) { finish(); } }
    private boolean lockSecure() { try { android.app.KeyguardManager k = getSystemService(android.app.KeyguardManager.class); return k != null && k.isDeviceSecure(); } catch (Exception e) { return true; } } // 모르면 「있음」 쪽으로
    private boolean lockNeed() {
        if (!lockOn()) return false;
        final long now = android.os.SystemClock.elapsedRealtime();
        if (lockAsking) return true; // 묻는 중
        if (lockBackAt > 0) { if (now - lockBackAt < 1500) return true; lockBackAt = 0; } // (S765-2 · S765-3) 못 풀어 뒤로 가는 중 = 다시 묻지 않음 (취소했을 때 창이 계속 뜨던 것) · 잠깐 뒤에는 다시 물음
        if (lockOk && lockAt > 0 && now - lockAt < LOCK_MS) { lockShow(true); return false; } // 켜진 뒤 흐른 시간으로 (휴대폰 시계를 바꿔도 같음)
        Intent it = lockIntent();
        if (it == null) {
            if (!lockSecure()) { lockOk = true; lockShow(true); return false; } // 휴대폰 화면 잠금을 없앴으면 그냥 엶 (휴대폰 자체가 열려 있음)
            return lockFail(); // (S765-3 · S765-4) 화면 잠금은 있는데 확인 창을 못 만듦
        }
        lockOk = false; lockAsking = true;
        lockShow(false);
        try { startActivityForResult(it, RQ_LOCK); }
        catch (Exception e) { lockAsking = false; return lockFail(); } // (S765-2 · S765-4) 확인 창이 안 뜸
        return true;
    }

    @Override
    protected void onActivityResult(int rq, int rs, Intent data) {
        super.onActivityResult(rq, rs, data);
        if (rq == RQ_LOCK) {
            lockAsking = false;
            if (rs == RESULT_OK) { lockOk = true; lockBackAt = 0; lockAt = android.os.SystemClock.elapsedRealtime(); lockShow(true); if (!RunnerApp.prefs(this).getBoolean(K_LOCKP, false)) RunnerApp.prefs(this).edit().putBoolean(K_LOCKP, true).apply(); }
            else if (!RunnerApp.prefs(this).getBoolean(K_LOCKP, false)) { lockOff(); Toast.makeText(this, "확인하지 않아 앱 잠금을 켜지 않았습니다.", Toast.LENGTH_SHORT).show(); } // (S765-4) 켜면서 한 첫 확인을 취소 = 켜지 않음
            else lockAway(); // 못 풀면 화면을 보이지 않고 뒤로 (다시 열면 그때 다시 물음)
            return;
        }
        if (rq != RQ_FILE || fileCb == null) return;
        List<Uri> res = new ArrayList<>();
        if (rs == RESULT_OK) {
            if (data != null && data.getClipData() != null && !(camUri != null && data.getData() == null && data.getClipData().getItemCount() == 1 && camUri.equals(data.getClipData().getItemAt(0).getUri()))) {
                for (int i = 0; i < data.getClipData().getItemCount(); i++) { Uri u = data.getClipData().getItemAt(i).getUri(); if (okPick(u)) res.add(u); }
            } else if (data != null && data.getData() != null) { if (okPick(data.getData())) res.add(data.getData()); }
            else if (camUri != null && camFile != null && camFile.exists() && camFile.length() > 0) res.add(camUri);
        }
        fileCb.onReceiveValue(res.isEmpty() ? null : res.toArray(new Uri[0]));
        fileCb = null;
    }

    /** 하루 지난 촬영 사진 지우기 */
    private void cleanCam() {
        try {
            File[] fs = new File(getCacheDir(), "cam").listFiles();
            if (fs != null) for (File f : fs) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete();
        } catch (Exception e) { /* 무시 */ }
    }

    /** 알림 허용 묻기 — 이미 두 번 거부해 창이 안 뜨면 앱 알림 설정으로 */
    private void askNotify() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            boolean asked = RunnerApp.prefs(this).getBoolean("notiAsked", false);
            if (asked && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) { openNotifySettings(); return; }
            RunnerApp.prefs(this).edit().putBoolean("notiAsked", true).apply();
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, RQ_NOTI);
        } else openNotifySettings();
    }

    /** 앱 알림 설정 (꺼진 알림 칸이 하나면 그 칸 설정) */
    private void openNotifySettings() {
        String ch = offChannel();
        Intent it = ch != null && NotificationManagerCompat.from(this).areNotificationsEnabled()
                ? new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()).putExtra(Settings.EXTRA_CHANNEL_ID, ch)
                : new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
        try { startActivity(it); } catch (Exception e) { try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception x) { /* 무시 */ } }
    }

    /** 꺼진 알림 칸 (없으면 null) */
    private String offChannel() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return null;
        for (String id : new String[]{RunnerApp.CH_URGENT, RunnerApp.CH_NORMAL}) {
            NotificationChannel c = nm.getNotificationChannel(id);
            if (c == null) { RunnerApp.makeChannels(this); c = nm.getNotificationChannel(id); }
            if (c != null && c.getImportance() == NotificationManager.IMPORTANCE_NONE) return id;
        }
        return null;
    }

    @Override
    public void onRequestPermissionsResult(int rq, String[] p, int[] r) {
        super.onRequestPermissionsResult(rq, p, r);
        if (rq == RQ_NOTI) send("resume", null);
    }

    @Override protected void onResume() {
        super.onResume(); FRONT = true; CUR = new WeakReference<>(this);
        if (!BuildConfig.ADMIN) Updater.resumed(this); // (S760-23)
        lockStale();
        if (web != null && lockTop) web.removeCallbacks(lockHide);
        if (lockNeed()) return; // (S765) 관리자 앱 잠금: 화면 잠금(지문 · PIN)을 풀어야 보임
        if (RunnerApp.prefs(this).getString(RunnerApp.K_TOKEN, "").isEmpty()) RunnerApp.fetchToken(this);
        send("resume", null); // 설정에서 돌아오면 화면이 알림 상태를 다시 봄
        /* (0.6) 처음 열 때 휴대폰의 알림 허용 창을 바로 띄움 (한 번만) → 「허용」 한 번이면 끝 · 거부했으면 화면의 「알림 켜기」 창이 이어받음 */
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED && !RunnerApp.prefs(this).getBoolean("notiAsked", false)) {
            RunnerApp.prefs(this).edit().putBoolean("notiAsked", true).apply();
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, RQ_NOTI);
            return;
        }
        askOld();
    }
    /* (1.0) 알림음 미리 듣기 (알림 음량으로) */
    private android.media.MediaPlayer sndMp;
    private void sndPlay(int k, boolean urgent) {
        try {
            if (sndMp != null) { try { sndMp.release(); } catch (Exception e) { /* 무시 */ } sndMp = null; }
            if (k < 1 || k > RunnerApp.SND_N) return;
            int id = getResources().getIdentifier("snd" + k + (urgent ? "_u" : "_n"), "raw", getPackageName()); if (id == 0) return;
            android.content.res.AssetFileDescriptor fd = getResources().openRawResourceFd(id); if (fd == null) return;
            final android.media.MediaPlayer mp = new android.media.MediaPlayer();
            try {
                mp.setAudioAttributes(new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
                try { mp.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength()); } finally { fd.close(); }
                mp.setOnCompletionListener(m -> { try { m.release(); } catch (Exception e) { /* 무시 */ } if (sndMp == m) sndMp = null; });
                mp.setOnErrorListener((m, w, x) -> { try { m.release(); } catch (Exception e) { /* 무시 */ } if (sndMp == m) sndMp = null; return true; });
                mp.setOnPreparedListener(m -> { try { if (sndMp == m) m.start(); } catch (Exception e) { /* 무시 */ } });
                sndMp = mp; mp.prepareAsync();
            } catch (Exception e) { try { mp.release(); } catch (Exception e2) { /* 무시 */ } if (sndMp == mp) sndMp = null; }
        } catch (Exception e) { /* 무시 */ }
    }
    /* (0.5) 예전 홈 화면 앱(러너S · 크롬/삼성 인터넷이 만든 것)이 남아 있으면 지우기 창 — 아이콘이 둘이 되지 않게 */
    private android.app.AlertDialog oldDlg;
    private long oldLater;
    private String oldPkg() {
        try {
            Intent q = new Intent(Intent.ACTION_VIEW, Uri.parse(BuildConfig.appUrl)).addCategory(Intent.CATEGORY_BROWSABLE);
            for (android.content.pm.ResolveInfo r : getPackageManager().queryIntentActivities(q, PackageManager.MATCH_ALL)) {
                String n = r.activityInfo == null ? null : r.activityInfo.packageName;
                if (n != null && !n.equals(getPackageName()) && n.contains(".webapk")) return n;
            }
        } catch (Exception e) { /* 무시 */ }
        return null;
    }
    private void askOld() {
        if (oldDlg != null && oldDlg.isShowing()) { if (oldPkg() == null) try { oldDlg.dismiss(); } catch (Exception e) { /* 무시 */ } return; }
        if (isFinishing() || System.currentTimeMillis() < oldLater) return;
        final String pk = oldPkg(); if (pk == null) return;
        try {
            oldDlg = new android.app.AlertDialog.Builder(this).setTitle(getString(R.string.old_title))
                    .setPositiveButton("지우기", (d, w) -> { try { startActivity(new Intent(Intent.ACTION_DELETE, Uri.parse("package:" + pk))); } catch (Exception e) { Toast.makeText(this, "홈 화면의 러너S를 길게 눌러 삭제해 주세요", Toast.LENGTH_LONG).show(); oldLater = System.currentTimeMillis() + 86400000L; } })
                    .setNegativeButton("나중에", (d, w) -> oldLater = System.currentTimeMillis() + 86400000L)
                    .setOnCancelListener(d -> oldLater = System.currentTimeMillis() + 86400000L).show();
        } catch (Exception e) { /* 무시 */ }
    }
    @Override protected void onStop() { super.onStop(); SHOWN = false; lockBackAt = 0; } // (S765-2) 뒤로 간 뒤 다시 열면 잠금을 다시 물음
    @Override protected void onPause() { super.onPause(); FRONT = false; if (lockTop) lockLeft(); if (sndMp != null) { try { sndMp.release(); } catch (Exception e) { /* 무시 */ } sndMp = null; } }
    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); if (web != null) web.saveState(o); o.putBoolean("lkOk", lockOk); o.putLong("lkAt", lockAt); }
    @Override protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= 33 && backCb != null) try { getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback((android.window.OnBackInvokedCallback) backCb); } catch (Exception e) { /* 무시 */ }
        if (sndMp != null) { try { sndMp.release(); } catch (Exception e) { /* 무시 */ } sndMp = null; }
        if (web != null) { web.removeCallbacks(lockHide); web.destroy(); web = null; }
        page = null;
        super.onDestroy();
    }

    static boolean isFront() { return FRONT && CUR.get() != null; }

    /** (S760-23 · S760-24) 스스로 업데이트 소식을 화면에: updFail = 실패 · 취소 (화면이 받기 창을 다시 · 크롬으로) · updWait = 쓰는 중이라 미룸 (화면이 받기 창을 띄움) */
    static void updateEvent(String ev) {
        MainActivity a = CUR.get();
        if (a == null || a.isFinishing()) return;
        a.runOnUiThread(() -> a.send(ev, null));
    }

    /** (S760-24) 앱 화면이 안 보임 (다른 앱 · 홈으로 나감) — 사진 찍기 · 파일 고르기로 나간 것은 아님 */
    private static volatile boolean SHOWN = false;
    static boolean isAway() { MainActivity a = CUR.get(); return !SHOWN && !FRONT && (a == null || a.fileCb == null); }

    /** 새 토큰 → 화면이 있으면 화면이 서버에 등록 (true) · 없으면 false */
    static boolean tokenChanged() {
        MainActivity a = CUR.get();
        if (a == null || a.isFinishing() || !FRONT || a.page == null) return false; // (S760-3) 화면이 뒤에 있으면 앱이 직접
        a.runOnUiThread(() -> a.send("token", null));
        return true;
    }

    /** 알림이 오면 화면의 알림 목록도 바로 새로 */
    static void pushArrived(String jobId, String kind, String title, String body) {
        MainActivity a = CUR.get();
        if (a == null) return;
        try {
            JSONObject o = new JSONObject().put("jobId", jobId).put("kind", kind).put("title", title).put("body", body);
            a.runOnUiThread(() -> a.send("push", o));
        } catch (Exception e) { /* 무시 */ }
    }

    /** 화면으로 소식 보내기 (UI 스레드) */
    private void send(String ev, JSONObject d) {
        if (page == null) return;
        try { page.postMessage(new JSONObject().put("ev", ev).put("d", d == null ? JSONObject.NULL : d).toString()); } catch (Exception e) { /* 무시 */ }
    }

    private void reply(JavaScriptReplyProxy px, String id, Object r) {
        runOnUiThread(() -> { try { px.postMessage(new JSONObject().put("id", id).put("r", r == null ? JSONObject.NULL : r).toString()); } catch (Exception e) { /* 무시 */ } });
    }

    /** 지금 상태: 알림 준비 · 토큰 · 켜짐 · 절전 · 휴대폰 모델 */
    private JSONObject state() throws Exception {
        PowerManager pm = getSystemService(PowerManager.class);
        boolean app = NotificationManagerCompat.from(this).areNotificationsEnabled();
        String off = offChannel();
        if (RunnerApp.prefs(this).getString(RunnerApp.K_TOKEN, "").isEmpty()) RunnerApp.fetchToken(this);
        return new JSONObject()
                .put("ver", BuildConfig.VERSION_NAME)
                .put("ready", RunnerApp.fbReady())
                .put("tok", RunnerApp.prefs(this).getString(RunnerApp.K_TOKEN, ""))
                .put("on", app && off == null)
                .put("off", app ? (off == null ? "" : off) : "app")
                .put("bat", pm == null || pm.isIgnoringBatteryOptimizations(getPackageName()))
                .put("model", Build.MODEL == null ? "" : Build.MODEL)
                .put("snd", RunnerApp.snd(this)).put("snds", RunnerApp.SND_N)
                .put("lock", BuildConfig.ADMIN && RunnerApp.prefs(this).getBoolean(K_LOCK, false)).put("lockOk", BuildConfig.ADMIN && lockIntent() != null); // (S765)
    }

    /** 화면에서 온 요청 (맨 위 화면 · 러너 주소만) */
    private androidx.swiperefreshlayout.widget.SwipeRefreshLayout pull; // (S760-18)
    private boolean pullOk, pullDown, pullBad, pullDec; private float pullX, pullY;
    private final Runnable pullOff = () -> { if (pull != null) { pull.removeCallbacks(this.pullOff); pull.setRefreshing(false); } };
    @Override
    public boolean dispatchTouchEvent(android.view.MotionEvent ev) { // 손을 댈 때마다 「당겨도 됨」을 지움 (웹이 다시 알려야 함) · 손을 댄 순간에는 당김 시작점만 적게 둠
        int act = ev.getActionMasked();
        boolean d = act == android.view.MotionEvent.ACTION_DOWN, end = act == android.view.MotionEvent.ACTION_UP || act == android.view.MotionEvent.ACTION_CANCEL;
        if (d) { pullOk = false; pullDec = false; pullDown = true; pullX = ev.getRawX(); pullY = ev.getRawY(); pullBad = web == null || web.getScrollY() > 0; }
        else if (!pullDec && (act == android.view.MotionEvent.ACTION_POINTER_DOWN || ev.getPointerCount() > 1)) { pullBad = true; pullOk = false; } // (S760-19) 두 손가락(확대)은 당김이 아님 (이미 당기는 중이면 그대로 둠)
        else if (act == android.view.MotionEvent.ACTION_MOVE && !pullDec) { // (S760-19 · S760-20) 처음 움직임이 아래쪽이 아니면 당김이 아님 (옆으로 넘기는 줄 · 위로 밀기)
            float dx = Math.abs(ev.getRawX() - pullX), dy = ev.getRawY() - pullY, sl = android.view.ViewConfiguration.get(this).getScaledTouchSlop();
            if (dx > sl || Math.abs(dy) > sl) { pullDec = true; if (dy <= 0 || dx > dy) { pullBad = true; pullOk = false; } }
        }
        try { return super.dispatchTouchEvent(ev); } finally { if (d) pullDown = false; if (end) pullOk = false; } // 손을 떼면 지움 (늦게 온 알림이 다음 손짓에 쓰이지 않게)
    }
    private void onPage(WebView v, WebMessageCompat msg, boolean main, JavaScriptReplyProxy px) {
        if (!main || v != web || v.getUrl() == null || !allowed(v.getUrl())) return;
        page = px;
        JSONObject m;
        try { m = new JSONObject(msg.getData() == null ? "" : msg.getData()); } catch (Exception e) { return; }
        String c = m.optString("c"), id = m.optString("id");
        JSONObject a = m.optJSONObject("a");
        try {
            switch (c) {
                case "state": reply(px, id, state()); break;
                case "takeOpen": { String j = pendingJob; pendingJob = ""; reply(px, id, j); break; }
                case "reg": { // 서버 등록에 쓴 로그인 · 기기 정보 (앱이 꺼져 있을 때 새 토큰을 앱이 직접 등록)
                    if (a != null && !a.optString("tk").isEmpty()) RunnerApp.prefs(this).edit().putString(RunnerApp.K_REG, new JSONObject().put("tk", a.optString("tk")).put("dv", a.optString("dv")).put("md", a.optString("md")).toString()).apply();
                    else RunnerApp.prefs(this).edit().remove(RunnerApp.K_REG).apply();
                    reply(px, id, true); break;
                }
                case "askNotify": askNotify(); reply(px, id, true); break;
                case "notifySettings": openNotifySettings(); reply(px, id, true); break;
                case "askBattery": askBattery(); reply(px, id, true); break;
                case "snd": { int k = a == null ? 0 : a.optInt("k", 0); if (k >= 1 && k <= RunnerApp.SND_N) RunnerApp.setSnd(this, k); reply(px, id, RunnerApp.snd(this)); break; } // (1.0) 알림음 고르기
                case "sndPlay": { sndPlay(a == null ? 0 : a.optInt("k", 0), a != null && a.optBoolean("u", false)); reply(px, id, true); break; }
                case "lock": { // (S765) 관리자 앱 잠금 켜기 · 끄기 (켤 때는 화면 잠금이 있어야)
                    boolean on = a != null && a.optBoolean("on", false);
                    if (!BuildConfig.ADMIN || (on && lockIntent() == null)) { reply(px, id, false); break; } // (S765-3) 확인 창을 만들 수 있는 폰에서만 켬 (켜 놓고 못 들어가는 일 없게)
                    if (!on) { RunnerApp.prefs(this).edit().putBoolean(K_LOCK, false).putBoolean(K_LOCKP, false).apply(); lockOk = true; lockFlag(); reply(px, id, false); break; }
                    if (lockOn() && RunnerApp.prefs(this).getBoolean(K_LOCKP, false)) { reply(px, id, true); break; } // 이미 켜져 있음
                    // (S765-4) 켤 때 바로 한 번 확인 (지문 · PIN) — 성공해야 켜진 채로 남음 · 취소하거나 창이 안 뜨면 꺼짐
                    RunnerApp.prefs(this).edit().putBoolean(K_LOCK, true).putBoolean(K_LOCKP, false).apply(); lockOk = false; lockAt = 0; lockFlag(); reply(px, id, true);
                    if (web != null) web.post(this::lockNeed);
                    break;
                }
                case "clear": { NotificationManager nm = getSystemService(NotificationManager.class); if (nm != null) nm.cancelAll(); reply(px, id, true); break; }
                case "save": {
                    final String d = a == null ? "" : a.optString("d"), n = a == null ? "" : a.optString("n");
                    new Thread(() -> reply(px, id, saveFile(d, n))).start();
                    break;
                }
                case "pullEnd": pullOff.run(); break; // (S760-20)
                case "update": { // (S760-22) 스스로 업데이트: 화면이 새 버전 주소를 줌 · 설치 허용이 꺼져 있으면 ask 일 때만 설정 화면을 엶
                    String u = a == null ? null : a.optString("u", null);
                    String r = BuildConfig.ADMIN ? "bad" : Updater.start(this, u, a == null || a.optBoolean("wait", !a.optBoolean("ask", false))); // (S760-25) wait 를 화면이 정함
                    if ("perm".equals(r) && a != null && a.optBoolean("ask", false)) openOut(Updater.permIntent(this));
                    reply(px, id, r); break; }
                case "pull": { // (S760-18 · S760-19) 답은 안 보냄 · 지금 손짓의 것인지 손 댄 자리로 맞춰 봄 (앞 손짓의 늦은 알림은 버림)
                    boolean ok = a != null && a.optBoolean("ok", false) && !pullBad && web != null;
                    if (ok) { int[] lo = new int[2]; web.getLocationOnScreen(lo); float dn = getResources().getDisplayMetrics().density;
                        ok = Math.abs(a.optDouble("x", -9999) * dn - (pullX - lo[0])) < 32 * dn && Math.abs(a.optDouble("y", -9999) * dn - (pullY - lo[1])) < 32 * dn; }
                    pullOk = ok; break; }
                default: reply(px, id, null);
            }
        } catch (Exception e) { reply(px, id, null); }
    }

    @SuppressLint("BatteryLife")
    private void askBattery() {
        try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); }
        catch (Exception e) { try { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } catch (Exception x) { /* 무시 */ } }
    }

    private static final String[][] SAVE_TYPES = {
            {"image/png", ".png"}, {"image/jpeg", ".jpg"}, {"application/pdf", ".pdf"}, {"text/csv", ".csv"}, {"text/plain", ".txt"},
            {"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xlsx"}, {"application/vnd.ms-excel", ".xls"}};

    /** 화면에서 만든 파일(data: 주소)을 휴대폰 「다운로드」에 저장 → "ok" · "type" · "big" · "" (실패) */
    private String saveFile(String dataUrl, String name) {
        Uri u = null;
        try {
            if (dataUrl == null || !dataUrl.startsWith("data:")) return "";
            if (dataUrl.length() > SAVE_MAX) return "big";
            int c = dataUrl.indexOf(',');
            if (c < 0) return "";
            String head = dataUrl.substring(5, c);
            if (!head.endsWith(";base64")) return "";
            String mime = head.substring(0, head.indexOf(';') > 0 ? head.indexOf(';') : head.length()).toLowerCase(Locale.ROOT), ext = null;
            for (String[] t : SAVE_TYPES) if (t[0].equals(mime)) ext = t[1];
            if (ext == null) return "type";
            String nm = (name == null ? "" : name).replaceAll("[\\p{Cntrl}\\\\/:*?\"<>|]", "_").replaceAll("^[.\\s]+", "").trim();
            if (nm.isEmpty()) nm = "runner_file";
            if (nm.length() > 60) nm = nm.substring(0, 60);
            if (!nm.toLowerCase(Locale.ROOT).endsWith(ext) && !(ext.equals(".jpg") && nm.toLowerCase(Locale.ROOT).endsWith(".jpeg"))) nm += ext;
            byte[] bytes = Base64.decode(dataUrl.substring(c + 1), Base64.DEFAULT);
            if (Build.VERSION.SDK_INT < 29) { // 안드로이드 8~9: 다운로드 폴더에 바로 못 씀 → 저장 · 보내기 창
                File dir = new File(getCacheDir(), "out");
                if (!dir.exists()) dir.mkdirs();
                File[] old = dir.listFiles();
                if (old != null) for (File f : old) if (System.currentTimeMillis() - f.lastModified() > 86400000L) wipe(f);
                File sub = new File(dir, String.valueOf(System.currentTimeMillis()));
                sub.mkdirs();
                File f = new File(sub, nm);
                try (OutputStream os = new java.io.FileOutputStream(f)) { os.write(bytes); }
                Uri fu = FileProvider.getUriForFile(this, getPackageName() + ".files", f);
                Intent sh = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, fu).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                sh.setClipData(ClipData.newRawUri(null, fu));
                runOnUiThread(() -> openOut(Intent.createChooser(sh, "파일 저장 · 보내기")));
                return "ok";
            }
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, nm);
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            if (u == null) return "";
            try (OutputStream os = getContentResolver().openOutputStream(u)) { if (os == null) throw new IllegalStateException(); os.write(bytes); }
            ContentValues done = new ContentValues();
            done.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContentResolver().update(u, done, null, null);
            final String shown = nm;
            runOnUiThread(() -> Toast.makeText(MainActivity.this, "다운로드 폴더에 저장했습니다: " + shown, Toast.LENGTH_SHORT).show());
            return "ok";
        } catch (Throwable e) {
            if (u != null) try { getContentResolver().delete(u, null, null); } catch (Throwable x) { /* 무시 */ }
            return "";
        }
    }
}
