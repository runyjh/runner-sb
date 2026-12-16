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
    public static final String CH_URGENT = "runner_urgent_v1";
    public static final String CH_NORMAL = "runner_normal_v1";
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

    public static void saveToken(Context c, String t) {
        if (t == null || t.isEmpty()) return;
        String old = prefs(c).getString(K_TOKEN, "");
        prefs(c).edit().putString(K_TOKEN, t).apply();
        if (t.equals(old)) return;
        if (!MainActivity.tokenChanged()) Net.reRegister(c, t); // 화면이 없으면 앱이 직접 서버에 새 토큰 등록
    }

    static Uri sound(Context c, String name) {
        return Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + c.getPackageName() + "/raw/" + name);
    }

    static void makeChannels(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        AudioAttributes aa = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();

        NotificationChannel u = new NotificationChannel(CH_URGENT, c.getString(R.string.ch_urgent), NotificationManager.IMPORTANCE_HIGH);
        u.setDescription(c.getString(R.string.ch_urgent_d));
        u.setSound(sound(c, "runner_urgent"), aa);
        u.enableVibration(true);
        u.setVibrationPattern(new long[]{0, 400, 150, 400, 150, 400});
        u.enableLights(true);
        u.setLightColor(0xFF1B64DA);
        u.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        u.setShowBadge(true);
        nm.createNotificationChannel(u);

        NotificationChannel n = new NotificationChannel(CH_NORMAL, c.getString(R.string.ch_normal), NotificationManager.IMPORTANCE_HIGH);
        n.setDescription(c.getString(R.string.ch_normal_d));
        n.setSound(sound(c, "runner_normal"), aa);
        n.enableVibration(true);
        n.setVibrationPattern(new long[]{0, 120, 60, 120});
        n.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        n.setShowBadge(true);
        nm.createNotificationChannel(n);
    }
}
