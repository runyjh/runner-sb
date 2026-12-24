// (S393) 올인원 세금계산서 [+ 직접 작성] · 고치기 창: 작성일자를 바꿔도 품목의 「월-일」이 처음 날짜 그대로 남던 것 → 작성일자와 같던 줄은 따라감 (정산서에서 만들기도 월-일 = 작성일자 · 손으로 다르게 적은 줄은 그대로)
//  사용: node sbtest/ts393.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = (ad.match(/\n  const tiN = [^\n]*/) || [""])[0] + "\n" + F.fnSrc(ad, "function tiSet(") + "\n scope.tiSet = tiSet;";
const TX = { dirty: false, cur: { date: "2026-12-01", pub: true, cash: 0, sup: { name: "" }, items: [{ md: "12-01", name: "용역비" }, { md: "11-15", name: "손으로 적음" }, { md: "", name: "" }] } };
const base = { TX }; F.run(src, base);
base.tiSet("date", "2026-11-30");
ok(TX.cur.date === "2026-11-30" && TX.cur.items[0].md === "11-30", "작성일자를 바꾸면 같은 날짜였던 품목 월-일도 — " + TX.cur.items[0].md);
ok(TX.cur.items[1].md === "11-15" && TX.cur.items[2].md === "", "손으로 다르게 적은 줄 · 빈 줄은 그대로");
base.tiSet("date", "");
ok(TX.cur.date === "" && TX.cur.items[0].md === "11-30", "작성일자를 비우면 월-일은 건드리지 않음");
base.tiSet("date", "2026-12-05"); ok(TX.cur.items[0].md === "11-30", "빈 날짜에서 새로 넣을 때도 그대로(견줄 옛 날짜가 없음)");
base.tiSet("sup.name", "가나"); base.tiSet("cash", "1200"); base.tiSet("pub", "0"); base.tiSet("note", "메모");
ok(TX.cur.sup.name === "가나" && TX.cur.cash === 1200 && TX.cur.pub === false && TX.cur.note === "메모" && TX.dirty === true, "다른 칸은 예전처럼");
ok(/md: dates\.writeDate\.slice\(5\)/.test(require("fs").readFileSync(require("path").join(process.argv[2], "src", "Tax.gs"), "utf8")), "근거: 정산서에서 만들기도 월-일 = 작성일자");
ok.end();
