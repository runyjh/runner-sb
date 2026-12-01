// (S417) 기사앱 내 정보 수정 서류 사진: 사진을 줄이는 사이 [저장]을 누르면 다른 칸만 저장되고 사진은 말없이 빠짐(바뀐 칸이 없으면 「바뀐 내용이 없습니다」) · 같은 칸을 연달아 고르면 먼저 고른 사진이 남을 수 있음 · 화면을 나갔다 다시 들어오면 늦게 끝난 앞 사진이 붙음 → 줄이는 중에는 「사진을 준비하는 중입니다」 · 지금 화면에서 마지막에 고른 사진만 붙임 (S407 · S416 과 같은 규칙)
//  사용: node sbtest/ts417.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ix = F.read(process.argv[2], "Index.html"), ok = F.report();
const src = F.line(ix, /const ME = \{ v: null[^\n]*/) + "\n" + F.fnSrc(ix, "function openMyEdit() {") + "; scope.openMyEdit = openMyEdit; scope.ME = ME;" +
  F.fnSrc(ix, "$('#meBody').addEventListener('change', (e) => {") + ");" + F.fnSrc(ix, "$('#meSave').addEventListener('click', () => {") + ");";
const mk = () => { const D = F.dom(), pend = [], toasts = [], sent = [];
  const base = { $: D.$, $$: () => [], document: { createElement: () => ({}) }, toast: (m) => toasts.push(m), netErr() {}, loading() {}, show() {}, pmTok: () => "t", pmOk: (r) => !!(r && r.ok), stuckFail() {}, meRender() {}, meMark() {}, openMyPage() {},
    meChanges: () => ({ phone: "010" }),
    compressImage: (f) => new Promise((res) => pend.push(() => res({ data: "D-" + f.name, mime: "image/jpeg", preview: "P-" + f.name }))),
    api: (fn, tok, ch, files) => { if (fn === "api_myProfile") return Promise.resolve({ ok: true, v: {} }); sent.push({ fn, files: Object.assign({}, files) }); return new Promise(() => {}); } };
  F.run(src, base);
  const box = (k) => ({ dataset: { mdoc: k }, classList: { add() {} }, _img: null, appendChild(i) { this._img = i; }, querySelector() { return this._img; } });
  const pick = (bx, name) => D.els["#meBody"]._ls.change({ target: { dataset: {}, type: "file", files: [{ type: "image/jpeg", name }], closest: () => bx, value: "x" } });
  const save = () => D.els["#meSave"]._ls.click();
  return { D, pend, toasts, sent, base, box, pick, save }; };
(async () => {
  let s = mk(); s.base.openMyEdit(); await F.tick();
  let q = s.box("qual"); s.pick(q, "q.jpg"); s.save(); await F.tick();
  ok(s.sent.length === 0 && /사진을 준비하는 중/.test(s.toasts.join("|")), "줄이는 중에 [저장] → 사진만 빠진 채 저장하지 않고 알려 줌 — " + (s.toasts[0] || "(안내 없음 · 보냄 " + s.sent.length + ")"));
  s.pend.forEach((f) => f()); await F.tick(); s.save(); await F.tick();
  ok(s.sent.length === 1 && s.sent[0].fn === "api_myProfileSave" && s.sent[0].files.qual && s.sent[0].files.qual.data === "D-q.jpg", "다 줄인 뒤에는 예전처럼 사진과 함께 저장");
  s = mk(); s.base.openMyEdit(); await F.tick(); q = s.box("qual"); s.pick(q, "first.jpg"); s.pick(q, "second.jpg");
  s.pend[1](); await F.tick(); s.pend[0](); await F.tick();
  ok(s.base.ME.files.qual && s.base.ME.files.qual.data === "D-second.jpg" && q._img.src === "P-second.jpg", "같은 칸을 연달아 고르면 마지막에 고른 사진이 남음 — " + (s.base.ME.files.qual || {}).data);
  s = mk(); s.base.openMyEdit(); await F.tick(); s.pick(s.box("car"), "old.jpg");
  s.base.openMyEdit(); await F.tick();                                      // 나갔다 다시 들어옴
  s.pend.forEach((f) => f()); await F.tick();
  ok(!s.base.ME.files.car, "화면을 나갔다 다시 들어오면 늦게 끝난 앞 사진을 붙이지 않음 — " + JSON.stringify(Object.keys(s.base.ME.files)));
  ok.end();
})();
