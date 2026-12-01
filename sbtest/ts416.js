// (S416) 기사앱 회원가입 서류 사진: 사진을 줄이는 사이(큰 사진 · 느린 폰은 몇 초) [가입 신청]을 누르면 ① 외국인등록증(선택)은 사진 없이 가입되고 ② 필수 서류는 방금 골랐는데 「사진을 올려 주세요」가 뜸 ③ 같은 칸을 연달아 고르면 먼저 고른 사진이 남을 수 있음 → 줄이는 중에는 「사진을 준비하는 중입니다」 · 마지막에 고른 사진만 붙임 (S407 과 같은 규칙)
//  사용: node sbtest/ts416.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ix = F.read(process.argv[2], "Index.html"), ok = F.report();
const a = ix.indexOf("  const docs = {};"), b = ix.indexOf("  function collectSignup() {");
const src = ix.slice(a, b).replace(/function compressImage\(file[\s\S]*?\n  }\n/, "") + F.fnSrc(ix, "$('#signupForm').addEventListener('submit', (e) => {") + "); scope.docs = docs;";
const mk = () => { const D = F.dom(), pend = [], toasts = [], sent = [];
  const box = (k) => { const inp = { files: [], value: "", _ls: {}, addEventListener(ev, fn) { this._ls[ev] = fn; } }; return { dataset: { doc: k }, classList: { add() {}, remove() {} }, _img: null, appendChild(i) { this._img = i; }, querySelector(s) { return s === "input" ? inp : this._img; }, inp }; };
  const boxes = { qual: box("qual"), alien: box("alien") };
  const base = { $: D.$, $$: (s) => (s === ".doc" ? Object.values(boxes) : []), document: { createElement: () => ({}), querySelector: () => ({ scrollIntoView() {} }) }, toast: (m) => toasts.push(m), netErr() {}, loading() {}, show() {}, store: { set() {} }, LAST_ID: "k",
    collectSignup: () => ({ loginId: "a" }), checkSignup: () => true,
    compressImage: (f) => new Promise((res) => pend.push(() => res({ data: "D-" + f.name, mime: "image/jpeg", preview: "P-" + f.name }))),
    api: (fn, f, docs) => { sent.push({ fn, docs: Object.assign({}, docs) }); return new Promise(() => {}); } };
  D.$("#suForeign").checked = true;
  F.run(src, base);
  const pick = (k, name) => { boxes[k].inp.files = [{ type: "image/jpeg", name }]; boxes[k].inp._ls.change(); };
  const submit = () => D.els["#signupForm"]._ls.submit({ preventDefault() {} });
  return { D, pend, toasts, sent, base, boxes, pick, submit }; };
(async () => {
  let s = mk();
  s.pick("alien", "alien.jpg"); s.submit(); await F.tick();
  ok(s.sent.length === 0 && /사진을 준비하는 중/.test(s.toasts.join("|")), "줄이는 중에 [가입 신청] → 서류 없이 보내지 않고 알려 줌 — " + (s.toasts[0] || "(안내 없음 · 보냄 " + s.sent.length + ")"));
  s.pend.forEach((f) => f()); await F.tick(); s.submit(); await F.tick();
  ok(s.sent.length === 1 && s.sent[0].fn === "api_signup" && s.sent[0].docs.alien && s.sent[0].docs.alien.data === "D-alien.jpg", "다 줄인 뒤에는 예전처럼 서류와 함께 보냄");
  s = mk(); s.pick("qual", "first.jpg"); s.pick("qual", "second.jpg");
  s.pend[1](); await F.tick(); s.pend[0](); await F.tick();                 // 먼저 고른 큰 사진이 나중에 끝남
  ok(s.base.docs.qual && s.base.docs.qual.data === "D-second.jpg" && s.boxes.qual._img.src === "P-second.jpg", "같은 칸을 연달아 고르면 마지막에 고른 사진이 남음 — " + (s.base.docs.qual || {}).data);
  s.submit(); await F.tick();
  ok(s.sent.length === 1, "모두 끝나면 [가입 신청]이 눌림");
  ok.end();
})();
