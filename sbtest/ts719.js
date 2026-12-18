// (S719) 기사앱 품앗이 당일 할증 안내: 올리기 전 확인(URG) · 날짜별 미리 보기 · 오늘/내일/모레
//  사용: node sbtest/ts719.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
const at = (t) => KDate.__setClock(() => Date.parse('2026-12-14T' + t + ':00+09:00'));
at('10:00'); fresh().ensureColumns_();
fresh().__sbEval("appSetPut_('pmTierWk', '0', ''); appSetPut_('pmTier2', '0', ''); 1"); // (S792) 시점별 단가는 ts792 에서 · 여기는 예전 당일 할증만
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ev("appendObj_(SH.DRIVERS, { id: 'D1', name: '기사1', status: ST.ACTIVE }); appendObj_(SH.DRIVERS, { id: 'D2', name: '기사2', status: ST.ACTIVE }); 1");
const put = (o) => ev("(function(){" + Object.keys(o).map((k) => "appSetPut_('" + k + "', '" + o[k] + "', '');").join('') + "_props = null; return 1; })()");
put({ pmUrgOn: 'ON', pmUrgCut: '12:00', pmUrgAdd: '400', pmPrice: '1100', pmUrgDays: '2' });
at('13:00'); // 12-14 13:00 → 12-16 일감부터 할증 (2일 전 12:00)
ok(J("pmUrgDay_('2026-12-14')") === '오늘' && J("pmUrgDay_('2026-12-15')") === '내일' && J("pmUrgDay_('2026-12-16')") === '모레' && J("pmUrgDay_('2026-12-18')") === '4일 뒤', '1 오늘 · 내일 · 모레 · N일 뒤');
const a = J("pmUrgAsk_('2026-12-15', 1100)");
ok(a && a.ok === false && a.code === 'URG' && a.add === 400 && a.total === 1500 && a.day === '내일' && /1,500원으로 올라갑니다/.test(a.msg) && /맡긴 분 부담/.test(a.msg), '2 할증 구간이면 URG · 1,100 + 400 = 1,500 (' + (a && a.msg.replace(/\n/g, ' / ')) + ')');
const b = J("pmUrgAsk_('2026-12-15', 1300)"); ok(b && b.total === 1700, '3 단가를 바꾸면 합계도 (1,300 → 1,700)');
ok(J("pmUrgAsk_('2026-12-15', 1100, 400)") === null, '4 확인한 금액(okUrg 400)으로 다시 보내면 통과');
ok(J("pmUrgAsk_('2026-12-15', 1100, 300)") !== null, '5 확인한 금액이 지금 할증과 다르면 다시 물음');
ok(J("pmUrgAsk_('2026-12-17', 1100)") === null, '6 할증 구간 밖(3일 뒤)은 묻지 않음');
const m = J('pmUrgMap_()'); ok(m['2026-12-14'] === 400 && m['2026-12-15'] === 400 && m['2026-12-16'] === 400 && !m['2026-12-17'], '7 날짜별 미리 보기 (' + JSON.stringify(m) + ')');
at('11:59'); ok(!J('pmUrgMap_()')['2026-12-16'] && J("pmUrgAsk_('2026-12-16', 1100)") === null, '8 11:59 에는 모레 일감 할증 없음');
at('12:00'); ok(J("pmUrgAsk_('2026-12-16', 1100)") !== null, '9 12:00 이 되면 서버가 다시 물음 (화면을 열어 둔 사이 바뀐 경우)');
put({ pmUrgBy: '러너' }); ok(/러너가 부담/.test(J("pmUrgAsk_('2026-12-15', 1100)").msg), '10 부담이 러너면 문구도 러너');
put({ pmUrgOn: 'OFF' }); ok(J("pmUrgAsk_('2026-12-15', 1100)") === null && Object.keys(J('pmUrgMap_()')).length === 0, '11 할증을 끄면 묻지도 보이지도 않음');
// (S719-2) 검토 반영
put({ pmUrgOn: 'ON', pmUrgBy: '맡긴 쪽' }); at('13:00');
ok(J("pmUrgAsk_('2026-12-15', 1100, '', null)") === null, '14 잠금 안 판정이 할증 없음이면 묻지 않음 (넘겨받은 판정 그대로)');
const s2 = J("pmUrgAsk_('2026-12-17', 1100, '', { add: '400', by: '맡긴 쪽' })");
ok(s2 && s2.add === 400 && s2.total === 1500 && s2.date === '2026-12-17' && J("pmUrgAsk_('2026-12-17', 1100, 400, { add: '400', by: '맡긴 쪽' })") === null, '15 할증 금액이 글자여도 숫자로 비교 · 합계 (끝없이 묻지 않음)');
put({ pmUrgBy: '러너' }); ok(/내 부담은 1,100원 그대로/.test(J("pmUrgAsk_('2026-12-15', 1100)").msg), '16 러너 부담이면 「내 부담은 1,100원 그대로」'); put({ pmUrgBy: '맡긴 쪽' });
ok(J("pmUrgAsk_('2026-12-15', 1100, 400, pmUrgOf_('2026-12-15'), '맡긴 쪽')") === null && J("pmUrgAsk_('2026-12-15', 1100, 400, pmUrgOf_('2026-12-15'), '러너')") !== null, '17 (S719-3) 금액이 같아도 부담 주체가 바뀌면 다시 물음');
// 서버 함수에서 잠금 전에 묻는지 (올리기 · 맡기기 · 고칠 때는 안 물음)
const fs = require('fs'), P = fs.readFileSync(path.join(SRC, 'Pumasi.gs'), 'utf8');
const sv = P.slice(P.indexOf('function api_pmSave('), P.indexOf('function api_pmSave(') + 12000), gv = P.slice(P.indexOf('function api_pmGive('), P.indexOf('function api_pmGive(') + 6000);
// (S792) 다시 올려도 처음 단계 (pmUrgKeep_) 로 감쌈
ok(/if \(!job\.id\) \{ const ua = pmUrgAsk_\(f\.date, f\.price, job\.okUrg, pmUrgKeep_\(pmUrgOf_\(f\.date\), u\.id, f\.date, f\.route\), job\.okUrgBy/.test(sv) && sv.indexOf('pmUrgAsk_') < sv.indexOf('scriptLock_()') && /const ug = pmUrgKeep_\(pmUrgOf_\(f\.date, now\), u\.id, f\.date, f\.route\);[^\n]*\n\s*\{ const ua = pmUrgAsk_\(f\.date, f\.price, job\.okUrg, ug, job\.okUrgBy/.test(sv), '12 api_pmSave: 새 일감만 · 잠금 전 + 저장 직전 같은 판정으로 한 번 더');
ok(/pmUrgAsk_\(dt, price, g\.okUrg, pmUrgKeep_\(pmUrgOf_\(dt\), u\.id, dt, pmCodesJoin_\(want\)\), g\.okUrgBy/.test(gv) && gv.indexOf('pmUrgAsk_') < gv.indexOf('scriptLock_()') && /pmUrgAsk_\(dt, price, g\.okUrg, ug, g\.okUrgBy/.test(gv), '13 api_pmGive: 잠금 전 + 저장 직전 한 번 더');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
