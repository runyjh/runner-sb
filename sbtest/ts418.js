// (S418) 올인원 노선관리 참고이미지 올리기 창: 여러 장을 고르면 한 장씩 줄이는데, 그 사이 [올리기]를 누르면 먼저 준비된 사진만 올라가고 나머지는 말없이 빠지거나 「N장을 올리지 못했습니다」로 나옴 · 창을 닫은 뒤 늦게 끝난 사진이 남음 → 다 준비될 때까지 [올리기]를 잠그고 「사진 N장을 더 준비하는 중…」 · 닫은 창의 사진은 버림
//  사용: node sbtest/ts418.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = F.line(ad, /  let iaFiles = \[\], iaBusy = false[^\n]*/) + "\n" + F.fnSrc(ad, "$('#imgFile').addEventListener('change', async (e) => {") + ");" + F.fnSrc(ad, "function renderIa() {") + F.fnSrc(ad, "function closeIa() {") +
  F.fnSrc(ad, "$('#imgAddForm').addEventListener('submit', async (e) => {") + "); scope.peek = () => ({ n: iaFiles.length, names: iaFiles.map((x) => x.name).join() }); scope.closeIa = closeIa; scope.reset = () => { iaFiles = []; };";
const mk = () => { const D = F.dom(), pend = [], toasts = [], sent = [];
  const base = { $: D.$, $$: () => [], toast: (m) => toasts.push(m), esc: (x) => String(x), routesOf: () => [], curCamp: "c1", RT: { imgF: "", images: [] }, imgCache: {}, thumbCampDone: {}, IDB: { set() {} }, renderCampList() {}, renderCampMain() {},
    makeThumb: () => Promise.resolve(""),
    compressImage: (f) => new Promise((res) => pend.push(() => res({ data: "D-" + f.name, mime: "image/jpeg", preview: "P" }))),
    api: (fn, camp, o) => { sent.push({ fn, o }); return Promise.resolve({ ok: true, image: { id: "i" + sent.length } }); } };
  F.run(src, base);
  const pick = (...n) => D.els["#imgFile"]._ls.change({ target: { files: n.map((name) => ({ name })), value: "" } });
  const submit = () => D.els["#imgAddForm"]._ls.submit({ preventDefault() {} });
  return { D, pend, toasts, sent, base, pick, submit }; };
(async () => {
  let s = mk(); s.pick("a.jpg", "b.jpg", "c.jpg"); await F.tick();
  s.pend[0](); await F.tick();                                            // 첫 장만 준비됨
  ok(s.base.peek().n === 1 && s.D.els["#iaSave"].disabled === true, "한 장만 준비된 동안에는 [올리기]가 잠김 — 잠김 " + s.D.els["#iaSave"].disabled);
  ok(/사진 2장을 더 준비하는 중/.test(s.D.els["#iaList"].innerHTML), "「사진 2장을 더 준비하는 중…」이 보임");
  await s.submit(); await F.tick();
  ok(s.sent.length === 0, "그 사이 [올리기]를 눌러도(엔터 등) 일부만 올리지 않음 — 보냄 " + s.sent.length);
  s.pend[1](); await F.tick(); s.pend[2](); await F.tick();
  ok(s.base.peek().n === 3 && s.D.els["#iaSave"].disabled === false && !/더 준비하는 중/.test(s.D.els["#iaList"].innerHTML), "다 준비되면 [올리기]가 풀림");
  await s.submit(); await F.tick(30);
  ok(s.sent.length === 3 && /3장을 올렸습니다/.test(s.toasts.join("|")), "세 장 모두 올라감 — " + s.toasts.join("|"));
  s = mk(); s.pick("old1.jpg", "old2.jpg"); await F.tick(); s.pend[0](); await F.tick(); s.base.closeIa();
  s.pend[1](); await F.tick();
  ok(s.base.peek().n === 0, "창을 닫은 뒤 늦게 끝난 사진은 남지 않음 — " + s.base.peek().names);
  ok.end();
})();
