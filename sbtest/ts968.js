// (S968) 노선 이관 미리 보기: 용차업체 맡은 노선 · 담당 없음 용차 지정 · 차액 청구에 남은 옛 번호를 「확인할 것」 에
//  사용: node sbtest/ts968.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'ts955.js'), 'utf8'); // 준비(캠프 · 기사 · 도우미)는 ts955 와 같음
eval(src.slice(src.indexOf("const path = "), src.indexOf('// 1 선착순')).replace("const path = require('path');", '').replace(/(^|; )(const|let) /gm, "$1var ").replace(/require\('\.\//g, "require(__dirname + '/"));
const d = DAYS[2], mv = (n) => call('adm_rcMove', [tok, { fromCampId: C1, fromNum: n, toNum: '6' + n.slice(1), date: d, toCampId: C1 }, true]).warnings.filter((w) => /용차/.test(w));
const w0 = mv('527'); rep(!w0.length, '1 없으면 안내 없음', w0.join());
ev("stlAppend_('stl_vendors', [{ name: '가나용차', routes: '군포1 527AB' }, { name: '끝난용차', routes: '군포1 527A', rTo: '" + DAYS[0] + "' }, { name: '다른용차', routes: '강서1 527A, 군포1 1527A' }]); 1");
let r = call('adm_schUnVendor', [tok, { campId: C1, code: '527A', date: DAYS[3], vendor: '가나용차' }]);
r = call('adm_schSave', [tok, [{ row: D.P, date: DAYS[4], value: '용차 가나용차', old: cell(D.P, DAYS[4]) }]]);
const w = mv('527');
rep(w.length === 3 && /가나용차 의 맡은 노선\(527AB\)/.test(w[0]) && /지정 1일/.test(w[1]) && /청구 1건/.test(w[2]), '2 세 곳 모두 안내', w.join(' / '));
rep(!mv('530').length, '3 다른 번호 이관에는 안 뜸', mv('530').join());
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
