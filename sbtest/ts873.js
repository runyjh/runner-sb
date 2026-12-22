// (S873) 관리자 화면 🔔 알림 목록: 폰이 없어도 남음 · 안 읽은 수 · 다 읽음 · 목록 지우기(내 것만, 그사이 새 알림은 남김) · 40개까지 · 새 것만 묻기
//  「문제」 줄 = 바라는 동작과 다름 · 「정상」 줄 = 바라는 대로
//  사용: TZ=UTC node sbtest/ts873.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const R = [];
const rep = (good, id, m) => { R.push([good, id, m]); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
const S = sbMakeStore(); S.DateCls = KDate;
const SENT = [], DEAD = new Set();
const ext = (kind, q) => {
  if (kind === 'sign') return { sig: [1, 2, 3] };
  if (kind === 'fetch') return { code: 200, text: JSON.stringify({ access_token: 'AT' }), headers: {} };
  if (kind === 'fetchAll') return q.map((r) => { const m = JSON.parse(r.body).message; SENT.push({ token: m.token, data: m.data, android: m.android }); return DEAD.has(m.token) ? { code: 404, text: 'UNREGISTERED', headers: {} } : { code: 200, text: '{}', headers: {} }; });
  return { code: 0, err: 'x', text: '' };
};
const G = sbMakeGas(S, { Date: KDate, ext });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', SEEN_SCH_RESET: '1', PUSH_DEDUP_S101: 'x', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=',
  FCM_SA: JSON.stringify({ client_email: 'x@y', private_key: '-----BEGIN PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----', project_id: 'p' }) });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const at = (t) => KDate.__setClock(() => Date.parse(t + '+09:00'));
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
at('2026-11-21T10:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); appendObj_(SH.ADMINS, { id: 'A2', loginId: 'mgr', name: '실장', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
const tok2 = fresh().__sbLogin('mgr', true).token;
call('adm_campSave', [tok, { name: '군포1캠프' }]);
const CAMP = call('adm_routeAll', [tok]).camps[0].id;
['212A', '212B'].forEach((r) => call('adm_routeSave', [tok, { campId: CAMP, code: r }]));
call('adm_createDriver', [tok, { name: '기사B', loginId: 'b@df', driverType: '고정', phone: '010-4000-1010', schCampId: CAMP, baseRoute: '212A' }]);
const DB = call('adm_listDrivers', [tok]).rows.find((d) => d.name === '기사B').id;
ev("readAll_(SH.DRIVERS).forEach(function (o) { writeFields_(SH.DRIVERS, o._row, { qualNo: '1234567890' }); }); 1");
const TB = ev("createSession_('" + DB + "', true).token");
const tk = (n) => 'adm' + n + '_' + 'y'.repeat(30);
const devs = () => J("admPushRead_().d.map(function (x) { return x.a + ':' + x.t.slice(0, 5); })").sort().join(',');
const sent = (fn) => { SENT.length = 0; const r = fn(); return { r, s: SENT.slice() }; };


const feed = (t, after) => call('adm_feed', after === undefined ? [t] : [t, after]);
// 1) 폰 등록이 하나도 없어도 목록에는 남음
ev("admPushDoc_({ type: '진료확인서', bibId: '' }, '기사B'); admPushJoin_('새기사'); 1");
let a = feed(tok), b = feed(tok2);
rep(a.ok && a.items.length === 2 && a.unread === 2 && b.unread === 2, '1', '폰 없이도 두 관리자 목록에 2개 · 안 읽음 2 (' + a.unread + '/' + b.unread + ')');
rep(a.items[0].k === 'join' && a.items[0].v === 'drivers' && a.items[1].k === 'doc' && a.items[1].v === 'docs', '2', '새 것이 위 · 누르면 갈 화면 ' + a.items.map((x) => x.k + '>' + x.v).join(','));
// 2) 다 읽음 = 나만
call('adm_feedRead', [tok, a.last]);
a = feed(tok); b = feed(tok2);
rep(a.unread === 0 && a.items.length === 2 && b.unread === 2, '3', '다 읽음은 나만 (나 ' + a.unread + ' · 다른 관리자 ' + b.unread + ') · 목록은 그대로');
// 3) 새 것만 묻기
const last = a.last;
const s1 = feed(tok, last);
rep(s1.same === true && !s1.items, '4', '바뀐 것 없으면 목록 없이 짧게');
ev("admPushEod_('기사B', 2); 1");
const s2 = feed(tok, last);
rep(!s2.same && s2.unread === 1 && s2.items[0].k === 'eod' && s2.items[0].u === 1, '5', '새 알림 오면 안 읽음 1 · 급함 표시 (' + s2.unread + ')');
// 4) 목록 지우기 = 내 것만 · 지운 뒤 새로 온 것은 보임 · upTo 앞의 것만
call('adm_feedClear', [tok, last]); // 마감보고(새 것)는 지울 때 번호보다 뒤 → 남음
a = feed(tok); b = feed(tok2);
rep(a.items.length === 1 && a.items[0].k === 'eod' && b.items.length === 3, '6', '지우는 사이 온 알림은 남음 (나 ' + a.items.length + ' · 다른 관리자 ' + b.items.length + ')');
call('adm_feedClear', [tok, a.last]);
a = feed(tok);
rep(a.items.length === 0 && a.unread === 0, '7', '목록 지우기 → 빈 목록 · 안 읽음 0');
ev("admPushJoin_('또기사'); 1");
a = feed(tok);
rep(a.items.length === 1 && a.unread === 1, '8', '지운 뒤 새 알림은 다시 보임');
// 5) 40개까지만 · 남이 쓴 번호 넘겨도 안전
ev("for (var i = 0; i < 50; i++) admPushJoin_('기사' + i); 1");
b = feed(tok2);
rep(b.items.length === 40 && J("admFeedRead_().i.length") === 40, '9', '최근 40개까지만 남김 (' + b.items.length + ')');
call('adm_feedClear', [tok2, 999999]);
b = feed(tok2); ev("admPushJoin_('끝'); 1"); const b2 = feed(tok2);
rep(b.items.length === 0 && b2.items.length === 1, '10', '지나치게 큰 번호로 지워도 다음 알림은 보임');
// 6) 관리자만
const bad1 = call('adm_feed', [TB]);
rep(!bad1.ok, '11', '기사 로그인으로는 못 봄');
// 7) 알 수 없는 종류는 안 남음 · 금액 섞인 품앗이 제목은 폰 알림과 같은 문구
const n0 = J("admFeedRead_().n"); ev("admPush_('zzz', 'x', 'y'); 1");
rep(J("admFeedRead_().n") === n0, '12', '없는 종류는 목록에 안 남음');

// 8) 번호 없이 / 0 으로 부르면 아무것도 안 바뀜 (전체 읽음 · 전체 지우기로 번지지 않음)
ev("admPushJoin_('영'); 1");
const z0 = feed(tok); call('adm_feedRead', [tok, 0]); call('adm_feedClear', [tok, '']);
const z1 = feed(tok);
rep(z1.unread === z0.unread && z1.items.length === z0.items.length && z0.unread > 0, '13', '번호 0 · 빈 값은 무시 (안 읽음 ' + z0.unread + '→' + z1.unread + ')');
// 9) 저장된 값이 깨져 있으면 새로 시작 (오류로 멈추지 않음)
ev("PropertiesService.getScriptProperties().setProperty('ADM_FEED', '{bad'); admPushJoin_('깨짐'); 1");
rep(J("admFeedRead_().i.length") === 1, '14', '깨진 값 → 새 목록으로 이어 감');
const bad = R.filter((r) => !r[0]);
console.log(bad.length ? '\n문제 ' + bad.length + '건' : '\n모두 정상 (' + R.length + ')');
process.exit(bad.length ? 1 : 0);
