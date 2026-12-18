// (S690) 품앗이: 할증 시작 PDD N일 전 · 「당일 1,500원」 합친 금액 · 스케줄 확정 전(모집·지원) 자료 pmAdminOpen_
//  사용: node sbtest/ts690.js <runner-allinone 폴더>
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
put({ pmUrgOn: 'ON', pmUrgCut: '07:00', pmUrgAdd: '400', pmPrice: '1100' });
ok(J('pmCfg_().urgDays') === 1, '1 기본 = 전날 (1일 전)');
ok(J("!!pmUrgOf_('2026-12-15', '2026-12-14 07:00:00')") && !J("pmUrgOf_('2026-12-15', '2026-12-14 06:59:00')"), '2 1일 전: 14일 07:00부터');
put({ pmUrgDays: '2' });
ok(J("!!pmUrgOf_('2026-12-15', '2026-12-13 07:00:00')") && !J("pmUrgOf_('2026-12-15', '2026-12-13 06:59:00')") && J("!!pmUrgOf_('2026-12-15', '2026-12-16 06:59:00')") && !J("pmUrgOf_('2026-12-15', '2026-12-16 07:00:00')"), '3 2일 전: 13일 07:00 ~ 16일 07:00 (끝은 그대로)');
put({ pmUrgDays: '9' }); ok(J('pmCfg_().urgDays') === 7, '4 7일보다 크면 7');
put({ pmUrgDays: 'x' }); ok(J('pmCfg_().urgDays') === 1, '5 틀린 값은 1');
const t1 = J("PM_ALERT_TEXT.newjob({ date: '2026-12-15', route: '527B', kind: '야간', price: 1100, urg: 400 }, '기사1')[1]"), t2 = J("PM_ALERT_TEXT.newjob({ date: '2026-12-15', route: '527B', kind: '야간', price: 1100 }, '기사1')[1]");
ok(/당일 1,500원/.test(t1) && !/1,100/.test(t1) && /건당 1,100원/.test(t2), '6 새 일감 알림: 「당일 1,500원」 / 할증 없으면 「건당 1,100원」 (' + t1.slice(-20) + ')');
ev("appendObj_(SH.PJOB, { id: 'J1', status: PST.OPEN, posterId: 'D1', poster: '기사1', date: '2026-12-16', camp: '군포1', route: '527B', createdAt: nowText_() });" +
  "appendObj_(SH.PJOB, { id: 'J2', status: PST.TALK, posterId: 'D2', poster: '기사2', date: '2026-12-16', route: '530A', createdAt: nowText_() });" +
  "appendObj_(SH.PJOB, { id: 'J3', status: PST.DONE, posterId: 'D3', poster: '기사3', date: '2026-12-16', createdAt: nowText_() });" +
  "appendObj_(SH.PJOB, { id: 'J4', status: PST.OPEN, posterId: 'D4', poster: '기사4', date: '2026-12-30', createdAt: nowText_() });" +
  "appendObj_(SH.PAPP, { id: 'A1', jobId: 'J2', driverId: 'D5', name: '기사5', date: '2026-12-16', status: PAST.APPLY, createdAt: nowText_() });" +
  "appendObj_(SH.PAPP, { id: 'A2', jobId: 'J2', driverId: 'D6', name: '기사6', date: '2026-12-16', status: PAST.CANCEL, createdAt: nowText_() }); 1");
KDate.__setClock(() => Date.parse('2026-12-14T09:00:00+09:00'));
const o = J("pmAdminOpen_(['2026-12-15', '2026-12-16', '2026-12-17'])");
const by = {}; o.forEach((j) => { by[j.id] = j; });
ok(o.length === 2 && by.J1 && by.J2 && !by.J3 && !by.J4, '7 확정 전(모집 중 · 협의 중)만 · 기간 밖 · 확정은 빠짐 (' + o.map((j) => j.id).join(',') + ')');
ok(by.J1 && by.J1.apps.length === 0 && by.J2 && by.J2.apps.length === 1 && by.J2.apps[0].id === 'D5', '8 지원 취소는 빼고 지원한 기사만');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
