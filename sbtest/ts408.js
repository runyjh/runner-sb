// (S408) 기사앱 노선 정보 글 · 공지 쓰기(직함자)의 사진: 사진을 줄이는 사이 ① 글을 올리거나 · 취소하거나 · 다른 글을 열면 늦게 끝난 사진이 다음 글에 붙던 것 ② [올리기] · [저장]을 누르면 사진 없이 올라가던 것 → 고를 때의 사진 묶음이 지금 것일 때만 붙이고, 줄이는 중에는 「사진을 준비하는 중입니다」 (S407 과 같은 규칙)
//  사용: node sbtest/ts408.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ix = F.read(process.argv[2], "Index.html"), ok = F.report();
const at = (mark, head) => { const k = ix.indexOf(mark), a = ix.lastIndexOf(head, k); return F.fnSrc(ix.slice(a), head) + ");"; };
const riSrc = at("if (e.target.id !== 'riPhIn') return;", "$('#scBody').addEventListener('change', (e) => {") + at("if (e.target.id === 'riGo') {", "$('#scBody').addEventListener('click', (e) => {");
const naSrc = F.fnSrc(ix, "$('#nePh').addEventListener('change', (e) => {") + ");" + F.fnSrc(ix, "$('#neSave').addEventListener('click', () => {") + ");";
const mk = (src, extra) => { const D = F.dom(), pend = [], toasts = [], sent = [], ls = {};
  D.$("#scBody").addEventListener = (ev, fn) => { ls[ev] = fn; };
  const base = Object.assign({ $: D.$, $$: () => [], RI_PH_MAX: 4, toast: (m) => toasts.push(m), pmTok: () => "t", pmOk: (r) => !!(r && r.ok), netErr() {}, loading() {}, riPhPaint() {}, nePhPaint() {}, riPaint() {}, store: { get: () => "t" },
    compressImage: (f) => new Promise((res) => pend.push(() => res({ data: "D-" + f.name, mime: "image/jpeg", preview: "P" }))),
    api: (fn, tok, o) => { sent.push({ fn, o }); return new Promise(() => {}); } }, extra);
  F.run(src, base); return { D, pend, toasts, sent, base, ls }; };
const files = (...n) => n.map((name) => ({ type: "image/jpeg", name }));
(async () => {
  // ── 노선 정보 글 ──
  let RI = { ph: [], campId: "c1", edit: "", cache: {} }, s = mk(riSrc, { RI });
  const go = () => s.ls.click({ target: { id: "riGo", closest: () => null, disabled: false } });
  s.D.$("#riTx").value = "길 안내"; s.ls.change({ target: { id: "riPhIn", files: files("a.jpg") } });
  go(); await F.tick();
  ok(s.sent.length === 0 && /사진을 준비하는 중/.test(s.toasts.join("|")), "노선 정보: 줄이는 중에 [올리기] → 사진 없이 올리지 않고 알려 줌 — " + (s.toasts[0] || "(안내 없음 · 보냄 " + s.sent.length + ")"));
  s.pend.forEach((f) => f()); await F.tick();
  ok(RI.ph.length === 1 && RI.ph[0].data === "D-a.jpg" && !(RI.phBusy > 0), "다 줄이면 예전처럼 사진이 붙음");
  go(); await F.tick();
  ok(s.sent.length === 1 && s.sent[0].fn === "api_routeNoteSave" && s.sent[0].o.photos.length === 1, "그다음 [올리기]는 사진과 함께 올라감");
  RI = { ph: [], campId: "c1", edit: "", cache: {} }; s = mk(riSrc, { RI });
  s.ls.change({ target: { id: "riPhIn", files: files("old.jpg") } }); RI.ph = []; /* 그 사이 글을 올림 · 취소 · 다른 글 고치기 → 사진 묶음을 새로 */
  s.pend.forEach((f) => f()); await F.tick();
  ok(RI.ph.length === 0, "줄이는 사이 사진 묶음이 바뀌면(글을 올림 · 취소) 늦게 끝난 사진을 다음 글에 붙이지 않음 — " + RI.ph.length + "장");
  // ── 공지 쓰기 ──
  let NA = { ph: [], camp: new Set(), drv: [], st: "게시", edit: null }; s = mk(naSrc, { NA }); s.D.$("#neTitle").value = "공지";
  s.D.els["#nePh"]._ls.change({ target: { id: "nePhIn", files: files("n.jpg") } });
  s.D.els["#neSave"]._ls.click(); await F.tick();
  ok(s.sent.length === 0 && /사진을 준비하는 중/.test(s.toasts.join("|")), "공지 쓰기: 줄이는 중에 [저장] → 사진 없이 올리지 않고 알려 줌 — " + (s.toasts[0] || "(안내 없음 · 보냄 " + s.sent.length + ")"));
  s.pend.forEach((f) => f()); await F.tick(); s.D.els["#neSave"]._ls.click(); await F.tick();
  ok(s.sent.length === 1 && s.sent[0].fn === "api_ntAdmSave" && s.sent[0].o.add.length === 1, "다 줄인 뒤 [저장]은 사진과 함께");
  NA = { ph: [], camp: new Set(), drv: [], st: "게시", edit: null }; s = mk(naSrc, { NA });
  s.D.els["#nePh"]._ls.change({ target: { id: "nePhIn", files: files("old.jpg") } }); NA.ph = []; s.pend.forEach((f) => f()); await F.tick();
  ok(NA.ph.length === 0, "공지: 줄이는 사이 다른 공지를 열면 늦게 끝난 사진을 붙이지 않음 — " + NA.ph.length + "장");
  ok.end();
})();
