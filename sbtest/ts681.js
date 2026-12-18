// (S681) 설정 › 품앗이: 기본 단가 · 당일 요청 할증 (PDD 전날 07:00 이후 처음 올린 일감 건당 +원)
//  사용: node sbtest/ts681.js <runner-allinone 폴더>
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
fresh().__sbEval("appSetPut_('pmTierWk', '0', ''); appSetPut_('pmTier2', '0', ''); 1"); // (S792) 시점별 단가는 ts792 에서 · 여기는 예전 당일 할증만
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
const job = (id) => J("readAll_(SH.PJOB).filter(function (j) { return j.id === '" + id + "'; }).map(function (j) { return { urg: j.urg, urgBy: j.urgBy, price: j.price }; })[0]");

// 1 기본값 · 저장
let c = call('adm_pmCfg', [tok]);
rep(c.ok && c.cfg.price === 1100 && c.cfg.urgOn === false && c.cfg.urgCut === '07:00' && c.cfg.urgBy === '맡긴 쪽', '1', '처음 설정: 1,100원 · 할증 끔 · 07:00 · 맡긴 쪽 ' + JSON.stringify(c.cfg));
c = call('adm_pmCfg', [tok, { price: 1100, urgOn: true, urgCut: '7:00', urgAdd: 300, urgBy: '맡긴 쪽' }]);
rep(c.ok && c.cfg.urgOn && c.cfg.urgAdd === 300 && c.cfg.urgCut === '07:00', '2', '저장: 켬 · 건당 +300 · 7:00 → 07:00');
const bad = call('adm_pmCfg', [tok, { price: 1100, urgOn: true, urgCut: '25:00', urgAdd: 300 }]);
rep(bad.ok === false, '3', '잘못된 시각 막힘: ' + (bad.msg || '').slice(0, 30));
// 2 기준 시각
rep(J("pmUrgOf_('2026-11-23', '2026-11-22 06:59:59')") === null && J("pmUrgOf_('2026-11-23', '2026-11-22 07:00:00')").add === 300 && J("pmUrgOf_('2026-11-23', '2026-11-23 01:00:00')").add === 300 && J("pmUrgOf_('2026-11-23', '2026-11-21 23:00:00')") === null && J("pmUrgOf_('2026-11-23', '2026-11-24 06:59:59')").add === 300 && J("pmUrgOf_('2026-11-23', '2026-11-24 07:00:00')") === null, '4', 'PDD 11/23 일감: 11/22 06:59 = 보통 · 11/22 07:00 ~ 11/24 06:59 = 당일 요청 · 끝난 뒤 적으면 할증 없음');
rep(J("pmUrgOf_('2026-12-01', '2026-11-30 08:00:00')").add === 300, '4b', '달 넘어가는 날짜도 계산 (12/01 일감 · 11/30 08:00)');
// 3 사무실 등록: 자동 / 0 = 빼기 / 직접 금액 / 러너 부담
call('adm_schSave', [tok, [{ row: D.C, date: '2026-11-23', value: '213A', old: '' }, { row: D.C, date: '2026-11-24', value: '213A', old: '' }, { row: D.C, date: '2026-11-25', value: '213A', old: '' }, { row: D.A, date: '2026-11-26', value: '212A', old: '' }]]);
clock('2026-11-22T21:00:00');
const base = { kind: '야간', campId: C1, price: 1100, pay: '러너 정산서', useId: '주는 기사 아이디', mode: 'confirm', toId: D.B, okLow: true };
const o1 = call('adm_pmCreate', [tok, Object.assign({}, base, { posterId: D.C, date: '2026-11-23', route: '213A' })]);
rep(o1.ok && +job(o1.id).urg === 300 && job(o1.id).urgBy === '맡긴 쪽', '5', '11/22 21:00 에 11/23 일감 등록 → 자동 +300 · 맡긴 쪽 ' + JSON.stringify(job(o1.id)));
const o2 = call('adm_pmCreate', [tok, Object.assign({}, base, { posterId: D.C, date: '2026-11-24', route: '213A', urg: 0, mode: 'open' })]);
rep(o2.ok && job(o2.id).urg === '' && job(o2.id).urgBy === '', '6', '11/24 일감(전날 아님)은 보통 · urg 0 이면 할증 없음');
clock('2026-11-24T08:00:00');
const o3 = call('adm_pmCreate', [tok, Object.assign({}, base, { posterId: D.C, date: '2026-11-25', route: '213A', urg: 0, mode: 'open' })]);
const o5 = call('adm_pmCreate', [tok, Object.assign({}, base, { posterId: D.C, date: '2026-11-25', route: '213A', urg: 200000, mode: 'open' })]);
rep(o5.ok === false, '7b', '할증 100,000원 넘으면 막힘');
rep(o3.ok && job(o3.id).urg === '', '7', '당일 요청이어도 창에서 0 으로 바꾸면 할증 빼기');
const o4 = call('adm_pmCreate', [tok, Object.assign({}, base, { posterId: 'RUNNER', date: '2026-11-25', route: '212A', urg: 500, useId: '받는 기사 아이디' })]);
rep(o4.ok && +job(o4.id).urg === 500 && job(o4.id).urgBy === '러너', '8', '러너가 맡긴 일감: 창에서 +500 · 부담은 늘 러너 ' + JSON.stringify(job(o4.id)) + (o4.msg || ''));
// 4 기사앱 맡기기 (11/25 08:00 에 11/26 일감 = 당일)
clock('2026-11-25T08:00:00');
const g0 = call('api_pmGive', [T.A, { date: '2026-11-26', codes: ['212A'], price: 1100 }]); // (S719) 먼저 할증 확인(URG) → 확인한 금액으로 다시 보냄
rep(g0.code === 'URG' && g0.add === 300 && g0.total === 1400, '9a', '기사앱 맡기기: 당일이면 올리기 전에 확인 ' + (g0.msg || ''));
const g = call('api_pmGive', [T.A, { date: '2026-11-26', codes: ['212A'], price: 1100, okUrg: 300, okUrgBy: '맡긴 쪽' }]);
const gj = g.ok ? J("readAll_(SH.PJOB).filter(function (j) { return j.posterId === '" + D.A + "'; }).map(function (j) { return { urg: j.urg, urgBy: j.urgBy }; })[0]") : {};
rep(g.ok && +gj.urg === 300 && gj.urgBy === '맡긴 쪽', '9', '기사앱 맡기기도 당일이면 +300 저장 ' + JSON.stringify(gj) + (g.msg || ''));
const q = call('api_pmQuick', [T.A]);
rep(q.ok && q.urg && +q.urg.add === 300 && q.urg.cut === '07:00', '9b', '기사앱 맡기기 화면에 할증 정보 ' + JSON.stringify(q.urg));
const list = call('adm_pmList', [tok, {}]);
rep(list.ok && (list.rows || list.jobs || []).some((r) => r.id === o1.id && +r.urg === 300), '10', '관리자 품앗이 목록에 할증 값');
// 5 정산서
const dates = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
const raw = [], row = (cid, route, d, qty, price) => ['배송', cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, 0, qty * price, 0, qty * price, 0];
dates.forEach((d) => {
  if (d === '2026-11-25') raw.push(row('bdrv01', '212A', d, 150, 850)); else raw.push(row('adrv01', '212A', d, 150, 1000));
  raw.push(row('cdrv01', '213A', d, 170, 1200));
});
clock('2026-11-27T10:00:00');
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]);
if (!im.ok) console.log('  import', im.msg);
const SM = call('adm_stlMonth', [tok, '2026-11', true]);
const wp = (SM.summary.warnings || []).find((w) => w.key === 'pmAuto');
console.log('  자동줄', JSON.stringify(wp && wp.items));
const dv = (nm) => (SM.summary.drivers || []).find((x) => x.name === nm) || {};
console.log('  B', JSON.stringify({ pay: dv('기사B').pay, yongPay: dv('기사B').yongPay }), 'C', JSON.stringify({ depDed: dv('기사C').depDed, yongCut: dv('기사C').yongCut }), 'A', dv('기사A').depDed);
rep(dv('기사B').yongPay === 170 * (1100 - 980) + 170 * 300 + 150 * (1100 - 850) + 150 * 500, '11', '받은 기사B 추가지급에 할증 포함 (11/23 +300×170 · 11/25 +500×150) = ' + dv('기사B').yongPay);
rep(dv('기사C').depDed === 170 * (1100 - 980) + 170 * 300, '12', '맡긴 쪽 부담: 기사C 공제 = 차액 + 할증 = ' + dv('기사C').depDed);
rep(!dv('기사A').depDed, '13', '러너 일감 할증은 아무 기사도 공제 없음');
// 6 같은 일감을 「러너 부담」 으로 바꾸면 기사C 는 차액만
ev("writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + o1.id + "'), { urgBy: '러너' }); pmTouch_(); 1");
const SM2 = call('adm_stlMonth', [tok, '2026-11', true]);
const dv2 = (nm) => (SM2.summary.drivers || []).find((x) => x.name === nm) || {};
rep(dv2('기사C').depDed === 170 * (1100 - 980) && dv2('기사B').yongPay === dv('기사B').yongPay, '14', '러너 부담이면 기사C 공제는 차액만 (' + dv2('기사C').depDed + ') · 기사B 받는 돈은 그대로');
const memo = JSON.stringify(SM2).match(/[^"]{0,40}당일 \+[^"]{0,30}/g) || [];
rep(memo.length >= 1, '15', '정산 용차 줄 메모에 「당일 +」 표시 ' + JSON.stringify(memo).slice(0, 160));
// 6b 낮은 단가 일감(900 < 평소 980) + 할증 맡긴 쪽: 받는 기사는 평소 단가 + 할증 · 맡긴 기사는 할증만 부담
ev("writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + o1.id + "'), { urgBy: '맡긴 쪽', price: '900' }); pmTouch_(); 1");
const SM3 = call('adm_stlMonth', [tok, '2026-11', true]);
const dv3 = (nm) => (SM3.summary.drivers || []).find((x) => x.name === nm) || {};
rep(dv3('기사C').depDed === 170 * 300 && dv3('기사B').yongPay === 170 * 300 + 150 * (1100 - 850) + 150 * 500, '14b', '낮은 단가 + 할증: 기사C 공제 = 할증만 ' + dv3('기사C').depDed + ' · 기사B 추가지급 ' + dv3('기사B').yongPay);
// 7 화면
const fs = require('fs'), ad = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8'), ix = fs.readFileSync(path.join(SRC, 'Index.html'), 'utf8');
rep(/data-cfgt="pm"/.test(ad) && /id="cfgPm"/.test(ad) && /adm_pmCfg/.test(ad) && /id="pmcUrg"/.test(ad), '16', '관리자: 설정 › 품앗이 탭 · 등록 창 할증 칸');
rep((ix.match(/pmUrg[TG]\(|pmPrG?\(/g) || []).length >= 8, '17', '기사앱: 일감 카드 · 상세에 할증 표시 (S690부터 「당일 1,500원」 pmPr) (' + (ix.match(/pmUrg[TG]\(|pmPrG?\(/g) || []).length + '곳)');
const bad2 = R.filter((x) => !x).length;
console.log(bad2 ? '실패 ' + bad2 : '모두 정상 ' + R.length);
process.exit(bad2 ? 1 : 0);
