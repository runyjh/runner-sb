// (S970) 오늘 현황 「미입차」 이름표: 이관 · 노선 변경 앞뒤 날짜는 그날의 담당 노선 번호로 (예전: 늘 지금 번호)
//  사용: node sbtest/ts970.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'ts955.js'), 'utf8'); // 준비(캠프 · 기사 · 도우미)는 ts955 와 같음
eval(src.slice(src.indexOf("const path = "), src.indexOf('// 1 선착순')).replace("const path = require('path');", '').replace(/(^|; )(const|let) /gm, "$1var ").replace(/require\('\.\//g, "require(__dirname + '/"));
const day = (n) => ev("ymd_(addDays_(parseYmd_(todayText_())," + n + "))"), tom = day(1);
const base = ev("driverById_('" + D.P + "').baseRoute"), nx = base.replace(/^\d/, '6');
let r = call('adm_rcSave', [tok, { driverId: D.P, date: tom, toCampId: C1, toRoute: nx }]); rep(r.ok, '1 내일부터 노선 변경 예약 (' + base + ' → ' + nx + ')', r.msg);
r = call('adm_schSave', [tok, [{ row: D.P, date: day(0), value: '미입차', old: cell(D.P, day(0)) }, { row: D.P, date: tom, value: '미입차', old: cell(D.P, tom) }]]);
const L = ev("(function () { var s = JSON.stringify(homeMain_()); return s; })()");
rep(L.indexOf(' ' + nx) >= 0, '2 내일 미입차는 새 번호로', '');
rep(new RegExp(' ' + base + '(?!\\d)').test(L), '3 오늘 미입차는 지금 번호로', '');
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
