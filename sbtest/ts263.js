// (S263) 메뉴가 꺼진 기사에게는 알림함에도 저장하지 않음 (정산서 메뉴 끔 → 마감 알림) · 정산월 색인으로 바로 찾기
//  사용: node sbtest/ts263.js <runner-allinone 폴더>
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
KDate.__setClock(() => Date.parse('2026-11-20T10:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['212A', '212B', '213A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const pr = (num, value, p) => ({ num, level: 2, value, p1: p[0], p2: p[1], p3: p[2], p4: p[3], p5: p[4] });
let r0 = call('adm_priceSave', [tok, C1, [pr('212', 'A', [1000, 800, 850, 820, 900]), pr('212', 'B', [1100, 880, 900, 890, 950]), pr('213', 'A', [1200, 950, 980, 960, 1000])]]); if (!r0.ok) console.log('price', r0.msg);
const NM = { A: '기사A', B: '기사B', C: '기사C' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: ['고정', '백업', '고정'][i], phone: '010-4000-20' + (10 + i), schCampId: C1, baseRoute: ['212A', '', '213A'][i] }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const W = (id, f) => ev("writeFields_(SH.DRIVERS, driverById_('" + id + "')._row, " + JSON.stringify(f) + "); forgetDriver_(driverById_('" + id + "')); 1");
W(D.A, { subId1: 'asub01' });
S.props.STL_IDS_V2 = '1';
const dates = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
const raw = [], loss = [];
const row = (kind, cid, route, d, qty, price, inc, fresh) => [kind, cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, inc, qty * price, qty * inc, qty * (price + inc), fresh || 0];
dates.forEach((d, i) => {
  if (i % 7 !== 0) raw.push(row('배송', i % 5 === 0 ? 'asub01' : 'adrv01', '212A', d, 150 + i, 1000, 50));
  if (i % 3 === 0) raw.push(row('배송', 'bdrv01', '212B', d, 120, 1100, 0));
  if (i % 7 !== 3) raw.push(row('배송', 'cdrv01', '213A', d, 170, 1200, 30));
  if (i % 10 === 0) raw.push(['재사용포장재 회수 인센티브', 'adrv01', '', d, '군포1캠프', '', '', 0, 0, 0, 0, 0, 0, 0, 12345]);
  if (i === 5) raw.push(row('미계약 라우트', 'bdrv01', '299Z', d, 30, 1000, 0));
  if (i === 6) raw.push(['시설 및 장비 사용료', 'RUNNERVENDOR', '', d, '', '', '', 0, 0, 0, 0, -50000, 0, -50000, 0]);
});
loss.push([dates[3], '군포1캠프', 'cdrv01', '분실', '상품', 1, 23000, '러너', 'W1', '물건']);

let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const fs = require('fs');
let im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss }]); if (!im.ok) console.log('import', im.msg);
const drv = call('adm_listDrivers', [tok]).rows, A = drv.find((d) => d.name === '기사A'), B = drv.find((d) => d.name === '기사B');
// 정산서 메뉴 끔 · 기사B 만 예외
const st = call('adm_appCfgSet', [tok, { menu: { settle: false }, ex: [B.id] }]);
ok(st.ok, '0 정산서 메뉴 끔 · 예외 1명' + (st.ok ? '' : ' ' + st.msg));
const alerts = () => J("readAll_(SH.PALERT).map(function (x) { return { d: String(x.driverId), k: x.kind, t: x.text }; })");
const n0 = alerts().length;
const cl = call('adm_stlClose', [tok, '2026-11', true]);
const a1 = alerts().slice(n0).filter((x) => x.k === 'slip');
ok(cl.ok, '1 마감 됨' + (cl.ok ? '' : ' ' + cl.msg));
ok(a1.length === 1 && a1[0].d === String(B.id), '2 정산서 메뉴가 꺼진 기사는 알림함에 저장 안 됨 · 예외 기사만 저장 (' + a1.length + '건)');
// 메뉴와 상관없는 알림 · 켜진 메뉴 알림은 그대로
const n1 = alerts().length;
ev("pmAlertAdd_([{ driverId: '" + A.id + "', name: '기사A', title: '공지', text: 'x', jobId: 'BD-1', kind: 'bib' }, { driverId: '" + A.id + "', name: '기사A', title: '품앗이', text: 'y', jobId: 'J1', kind: 'new' }, { driverId: '" + A.id + "', name: '기사A', title: '정산', text: 'z', jobId: 'SL-2026-11', kind: 'slip' }]); 1");
const a2 = alerts().slice(n1);
ok(a2.length === 2 && !a2.some((x) => x.k === 'slip'), '3 게시판 · 품앗이 알림은 그대로 저장, 정산 알림만 빠짐 (' + a2.map((x) => x.k).join(',') + ')');
// 메뉴를 다시 켜면 그때부터는 저장
// (S396) 같은 달을 풀었다가 다시 마감하면 전원 알림은 다시 안 감(금액이 바뀐 기사만) → 처음 마감하는 다른 달로 봄
call('adm_appCfgSet', [tok, { menu: { settle: true } }]);
const n2 = alerts().length; call('adm_stlClose', [tok, '2026-10', true]);
const a3 = alerts().slice(n2).filter((x) => x.k === 'slip');
ok(a3.some((x) => x.d === String(A.id)) && a3.length >= 3, '4 메뉴를 켠 뒤 마감하면 모든 기사에게 저장 (' + a3.length + '건)');
// 서버: 정산월 색인으로 바로 찾기
const T = fs.readFileSync(path.join(__dirname, 'index.template.ts'), 'utf8');
ok(/left\(btrim\(cells ->> 0\), 40\) = \$\{val\} and btrim\(cells ->> 0\) = \$\{val\}/.test(T) && /with recursive t as/.test(T) && /val\.length < 40/.test(T), '5 서버: 첫 칸은 색인으로 바로 찾음 (40자 넘는 값은 예전 방식)');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
