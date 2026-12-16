package com.runyjh.runner;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/** (S760-2) 서버(api) 부르기 — 짧은 시간 제한 · 부른 스레드에서 바로 (알림 받는 중에는 그 안에서 끝냄) */
final class Net {
    private Net() {}

    static int post(String fn, JSONArray args, int ms) {
        if (BuildConfig.fnUrl.isEmpty()) return 0;
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(BuildConfig.fnUrl).openConnection();
            c.setRequestMethod("POST");
            c.setConnectTimeout(ms);
            c.setReadTimeout(ms);
            c.setDoOutput(true);
            c.setRequestProperty("apikey", BuildConfig.fnKey);
            c.setRequestProperty("Content-Type", "application/json");
            JSONObject o = new JSONObject().put("fn", fn).put("args", args);
            try (OutputStream os = c.getOutputStream()) { os.write(o.toString().getBytes(StandardCharsets.UTF_8)); }
            int code = c.getResponseCode();
            try (InputStream in = code < 400 ? c.getInputStream() : c.getErrorStream()) { if (in != null) while (in.read(new byte[512]) > 0) { /* 비움 */ } }
            return code;
        } catch (Exception e) { return 0; }
        finally { if (c != null) c.disconnect(); }
    }

    /** 앱이 꺼져 있을 때 받은 새 토큰을 마지막 로그인 정보로 서버에 등록 (안 되면 다음에 앱을 열 때 화면이 다시 등록) · 알림이 꺼진 앱은 등록 안 함 */
    static void reRegister(Context ctx, String token, boolean here) {
        final String reg = RunnerApp.prefs(ctx).getString(RunnerApp.K_REG, "");
        if (reg.isEmpty() || !RunnerApp.shows(ctx, null)) return;
        Runnable job = () -> {
            try {
                JSONObject r = new JSONObject(reg);
                if (BuildConfig.ADMIN) { post("adm_pushReg", new JSONArray().put(r.optString("tk")).put(token).put(r.optString("md")), 5000); return; } // (S765) 러너 관리자 앱
                JSONArray a = new JSONArray().put(r.optString("tk")).put(token).put("안드로이드 러너앱").put(r.optString("dv")).put(r.optString("md"));
                post("api_pmPushSave", a, 5000);
            } catch (Exception e) { /* 무시 */ }
        };
        if (here) job.run(); else new Thread(job).start();
    }
}
