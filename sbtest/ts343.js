// (S343) 기사앱 일감 받기: 사무실 일감이라도 같은 캠프에 출근하는 날(추가 물량)이면 카드에 「지원하면 바로 확정」이라고 안 함 — 사무실이 고름 (S197 · S234 · S295)
//  사용: node sbtest/ts343.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const X = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const m = X.match(/function pmTakeCard\(js\) \{[\s\S]*?\n  \}\n/); ok(!!m, '1 일감 받기 카드 함수 있음');
const src = m ? m[0] : 'function pmTakeCard() { return ""; }';
const mk = (o) => Object.assign({ id: 'J1', route: '203AB', status: '모집 중', date: '2026-12-04', kind: '야간', camp: '군포1캠프', office: 'Y', poster: '기사3', price: 1100, canApply: '' }, o);
const card = new Function('pmSel', 'js', 'const escH = (s) => String(s == null ? "" : s), pmCodeLab = (a) => ({ head: "203", labs: a }), pmGrpState = () => "", pmQtyNum = () => 0, pmQtyTxt = () => "", pmDay = (d) => d, pddTag = () => "", PM_KIND = {}, PM_STL = {}, won = (v) => v + "원", carTop = () => "", pmCodesJoin = (a) => a.join(","); ' + src + ' return pmTakeCard(js);');
const a = card({}, [mk({ workAdd: '200AB' })]), b = card({}, [mk({})]), c = card({}, [mk({ work: '300AB' })]);
ok(/추가 물량으로 지원할 수 있습니다/.test(a) && !/지원하면 바로 확정/.test(a) && /🏢 사무실 일감/.test(a), '2 추가 물량 카드: 「지원하면 바로 확정」 없음');
ok(/🏢 사무실 · 지원하면 바로 확정/.test(b), '3 쉬는 날 기사에게는 예전처럼 「지원하면 바로 확정」');
ok(/지원 불가/.test(c), '4 다른 캠프 출근은 예전처럼 지원 불가');
ok(/office \? '품앗이 지원했습니다\. 사무실에서 고르면 알림이 옵니다\.'/.test(X), '5 지원 뒤 안내: 사무실 일감은 「사무실에서 고르면」');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
