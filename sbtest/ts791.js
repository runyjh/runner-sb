// (S791) 품앗이 미수행: 러너가 정한 건당 금액 (정산) · 품앗이 노선 이슈 (기록 · 미수행 표시) · 마감보고 품앗이 노선
//  사용: node sbtest/ts791.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', STL_IDS_V2: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
const clock = (t) => KDate.__setClock(() => Date.parse(t + '+09:00'));
clock('2026-11-10T10:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['212A', '213A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const pr = (num, value, p) => ({ num, level: 2, value, p1: p[0], p2: p[1], p3: p[2], p4: p[3], p5: p[4] });
call('adm_priceSave', [tok, C1, [pr('212', 'A', [1000, 800, 850, 1050, 900]), pr('213', 'A', [1200, 950, 980, 960, 1000])]]);
const NM = { A: '기사A', B: '기사B', C: '기사C' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: ['고정', '백업', '고정'][i], phone: '010-4000-20' + (10 + i), schCampId: C1, baseRoute: ['212A', '', '213A'][i] }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const T = {}; Object.keys(D).forEach((k) => { T[k] = ev("createSession_('" + D[k] + "', true).token"); });
const R = []; const rep = (good, id, m) => { R.push(good); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
call('adm_pmCfg', [tok, { price: 1100, urgOn: true, urgCut: '7:00', urgAdd: 300, urgBy: '맡긴 쪽' }]);
call('adm_schSave', [tok, [{ row: D.C, date: '2026-11-23', value: '213A', old: '' }, { row: D.B, date: '2026-11-23', value: '휴무', old: '' }, { row: D.A, date: '2026-11-23', value: '212A', old: '' }]]);
clock('2026-11-22T21:00:00');
const o1 = call('adm_pmCreate', [tok, { kind: '야간', campId: C1, price: 1100, pay: '러너 정산서', useId: '받는 기사 아이디', mode: 'confirm', toId: D.B, okLow: true, posterId: D.C, date: '2026-11-23', route: '213A' }]);
const JID = o1.id;
const jobSt = () => J("readAll_(SH.PJOB).filter(function (j) { return j.id === '" + JID + "'; }).map(function (j) { return { status: j.status, acc: j.acceptedId, urg: j.urg, nopay: j.nopay }; })[0]");
rep(o1.ok && jobSt().status === '배차 확정' && jobSt().acc === D.B && +jobSt().urg === 300, '0', '기사C 213A 11/23 → 기사B 확정 · 당일 +300 ' + JSON.stringify(jobSt()) + (o1.msg || ''));
// 정산서: 11/23 기사B 아이디로 213A 170건 (평소 980)
const dates = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
const raw = [], row = (cid, route, d, qty, price) => ['배송', cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, 0, qty * price, 0, qty * price, 0];
dates.forEach((d) => { raw.push(row('adrv01', '212A', d, 150, 1000)); if (d === '2026-11-23') raw.push(row('bdrv01', '213A', d, 170, 980)); else raw.push(row('cdrv01', '213A', d, 170, 1200)); });
clock('2026-11-27T10:00:00');
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]);
if (!im.ok) console.log('  import', im.msg);
const month = () => { const SM = call('adm_stlMonth', [tok, '2026-11', true]); const dv = (nm) => (SM.summary.drivers || []).find((x) => x.name === nm) || {}; const w = (k) => (SM.summary.warnings || []).find((x) => x.key === k); return { B: dv('기사B').yongPay || 0, C: dv('기사C').depDed || 0, w }; };
let m = month();
rep(m.B === 170 * (1400 - 980) && m.C === 170 * (1400 - 980), '1', '처리 전: 기사B 추가 ' + m.B + ' · 기사C 공제 ' + m.C + ' (170 × 420)');
// 미수행 · 금액 미정 → 보류
let r = call('adm_pmNopaySet', [tok, JID, { act: 'wait', m: '테스트' }]);
m = month();
rep(r.ok && r.nopay && r.nopay.st === '미정' && m.B === 0 && m.C === 0 && m.w('pmNopayWait') && m.w('pmNopayWait').count === 1, '2', '금액 미정: 추가 0 · 공제 0 · 경고 1 ' + JSON.stringify({ B: m.B, C: m.C }) + (r.msg || ''));
// 건당 금액 정함
r = call('adm_pmNopaySet', [tok, JID, { act: 'set', d: '1,200', p: 500, m: 'D2 반납 · 절충', notify: true }]);
m = month();
rep(r.ok && m.B === 170 * (1200 - 980) && m.C === 170 * 500 && m.w('pmNopay') && !m.w('pmNopayWait'), '3', '정함 1,200 / 500: 기사B 추가 ' + m.B + ' (170×220) · 기사C 공제 ' + m.C + ' (170×500)' + (r.msg || ''));
const al = J("readAll_(SH.PALERT).filter(function (a) { return a.kind === 'nopay'; }).map(function (a) { return a.driverId + '|' + a.text; })");
rep(al.length === 2 && al.some((x) => x.indexOf(D.B + '|') === 0 && /1,200원/.test(x) && !/500원/.test(x)) && al.some((x) => x.indexOf(D.C + '|') === 0 && /500원/.test(x) && !/1,200/.test(x)), '4', '알림 두 기사에게 각자 금액만 ' + JSON.stringify(al));
r = call('adm_pmNopaySet', [tok, JID, { act: 'set', d: 900, p: 0 }]);
m = month();
rep(r.ok && m.B === 0 && m.C === 0, '5', '평소 단가(980)보다 낮게(900) · 공제 0 → 추가 0 · 공제 0 (평소 단가는 그대로) ' + JSON.stringify({ B: m.B, C: m.C }));
rep(!call('adm_pmNopaySet', [tok, JID, { act: 'set', d: 'abc', p: 0 }]).ok && !call('adm_pmNopaySet', [tok, JID, { act: 'set', d: 30000, p: 0 }]).ok && !call('adm_pmNopaySet', ['bad', JID, { act: 'set', d: 1, p: 0 }]).ok, '6', '숫자 아님 · 20,000 넘음 · 관리자 아님 막힘');
const pj = call('adm_pmJob', [tok, JID]);
rep(pj.ok && pj.job.nopayV && pj.job.nopayV.st === '정함' && pj.job.nopayV.d === 900 && pj.job.nopayOrig && pj.job.nopayOrig.unit === 1400, '7', '일감 창: 미수행 값 · 원래 건당 1,400 ' + JSON.stringify(pj.job && pj.job.nopayOrig));
r = call('adm_pmNopaySet', [tok, JID, { act: 'clear' }]);
m = month();
rep(r.ok && r.nopay === null && m.B === 170 * 420 && m.C === 170 * 420, '8', '풀기 → 원래대로 ' + JSON.stringify({ B: m.B, C: m.C }));
// 확정을 다른 기사로 바꾸면 예전 처리는 무시
ev("writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + JID + "'), { nopay: JSON.stringify({ a: 'OTHER', st: '정함', d: 0, p: 0 }) }); pmTouch_(); 1");
m = month();
rep(m.B === 170 * 420, '9', '다른 확정 기사의 미수행 값은 무시 ' + m.B);
ev("writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + JID + "'), { nopay: JSON.stringify({ a: '" + D.B + "', st: '정함', d: 'x', p: 0 }) }); pmTouch_(); 1");
m = month();
rep(m.B === 0 && m.w('pmNopayWait'), '9b', '깨진 값 → 보류 (멋대로 지급 · 공제 안 함)');
call('adm_pmNopaySet', [tok, JID, { act: 'clear' }]);
// 이슈: 품앗이 노선
const dl = call('adm_pmDoneOf', [tok, D.B, '2026-11-23']);
rep(dl.ok && dl.list.length === 1 && dl.list[0].id === JID && dl.list[0].poster === '기사C' && dl.list[0].route === '213A', '10', '이슈 창용 받은 품앗이 목록 ' + JSON.stringify(dl.list && dl.list.map((x) => x.route + '←' + x.poster)));
rep(!call('adm_schIssueSave', [tok, { driverId: D.A, date: '2026-11-23', result: '물량조율', cut: 'D2', kind: '개인사정', reason: 'x', pmJob: JID }]).ok, '11', '다른 기사로는 막힘');
rep(!call('adm_schIssueSave', [tok, { driverId: D.B, date: '2026-11-23', result: '물량조율', cut: '212A (D2)', kind: '개인사정', reason: 'x', pmJob: JID }]).ok, '12', '품앗이 노선이 아닌 노선은 막힘');
rep(!call('adm_schIssueSave', [tok, { driverId: D.B, date: '2026-11-23', result: '병가', kind: '질병', reason: 'x', pmJob: JID }]).ok, '13', '병가는 막힘');
const cellsBefore = J("schCellsOf_('" + D.B + "', ['2026-11-23'])");
const iss = call('adm_schIssueSave', [tok, { driverId: D.B, date: '2026-11-23', end: '2026-11-25', result: '물량조율', cut: 'D2', kind: '개인사정', reason: 'x', pmJob: JID, pmNopay: 'mark' }]);
const cellsAfter = J("schCellsOf_('" + D.B + "', ['2026-11-23'])"), pmCell = J("schCellsOf_(SCH_PM_PREFIX + '" + D.B + "', ['2026-11-23'])");
rep(iss.ok && iss.issue.link === 'N' && iss.issue.pm && iss.issue.pm.j === JID && iss.issue.end === '2026-11-23' && iss.pmNopay && iss.pmNopay.st === '미정' && (iss.cells || []).length === 0, '14', '품앗이 노선 물량조율: 기록만 (연동 N · 하루) · 미수행 「금액 미정」 ' + (iss.msg || JSON.stringify(iss.issue && iss.issue.pm)));
rep(JSON.stringify(cellsBefore) === JSON.stringify(cellsAfter) && /213A/.test(pmCell['2026-11-23'] || ''), '15', '본인 칸 · 품앗이 칸 그대로 ' + JSON.stringify(cellsAfter) + ' ' + JSON.stringify(pmCell));
m = month();
rep(m.B === 0 && m.w('pmNopayWait'), '16', '정산 보류됨');
// 같은 날 본인 줄 이슈를 저장해도 품앗이 노선 이슈는 남음
const own = call('adm_schIssueSave', [tok, { driverId: D.B, date: '2026-11-23', result: '미입차', kind: '개인사정', reason: '본인', force: true }]);
const list = call('adm_issueList', [tok, { from: '2026-11-23', to: '2026-11-23' }]).issues.filter((x) => x.driverId === D.B);
rep(own.ok && list.length === 2 && list.some((x) => x.pm && x.pm.j === JID), '17', '본인 줄 이슈 저장해도 품앗이 이슈 그대로 (' + list.length + '건) ' + (own.msg || ''));
rep(call('adm_schIssueDel', [tok, own.issue.id]).ok, '17b', '본인 줄 이슈 지움');
// 다시 저장 = 같은 이슈 고침 · 품앗이 이슈를 본인 노선으로 바꾸기 막음
console.log('  before18', JSON.stringify(call('adm_issueList', [tok, { from: '2026-11-23', to: '2026-11-23' }]).issues.map((x) => [x.id, x.result, x.cut, x.link, x.pm && x.pm.j])));
const again = call('adm_schIssueSave', [tok, { driverId: D.B, date: '2026-11-23', result: '물량조율', cut: 'D2', kind: '개인사정', reason: 'y', pmJob: JID }]);
rep(again.ok && again.issue.id === iss.issue.id, '18', '같은 품앗이 · 같은 결과 다시 저장 = 고침 ' + (again.msg || JSON.stringify([again.issue && again.issue.id, iss.issue.id])));
rep(!call('adm_schIssueSave', [tok, { id: iss.issue.id, driverId: D.B, date: '2026-11-23', result: '물량조율', cut: 'D2', kind: '개인사정', reason: 'y' }]).ok, '19', '품앗이 이슈를 본인 노선으로 바꾸기 막음');
// 금액을 정한 뒤 이슈를 지우면 금액은 그대로 · 미정일 때 지우면 풀림
call('adm_pmNopaySet', [tok, JID, { act: 'set', d: 1200, p: 500 }]);
let dd = call('adm_schIssueDel', [tok, iss.issue.id]);
rep(dd.ok && dd.pmNopay === 'kept' && jobSt().nopay && /정함/.test(jobSt().nopay), '20', '금액 정한 뒤 이슈 지움 → 금액 그대로');
call('adm_pmNopaySet', [tok, JID, { act: 'clear' }]);
const iss2 = call('adm_schIssueSave', [tok, { driverId: D.B, date: '2026-11-23', result: '노쇼', kind: '개인사정', reason: 'z', pmJob: JID, pmNopay: 'mark' }]);
dd = call('adm_schIssueDel', [tok, iss2.issue.id]);
rep(iss2.ok && dd.ok && dd.pmNopay === 'cleared' && !jobSt().nopay, '21', '금액 미정일 때 이슈 지움 → 미수행 풀림');
const keep = call('adm_schIssueSave', [tok, { driverId: D.B, date: '2026-11-23', result: '노쇼', kind: '개인사정', reason: 'z', pmJob: JID }]);
rep(keep.ok && !keep.pmNopay && !jobSt().nopay, '22', '「그대로 지급」이면 미수행 표시 안 함');
// 마감보고: 본인 칸 휴무 + 품앗이만 뛴 날
const w = J("eodWorkOf_(driverById_('" + D.B + "'), '2026-11-23')"), wc = J("eodWorkOf_(driverById_('" + D.C + "'), '2026-11-23')");
rep(w && w.pmOnly && w.codes.join() === '213A', '23', '마감보고: 품앗이만 뛴 날도 근무 · 노선 213A ' + JSON.stringify(w));
const days = J("eodDays_(['2026-11-23'])[0].rows.map(function (r) { return r.name + (r.pmOnly ? '(품앗이)' : ''); })");
rep(days.indexOf('기사B(품앗이)') >= 0, '24', '관리자 마감보고 근무자에 품앗이만 뛴 기사 ' + JSON.stringify(days));
// (S791-2) 검토 반영
const kid = keep.issue.id;
call('adm_pmNopaySet', [tok, JID, { act: 'wait', m: '직접' }]);
const mk2 = call('adm_schIssueSave', [tok, { id: kid, driverId: D.B, date: '2026-11-23', result: '노쇼', kind: '개인사정', reason: 'z2', pmJob: JID, pmNopay: 'mark' }]);
rep(mk2.ok && JSON.parse(jobSt().nopay).iss === '' && JSON.parse(jobSt().nopay).m === '직접', '30', '품앗이 창에서 직접 건 「금액 미정」은 이슈가 가져가지 않음 ' + jobSt().nopay);
call('adm_pmNopaySet', [tok, JID, { act: 'clear' }]);
const mk3 = call('adm_schIssueSave', [tok, { id: kid, driverId: D.B, date: '2026-11-23', result: '노쇼', kind: '개인사정', reason: 'z3', pmJob: JID, pmNopay: 'mark' }]);
const kp3 = call('adm_schIssueSave', [tok, { id: kid, driverId: D.B, date: '2026-11-23', result: '노쇼', kind: '개인사정', reason: 'z4', pmJob: JID, pmNopay: 'keep' }]);
rep(mk3.ok && kp3.ok && kp3.pmNopay === 'cleared' && !jobSt().nopay, '31', '고칠 때 「그대로 지급」 → 이 이슈가 건 「금액 미정」 풀림');
const kp4 = call('adm_schIssueSave', [tok, { id: kid, driverId: D.B, date: '2026-11-23', result: '노쇼', kind: '개인사정', reason: 'z5', pmJob: JID, pmNopay: 'keep' }]);
rep(kp4.ok && !jobSt().nopay, '32', '「그대로 지급」으로 고쳐 저장해도 미정으로 안 바뀜');
const npOf = (v) => J("pmNopayOf_(Object.assign({}, pmData_().jobs.filter(function (x) { return x.id === '" + JID + "'; })[0], { nopay: " + JSON.stringify(v) + " }))");
const b1 = npOf('{broken'), b2 = npOf(JSON.stringify({ a: D.B, st: '정함', d: '', p: 0 }));
rep(b1 && b1.st === '미정' && b2 && b2.st === '미정', '33', '깨진 값 · 빈 금액 → 0원이 아니라 보류 ' + JSON.stringify([b1, b2]));
const wsSet = call('adm_pmNopaySet', [tok, JID, { act: 'set', d: 0, p: 0 }]), ws2 = call('adm_pmNopaySet', [tok, JID, { act: 'wait' }]);
rep(wsSet.ok && !ws2.ok, '34', '이미 금액을 정했으면 「금액 미정」 단추는 막힘 ' + (ws2.msg || ''));
call('adm_pmNopaySet', [tok, JID, { act: 'clear' }]);
// (S791-3)
const chg = call('adm_schIssueSave', [tok, { id: kid, driverId: D.C, date: '2026-11-23', result: '노쇼', kind: '개인사정', reason: 'z6', pmJob: JID }]);
rep(!chg.ok, '35', '품앗이 이슈 고칠 때 기사 바꾸기 막힘 ' + (chg.msg || ''));
const m5 = call('adm_schIssueSave', [tok, { id: kid, driverId: D.B, date: '2026-11-23', result: '노쇼', kind: '개인사정', reason: 'z7', pmJob: JID, pmNopay: 'mark' }]);
const n5 = call('adm_schIssueSave', [tok, { driverId: D.B, date: '2026-11-23', result: '미입차', kind: '개인사정', reason: 'z8', pmJob: JID, pmNopay: 'keep' }]);
rep(m5.ok && n5.ok && (n5.trimmed.removed || []).indexOf(kid) >= 0 && n5.pmNopay === 'moved' && JSON.parse(jobSt().nopay).iss === n5.issue.id, '36', '새 이슈가 겹쳐 지운 이슈의 미정은 풀지 않고 새 이슈로 이어받음 ' + JSON.stringify([n5.pmNopay, n5.trimmed, jobSt().nopay]));
call('adm_pmNopaySet', [tok, JID, { act: 'clear' }]);
const u1 = npOf(JSON.stringify({ a: D.B, st: '이상함' }));
rep(u1 && u1.st === '미정', '37', '모르는 상태 → 보류');
// 마감한 달은 못 바꿈
ev("stlWriteAll_('stl_close', [{ month: '2026-11', at: nowText_(), admin: '대표' }]); 1");
const cl = call('adm_pmNopaySet', [tok, JID, { act: 'set', d: 1, p: 0 }]);
rep(!cl.ok && /마감/.test(cl.msg || ''), '25', '마감한 달 막힘 ' + (cl.msg || ''));
const cl2 = call('adm_schIssueSave', [tok, { driverId: D.B, date: '2026-11-23', result: '물량조율', cut: 'D1', kind: '개인사정', reason: 'q', pmJob: JID, pmNopay: 'mark' }]);
rep(!cl2.ok, '26', '마감한 달: 미수행 표시가 붙은 이슈 저장은 쓰기 전에 막힘 ' + (cl2.msg || ''));
const bad2 = R.filter((x) => !x).length;
console.log(bad2 ? '실패 ' + bad2 : '모두 정상 ' + R.length);
process.exit(bad2 ? 1 : 0);
