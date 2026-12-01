// (S409) 올인원 공지사항 쓰기의 사진: 사진을 줄이는 사이 ① 창을 닫고 다른 공지를 열면 늦게 끝난 사진이 그 공지에 붙던 것 ② [저장]을 누르면 사진 없이 올라가던 것 → 고를 때의 사진 묶음이 지금 것일 때만 붙이고, 줄이는 중에는 「사진을 준비하는 중입니다」 (기사앱 S407 · S408 과 같은 규칙)
//  사용: node sbtest/ts409.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = F.fnSrc(ad, "$('#ntFile').addEventListener('change', async (e) => {") + ");" + F.fnSrc(ad, "$('#ntForm').addEventListener('submit', (e) => {") + ");";
const mk = () => { const D = F.dom(), pend = [], toasts = [], sent = [];
  const base = { $: D.$, $$: () => [], ntPh: [], ntPhBusy: 0, ntEdit: null, ntDrv: [], toast: (m) => toasts.push(m), ntPhPaint() {},
    compressImage: (f) => new Promise((res) => pend.push(() => res({ data: "D-" + f.name, mime: "image/jpeg", preview: "P" }))),
    api: (fn, o) => { sent.push({ fn, o }); return new Promise(() => {}); } };
  F.run(src, base); D.$("#ntTitle").value = "공지"; D.$("#ntStatus [data-st].on").dataset.st = "게시";
  return { D, pend, toasts, sent, base, pick: (...n) => D.els["#ntFile"]._ls.change({ target: { files: n.map((name) => ({ type: "image/png", name })), value: "x" } }), save: () => D.els["#ntForm"]._ls.submit({ preventDefault() {} }) }; };
(async () => {
  let s = mk(); s.pick("a.png"); await F.tick(); s.save(); await F.tick();
  ok(s.sent.length === 0 && /사진을 준비하는 중/.test(s.toasts.join("|")), "줄이는 중에 [저장] → 사진 없이 올리지 않고 알려 줌 — " + (s.toasts[0] || "(안내 없음 · 보냄 " + s.sent.length + ")"));
  s.pend[0](); await F.tick(); s.save(); await F.tick();
  ok(s.sent.length === 1 && s.sent[0].fn === "adm_noticeSave" && s.sent[0].o.add.length === 1 && s.base.ntPhBusy === 0, "다 줄인 뒤 [저장]은 사진과 함께");
  s = mk(); s.pick("old1.png", "old2.png"); await F.tick(); s.base.ntPh = []; /* 창을 닫고 다른 공지를 엶 */
  s.pend[0](); await F.tick(); if (s.pend[1]) { s.pend[1](); await F.tick(); }
  ok(s.base.ntPh.length === 0 && s.base.ntPhBusy === 0, "줄이는 사이 다른 공지를 열면 늦게 끝난 사진을 붙이지 않음 — " + s.base.ntPh.length + "장");
  s = mk(); s.pick("a.png", "b.png"); await F.tick(); s.pend[0](); await F.tick(); s.pend[1](); await F.tick();
  ok(s.base.ntPh.length === 2 && s.base.ntPhBusy === 0, "여러 장은 예전처럼 차례로 붙음");
  ok.end();
})();
