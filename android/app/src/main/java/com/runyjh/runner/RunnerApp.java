package com.runyjh.runner;

import android.app.Application;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;

import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;

/**
 * 앱 시작: 알림 칸(채널) 2개를 미리 만들고(러너 전용음 · 팝업 켜짐), 파이어베이스 알림을 켠다.
 * 채널 소리는 처음 만들 때만 정해진다 → 소리를 바꾸려면 채널 번호(_v1)를 올린다.
 */
public class RunnerApp extends Application {
    /* (1.0) 알림음 고르기: 소리마다 알림 칸이 따로 (칸 소리는 만든 뒤 못 바꿈) → 고른 번호의 칸만 두고 나머지는 지움 */
    public static final int SND_N = BuildConfig.ADMIN ? 28 : 26; // (1.5) 7~16 여자 말소리 · 17~26 남자 말소리 · (S917) 27 · 28 = 관리자 앱만 「사장님 결재사항 있어요」 (src/admin/res/raw)
    public static final String K_SND = "snd";
    public static volatile String CH_URGENT = "runner_urgent_s1";
    public static volatile String CH_NORMAL = "runner_normal_s1";
    public static final String CH_QUIET = "runner_quiet_a1"; // (S765) 관리자 앱: 밤 시간 소리 없는 알림
    public static int snd(Context c) { int k = prefs(c).getInt(K_SND, 1); return k >= 1 && k <= SND_N ? k : 1; }
    public static void setSnd(Context c, int k) { if (k < 1 || k > SND_N) return; prefs(c).edit().putInt(K_SND, k).apply(); makeChannels(c); }
    public static final String PREF = "runner";
    public static final String K_TOKEN = "fcmToken";
    /** (S760-2) 서버에 등록할 때 쓴 로그인 · 기기 정보 — 앱이 꺼져 있을 때 새 토큰이 오면 앱이 직접 다시 등록 */
    public static final String K_REG = "reg";
    private static volatile boolean fetching = false;

    @Override
    public void onCreate() {
        super.onCreate();
        makeChannels(this);
        if (fbReady()) {
            try {
                if (FirebaseApp.getApps(this).isEmpty()) {
                    FirebaseApp.initializeApp(this, new FirebaseOptions.Builder()
                            .setApplicationId(BuildConfig.fbAppId)
                            .setApiKey(BuildConfig.fbApiKey)
                            .setProjectId(BuildConfig.fbProjectId)
                            .setGcmSenderId(BuildConfig.fbSenderId)
                            .build());
                }
                fetchToken(this);
            } catch (Exception e) { android.util.Log.e("Runner", "firebase init", e); /* 설정이 틀리면 알림 없이 화면만 */ }
        }
    }

    /** 알림 토큰 받기 (실패하면 앱을 다시 볼 때 · 화면이 물어볼 때 또 시도) */
    public static void fetchToken(Context c) {
        if (!fbReady() || fetching || FirebaseApp.getApps(c).isEmpty()) return;
        fetching = true;
        final Context ac = c.getApplicationContext();
        try {
            FirebaseMessaging.getInstance().getToken()
                    .addOnSuccessListener(t -> { fetching = false; saveToken(ac, t); })
                    .addOnFailureListener(e -> { fetching = false; android.util.Log.w("Runner", "getToken", e); });
        } catch (Exception e) { fetching = false; }
    }

    public static boolean fbReady() {
        return !BuildConfig.fbAppId.isEmpty() && !BuildConfig.fbApiKey.isEmpty() && !BuildConfig.fbProjectId.isEmpty() && !BuildConfig.fbSenderId.isEmpty();
    }

    public static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREF, MODE_PRIVATE); }

    /** 이 앱이 만든 알림인지 확인하는 비밀 값 (설치마다 한 번 만듦) */
    public static String nonce(Context c) {
        SharedPreferences p = prefs(c);
        String n = p.getString("nonce", "");
        if (n.isEmpty()) { n = java.util.UUID.randomUUID().toString(); p.edit().putString("nonce", n).apply(); }
        return n;
    }

    /** 알림이 실제로 보이는 상태인지 (앱 알림 · 알림 칸 2개) */
    public static boolean shows(Context c, String ch) {
        try {
            if (!androidx.core.app.NotificationManagerCompat.from(c).areNotificationsEnabled()) return false;
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            for (String id : ch == null ? new String[]{CH_URGENT, CH_NORMAL} : new String[]{ch}) {
                NotificationChannel x = nm == null ? null : nm.getNotificationChannel(id);
                if (nm != null && x == null) return false; // 칸이 없으면 알림이 안 뜸
                if (x != null && x.getImportance() == NotificationManager.IMPORTANCE_NONE) return false;
            }
            return true;
        } catch (Exception e) { return true; }
    }

    public static void saveToken(Context c, String t) { saveToken(c, t, false); }

    /** here = 지금 스레드에서 서버 등록까지 끝냄 (알림 서비스가 부를 때 — 따로 띄운 스레드는 절전에 끊김) */
    public static void saveToken(Context c, String t, boolean here) {
        if (t == null || t.isEmpty()) return;
        String old = prefs(c).getString(K_TOKEN, "");
        prefs(c).edit().putString(K_TOKEN, t).apply();
        if (t.equals(old)) return;
        if (!MainActivity.tokenChanged()) Net.reRegister(c, t, here); // 화면이 없으면 앱이 직접 서버에 새 토큰 등록
    }

    static Uri sound(Context c, String name) {
        return Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + c.getPackageName() + "/raw/" + name);
    }

    static synchronized void makeChannels(Context c) { // 새 칸을 먼저 만들고 → 번호를 바꾸고 → 예전 칸을 지움 (그 사이에 온 알림이 없는 칸으로 가지 않게)
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        final int k = snd(c);
        final String cu = "runner_urgent_s" + k, cn = "runner_normal_s" + k;
        AudioAttributes aa = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();

        NotificationChannel u = new NotificationChannel(cu, c.getString(R.string.ch_urgent), NotificationManager.IMPORTANCE_HIGH);
        u.setDescription(c.getString(R.string.ch_urgent_d));
        u.setSound(sound(c, "snd" + k + "_u"), aa);
        u.enableVibration(true);
        u.setVibrationPattern(new long[]{0, 400, 150, 400, 150, 400});
        u.enableLights(true);
        u.setLightColor(0xFF1B64DA);
        u.setLockscreenVisibility(BuildConfig.ADMIN ? android.app.Notification.VISIBILITY_PRIVATE : android.app.Notification.VISIBILITY_PUBLIC); // (S765) 관리자 앱은 잠금 화면에 내용 가림
        u.setShowBadge(true);
        nm.createNotificationChannel(u);

        NotificationChannel n = new NotificationChannel(cn, c.getString(R.string.ch_normal), NotificationManager.IMPORTANCE_HIGH);
        n.setDescription(c.getString(R.string.ch_normal_d));
        n.setSound(sound(c, "snd" + k + "_n"), aa);
        n.enableVibration(true);
        n.setVibrationPattern(new long[]{0, 120, 60, 120});
        n.setLockscreenVisibility(BuildConfig.ADMIN ? android.app.Notification.VISIBILITY_PRIVATE : android.app.Notification.VISIBILITY_PUBLIC);
        n.setShowBadge(true);
        nm.createNotificationChannel(n);
        if (BuildConfig.ADMIN) {
            NotificationChannel q = new NotificationChannel(CH_QUIET, c.getString(R.string.ch_quiet), NotificationManager.IMPORTANCE_LOW);
            q.setDescription(c.getString(R.string.ch_quiet_d));
            q.setSound(null, null);
            q.enableVibration(false);
            q.setLockscreenVisibility(android.app.Notification.VISIBILITY_PRIVATE);
            nm.createNotificationChannel(q);
        }
        CH_URGENT = cu; CH_NORMAL = cn;
        try { for (NotificationChannel o : nm.getNotificationChannels()) { String id = o.getId(); if (id != null && id.startsWith("runner_") && !id.equals(CH_URGENT) && !id.equals(CH_NORMAL) && !(BuildConfig.ADMIN && id.equals(CH_QUIET))) nm.deleteNotificationChannel(id); } } catch (Exception e) { /* 무시 */ } // 소리를 바꾸면 칸 번호를 올림 → 예전 칸은 지움
    }
}
