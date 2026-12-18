// (S792 검토) 고칠 때 날짜를 바꾸면 시점별 단가 다시 · 묶어 올리면 글자마다 · 설정 역전 막음 — 서버 함수 그대로 (doPost)
//  사용: node sbtest/ts792b.js <runner-allinone 폴더>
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
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
let clock = '2026-12-14T09:00:00+09:00'; KDate.__setClock(() => Date.parse(clock)); // 12-14 (월)
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '삼성1캠프' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['204A', '204B'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
call('adm_createDriver', [tok, { name: '김나봄', loginId: 'kdy01', driverType: '고정', phone: '010-4300-1010', schCampId: C1, baseRoute: '204AB' }]);
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { D[d.name] = d.id; });
const TK = (n) => ev("createSession_('" + D[n] + "', true).token");
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
['2026-12-15', '2026-12-21', '2026-12-22'].forEach((d) => call('adm_schSave', [tok, [{ row: D['김나봄'], date: d, value: '204AB', old: '' }]]));
ev("appSetPut_('pmUrgOn', 'ON', ''); appSetPut_('pmUrgAdd', '400', ''); appSetPut_('pmUrgDays', '1', ''); appSetPut_('pmUrgCut', '19:00', ''); appSetPut_('pmPrice', '1100', ''); 1");
const save = (job) => call('api_pmSave', [TK('김나봄'), Object.assign({ kind: '야간', campId: C1, price: 1100 }, job)]);
const r1 = save({ date: '2026-12-21', route: '204AB' });
const J1 = (J("readAll_(SH.PJOB)")[0] || {});
ok(r1.ok && !J1.urg, '1 다음 주 일감은 기본 단가 (' + JSON.stringify(r1).slice(0, 120) + ')');
const r2 = save({ id: J1.id, date: '2026-12-15', route: '204AB' });
ok(r2.ok === false && /시점별 단가가 달라져/.test(r2.msg) && !J("readAll_(SH.PJOB)")[0].urg && J("readAll_(SH.PJOB)")[0].date === '2026-12-21', '2 고칠 때 날짜를 내일로 바꾸면(단계가 달라짐) 막음 · 취소하고 다시 올리라고 (' + r2.msg + ')');
const r3 = save({ id: J1.id, date: '2026-12-22', route: '204AB' });
ok(r3.ok && J("readAll_(SH.PJOB)")[0].date === '2026-12-22', '3 단계가 같은 날(다음 주 → 다음 주)로는 고쳐짐');
ev("appendObj_(SH.PJOB, { id: 'JR', status: PST.OPEN, posterId: '" + D['김나봄'] + "', date: '2026-12-15', route: '204AB', urg: 200, urgSt: '2일 전', kind: '야간', campId: '" + C1 + "', price: 1100 }); 1");
const r4 = save({ id: 'JR', date: '2026-12-21', route: '204AB' });
ok(r4.ok === false && /시점별 단가가 달라져/.test(r4.msg), '4 할증 붙은 일감을 다음 주로 옮겨 할증 남기기도 막음 (' + r4.msg + ')');
// (S792-5 · Gemini 3차) 세탁 막기: 미리 0원으로 올린 내일 일감을 다음 주(역시 0원)로 옮기면 내일 0원 이력이 사라짐 → 막음
ev("appendObj_(SH.PJOB, { id: 'JL', status: PST.OPEN, posterId: '" + D['김나봄'] + "', date: '2026-12-15', route: '204A', urg: '', kind: '야간', campId: '" + C1 + "', price: 1100 }); 1");
const r4b = save({ id: 'JL', date: '2026-12-22', route: '204A' });
ok(r4b.ok === false && /단가 단계가 정해진/.test(r4b.msg) && J("readAll_(SH.PJOB)").filter((j) => j.id === 'JL')[0].date === '2026-12-15', '4b 0원으로 올린 일감을 지금 더 비싼 날에서 다른 날로 옮겨 이력 지우기 막음 (' + r4b.msg + ')');
const r4c = save({ id: 'JL', date: '2026-12-15', route: '204B' });
ok(r4c.ok === false && /단가 단계가 정해진|시점별 단가가 달라져/.test(r4c.msg), '4c 노선 글자만 바꿔도 막음 (' + r4c.msg + ')');
// 묶어 올리기: 204A 를 다음 주(기본)로 올렸다 취소 → 내일 204A+204B 묶음 = 204B 는 처음이라 지금 단계 그대로
ev("appendObj_(SH.PJOB, { id: 'JX', status: PST.CANCEL, posterId: '" + D['김나봄'] + "', date: '2026-12-23', route: '204A', urg: '' }); 1");
let k5 = ''; try { J("pmUrgKeep_({ add: 200, by: '맡긴 쪽', st: '2일 전' }, '" + D['김나봄'] + "', '2026-12-23', '204AB')"); } catch (e) { k5 = String(e && e.message || e); }
ok(/노선을 나눠서 따로 올려/.test(k5), '5 (S792-8 · Codex) 먼저 올린 글자(기본)와 처음 글자(+200)를 묶으면 막음 · 따로 올리라고 (' + k5.slice(0, 80) + ')');
ev("appendObj_(SH.PJOB, { id: 'JY', status: PST.CANCEL, posterId: '" + D['김나봄'] + "', date: '2026-12-24', route: '204A', urg: 100, urgSt: '이번 주', urgBy: '러너' }); 1");
const k5b = J("pmUrgKeep_({ add: 400, by: '맡긴 쪽', st: '당일' }, '" + D['김나봄'] + "', '2026-12-24', '204A')");
ok(k5b && k5b.add === 100 && k5b.st === '이번 주' && k5b.by === '러너', '5b 다시 올리면 처음 단계의 금액 · 이름 · 부담 쪽 그대로 ' + JSON.stringify(k5b));
ok(J("pmUrgKeep_({ add: 200, by: '맡긴 쪽', st: '2일 전' }, '" + D['김나봄'] + "', '2026-12-23', '204A')") === null, '6 같은 글자만 다시 올리면 처음(기본) 그대로');
let k5c = ''; try { J("pmUrgKeep_({ add: 100, by: '맡긴 쪽', st: '2일 전' }, '" + D['김나봄'] + "', '2026-12-24', '204AB')"); } catch (e) { k5c = String(e && e.message || e); }
ok(/나눠서 따로/.test(k5c), '5c (Gemini) 금액이 같아도 부담 쪽이 다르면(204A 러너 · 204B 맡긴 쪽) 묶지 않음');
ev("appendObj_(SH.PJOB, { id: 'JZ0', status: PST.CANCEL, posterId: '" + D['김나봄'] + "', date: '2026-12-22', route: '204A', urg: '', kind: '야간', campId: '" + C1 + "', price: 1100 }); appendObj_(SH.PJOB, { id: 'JZ1', status: PST.OPEN, posterId: '" + D['김나봄'] + "', date: '2026-12-22', route: '204AB', urg: '', kind: '야간', campId: '" + C1 + "', price: 1100 }); 1");
const r5d = save({ id: 'JZ1', date: '2026-12-22', route: '204A' });
ok(r5d.ok, '5d (Gemini) 같은 날 묶음에서 노선만 줄이는 고치기는 됨 (' + (r5d.msg || 'ok') + ')');
// 설정 역전 막음
const cf = (o) => call('adm_pmCfg', [tok, Object.assign({ price: 1100, urgOn: true, urgDays: 1, urgCut: '19:00', urgAdd: 400, urgBy: '맡긴 쪽', tierWk: 100, tier2: 200, tier2Days: 2, priceUp: true }, o)]);
ok(cf({}).ok, '7 정상 설정 저장');
ok(cf({ tierWk: 300, tier2: 200 }).ok === false, '8 이번 주 > 2일 전 이면 막음');
ok(cf({ tier2: 500 }).ok === false, '9 2일 전 > 당일 이면 막음');
ok(cf({ urgDays: 3 }).ok === false, '10 당일 시작이 N일 전보다 앞이면 막음');
ok(cf({ tierWk: 0 }).ok, '11 꺼진 단계는 비교에서 뺌');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
