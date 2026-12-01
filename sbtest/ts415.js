// (S415) 기사앱 노선 정보: 글을 올리거나 · 고치거나 · 지우는 순간에 목록 받기(1분에 한 번 · 날짜를 누를 때)가 겹치면, 올리기 전에 읽은 목록이 늦게 와서 방금 올린 글이 사라지고(지운 글은 되살아남) 1분 넘게 그대로 → 올림 · 지움이 끝나면 받고 있던 앞 목록은 버림
//  사용: node sbtest/ts415.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ix = F.read(process.argv[2], "Index.html"), ok = F.report();
const at = (mark, head) => { const k = ix.indexOf(mark), a = ix.lastIndexOf(head, k); return F.fnSrc(ix.slice(a), head) + ");"; };
const src = F.fnSrc(ix, "function riLoad() {") + "; scope.riLoad = riLoad; " + at("if (e.target.id === 'riGo') {", "$('#scBody').addEventListener('click', (e) => {");
const mk = (RI) => { const D = F.dom(), calls = [], ls = {}, toasts = [];
  D.$("#scBody").addEventListener = (ev, fn) => { ls[ev] = fn; };
  const base = { $: D.$, $$: () => [], RI, RI_PH_MAX: 4, toast: (m) => toasts.push(m), pmTok: () => "t", pmOk: (r) => !!(r && r.ok), netErr() {}, loading() {}, riPaint() {}, riPhPaint() {}, escH: (x) => String(x),
    pmAsk: () => Promise.resolve(true), confirm: () => true,
    api: (fn, tok, o) => new Promise((res) => calls.push({ fn, o, res })) };
  F.run(src, base); return { D, calls, ls, base, toasts }; };
const note = (id) => ({ id, text: id, mine: true });
(async () => {
  // ① 올리기와 겹친 목록 받기
  let RI = { cache: { c1: { ok: true, notes: [note("n1")], at: 1 } }, campId: "c1", camp: "군포1", ph: [], edit: "", seq: 0 }, s = mk(RI);
  s.base.riLoad();                                                     // 1분이 지나 목록을 다시 받기 시작 (서버는 올리기 전 목록을 읽음)
  s.D.$("#riTx").value = "새 글"; s.ls.click({ target: { id: "riGo", closest: () => null, disabled: false } });
  await F.tick();
  const load = s.calls.find((c) => c.fn === "api_routeInfo"), save = s.calls.find((c) => c.fn === "api_routeNoteSave");
  ok(!!load && !!save, "목록 받기와 올리기가 함께 나감");
  save.res({ ok: true, note: note("n2") }); await F.tick();
  ok(RI.cache.c1.notes.map((n) => n.id).join() === "n2,n1", "올린 글이 목록 맨 위에");
  load.res({ ok: true, notes: [note("n1")] }); await F.tick();            // 올리기 전에 읽은 목록이 늦게 옴
  ok(RI.cache.c1.notes.map((n) => n.id).join() === "n2,n1", "늦게 온 앞 목록이 방금 올린 글을 덮지 않음 — " + RI.cache.c1.notes.map((n) => n.id).join());
  // ② 그 뒤에 새로 받는 목록은 예전처럼 받음
  s.base.riLoad(); await F.tick(); s.calls.filter((c) => c.fn === "api_routeInfo").pop().res({ ok: true, notes: [note("n3"), note("n2"), note("n1")] }); await F.tick();
  ok(RI.cache.c1.notes.length === 3, "올린 뒤에 새로 받는 목록은 예전처럼 받음");
  // ③ 올리기가 거절되면 받고 있던 목록은 그대로 받음
  RI = { cache: { c1: { ok: true, notes: [note("n1")], at: 1 } }, campId: "c1", camp: "군포1", ph: [], edit: "", seq: 0 }; s = mk(RI);
  s.base.riLoad(); s.D.$("#riTx").value = "새 글"; s.ls.click({ target: { id: "riGo", closest: () => null, disabled: false } }); await F.tick();
  s.calls.find((c) => c.fn === "api_routeNoteSave").res({ ok: false, msg: "거절" }); await F.tick();
  s.calls.find((c) => c.fn === "api_routeInfo").res({ ok: true, notes: [note("n9"), note("n1")] }); await F.tick();
  ok(RI.cache.c1.notes.length === 2, "올리기가 거절되면 받고 있던 목록은 그대로 받음");
  // ④ 코드: 지우기도 같은 규칙
  ok(/api\('api_routeNoteDel'[^\n]*if \(!pmOk\(x\)\) return; RI\.seq\+\+;/.test(ix), "지우기가 끝나도 받고 있던 앞 목록을 버림");
  ok.end();
})();
