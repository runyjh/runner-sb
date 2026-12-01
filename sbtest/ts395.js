// (S395) 기사앱 게시판 글 [📷 사진 보기]: 사진을 받는 사이(몇 초) 다른 글을 열면, 늦게 온 앞 글의 사진이 지금 글에 들어가던 것 → 누를 때의 글이 지금 글일 때만 넣음 (S389 와 같은 모양)
//  사용: node sbtest/ts395.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ix = F.read(process.argv[2], "Index.html"), ok = F.report();
const src = F.fnSrc(ix, "$('#bpBody').addEventListener('click', (e) => {") + ");";
const setup = () => { const D = F.dom(), pend = [], toasts = [];
  const base = { $: D.$, escH: (x) => String(x), bdCurId: "A", bdCur: {}, pmTok: () => "t", pmOk: (r) => { if (!(r && r.ok)) toasts.push("안내"); return !!(r && r.ok); }, netErr: () => toasts.push("끊김"), api: (fn, tok, id) => new Promise((res, rej) => pend.push({ fn, id, res, rej })) };
  F.run(src, base);
  const btn = { dataset: { bact: "att" }, disabled: false, textContent: "📷 사진 보기" };
  const click = () => D.els["#bpBody"]._ls.click({ target: { closest: (q) => (q === "[data-bact]" ? btn : null) } });
  return { D, pend, base, btn, click, toasts }; };
(async () => {
  let s = setup(); s.click(); ok(s.pend.length === 1 && s.pend[0].fn === "api_bdAttach" && s.pend[0].id === "A", "글 A 의 사진을 받기 시작");
  s.base.bdCurId = "B"; s.pend[0].res({ ok: true, mime: "image/jpeg", data: "AAA" }); await F.tick();
  ok(s.D.$("#bpAtt").innerHTML === "", "그 사이 글 B 를 열었으면 늦게 온 A 사진을 넣지 않음 — " + s.D.$("#bpAtt").innerHTML.slice(0, 40));
  s = setup(); s.click(); s.base.bdCurId = "B"; s.pend[0].res({ ok: false, msg: "지워진 글" }); await F.tick();
  ok(s.toasts.length === 0, "다른 글로 간 뒤에는 앞 글의 안내도 띄우지 않음");
  s = setup(); s.click(); s.pend[0].res({ ok: true, mime: "image/jpeg", data: "AAA" }); await F.tick();
  ok(/base64,AAA/.test(s.D.$("#bpAtt").innerHTML), "같은 글이면 예전처럼 사진을 넣음");
  s = setup(); s.click(); s.pend[0].rej(new Error("끊김")); await F.tick();
  ok(s.btn.disabled === false && s.btn.textContent === "📷 사진 보기" && s.toasts.includes("끊김"), "끊기면 예전처럼 단추를 되살리고 안내");
  ok.end();
})();
