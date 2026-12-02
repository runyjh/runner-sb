// (S384) 올인원 서류 보기 창(기사 서류 · 회사 서류 보관): 끊기면 까만 빈 창으로 남던 것 → 안내 글
//  + 파일 A 를 누르고 바로 B 를 누르면 늦게 온 A 가 B 창에 들어가던 것 · 닫은 뒤 늦게 온 파일이 다음 창에 섞이던 것
//  사용: node sbtest/ts384.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = (ad.split("\n").filter((l) => /^\s*const docKind = /.test(l))[0] || "") /* (S470) 서류 종류를 거르는 함수도 함께 */ + "\n" + F.fnSrc(ad, "function openDoc(") + "\n" + F.fnSrc(ad, "function coDocView(") + "\n" + F.line(ad, /\$\('#docClose'\)\.addEventListener\('click'.*\n/);
const setup = () => {
  const D = F.dom(), pend = [];
  const base = { $: D.$, esc: (x) => String(x), cur: { id: "d1", name: "기사" }, DOCS: { lic: "면허" }, docUrl: null, docSeq: 0,
    atob: (x) => x, Blob: function (parts, o) { this.t = Array.from(parts[0]).map((c) => String.fromCharCode(c)).join(""); }, URL: { createObjectURL: (b) => "blob:" + b.t, revokeObjectURL() {} },
    api: (fn, a, b) => new Promise((res, rej) => pend.push({ fn, key: b, res, rej })) };
  F.run(src + "\n scope.openDoc = openDoc; scope.coDocView = coDocView;", base);
  return { D, pend, base };
};
(async () => {
  let s = setup();
  s.base.coDocView({ id: "c1", name: "사업자등록증" }, { id: "fA", name: "A" });
  s.pend[0].rej(new Error("끊김")); await F.tick();
  ok(/불러오지 못했습니다/.test(s.D.els["#docView"].innerHTML), "회사 서류: 끊기면 안내 글 — " + s.D.els["#docView"].innerHTML.replace(/<[^>]+>/g, ""));
  s = setup();
  s.base.openDoc("lic"); s.pend[0].rej(new Error("끊김")); await F.tick();
  ok(/불러오지 못했습니다/.test(s.D.els["#docView"].innerHTML), "기사 서류: 끊기면 안내 글");
  s = setup();
  s.base.coDocView({ id: "c1", name: "서류" }, { id: "fA", name: "A" });
  s.base.coDocView({ id: "c1", name: "서류" }, { id: "fB", name: "B" });
  s.pend[1].res({ ok: true, data: "BBB", mime: "image/png", name: "B.png" }); await F.tick();
  s.pend[0].res({ ok: true, data: "AAA", mime: "image/png", name: "A.png" }); await F.tick();
  ok(/blob:BBB/.test(s.D.els["#docView"].innerHTML) && s.D.els["#docDl"].download === "B.png", "A → B 를 연달아 눌러도 늦게 온 A 가 B 창을 안 덮음 — " + s.D.els["#docDl"].download);
  s = setup();
  s.base.coDocView({ id: "c1", name: "서류" }, { id: "fA", name: "A" });
  s.D.els["#docClose"]._ls.click();
  s.pend[0].res({ ok: true, data: "AAA", mime: "image/png", name: "A.png" }); await F.tick();
  ok(!/blob:AAA/.test(s.D.els["#docView"].innerHTML), "닫은 뒤 늦게 온 파일은 안 넣음");
  s = setup();
  s.base.coDocView({ id: "c1", name: "서류" }, { id: "fA", name: "A" });
  s.pend[0].res({ ok: true, data: "AAA", mime: "application/pdf", name: "A.pdf" }); await F.tick();
  ok(/<iframe src="blob:AAA"/.test(s.D.els["#docView"].innerHTML), "받으면 예전처럼 보여 줌");
  s = setup();
  s.base.coDocView({ id: "c1", name: "서류" }, { id: "fA", name: "A" });
  s.pend[0].res({ ok: false, msg: "거절" }); await F.tick();
  ok(/거절/.test(s.D.els["#docView"].innerHTML), "서버 거절은 예전처럼 그 안내");
  ok.end();
})();
