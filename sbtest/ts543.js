// (S543) 기사앱: 목록 · 내용을 못 받아 왔을 때(끊김 · 서버 거절) 알림 글만 3초 뜨고 화면이 빈 채로 남던 것 → 그 자리에 까닭을 남김
//  품앗이 일감 받기 · 일감 상세 · 빠른 올리기 · 근무 가능일 · 내 품앗이 · 품앗이 확인 · 정산서 · 게시판 목록 · 게시글
//  사용: node sbtest/ts543.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const escH = (v) => String(v == null ? "" : v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fb = fnSrc("function failBox(sel, r)");
ok(!!fb, "1 못 받았을 때 쓰는 도우미가 있음");
const tick = () => new Promise((r) => setTimeout(r, 5));
(async () => {
  if (fb) {
    const run = (el, r) => { new Function("$", "escH", "r", fb + "\n failBox('#x', r);")(() => el, escH, r); return el; };
    let e = run({ innerHTML: "" }); ok(/pmempty/.test(e.innerHTML) && /불러오지 못했습니다\. 잠시 후 다시 열어 주세요\./.test(e.innerHTML), "2 끊겼을 때: 「불러오지 못했습니다. 잠시 후 다시 열어 주세요.」");
    e = run({ innerHTML: "" }, { ok: false, msg: "아직 마감되지 않은 달입니다. <b>" }); ok(/아직 마감되지 않은 달입니다\. &lt;b&gt;/.test(e.innerHTML) && !/불러오지 못했습니다/.test(e.innerHTML), "3 서버가 까닭을 알려 주면 그 글을 그대로(꾸밈 글자는 풀어서)");
    let threw = false; try { run(null); } catch (x) { threw = true; } ok(!threw, "4 칸이 없어도 오류 없음");
  }
  // 품앗이 일감 받기 목록을 실제로 돌려 봄: 끊김 · 서버 거절 · 늦게 온 앞 답
  const lp = fnSrc("function loadPmList() {");
  ok(!!lp, "5 일감 받기 목록 함수가 있음");
  if (lp) {
    const mkW = (apiFn) => {
      const els = {}; const $ = (q) => els[q] || (els[q] = { innerHTML: "", checked: false, value: "" });
      const B = { els, toasts: [] };
      B.go = new Function("$", "escH", "api", "pmTok", "pmOk", "netErr", "pmShown", "B", "let pmListSeq = 0; " + (fb || "") + "\n" + lp + "\n B.bump = () => { ++pmListSeq; }; return loadPmList;")($, escH, apiFn, () => "tok", (r, f) => { if (r && r.ok) return true; B.toasts.push((r && r.msg) || f); return false; }, () => B.toasts.push("net"), (x) => x, B);
      return B;
    };
    let B = mkW(() => Promise.reject(new Error("x"))); B.go(); await tick();
    ok(/불러오지 못했습니다/.test(B.els["#pmList"].innerHTML) && B.toasts[0] === "net", "6 끊김: 목록 자리에 안내가 남음 (예전: 빈 화면)");
    B = mkW(() => Promise.resolve({ ok: false, msg: "해당 메뉴는 준비 중입니다." })); B.go(); await tick();
    ok(/해당 메뉴는 준비 중입니다\./.test(B.els["#pmList"].innerHTML), "7 서버 거절: 까닭이 목록 자리에 남음 (예전: 빈 화면)");
    B = mkW(() => new Promise((res, rej) => setTimeout(() => rej(new Error("x")), 2))); B.go(); B.els["#pmList"].innerHTML = "새 목록"; B.bump(); await tick();
    ok(B.els["#pmList"].innerHTML === "새 목록", "8 그 사이 새로 받은 목록은 늦게 끊긴 앞 요청이 건드리지 않음(그대로)");
  }
  // 빈 화면으로 두는 줄이 남아 있지 않음
  const left = (ix.match(/\$\('#(pmList|pmDet|pqBody|gvBody|pmmList|bdList|bpBody)'\)\.innerHTML = ''; (netErr\(\)|return; \})/g) || []);
  ok(left.length === 0, "9 품앗이 · 게시판 화면에 「못 받으면 비움」 줄이 안 남음 (남은 것 " + left.length + ")");
  const cnt = (q) => ix.split("failBox('" + q + "'").length - 1;
  ok(cnt("#pmList") === 2 && cnt("#pmDet") === 1 && cnt("#pqBody") === 2 && cnt("#gvBody") === 4 && cnt("#pmmList") === 4 && cnt("#bdList") === 2 && cnt("#bpBody") === 1, "10 화면마다 끊김 · 거절 둘 다");
  ok(cnt("#slBody") === 4, "11 정산서: 처음 열 때 · 달 바꿀 때 × 끊김 · 거절");
  // 정산서 차단은 그대로: 「꺼진 메뉴」 답이면 비우기만 하고 글을 남기지 않음 · 보관본을 보여 주는 중이면 그대로 둠
  ok((ix.match(/if \(!had \|\| \(r && r\.code === 'MENU_OFF'\)\) \$\('#slBody'\)\.innerHTML = ''; if \(!had && !\(r && r\.code === 'MENU_OFF'\)\) failBox\('#slBody', r\); return;/g) || []).length === 2, "12 정산서: 꺼진 메뉴면 비우기만(차단 그대로) · 보관본이 있으면 안 건드림");
  ok((ix.match(/if \(seq !== SLC\.seq\) return; if \(!had\) failBox\('#slBody'\); netErr\(\);/g) || []).length === 2, "13 정산서 끊김: 보관본이 없을 때만 안내");
  ok(/if \(id0 === bdCurId && !keep\) failBox\('#bpBody'\)/.test(ix), "14 게시글: 댓글 뒤 다시 받기가 끊기면 보던 글은 그대로(S419 유지)");
  // 마이페이지를 못 받았을 때 「내 정보」 화면도 빈 채로 두지 않음 (받아 둔 내용이 있으면 그대로)
  const mi = ix.indexOf("const myCardFail = () => {"), mf = mi < 0 ? "" : ix.slice(mi, ix.indexOf("\n", mi));
  if (fb && mf) {
    const runM = (body) => { const els = { "#myCard": { textContent: "불러오는 중…", innerHTML: "" }, "#miBody": { innerHTML: body } }; new Function("$", "escH", fb + "\n" + mf + "\n myCardFail();")((q) => els[q], escH); return els["#miBody"].innerHTML; };
    ok(/불러오지 못했습니다/.test(runM("")), "15 내 정보: 못 받았으면 안내 (예전: 빈 화면)");
    ok(runM("<dl>이름</dl>") === "<dl>이름</dl>", "16 내 정보: 받아 둔 내용은 그대로");
  } else ok(false, "15 내 정보 실패 처리 줄을 찾음");
  console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
})();
