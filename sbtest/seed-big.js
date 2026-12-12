// 미리보기용 큰 가짜 자료: 캠프 8 · 노선 64 · 기사 150 · 스케줄 2달 · 11월 정산 1회차 · 이슈 · 품앗이 · 공지 · 메모
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const E = engineSource(path.join(process.env.SRC || '/tmp/clean', 'src')), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', STL_IDS_V2: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => { const r = JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent()); if (r && r.ok === false) console.error('[seed]', fn, r.msg); return r; };
const ev = (src) => fresh().__sbEval(src);
KDate.__setClock(() => Date.parse('2026-11-27T10:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); appendObj_(SH.ADMINS, { id: 'A2', loginId: 'op', name: '운영', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); Object.keys(STL_TABS).forEach(function (n) { stlSheet_(n); }); 1");
const tok = fresh().__sbLogin('boss', true).token;
const CN = ['군포1캠프', '인천7캠프', '시흥2캠프', '강서1캠프', '안산3캠프', '고양8캠프', '부천4캠프', '평택11캠프'];
CN.forEach((n) => call('adm_campSave', [tok, { name: n, rot: 'D1,D2' }]));
const camps = call('adm_routeAll', [tok]).camps.map((c) => c.id); const routes = [];
camps.forEach((cid, i) => {
  const nums = [];
  for (let k = 0; k < 8; k++) { const num = String(200 + i * 100 + Math.floor(k / 2)), code = num + 'AB'[k % 2]; call('adm_routeSave', [tok, { campId: cid, code }]); routes.push([cid, code, CN[i]]); if (nums.indexOf(num) < 0) nums.push(num); }
  const pr = (num, value, b) => ({ num, level: 2, value, p1: b, p2: b - 200, p3: b - 150, p4: b - 180, p5: b - 100 });
  call('adm_priceSave', [tok, cid, [].concat(...nums.map((n, j) => [pr(n, 'A', 1000 + j * 50), pr(n, 'B', 1100 + j * 50)]))]);
});
const LONG = { 7: '기사7가나다라마바사아자', 42: '기사42가나다라마바사아', 99: '기사99남궁' };
const TY = ['고정', '고정', '고정', '고정', '백업', '고정', '품앗이'];
for (let i = 1; i <= 150; i++) {
  const r = routes[(i - 1) % routes.length];
  call('adm_createDriver', [tok, { name: LONG[i] || '기사' + i, loginId: 'drv' + String(i).padStart(3, '0'), driverType: TY[i % TY.length], phone: '010-' + String(3000 + i) + '-' + String(1000 + i * 7).slice(-4), schCampId: r[0], baseRoute: TY[i % TY.length] === '백업' ? '' : (i % 9 === 0 ? r[1] + ',' + routes[i % routes.length + 1 >= routes.length ? 0 : i % routes.length + 1][1] : r[1]) }]);
}
call('adm_createDriver', [tok, { name: '대표', loginId: 'boss', driverType: '고정', phone: '010-9999-0001', schCampId: routes[0][0], baseRoute: '' }]);
ev("var o = driverByLogin_('boss'); writeFields_(SH.DRIVERS, o._row, { title: '대표' }); forgetDriver_(o); 1");
const drv = call('adm_listDrivers', [tok]).rows.filter((d) => d.name !== '대표');
drv.forEach((d, i) => { if (i % 6 === 2) ev("var o = driverById_('" + d.id + "'); writeFields_(SH.DRIVERS, o._row, { fixedOff: '일' }); forgetDriver_(o); 1"); }); const ids = drv.map((d) => d.id);
// 스케줄 11/01 ~ 12/31
const days = []; for (let t = Date.parse('2026-11-01T00:00:00Z'); t <= Date.parse('2026-12-31T00:00:00Z'); t += 864e5) days.push(new Date(t).toISOString().slice(0, 10));
const VAL = (i, d) => { if (i % 6 === 2 && d >= 45) return ''; const k = (i * 7 + d * 3) % 23; if (k === 0) return '휴무'; if (k === 5) return '결근'; if (k === 9 && i % 5 === 4) return routes[(i + d) % routes.length][1]; if (k === 13 && i % 4 === 1) return routes[(i + d) % routes.length][1] + '(1회전)+지원 · 오후 반차 요청 · 캠프 확인 필요'; if (i % 7 === 4) return d % 3 ? '백업' : '휴무'; return (i + d) % 7 ? '출근' : '휴무'; };
for (let s = 0; s < ids.length; s += 20) {
  const ch = []; ids.slice(s, s + 20).forEach((id, j) => days.forEach((d, n) => ch.push({ row: id, date: d, value: VAL(s + j, n), old: '' })));
  call('adm_schSave', [tok, ch]);
}
// 정산 11월 1회차 (10/26 ~ 11/25)
const sd = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) sd.push(new Date(t).toISOString().slice(0, 10));
const raw = [], loss = [];
drv.forEach((d, i) => {
  const r = routes[i % routes.length]; if (TY[(i + 1) % TY.length] === '백업') return;
  sd.forEach((day, n) => { if ((i + n) % 7) raw.push(['배송', d.loginId || ('drv' + String(i + 1).padStart(3, '0')), r[1], day, r[2], '일반', '러너', 140 + ((i * 13 + n * 7) % 90), 0, 1000 + (i % 4) * 50, (i % 3) * 20, 0, 0, 0, 0]); });
  if (i % 11 === 0) loss.push([sd[i % 20], r[2], d.loginId, '분실', '상품', 1, 15000 + i * 100, '러너', 'W' + i, '물건']);
});
raw.forEach((x) => { x[11] = x[7] * x[9]; x[12] = x[7] * x[10]; x[13] = x[11] + x[12]; });
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: '11월_정산.xlsx', raw, loss }]);
console.error('[seed] stl import', im && im.ok, raw.length, 'rows');
// 이슈 · 품앗이 · 공지 · 메모
const isu = ['미입차', '병가', '물량조율', '노쇼'];
for (let i = 0; i < 40; i++) call('adm_schIssueSave', [tok, { driverId: ids[(i * 3) % ids.length], date: days[30 + (i % 25)], end: days[30 + (i % 25)], result: isu[i % 4], cut: isu[i % 4] === '물량조율' ? routes[i % routes.length][1] : '', kind: '기타', reason: i % 5 ? '시험 사유 ' + i : '아침 6시 연락 두절 후 9시에 연락 옴 · 차량 고장으로 견인 중이라고 함 · 대체 기사 투입 요청했으나 캠프에서 물량 일부 회수함 · 다음 주 재발 시 경고 예정', force: true }]);
for (let i = 0; i < 25; i++) { const a = (i * 5) % 150, b = (i * 5 + 3) % 150, r = routes[a % routes.length]; call('adm_pmCreate', [tok, { posterId: ids[a], toId: '', mode: 'open', kind: i % 3 ? '야간' : '주간', date: days[42 + (i % 15)], campId: r[0], route: r[1], price: '', okLow: true }]); }
// 노선 정보 글 (기사앱 내 캠프에서 쓴 것처럼)
ev("var c = rnCampOf_('" + camps[0] + "'); var t = nowText_(); ['200A','200A','201B',''].forEach(function (rt, i) { appendObj_(SH.RNOTE, { id: uniqId_('N'), campId: c.id, campName: c.name, route: rt, text: rt ? rt + ' 3번 게이트 뒤쪽 아파트는 경비실에 먼저 말하고 들어가야 함 · 주차는 지하 2층' : '캠프 전체: 새벽 5시 이후 입차 줄이 길어요', photos: '', authorId: '', author: '기사' + (i + 1), status: RN_ST.OPEN, createdAt: t, updatedAt: t }); }); 1");
// 배차 확정 품앗이 (받는 기사가 그날 휴무인 경우만)
{ let n = 0; for (let k = 0; k < 150 && n < 12; k++) { const giver = k, dIdx = 42 + (k % 15); if (VAL(giver, dIdx) !== '출근') continue;
  const cand = [...Array(150).keys()].find((j) => j !== giver && routes[j % routes.length][0] === routes[giver % routes.length][0] && VAL(j, dIdx) === '휴무');
  if (cand == null) continue; const r = routes[giver % routes.length];
  const x = call('adm_pmCreate', [tok, { posterId: ids[giver], toId: ids[cand], mode: 'confirm', kind: '야간', date: days[dIdx], campId: r[0], route: r[1], price: '', okLow: true }]); if (x && x.ok) n++; } console.error('[seed] pm confirm', n); }
for (let i = 0; i < 12; i++) call('adm_noticeSave', [tok, { title: '공지 ' + (i + 1) + (i === 2 ? ' 12월 피크 출근 안내와 노선 변경' : ''), body: ('내용 ' + i + ' · 피크 기간 출근 시간과 노선 변경, 프레시백 회수 기준 안내입니다. ').repeat(i === 2 ? 8 : 1), important: i < 2, target: '' }]);
for (let i = 0; i < 10; i++) call('adm_memoSave', [tok, { date: days[35 + i], content: i % 3 ? '업무 메모 ' + i : '업무 메모 ' + i + ' · 캠프 담당자와 통화: 다음 주 물량 증가 예정, 백업 기사 2명 추가 배정 필요, 정산 대조표 다시 확인하고 세금계산서 발행 일정도 맞춰야 함. '.repeat(3) }]);
const st = S.books.main.tabs.find((t) => t.name === 'sessions'); st.rows.splice(1);
S.takeDirty();
module.exports = { seed: { S, ids } };
