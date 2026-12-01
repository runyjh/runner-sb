// (S407) 기사앱 게시판 글쓰기 · 품앗이 일감 양식의 사진: 사진을 줄이는 사이(큰 사진 · 느린 폰은 몇 초) ① 창을 닫고 새 글을 열거나 사진을 지우면 늦게 끝난 앞 사진이 붙던 것 ② [올리기]를 누르면 사진 없이 올라가던 것 → 순번이 지금 것일 때만 붙이고, 줄이는 중에는 「사진을 준비하는 중입니다」 (S395 와 같은 모양)
//  사용: node sbtest/ts407.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ix = F.read(process.argv[2], "Index.html"), ok = F.report();
const part = (h) => F.fnSrc(ix, h);
const bsrc = part("function openBdForm(p) {") + ";" + ["$('#bfFile').addEventListener('change', () => {", "$('#bfFileDel').addEventListener('click', () => {", "$('#bfBtn').addEventListener('click', () => {"].map((h) => part(h) + ");").join("") + "; this_open = openBdForm;";
const psrc = ["$('#pfFile').addEventListener('change', () => {", "$('#pfForm').addEventListener('submit', (e) => {"].map((h) => part(h) + ");").join("");
const mk = (src, extra) => { const D = F.dom(), pend = [], toasts = [], sent = [];
  const base = Object.assign({ $: D.$, $$: () => [], bdCats: [], bdCat: "전체", bdEditId: "", bdAttach: null, bdRemoveAttach: false, bfSeq: 0, bfBusy: 0, pfSeq: 0, pfBusy: 0, pmAttach: null, pmRemoveAttach: false, this_open: null,
    toast: (m) => toasts.push(m), pmTok: () => "t", pmOk: (r) => !!(r && r.ok), netErr() {}, loading() {}, show() {}, confirm: () => true,
    compressImage: (f) => new Promise((res, rej) => pend.push({ f, res: () => res({ data: "D-" + f.name, mime: "image/jpeg", preview: "P-" + f.name }), rej })),
    api: (fn, tok, post) => { sent.push({ fn, post }); return Promise.resolve({ ok: true, id: "N1" }); } }, extra || {});
  F.run(src, base); return { D, pend, toasts, sent, base }; };
const pick = (s, id, name) => { s.D.$(id).files = [{ type: "image/jpeg", name }]; s.D.els[id]._ls.change(); };
(async () => {
  // ── 게시판 글쓰기 ──
  let s = mk(bsrc); s.base.this_open(null); s.D.$("#bfT").value = "제목"; s.D.$("#bfB").value = "내용"; s.D.$("#bfCat button.on").dataset.k = "자유";
  pick(s, "#bfFile", "a.jpg"); ok(s.pend.length === 1, "사진을 고르면 줄이기 시작");
  s.D.els["#bfBtn"]._ls.click(); await F.tick();
  ok(s.sent.length === 0 && /사진을 준비하는 중/.test(s.toasts.join("|")), "줄이는 중에 [올리기] → 사진 없이 올리지 않고 알려 줌 — " + (s.toasts[0] || "(안내 없음 · 보냄 " + s.sent.length + ")"));
  s.pend[0].res(); await F.tick();
  ok(s.base.bdAttach && s.base.bdAttach.data === "D-a.jpg" && s.D.$("#bfPrev").src === "P-a.jpg", "다 줄이면 예전처럼 사진이 붙음");
  s.D.els["#bfBtn"]._ls.click(); await F.tick();
  ok(s.sent.length === 1 && s.sent[0].fn === "api_bdSave" && s.sent[0].post.attach && s.sent[0].post.attach.data === "D-a.jpg", "그다음 [올리기]는 사진과 함께 올라감");
  s = mk(bsrc); s.base.this_open(null); pick(s, "#bfFile", "old.jpg"); s.base.this_open(null); s.pend[0].res(); await F.tick();
  ok(s.base.bdAttach === null && !s.D.$("#bfPrev").src, "줄이는 사이 창을 닫고 새 글을 열면 늦게 끝난 앞 사진을 붙이지 않음 — " + JSON.stringify(s.base.bdAttach));
  s.D.$("#bfT").value = "제목"; s.D.$("#bfB").value = "내용"; s.D.$("#bfCat button.on").dataset.k = "자유"; s.D.els["#bfBtn"]._ls.click(); await F.tick();
  ok(s.sent.length === 1 && s.sent[0].post.attach === null, "새 글은 (기다림 없이) 사진 없이 올라감");
  s = mk(bsrc); s.base.this_open({ id: "P1", cat: "자유", title: "t", body: "b", hasAttach: true }); pick(s, "#bfFile", "x.jpg"); s.D.els["#bfFileDel"]._ls.click(); s.pend[0].res(); await F.tick();
  ok(s.base.bdAttach === null && s.base.bdRemoveAttach === true && s.base.bfBusy === 0, "줄이는 사이 [사진 지우기]를 누르면 늦게 끝난 사진이 되살아나지 않음");
  s = mk(bsrc); s.base.this_open(null); pick(s, "#bfFile", "a.jpg"); pick(s, "#bfFile", "b.jpg"); s.pend[1].res(); await F.tick(); s.pend[0].res(); await F.tick();
  ok(s.base.bdAttach && s.base.bdAttach.data === "D-b.jpg" && s.D.$("#bfFileHint").textContent === "b.jpg" && s.base.bfBusy === 0, "사진을 연달아 두 번 고르면 나중에 고른 사진이 남음 — " + (s.base.bdAttach || {}).data);
  s = mk(bsrc); s.base.this_open(null); pick(s, "#bfFile", "bad.jpg"); s.pend[0].rej(new Error("이미지를 읽을 수 없습니다.")); await F.tick();
  ok(s.base.bfBusy === 0 && s.toasts.includes("이미지를 읽을 수 없습니다."), "사진을 못 읽으면 예전처럼 알리고 [올리기]가 다시 됨");
  // ── 품앗이 일감 양식 ──
  s = mk(psrc); pick(s, "#pfFile", "a.jpg"); s.D.els["#pfForm"]._ls.submit({ preventDefault() {} }); await F.tick();
  ok(s.sent.length === 0 && /사진을 준비하는 중/.test(s.toasts.join("|")), "일감 양식도 줄이는 중에 올리면 알려 줌 — " + (s.toasts[0] || "(안내 없음)"));
  pick(s, "#pfFile", "b.jpg"); s.pend[1].res(); await F.tick(); s.pend[0].res(); await F.tick();
  ok(s.base.pmAttach && s.base.pmAttach.data === "D-b.jpg" && s.base.pfBusy === 0, "일감 양식도 나중에 고른 사진이 남음 — " + (s.base.pmAttach || {}).data);
  ok(/pfSeq\+\+; pfBusy = 0; pmAttach = null/.test(ix), "일감 양식을 새로 열 때 순번을 올려 앞 사진을 버림");
  ok.end();
})();
