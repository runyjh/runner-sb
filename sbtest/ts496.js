// (S496) 품앗이 낮은 단가 안내: 「기본 단가 1,100원보다 낮습니다 (1000원)」 — 같은 문장에서 쉼표가 한쪽만 → (1,000원) (바로 아래 pmLowPriceNote_ 와 같은 모양)
//  사용: node sbtest/ts496.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const C1 = s.J("(function () { adm_campSave(" + T + ", { name: '군포1캠프' }); return adm_routeAll(" + T + ").camps[0].id; })()");
s.ev("(function () { var o = driverById_('d1'); writeFields_(SH.DRIVERS, o._row, { schCampId: '" + C1 + "', baseRoute: '200AB' }); forgetDriver_(o); return 1; })()");
const row = s.J("adm_schWeek(" + T + ").drivers.filter(function (d) { return d.name === '기사0'; })[0].id");
s.J("adm_schSave(" + T + ", [{ row: '" + row + "', date: '2026-12-05', value: '200AB', old: '' }])");
const D1 = s.ev("createSession_('d1', false).token");
const r = s.J("api_pmGive('" + D1 + "', { date: '2026-12-05', codes: [], price: '1000' })");
ok(r && r.ok === false && r.code === 'LOW', '1 낮은 단가는 먼저 확인 (' + JSON.stringify(r).slice(0, 120) + ')');
ok(/기본 단가 1,100원보다 낮습니다 \(1,000원\)\./.test(r.msg || ''), '2 맡기기 안내의 금액에 쉼표 — ' + r.msg);
const r2 = s.J("api_pmGive('" + D1 + "', { date: '2026-12-05', codes: [], price: '900' })");
ok(/\(900원\)/.test(r2.msg || ''), '3 세 자리 금액은 그대로 — ' + r2.msg);
const src = fs.readFileSync(path.join(process.argv[2], 'src', 'Pumasi.gs'), 'utf8');
ok(!/낮습니다 \(' \+ (f\.price|price) \+ '원\)/.test(src), '4 예전 「일감 올리기」 쪽 안내도 쉼표 없이 붙이는 줄이 없음');
ok(r && s.J("api_pmGive('" + D1 + "', { date: '2026-12-05', codes: [], price: '1000', okLow: true })").ok === true, '5 확인하고 다시 보내면 그대로 올라감');
ok.end();
