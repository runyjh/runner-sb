// (S465) 정산 마감 해제: 마감되지 않은 달(다른 관리자가 먼저 푼 달 · 낡은 화면)을 풀어도 「마감을 풀었습니다」와 「정산 마감 해제」 기록이 남음
//  → 「마감되지 않은 달입니다.」로 막고(마감 쪽 「이미 마감된 달입니다」와 같은 모양), 화면은 그 답이면 정산을 새로 받아 단추를 맞춤(S454 와 같이)
//  사용: node sbtest/ts465.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const logs = () => s.J("readAll_(SH.ALOG).filter(function (x) { return /정산 마감/.test(JSON.stringify(x)); }).length");
const n0 = logs();
let r = s.J("adm_stlClose(" + T + ", '2026-10', false)");
ok(r.ok === false && /마감되지 않은 달/.test(String(r.msg || '')), '마감 안 된 달을 풀면 막음 — ' + JSON.stringify(r));
ok(logs() === n0, '「정산 마감 해제」 기록이 안 남음');
// 마감한 달은 예전처럼 풀림 (한 번만)
s.ev("stlWriteAll_('stl_close', [{ month: '2026-10', at: nowText_(), admin: '대표' }]); 1");
r = s.J("adm_stlClose(" + T + ", '2026-10', false)");
ok(r.ok === true, '마감한 달은 풀림 — ' + JSON.stringify(r));
ok(s.J("stlRead_('stl_close').length") === 0 && logs() === n0 + 1, '마감 줄이 없어지고 기록 1줄');
r = s.J("adm_stlClose(" + T + ", '2026-10', false)");
ok(r.ok === false && logs() === n0 + 1, '한 번 더 풀면 막음 · 기록 그대로');
// 화면: 그 답이면 새로 받음
const ad = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
const ln = ad.split('\n').filter((x) => x.indexOf("api('adm_stlClose', STX.month, close)") >= 0)[0] || '';
const m = /if \((\/[^/]+\/)\.test\(String\(r\.msg \|\| ''\)\)\) \{ STX\.sum = null; loadSettle\(STX\.month, true\); \}/.exec(ln);
ok(!!m && new Function('return ' + m[1])().test('마감되지 않은 달입니다.') && new Function('return ' + m[1])().test('이미 마감된 달입니다.'), '화면: 「마감되지 않은 달」 · 「이미 마감된 달」 답이면 정산을 새로 받음');
ok.end();
