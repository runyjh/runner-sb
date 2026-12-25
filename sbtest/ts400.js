// (S400) 통장 엑셀 올리기: 같은 통장 · 같은 날(시각) · 같은 금액 · 같은 내용의 거래가 한 시트에 두 줄이면 하나로 줄던 것 → 둘 다 둠(서버도 둘 다 둠 S130) · 다른 시트에 같은 줄이 있을 때만 겹친 것으로 빼고 알려 줌
//  사용: node sbtest/ts400.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = F.fnSrc(ad, "function parseSheets(") + "\n scope.parseSheets = parseSheets;";
const base = { xlDate: (v) => String(v), num: (v) => Number(String(v).replace(/,/g, "")) || 0, parseLines: () => ({ rows: [] }) };
F.run(src, base);
const head = [["계좌번호", "1234-56-7890"], ["거래일시", "구분", "거래금액", "거래내용"]];
const tx = (amt, memo) => ["2026-11-10 10:00:00", "출금", amt, memo];
let P = base.parseSheets([{ name: "A", rows: head.concat([tx(50000, "김기사"), tx(50000, "김기사"), tx(30000, "이기사")]) }]);
ok(P.rows.length === 3 && P.dup === 0, "한 시트의 똑같은 두 줄(같은 날 같은 금액 이체 두 건)은 둘 다 — " + P.rows.length);
P = base.parseSheets([{ name: "A", rows: head.concat([tx(50000, "김기사"), tx(30000, "이기사")]) }, { name: "B", rows: head.concat([tx(50000, "김기사"), tx(30000, "이기사")]) }]);
ok(P.rows.length === 2 && P.dup === 2, "같은 통장을 두 시트에 붙여 넣은 것은 예전처럼 한 번만 — " + P.rows.length + " · 뺀 " + P.dup);
P = base.parseSheets([{ name: "A", rows: head.concat([tx(50000, "김기사"), tx(50000, "김기사")]) }, { name: "B", rows: head.concat([tx(50000, "김기사"), tx(50000, "김기사")]) }]);
ok(P.rows.length === 2 && P.dup === 2, "두 시트 모두 두 줄이면 한 시트 몫(두 줄)만");
ok(P.rows.every((x) => !("_sh" in x)), "서버로 보내는 줄에 시트 표시가 안 남음");
// (S989-28)
P = base.parseSheets([{ name: "A", rows: [["계좌번호", "1002-000-006179"], ["우리은행 거래내역조회"], ["거래일시", "적요", "기재내용", "찾으신금액", "맡기신금액", "거래후잔액"], ["2026-11-10 10:00:00", "체크카드", "카카오페이", 5000, 0, 95000], ["2026-11-10 11:00:00", "취소", "카카오페이", -5000, 0, 100000]] }]);
ok(P.rows.length === 2 && P.rows[1].io === "입금" && P.rows[1].amt === 5000 && P.rows[0].io === "출금", "마이너스로 적힌 출금 취소는 입금으로 — " + JSON.stringify(P.rows[1]));
P = base.parseSheets([{ name: "우리", rows: [["거래일시", "적요", "기재내용", "찾으신금액", "맡기신금액", "거래후잔액"], ["2026-11-10 10:00:00", "체크카드", "카카오페이 계좌번호 3333-01-1234567", 5000, 0, 95000]] }]);
ok(P.rows[0].memo.startsWith("카카오페이") && P.rows[0].kind === "체크카드", "적요 · 기재내용이 따로면 내용은 기재내용, 구분은 적요");
P = base.parseSheets([{ name: "우리", rows: [["거래일시", "적요", "기재내용", "지급(원)", "입금(원)", "거래후 잔액(원)"], ["2026-11-10 10:00:00", "체크카드", "카카오페이 계좌번호 3333-01-1234567", 5000, 0, 95000]] }]);
ok(P.rows.length === 1 && P.rows[0].io === "출금", "머리글이 「지급(원)」 · 「입금(원)」이어도 읽음");
ok(P.rows[0].bank === "우리" && !P.rows[0].acct, "거래 내용의 「카카오페이」 · 계좌번호를 이 통장 것으로 보지 않음 — " + P.rows[0].bank + " " + P.rows[0].acct);
ok(/if \(P\.dup\) toast\(/.test(ad), "뺀 줄이 있으면 알려 줌");
ok.end();
