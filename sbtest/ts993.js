// (S993) 번호를 차례로 미는 이관(562→563 · 561→562 — S973)이 적용된 뒤: 561 에서 온 기사의 562 줄이 「정지」로 남던 것
//  예전: 561→562 를 예약할 때 562 줄이 아직 「사용」이라 새 줄을 안 만들고, 적용일에 562→563 이 562 줄을 정지 → 기사 기본 노선은 562A 인데 노선 줄은 정지
//  사용: node sbtest/ts993.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const src71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8'); // 준비(캠프 · 기사 · mk · mv · clock)는 ts971 과 같음
eval(src71.slice(src71.indexOf('const src = '), src71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, '$1var '));
const routes = (c) => J("readAll_(SH.ROUTES).filter(function (r) { return r.campId === '" + c + "'; }).map(function (r) { return r.code + ':' + r.status; })");
const on = (c, code) => routes(c).filter((x) => x === code + ':사용').length, off = (c, code) => routes(c).filter((x) => x === code + ':정지').length;
const base = (k) => J("driverById_('" + D[k] + "').baseRoute");
const list = () => J("rnRoutes_('" + C1 + "')");
// 1 같은 날 차례로 미는 이관
mk('U', '561A'); mk('V', '562A'); J("(function () { var r = readAll_(SH.ROUTES).filter(function (x) { return x.code === '561A'; })[0]; writeFields_(SH.ROUTES, r._row, { guide: '561 안내 글' }); return 1; })()");
clock('2026-11-20T10:01:00'); mv(C1, '562', '563', d2); clock('2026-11-20T10:02:00'); mv(C1, '561', '562', d2);
rep(on(C1, '562A') === 1 && on(C1, '563A') === 1, '1a 적용 전: 562 · 563 줄 사용', routes(C1).join(' '));
clock(d2 + 'T09:00:00'); call('adm_rcList', [tok]);
rep(base('U') === '562A' && base('V') === '563A', '1b 적용 뒤 기사 기본 노선', base('U') + ' ' + base('V'));
rep(on(C1, '562A') === 1, '1c 561 에서 온 562A 줄이 사용 (예전: 정지뿐)', routes(C1).join(' '));
rep(on(C1, '563A') === 1 && on(C1, '561A') === 0 && off(C1, '562A') === 1, '1d 563A 사용 · 561A 정지 · 옛 562A 줄은 정지 그대로', routes(C1).join(' '));
rep(list().indexOf('562A') >= 0 && list().indexOf('563A') >= 0, '1e 기사앱 노선 목록에 562A · 563A', list().join());
rep(J("(readAll_(SH.ROUTES).filter(function (x) { return x.code === '562A' && x.status === '사용'; })[0] || {}).guide || ''") === '561 안내 글', '1f 새 562A 줄에 561A 의 기사 안내가 이어짐', '');
clock(d2 + 'T12:00:00'); call('adm_rcList', [tok]); rep(on(C1, '562A') === 1, '1g 다시 열어도 줄이 또 생기지 않음', String(on(C1, '562A')));
// 2 다른 날짜로 미는 이관 (572→573 은 d2 · 571→572 는 d4)
mk('G', '571A'); mk('H', '572A'); clock(d2 + 'T13:00:00'); mv(C1, '572', '573', d3); clock(d2 + 'T13:01:00'); mv(C1, '571', '572', d5);
clock(d3 + 'T09:00:00'); call('adm_rcList', [tok]); rep(on(C1, '572A') === 0 && on(C1, '573A') === 1, '2a 첫 이관 뒤 572 정지 · 573 사용', routes(C1).join(' '));
clock(d5 + 'T09:00:00'); call('adm_rcList', [tok]); rep(on(C1, '572A') === 1 && base('G') === '572A', '2b 둘째 이관 뒤 572A 사용 (예전: 정지)', routes(C1).join(' '));
// 3 보통 이관은 그대로 (줄이 더 생기지 않음)
mk('I', '581AB'); clock(d5 + 'T10:00:00'); mv(C1, '581', '681', DAYS[6]); clock(DAYS[6] + 'T09:00:00'); call('adm_rcList', [tok]);
rep(routes(C1).filter((x) => /^681/.test(x)).length === 1 && on(C1, '681AB') === 1 && base('I') === '681AB', '3 보통 이관: 새 줄 하나 그대로', routes(C1).filter((x) => /^68/.test(x)).join(' '));
// 4 사무실이 손으로 정지한 새 번호는 되살리지 않음
mk('K', '591A'); clock(DAYS[6] + 'T10:00:00'); mv(C1, '591', '691', DAYS[7] || '2026-12-05'); J("(function () { var r = readAll_(SH.ROUTES).filter(function (x) { return x.code === '691A'; })[0]; writeFields_(SH.ROUTES, r._row, { status: '정지', memo: str_(r.memo) + ' / 손으로 정지' }); return 1; })()");
clock((DAYS[7] || '2026-12-05') + 'T09:00:00'); call('adm_rcList', [tok]); rep(on(C1, '691A') === 0 && routes(C1).filter((x) => /^691/.test(x)).length === 1, '4 손으로 정지한 새 번호 줄은 그대로 (줄도 안 늘어남)', routes(C1).filter((x) => /^69/.test(x)).join(' '));
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 (' + R.length + ')'); process.exit(bad ? 1 : 0);
