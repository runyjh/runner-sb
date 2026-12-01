// (S401) 세금계산서 [+ 직접 작성]: 수량을 비우거나 0 이면 창 · 미리보기는 0원인데 저장하면 서버가 수량 1로 계산해 금액이 생기던 것 → 창도 서버와 같게 수량 1로 셈
//  사용: node sbtest/ts401.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const base = {}; F.run(F.fnSrc(ad, "function tiCalc(") + "\n scope.tiCalc = tiCalc;", base);
const t = { items: [{ qty: "", price: 110000 }, { qty: 0, price: 22000 }, { qty: 2, price: 11000 }, { qty: 3, price: 0 }] };
base.tiCalc(t);
ok(t.items[0].supply + t.items[0].tax === 110000 && t.items[0].supply === 100000, "수량 빈칸 + 단가 110,000 → 합계 110,000 (서버와 같음)");
ok(t.items[1].supply + t.items[1].tax === 22000, "수량 0 → 1로 셈");
ok(t.items[2].supply + t.items[2].tax === 22000 && t.items[3].supply === 0, "수량을 넣은 줄 · 단가 0 줄은 예전 그대로");
ok(t.total === 154000, "합계 " + t.total);
const srv = require("fs").readFileSync(require("path").join(process.argv[2], "src", "Tax.gs"), "utf8");
ok(/const qty = tiNum_\(it\.qty\) \|\| 1/.test(srv), "근거: 서버는 수량이 비면 1");
ok(/const tot = \(it\.qty \|\| 1\) \* \(it\.price \|\| 0\)/.test(ad), "저장된 계산서를 열 때 「직접 넣은 금액」 판단도 같은 셈");
ok.end();
