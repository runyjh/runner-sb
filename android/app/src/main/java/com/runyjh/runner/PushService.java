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

import java.util.Map;

/**
 * 서버가 보내는 알림(데이터만: title · body · jobId · kind · mid · pri)을 받아 러너 알림 칸에 띄운다.
 *  pri = 'hi' (확정 · 확정 취소 · 일감 취소) → 급한 알림 칸 · 그 밖 → 일반 칸
 *  받으면 서버에 「폰 도착」(mid) 기록 · 앱 화면이 열려 있으면 화면에도 바로 알림
 */
public class PushService extends FirebaseMessagingService {

    @Override
    public void onNewToken(String token) { RunnerApp.saveToken(this, token, true); }

    @Override
    public void onMessageReceived(RemoteMessage m) {
        Map<String, String> d = m.getData();
        String title = val(d, "title", "러너"), body = val(d, "body", ""), jobId = val(d, "jobId", ""), kind = val(d, "kind", ""), mid = val(d, "mid", "");
        boolean hi = "hi".equals(val(d, "pri", "")), lo = BuildConfig.ADMIN && "lo".equals(val(d, "pri", "")); // (S765) lo = 관리자 앱 밤 시간 (소리 없이)
        if (m.getNotification() != null) { // 혹시 알림 모양으로 온 경우
            if (title.equals("러너") && m.getNotification().getTitle() != null) title = m.getNotification().getTitle();
            if (body.isEmpty() && m.getNotification().getBody() != null) body = m.getNotification().getBody();
        }
        boolean front = MainActivity.isFront();
        show(title, body, jobId, kind, mid, hi, lo);
        MainActivity.pushArrived(jobId, kind, title, body);
        if (!mid.isEmpty() && RunnerApp.shows(this, hi ? RunnerApp.CH_URGENT : RunnerApp.CH_NORMAL)) Net.post("api_pushRcv", new JSONArray().put(mid).put(front ? "f" : "r"), 3000); // (S760-3) 알림이 꺼져 안 보였으면 「폰 도착」으로 적지 않음 // (S760-2) 받는 중에 바로 (따로 띄운 스레드는 절전에 끊김)
    }

    private static String val(Map<String, String> d, String k, String def) { String v = d.get(k); return v == null || v.isEmpty() ? def : v; }

    private void show(String title, String body, String jobId, String kind, String mid, boolean hi, boolean lo) {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return;
        Intent open = new Intent(this, MainActivity.class)
                .setAction(Intent.ACTION_VIEW)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra("jobId", jobId).putExtra("mid", mid).putExtra("nonce", RunnerApp.nonce(this)); // (S760-2) 앱이 만든 알림만 「누름」으로 (다른 앱이 흉내 못 냄)
        int id = "seen".equals(kind) ? 1 : (mid.isEmpty() ? (int) (System.currentTimeMillis() & 0x7fffffff) : (mid.hashCode() & 0x7ffffffe) | 2);
        PendingIntent pi = PendingIntent.getActivity(this, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        int count = 1;
        try { for (StatusBarNotification s : nm.getActiveNotifications()) if (s.getId() != id) count++; } catch (Exception e) { /* 무시 */ }
        Bitmap big = null;
        try { Bitmap b0 = BitmapFactory.decodeResource(getResources(), R.drawable.ic_fg); if (b0 != null) big = Bitmap.createScaledBitmap(b0, 192, 192, true); } catch (Throwable e) { /* 무시 */ }
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, hi ? RunnerApp.CH_URGENT : lo ? RunnerApp.CH_QUIET : RunnerApp.CH_NORMAL)
                .setSmallIcon(R.drawable.ic_stat)
                .setColor(BuildConfig.ADMIN ? 0xFF1E2A44 : 0xFF1B64DA)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(lo ? NotificationCompat.PRIORITY_LOW : NotificationCompat.PRIORITY_HIGH) // (S765-2) 조용한 알림은 낮게
                .setCategory(hi ? NotificationCompat.CATEGORY_EVENT : NotificationCompat.CATEGORY_MESSAGE)
                .setVisibility(BuildConfig.ADMIN ? NotificationCompat.VISIBILITY_PRIVATE : NotificationCompat.VISIBILITY_PUBLIC)
                .setAutoCancel(true)
                .setNumber(count)
                .setContentIntent(pi);
        if (big != null) b.setLargeIcon(big);
        if (BuildConfig.ADMIN) b.setPublicVersion(new NotificationCompat.Builder(this, hi ? RunnerApp.CH_URGENT : lo ? RunnerApp.CH_QUIET : RunnerApp.CH_NORMAL).setSmallIcon(R.drawable.ic_stat).setColor(0xFF1E2A44)
                .setContentTitle(getString(R.string.app_name)).setContentText("새 알림이 있습니다").setContentIntent(pi).setAutoCancel(true).build()); // (S765) 잠금 화면에는 내용 없이
        Notification n = b.build();
        nm.notify(id, n);
    }

    /** 누름 기록 (화면에서) */
    static void rcv(String mid, String ev) {
        if (mid == null || mid.isEmpty()) return;
        new Thread(() -> Net.post("api_pushRcv", new JSONArray().put(mid).put(ev), 10000)).start();
    }
}
