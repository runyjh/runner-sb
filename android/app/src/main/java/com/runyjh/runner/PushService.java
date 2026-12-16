package com.runyjh.runner;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.service.notification.StatusBarNotification;

import androidx.core.app.NotificationCompat;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Map;

/**
 * 서버가 보내는 알림(데이터만: title · body · jobId · kind · mid · pri)을 받아 러너 알림 칸에 띄운다.
 *  pri = 'hi' (확정 · 확정 취소 · 일감 취소) → 급한 알림 칸 · 그 밖 → 일반 칸
 *  받으면 서버에 「폰 도착」(mid) 기록 · 앱 화면이 열려 있으면 화면에도 바로 알림
 */
public class PushService extends FirebaseMessagingService {

    @Override
    public void onNewToken(String token) { RunnerApp.saveToken(this, token); }

    @Override
    public void onMessageReceived(RemoteMessage m) {
        Map<String, String> d = m.getData();
        String title = val(d, "title", "러너"), body = val(d, "body", ""), jobId = val(d, "jobId", ""), kind = val(d, "kind", ""), mid = val(d, "mid", "");
        boolean hi = "hi".equals(val(d, "pri", ""));
        if (m.getNotification() != null) { // 혹시 알림 모양으로 온 경우
            if (title.equals("러너") && m.getNotification().getTitle() != null) title = m.getNotification().getTitle();
            if (body.isEmpty() && m.getNotification().getBody() != null) body = m.getNotification().getBody();
        }
        boolean front = MainActivity.isFront();
        show(title, body, jobId, kind, mid, hi);
        MainActivity.pushArrived(jobId, kind, title, body);
        rcv(mid, front ? "f" : "r");
    }

    private static String val(Map<String, String> d, String k, String def) { String v = d.get(k); return v == null || v.isEmpty() ? def : v; }

    private void show(String title, String body, String jobId, String kind, String mid, boolean hi) {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return;
        Intent open = new Intent(this, MainActivity.class)
                .setAction(Intent.ACTION_VIEW)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra("jobId", jobId).putExtra("mid", mid);
        int id = "seen".equals(kind) ? 1 : (int) (System.currentTimeMillis() & 0x7fffffff);
        PendingIntent pi = PendingIntent.getActivity(this, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        int count = 1;
        try { for (StatusBarNotification s : nm.getActiveNotifications()) if (s.getId() != id) count++; } catch (Exception e) { /* 무시 */ }
        Bitmap big = null;
        try { big = BitmapFactory.decodeResource(getResources(), R.drawable.ic_fg); } catch (Exception e) { /* 무시 */ }
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, hi ? RunnerApp.CH_URGENT : RunnerApp.CH_NORMAL)
                .setSmallIcon(R.drawable.ic_stat)
                .setColor(0xFF1B64DA)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(hi ? NotificationCompat.CATEGORY_EVENT : NotificationCompat.CATEGORY_MESSAGE)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setAutoCancel(true)
                .setNumber(count)
                .setContentIntent(pi);
        if (big != null) b.setLargeIcon(big);
        Notification n = b.build();
        nm.notify(id, n);
    }

    /** 폰 도착 · 누름 기록 (로그인 없이 기록 번호만) */
    static void rcv(String mid, String ev) {
        if (mid == null || mid.isEmpty() || BuildConfig.fnUrl.isEmpty()) return;
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(BuildConfig.fnUrl).openConnection();
                c.setRequestMethod("POST");
                c.setConnectTimeout(15000);
                c.setReadTimeout(15000);
                c.setDoOutput(true);
                c.setRequestProperty("apikey", BuildConfig.fnKey);
                c.setRequestProperty("Content-Type", "application/json");
                JSONObject o = new JSONObject();
                o.put("fn", "api_pushRcv");
                o.put("args", new JSONArray().put(mid).put(ev));
                try (OutputStream os = c.getOutputStream()) { os.write(o.toString().getBytes(StandardCharsets.UTF_8)); }
                c.getResponseCode();
            } catch (Exception e) { /* 기록만 못 함 */ }
            finally { if (c != null) c.disconnect(); }
        }).start();
    }
}
