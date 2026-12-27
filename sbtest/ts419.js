// (S419) 기사앱 게시판 글 보기: ① 글을 받는 사이 다른 글을 열면 늦게 온 앞 글이 지금 글 자리에 그려짐(보이는 글과 댓글 · 좋아요 · 신고가 들어가는 글이 다름) ② 댓글을 쓰던 중에 다른 댓글을 지우거나 신고하면 쓰던 글이 사라짐 ③ 댓글 등록 · 삭제 뒤 다시 받기가 끊기면 보던 글이 통째로 빈 화면 (S395 와 같은 규칙)
//  사용: node sbtest/ts419.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ix = F.read(process.argv[2], "Index.html"), ok = F.report();
const at = (mark, head) => { const k = ix.indexOf(mark), a = ix.lastIndexOf(head, k); return F.fnSrc(ix.slice(a), head) + ");"; };
const src = "let bdCurId = '', bdReply = null, bdCur = null;" + F.fnSrc(ix, "function failBox(sel, r) {") /* (S543) 못 받았을 때 안내 */ + F.fnSrc(ix, "function loadBdPost(keep) {") + F.fnSrc(ix, "function bdCmtRid(post, parent, body) {") /* (S1018) 댓글 요청 번호 */ + F.fnSrc(ix, "function bdRun(fn, args, okMsg, after) {") + at("if (t.id === 'bpSend') {", "$('#bpBody').addEventListener('click', (e) => {") +
  "; scope.loadBdPost = loadBdPost; scope.setId = (v) => { bdCurId = v; };";
const mk = () => { const D = F.dom(), calls = [], toasts = [], drawn = [];
  const base = { $: D.$, $$: () => [], toast: (m) => toasts.push(m), pmTok: () => "t", pmOk: (r) => !!(r && r.ok), netErr() { toasts.push("끊김"); }, confirm: () => true, escH: (x) => String(x), pmAsk: () => Promise.resolve(""),
    renderBdPost: (p) => { drawn.push(p.id); D.$("#bpBody").innerHTML = "POST " + p.id; D.$("#bpIn").value = ""; },   // 진짜 화면은 다시 그릴 때 입력 칸을 새로 만듦(빈 칸)
    api: (fn, tok, ...a) => new Promise((res, rej) => calls.push({ fn, a, res, rej })) };
  F.run(src, base); return { D, calls, toasts, drawn, base }; };
(async () => {
  // ① 늦게 온 앞 글
  let s = mk(); s.base.setId("A"); s.base.loadBdPost(); s.base.setId("B"); s.base.loadBdPost(); await F.tick();
  s.calls[1].res({ ok: true, post: { id: "B" } }); await F.tick(); s.calls[0].res({ ok: true, post: { id: "A" } }); await F.tick();
  ok(s.D.$("#bpBody").innerHTML === "POST B", "받는 사이 다른 글을 열면 늦게 온 앞 글을 그리지 않음 — 화면 " + s.D.$("#bpBody").innerHTML);
  // ② 쓰던 댓글 지키기
  s = mk(); s.base.setId("A"); s.D.$("#bpBody").innerHTML = "POST A"; s.D.$("#bpIn").value = "쓰던 댓글";
  s.base.loadBdPost(true); await F.tick(); s.calls[0].res({ ok: true, post: { id: "A" } }); await F.tick();
  ok(s.D.$("#bpIn").value === "쓰던 댓글", "다른 댓글을 지우거나 신고해 다시 그려도 쓰던 댓글이 남음 — 「" + s.D.$("#bpIn").value + "」");
  // 댓글 등록 뒤에는 입력 칸을 비움
  s = mk(); s.base.setId("A"); s.D.$("#bpIn").value = "새 댓글";
  s.D.els["#bpBody"]._ls.click({ target: { id: "bpSend", closest: () => null, disabled: false } }); await F.tick();
  ok(s.calls[0] && s.calls[0].fn === "api_bdComment" && s.calls[0].a[1] === "새 댓글", "댓글 등록 요청이 나감");
  s.calls[0].res({ ok: true }); await F.tick(); s.calls[1].res({ ok: true, post: { id: "A" } }); await F.tick();
  ok(s.D.$("#bpIn").value === "", "등록한 댓글은 입력 칸에 남지 않음 — 「" + s.D.$("#bpIn").value + "」");
  // ③ 다시 받기가 끊김
  s = mk(); s.base.setId("A"); s.D.$("#bpBody").innerHTML = "POST A";
  s.base.loadBdPost(true); await F.tick(); s.calls[0].rej(new Error("x")); await F.tick();
  ok(s.D.$("#bpBody").innerHTML === "POST A" && s.toasts.includes("끊김"), "댓글 뒤 다시 받기가 끊겨도 보던 글은 그대로 · 끊김 안내 — 화면 「" + s.D.$("#bpBody").innerHTML + "」");
  s = mk(); s.base.setId("A"); s.base.loadBdPost(); await F.tick(); s.calls[0].rej(new Error("x")); await F.tick();
  ok(!/불러오는 중/.test(s.D.$("#bpBody").innerHTML) && /불러오지 못했습니다/.test(s.D.$("#bpBody").innerHTML), "처음 여는 글이 끊기면 「불러오는 중…」을 지우고 안내를 남김 (S543 — 예전: 빈 화면)");
  ok.end();
})();
