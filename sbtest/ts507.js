// (S507) 통장 내역: 「확인 필요」(짐작으로 분류한) 줄을 손대지 않고 저장해도 「확인됨」이 되고 그 짐작이 규칙으로 기억되던 것 → 손으로 고른 줄만 「확인됨」 · 기억 (대표 2026-12-03 「제안대로」)
//  화면은 손으로 분류를 고르면 status 를 「확인됨」으로 보냄(Admin.html 통장 내역 올리기 표) · 손대지 않은 짐작 줄은 「확인」 그대로 보냄
//  사용: node sbtest/ts507.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const row = (key, memo, cat, status) => ({ key: key, date: '2026-11-12', time: '10:00:00', io: '출금', amt: 50000, bal: 0, memo: memo, kind: '체크카드', bank: '우리', acct4: '1234', bankName: '운영 통장', cat: cat, ref: '', status: status });
const r = s.J("adm_bankSave(" + T + ", " + JSON.stringify({ rows: [row('g1', '지에스칼텍스강남', '유류비', '확인'), row('h1', '김밥천국역삼', '식대', '확인됨'), row('a1', '세무회계가나', '세무·회계', '자동'), row('n1', '알수없음', '미분류', '미분류')], bankName: '', opt: { learn: true } }) + ")");
const st = {}; s.J("stlReadMonth_('stl_bankrows', '2026-11').map(function (x) { return [x.key, x.status, x.cat]; })").forEach((x) => { st[x[0]] = x[1]; });
ok(r.ok === true, '저장 (' + (r.msg || 'ok') + ')');
ok(st.g1 === '확인', '1 손대지 않은 짐작 줄은 「확인 필요」 그대로 (' + st.g1 + ')');
ok(st.h1 === '확인됨' && st.a1 === '자동' && st.n1 === '미분류', '2 손으로 고른 줄 · 자동 · 미분류는 예전 그대로 (' + [st.h1, st.a1, st.n1].join(' · ') + ')');
const rules = s.J("stlRead_('stl_bankrules').map(function (x) { return x.cat; })");
ok(rules.indexOf('유류비') < 0 && rules.indexOf('식대') >= 0 && r.rules === 1, '3 규칙은 손으로 고른 줄만 기억 (' + rules.join(',') + ' · ' + r.rules + '건)');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
ok(/x\.status = x\.cat === '미분류' \? '미분류' : '확인됨'/.test(A), '4 화면: 분류를 손으로 고르면 「확인됨」으로 보냄(그대로)');
const cnt = s.J("(function () { var o = 0; stlReadMonth_('stl_bankrows', '2026-11').forEach(function (x) { if (x.status === '확인') o++; }); return o; })()");
ok(cnt === 1, '5 저장된 줄에서 「확인 필요」 1건으로 셈');
ok.end();
