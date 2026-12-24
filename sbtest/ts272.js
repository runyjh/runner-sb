// (S272~S284) 올인원 화면: 2026-11-29 대표 "전부 파악된거 고쳐" — 찾아 둔 것 한꺼번에
//  S272 표 정렬이 새로 그려지면 풀리던 것 · S273 칸을 옮긴 뒤 정렬 · S274 제목이 같은 칸 숨기기 · S275 휴대폰 [뒤로](더보기 · 홈)
//  S276 홈 검색 품앗이 숫자 · S277 홈 새로고침(기사 · 노선) · S278 켜 둔 홈 숫자 · S279 「지금 다시 점검」 두 번 · S280 「불러오는 중…」 남는 곳
//  S281 사업자 정보 쓰던 내용 · S282 입직신고 「신고중」 · S283 경고 문구 목록 · S284 안 쓰는 홈 계산 지움 · S298 엑셀 「일」「월」 칸
//  사용: node sbtest/ts272.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => { try { return fs.readFileSync(path.join(process.argv[2], "src", f), "utf8"); } catch (e) { return ""; } };
const ad = rd("Admin.html"), home = rd("Home.gs"), dash = rd("Dash.gs"), stl = rd("Settle.gs"), later = rd("Later.gs"), code = rd("Code.gs");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
// ── S272 · S273: 정렬 (작은 표 흉내)
(() => {
  const mk = (vals, tkc) => vals.map((v, i) => ({ dataset: tkc ? { tkc: String(tkc[i]) } : {}, cellIndex: i, textContent: v, querySelector: () => null, classList: { add() {}, contains: () => false }, insertAdjacentHTML(p, h) { this.arrow = h; }, title: "" }));
  const row = (vals, tkc) => ({ dataset: {}, classList: { contains: () => false }, cells: mk(vals, tkc), querySelector: () => null });
  const body = { rows: [], appendChild(r) { this.rows = this.rows.filter((x) => x !== r).concat([r]); } };
  const head = { rows: [{ cells: mk(["이름", "수"]) }] };
  const tb = { id: "t1", tBodies: [body], tHead: head, dataset: { tsb: "1" } };
  const a = ad.indexOf("  const tsCol = (c) =>"), b = ad.indexOf("  function tsBind(id) {");
  ok(a > 0 && b > a, "S273-0 정렬 코드를 찾음");
  if (!(a > 0 && b > a)) return;
  const TSORT = {};
  const M = new Function("TSORT", "tsVal", "tsNum", "STX", "document", ad.slice(a, b) + "\nreturn { tsApply: tsApply, tsCol: tsCol };")(TSORT, (c) => String(c ? c.textContent : ""), (t) => (/^-?\d+$/.test(t) ? Number(t) : null), {}, { addEventListener() {}, getElementById() { return null; } });
  // 「열」로 칸을 바꾼 표: 화면 순서 = [수, 이름] · 원래 번호 = 이름 0 · 수 1 → 「수」(원래 1)로 정렬
  head.rows[0].cells = mk(["수", "이름"], [1, 0]);
  TSORT.t1 = { i: M.tsCol(head.rows[0].cells[0]), dir: "asc" };
  ok(TSORT.t1.i === 1, "S273-1 누른 칸을 화면 순서가 아니라 원래 칸 번호로 기억");
  body.rows = [row(["나", "30"]), row(["가", "5"]), row(["다", "12"])]; // 새로 그려진 줄 = 원래 순서(이름, 수)
  M.tsApply(tb);
  ok(body.rows.map((r) => r.cells[0].textContent).join("") === "가다나", "S273-2 새로 그려진 줄(원래 칸 순서)도 「수」 기준으로 정렬 (" + body.rows.map((r) => r.cells[1].textContent).join(",") + ")");
  body.rows = [row(["30", "나"], [1, 0]), row(["5", "가"], [1, 0]), row(["12", "다"], [1, 0])]; // 이미 칸이 옮겨진 줄
  M.tsApply(tb);
  ok(body.rows.map((r) => r.cells[0].textContent).join(",") === "5,12,30", "S273-3 칸이 옮겨진 줄도 같은 기준");
  ok(head.rows[0].cells[0].arrow && !head.rows[0].cells[1].arrow, "S273-4 화살표도 그 칸에");
})();
ok(/tb\.dataset\.tsb === '1' && TSORT\[tb\.id\] && tb\.tBodies\[0\] && \[\.\.\.tb\.tBodies\[0\]\.rows\]\.some\(\(r\) => r\.dataset\.tso == null/.test(fnSrc("function refresh(tb)")), "S272-1 목록이 새로 그려지면(표시 없는 새 줄) 골라 둔 정렬을 다시 함");
// ── S274
(() => { const l = lineOf("const tkNames = (a) =>"); const f = l ? new Function(l + "\nreturn tkNames;")() : null;
  const r = f ? f(["이름", "", "수", ""]) : [];
  ok(f && r[1] === "" && r[3] !== "" && r[3] !== r[1] && r.indexOf(r[3]) === 3, "S274-1 제목이 같은 칸(제목 없음 둘)을 따로 다룸");
  ok((ad.match(/tkNames\(\[\.\.\.hs\]\.sort/g) || []).length === 3, "S274-2 열 순서 · 숨김 · 창 세 곳이 같은 이름을 씀"); })();
// ── S275
ok(/const need = viewHist\.length > 0 \|\| openModals\(\)\.length > 0 \|\| !!shownDrawer\(\) \|\| mMoreOpen\(\);/.test(ad) && /\} else if \(mMoreOpen\(\)\) \{ mMoreShow\(false\);/.test(ad) && /'\.modal, #drawer, #bdrawer, #mMore'/.test(ad), "S275-1 [뒤로]가 「더보기」 창을 닫음");
ok(/String\(v\)\.indexOf\('sched:'\) === 0\) \{ const md = v\.slice\(6\); mSchedGo\(md === 'my' \? true : md\); \}/.test(ad) && /if \(!viewRestoring && lastScr && lastScr !== scrNow\(\)\) \{ viewHist\.push\(lastScr\);/.test(ad), "S275-2 홈 · 내 스케줄 · 관리 사이도 [뒤로]로 돌아감");
// ── S276
ok(/nm = DSB\.drv \? dsDrivers\(\)\.slice\(0, 6\)\.map\(\(d\) => d\.name\)/.test(ad) && /if \(DSB\.pmQ === q && DSB\.pmN === nk\) return;/.test(ad), "S276-1 찾아진 기사 이름으로도 품앗이를 받음");
ok(/pmLive = PM \? PM\.filter\(\(j\) => !\/취소\/\.test/.test(ad) && /품앗이 \(60일 전 ~ 30일 뒤\)/.test(ad) && !/품앗이 \(최근 60일\)'/.test(ad), "S276-2 취소한 일감은 안 셈 · 제목이 실제 기간과 같음");
// ── S277 · S278 · S279
ok(/if \(all\.length && !DSB\.fresh\) \{ DSB\.drv = all; return null; \}/.test(ad) && /if \(fresh\) \{ DSB\.fresh = true; DSB\.freshRt = true;/.test(ad), "S277-1 홈 [새로고침]이 기사 · 노선도 다시 받음");
ok(/if \(document\.hidden\) return liveLater\('dash', liveDash, 3000\);/.test(ad) && /dsMemo\(\); try \{ dhLoad\(true\); \}/.test(ad), "S278-1 켜 둔 홈: 가려진 동안의 변경도 반영 · 숫자 칸도 새로");
ok(/if \(!b \|\| b\.disabled \|\| DC_BUSY\) return;/.test(ad) && /api\('adm_maintSync'\)\.finally\(\(\) => \{ DC_BUSY = false;/.test(ad), "S279-1 「지금 다시 점검」은 끝날 때까지 다시 안 눌림");
// ── S280 · S281
ok(/if \(!r\.ok\) \{ \$\('#bmRows'\)\.innerHTML = BM_FAIL; return toast\(r\.msg\); \}/.test(ad) && /if \(!r\.ok\) \{ \$\('#bmModal'\)\.classList\.add\('hidden'\); return toast\(r\.msg\); \}/.test(ad) && /\.catch\(cfFail\)/.test(ad) && /\.catch\(drvFail\)/.test(ad) && /if \(!r\.ok\) \{ drvFail\(\); return toast\(r\.msg\); \}/.test(ad), "S280-1 못 받으면 「불러오는 중…」 대신 못 받았다고 알림 (게시판 관리 · 글 창 · 설정 · 기사 목록)");
ok(/if \(BIZ\.fields && box\.querySelector\('\[data-co\]'\)\) return;/.test(ad) && /BIZ\.fields = null; cfgBizLoad\(\);/.test(ad), "S281-1 사업자 정보: 띄운 양식은 그대로 (저장하면 새로 받음)");
// ── S282 · S283 · S284
ok(/str_\(o\.enr\) === '대상' \|\| str_\(o\.enr\) === '신고중'/.test(home), "S282-1 홈 입직신고 수에 「신고중」 포함 (산재/고용 화면과 같게)");
(() => { const m = /const ST_WARN_DEF = \[(.*)\];\n/.exec(ad), have = new Set(((m && m[1]) || "").match(/\['([A-Za-z0-9]+)', '/g) || []);
  const keys = []; const re = /W\('([A-Za-z0-9]+)', '((?:[^'\\]|\\.)*)'\s*([,)+])/g; let x; while ((x = re.exec(stl))) if (x[3] !== "+" && keys.indexOf(x[1]) < 0) keys.push(x[1]);
  const miss = keys.filter((k) => !have.has("['" + k + "', '"));
  ok(keys.length > 20 && !miss.length, "S283-1 정산 경고 " + keys.length + "가지가 모두 설정의 경고 문구 목록에 있음 " + JSON.stringify(miss)); })();
ok(!/function adm_dash\b/.test(dash) && !/function adm_dashStl\b/.test(dash) && /function dashCached_/.test(dash) && !/'adm_dash'/.test(ad + later + code) && !/'adm_dashStl'/.test(ad + later + code), "S284-1 화면이 안 부르는 예전 홈 계산 두 개를 지움 (홈이 쓰는 캐시는 그대로)");
// ── S298 엑셀
(() => { const l = lineOf("const textHead = head.map((h) =>"); const m = /head\.map\(\(h\) => (.*)\);$/.exec(l.trim());
  const f = m ? new Function("h", "return " + m[1]) : () => null;
  ok(f("일") === false && f("월") === false && f("근무일") === false && f("최근 7일") === false, "S298-1 요일 칸 「일」「월」 · 근무일은 숫자로 (합계가 됨)");
  ok(f("퇴사일") === true && f("가입일") === true && f("정산월") === true && f("연락처") === true && f("배차일자") === true, "S298-2 날짜 · 번호 칸은 예전처럼 글자로"); })();
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
