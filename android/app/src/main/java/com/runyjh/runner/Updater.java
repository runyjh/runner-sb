package com.runyjh.runner;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * (S760-22) 러너 앱 스스로 업데이트 (기사앱만): 화면이 새 버전 주소를 알려 주면 앱이 받아서 설치함.
 *  · 주소는 러너 주소의 download/이름.apk 만 · 받은 파일이 이 앱(같은 이름 · 더 높은 버전)일 때만 설치 (서명이 다르면 안드로이드가 막음)
 *  · 안드로이드 12+ 는 누르지 않아도 설치될 수 있음 (안 되면 안드로이드가 「설치」 창을 띄움) · 설치가 끝나면 앱이 닫히므로 「눌러서 열기」 알림을 남김
 */
public class Updater extends BroadcastReceiver {
    static final String ACT = "com.runyjh.runner.UPDATE_STATUS";
    private static final AtomicBoolean BUSY = new AtomicBoolean(false);
    private static volatile long busyAt = 0; // 15분 넘게 안 풀리면 다시 받아 줌 (어디선가 소식이 끊긴 경우)
    private static volatile Intent pendingAsk = null; // 앱이 뒤에 있을 때 온 「설치」 확인 창 → 다시 앞에 오면 띄움
    private static final long WAIT_BG = 10 * 60 * 1000L;

    private static void free(boolean fail) { BUSY.set(false); pendingAsk = null; if (fail) MainActivity.updateEvent("updFail"); }
    private static final long MAX = 60L * 1024 * 1024;

    /** 「이 앱의 설치 허용」 이 켜져 있나 */
    static boolean allowed(Context c) { try { return c.getPackageManager().canRequestPackageInstalls(); } catch (Exception e) { return false; } }

    /** 러너 주소의 download/이름.apk 만 받음 → 전체 주소 (아니면 null) */
    static String okUrl(String rel) {
        if (rel == null || !rel.matches("download/[\\w.-]{1,60}\\.apk") || rel.contains("..")) return null;
        return "https://" + BuildConfig.appHost + BuildConfig.appPath + rel;
    }

    /** 받아서 설치 시작. 결과: "start" 시작함 · "busy" 이미 하는 중 · "perm" 설치 허용이 꺼짐 · "bad" 주소가 이상함 */
    static String start(Context ctx, String rel, final boolean wait) { // wait = 묻지 않고 시작한 것 → 앱을 나갔을 때 설치 · 사용자가 「받기」 를 눌렀으면 바로
        final Context c = ctx.getApplicationContext();
        final String url = okUrl(rel);
        if (BuildConfig.ADMIN || url == null) return "bad";
        if (!allowed(c)) return "perm";
        if (BUSY.get() && System.currentTimeMillis() - busyAt > 15 * 60 * 1000L) BUSY.set(false);
        if (!BUSY.compareAndSet(false, true)) return "busy";
        busyAt = System.currentTimeMillis(); pendingAsk = null;
        new Thread(() -> {
            boolean handed = false;
            try { handed = run(c, url, wait); } catch (Throwable e) { handed = false; }
            if (!handed) free(true); // 설치로 넘겼으면 결과 소식(onReceive)에서 풂 · 실패는 화면에 알림 (화면이 다시 받기 창을 띄움)
        }).start();
        return "start";
    }

    private static long verOf(PackageInfo p) { return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : (long) p.versionCode; } // (S760-23) 8.x 에는 getLongVersionCode 가 없음

    private static boolean run(Context c, String url, boolean wait) throws Exception {
        File dir = new File(c.getCacheDir(), "up");
        if (!dir.exists()) dir.mkdirs();
        File f = new File(dir, "update.apk");
        PackageInstaller inst = c.getPackageManager().getPackageInstaller();
        try { for (PackageInstaller.SessionInfo si : inst.getMySessions()) inst.abandonSession(si.getSessionId()); } catch (Exception e) { /* 남은 것 정리 · 무시 */ }
        try {
            HttpURLConnection h = (HttpURLConnection) new URL(url + "?t=" + System.currentTimeMillis()).openConnection();
            h.setConnectTimeout(15000); h.setReadTimeout(30000); h.setInstanceFollowRedirects(false);
            try {
                if (h.getResponseCode() != 200) return false;
                long n = 0; byte[] buf = new byte[65536];
                try (InputStream in = h.getInputStream(); OutputStream os = new FileOutputStream(f)) {
                    for (int r; (r = in.read(buf)) > 0; ) { n += r; if (n > MAX) return false; os.write(buf, 0, r); }
                }
            } finally { h.disconnect(); }
            PackageInfo me = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
            PackageInfo pi = c.getPackageManager().getPackageArchiveInfo(f.getAbsolutePath(), 0);
            if (pi == null || !c.getPackageName().equals(pi.packageName) || verOf(pi) <= verOf(me)) return false;
            PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            sp.setAppPackageName(c.getPackageName());
            sp.setSize(f.length());
            if (Build.VERSION.SDK_INT >= 31) sp.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
            int id = inst.createSession(sp);
            PackageInstaller.Session s = inst.openSession(id);
            try {
                byte[] buf = new byte[65536];
                try (InputStream in = new FileInputStream(f); OutputStream os = s.openWrite("runner.apk", 0, f.length())) {
                    for (int r; (r = in.read(buf)) > 0; ) os.write(buf, 0, r);
                    s.fsync(os);
                }
                // (S760-23) 누르지 않고 설치될 수 있는 폰(12+)은 쓰는 중에 앱이 꺼지지 않게, 앱을 나갔을 때 설치 · 10분 안에 안 나가면 이번에는 그만둠 (다음에 열 때 다시)
                //  (S760-24) 「받기」 를 눌러 시작한 것은 기다리지 않음 · 사진 찍기 · 파일 고르기로 잠깐 나간 것은 나간 것으로 안 침 · 20초 내리 나가 있어야 함
                if (wait && Build.VERSION.SDK_INT >= 31) {
                    long t0 = System.currentTimeMillis(), away = 0;
                    while (away < 20000) {
                        if (System.currentTimeMillis() - t0 > WAIT_BG) { s.abandon(); BUSY.set(false); MainActivity.updateEvent("updWait"); return true; } // 화면이 「받기」 창을 띄움 (누르면 바로 설치)
                        Thread.sleep(1500);
                        away = MainActivity.isAway() ? away + 1500 : 0;
                    }
                }
                Intent cb = new Intent(c, Updater.class).setAction(ACT);
                PendingIntent pi2 = PendingIntent.getBroadcast(c, id, cb, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0));
                s.commit(pi2.getIntentSender());
            } catch (Exception e) { try { s.abandon(); } catch (Exception x) { /* 무시 */ } throw e; }
            finally { try { s.close(); } catch (Exception e) { /* 무시 */ } }
            return true;
        } finally { try { f.delete(); } catch (Exception e) { /* 무시 */ } }
    }

    /** 앱이 다시 앞에 왔을 때: 뒤에 있는 동안 온 「설치」 확인 창을 띄움 */
    static void resumed(Context c) {
        Intent ask = pendingAsk;
        if (ask != null) try { pendingAsk = null; } finally { /* 아래에서 띄움 */ }
        if (ask != null) try { c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { free(true); }
    }

    @Override
    public void onReceive(Context c, Intent it) {
        String a = it == null ? null : it.getAction();
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) { if (!BuildConfig.ADMIN) done(c); return; }
        if (!ACT.equals(a)) return;
        int st = it.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) { // 안드로이드가 「설치」 를 물어야 하는 폰 → 그 창을 띄움 · 앱이 뒤에 있으면(띄울 수 없음) 다시 앞에 올 때
            Intent ask = Build.VERSION.SDK_INT >= 33 ? it.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class) : (Intent) it.getParcelableExtra(Intent.EXTRA_INTENT);
            if (ask == null) { free(true); return; }
            if (MainActivity.isFront()) { try { c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { free(true); } }
            else pendingAsk = ask;
            return;
        }
        free(st != PackageInstaller.STATUS_SUCCESS); // 성공(앱이 곧 닫힘) · 실패 · 취소 → 실패 · 취소는 화면에 알림
    }

    /** 업데이트가 끝나 앱이 닫힌 뒤: 소리 없는 「눌러서 열기」 알림 */
    private static void done(Context c) {
        try {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm == null) return;
            nm.createNotificationChannel(new NotificationChannel("app_update", "앱 업데이트", NotificationManager.IMPORTANCE_DEFAULT));
            Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent p = PendingIntent.getActivity(c, 9101, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            nm.notify(9101, new Notification.Builder(c, "app_update").setSmallIcon(R.drawable.ic_stat)
                    .setContentTitle("러너 " + BuildConfig.VERSION_NAME + " 로 업데이트했습니다").setContentText("눌러서 열기").setContentIntent(p).setAutoCancel(true).build());
        } catch (Exception e) { /* 알림이 꺼져 있으면 그냥 둠 */ }
    }

    /** 「이 앱의 설치 허용」 설정 화면 */
    static Intent permIntent(Context c) { return new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName())); }
}
