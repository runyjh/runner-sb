// (S389) 기사앱 사진 크게 보기: 설명이 같은(빈) 사진 A → B 를 연달아 열면 늦게 온 A 가 B 창에 들어가던 것
//  + 품앗이 일감의 캠프 사진: 닫은 뒤 늦게 온 큰 사진이 창을 다시 열던 것 · A → B 를 연달아 열면 A 로 바뀌던 것
//  사용: node sbtest/ts389.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ix = F.read(process.argv[2], "Index.html"), ok = F.report();
const src = ["function riShown(", "function riView(", "function riImg("].map((s) => F.fnSrc(ix, s)).join("\n") + "\n" + F.fnSrc(ix, "$('#pmDet').addEventListener('click', (e) => {") + ");\n scope.riImg = riImg;";
const setup = () => {
  const D = F.dom(), pend = [];
  const base = { $: D.$, escH: (x) => String(x), syncBack() {}, netErr() {}, pmTok: () => "t", pmOk: (x) => !!(x && x.ok),
    RI: { campId: "c1", big: {}, cache: { c1: { images: [{ id: "A", desc: "", thumb: "ta" }, { id: "B", desc: "", thumb: "tb" }] } }, viewImg: "" },
    api: (fn, tok, id) => new Promise((res) => pend.push({ id, res })) };
  D.$("#riView").classList.add("hidden"); F.run(src, base);
  const pmClick = (id) => D.els["#pmDet"]._ls.click({ target: { closest: (q) => (q === "[data-pmimg]" ? { dataset: { pmimg: id, desc: "" }, querySelector: () => ({ src: "thumb-" + id }) } : null) } });
  return { D, pend, base, pmClick, big: (id) => ({ ok: true, mime: "image/jpeg", data: "BIG" + id }) };
};
(async () => {
  let s = setup();
  s.base.riImg("A"); s.base.riImg("B");
  s.pend[0].res(s.big("A")); await F.tick();
  ok(!/BIGA/.test(s.D.els["#riViewImg"].innerHTML), "참고 이미지 A → B: 늦게 온 A 가 B 창에 안 들어감");
  s.pend[1].res(s.big("B")); await F.tick();
  ok(/BIGB/.test(s.D.els["#riViewImg"].innerHTML), "B 의 큰 사진은 들어감");
  s = setup();
  s.pmClick("A"); ok(!s.D.els["#riView"]._cls.has("hidden") && /thumb-A/.test(s.D.els["#riViewImg"].innerHTML), "일감 캠프 사진: 누르면 작은 사진으로 먼저 열림");
  s.D.els["#riView"].classList.add("hidden");
  s.pend[0].res(s.big("A")); await F.tick();
  ok(s.D.els["#riView"]._cls.has("hidden"), "닫은 뒤 늦게 온 큰 사진이 창을 다시 열지 않음");
  s = setup();
  s.pmClick("A"); s.pmClick("B"); s.pend[0].res(s.big("A")); await F.tick();
  ok(!/BIGA/.test(s.D.els["#riViewImg"].innerHTML), "일감 캠프 사진 A → B: 늦게 온 A 가 B 를 안 덮음");
  s.pend[1].res(s.big("B")); await F.tick();
  ok(/BIGB/.test(s.D.els["#riViewImg"].innerHTML), "B 의 큰 사진은 들어감");
  ok.end();
})();
