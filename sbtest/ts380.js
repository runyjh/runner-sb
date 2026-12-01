// (S380) 올인원 정산서 올리기 창: 차수 · 정산기간을 못 받아 오면(끊김 · 서버 거절) 「확인 중…」이 계속 남던 것
//  + 정산월을 빠르게 바꾸면 늦게 온 앞 달의 답이 지금 고른 달의 차수 · 안내를 덮던 것
//  사용: node sbtest/ts380.js <runner-allinone 폴더>
const L = require("./_spinlib.js"), ad = L.load(process.argv[2]);
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const src = L.fnSrc(ad, "function upRound(");
const run = async (mode, switchTo) => {
  const els = { "#stUpMonth": { value: "2026-11" }, "#stUpNote": { textContent: "", set innerHTML(v) { this.textContent = String(v).replace(/<[^>]+>/g, ""); } }, "#stUpRound": { value: "1" }, "#stUpOk": { disabled: false } };
  const toasts = []; let release;
  const api = () => mode === "cut" ? Promise.reject(new Error("끊김")) : mode === "deny" ? Promise.resolve({ ok: false, msg: "거절" }) : new Promise((res) => { release = () => res({ ok: true, latest: 3, closed: true, period: { from: "2026-11-01", to: "2026-11-30" } }); });
  new Function("$", "api", "toast", "STX", src + "; upRound();")((s) => els[s], api, (m) => toasts.push(m), { up: { P: { raw: [] } } });
  if (switchTo) { els["#stUpMonth"].value = switchTo; els["#stUpNote"].textContent = "확인 중…"; }
  if (release) release();
  await new Promise((r) => setTimeout(r, 10));
  return { note: els["#stUpNote"].textContent, round: els["#stUpRound"].value, okDis: els["#stUpOk"].disabled, toasts };
};
(async () => {
  let r = await run("cut");
  ok(!/^확인 중/.test(r.note) && /확인하지 못했습니다/.test(r.note), "끊기면 「확인 중…」 대신 안내 — " + r.note);
  r = await run("deny");
  ok(!/^확인 중/.test(r.note) && /확인하지 못했습니다/.test(r.note) && r.toasts.includes("거절"), "서버가 거절해도 「확인 중…」 대신 안내 — " + r.note);
  r = await run("slow");
  ok(r.round === "4" && /이미 3차/.test(r.note) && r.okDis === true, "받으면 예전처럼 차수 · 안내 · 마감이면 단추 잠금 — " + r.round + " · " + r.note.slice(0, 30));
  r = await run("slow", "2026-12");
  ok(r.round === "1" && r.note === "확인 중…" && r.okDis === false, "그 사이 다른 달을 골랐으면 늦게 온 앞 달 답이 차수 · 안내 · 단추를 안 덮음 — 차수 " + r.round + " · " + r.note.slice(0, 30));
  console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
})();
