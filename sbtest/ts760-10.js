// S760-10 러너 앱(설치파일) 보내기: 관리자가 고른 기사만 대상(APP_INV) · 기사앱 상태 알림(api_appState) 답에 inv · 러너 앱으로 열면 저절로 빠짐
//  「문제」 줄 = 지금 동작이 바라는 동작과 다름 · 「정상」 줄 = 바라는 대로
//  사용: TZ=UTC node sbtest/ts760-10.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const R = [];
const rep = (good, id, m) => { R.push([good, id, m]); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
const S = sbMakeStore(); S.DateCls = KDate;
// 휴대폰 알림 서버(FCM) 흉내: 보낸 것을 모두 기록 · dead 에 든 기기는 「없는 기기」 응답
const SENT = [], DEAD = new Set();
const ext = (kind, q) => {
  if (kind === 'sign') return { sig: [1, 2, 3] };
  if (kind === 'fetch') return { code: 200, text: JSON.stringify({ access_token: 'AT' }), headers: {} };
  if (kind === 'fetchAll') return q.map((r) => { const m = JSON.parse(r.body).message; SENT.push({ token: m.token, kind: m.data.kind, android: m.android, webpush: m.webpush }); return DEAD.has(m.token) ? { code: 404, text: 'UNREGISTERED', headers: {} } : { code: 200, text: '{}', headers: {} }; });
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
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
ev("appSetPut_('pmExtOn', 'ON', ''); 1"); // (S164) 이 시험은 지원 → 맡긴 기사가 확정하는 흐름(외부용) · 내부용은 선착순 자동 배차 (ts164)
call('adm_campSave', [tok, { name: '군포1캠프' }]);
const CAMP = call('adm_routeAll', [tok]).camps[0].id;
['212A', '212B', '708C'].forEach((r) => call('adm_routeSave', [tok, { campId: CAMP, code: r }]));

call('adm_createDriver', [tok, { name: '기사W', loginId: 'w@df', driverType: '고정', phone: '010-4000-1010', schCampId: CAMP, baseRoute: '212A' }]);
const DW = call('adm_listDrivers', [tok]).rows.find((d) => d.name === '기사W').id;
ev("readAll_(SH.DRIVERS).forEach(function (o) { writeFields_(SH.DRIVERS, o._row, { qualNo: '1234567890' }); }); 1");
const TW = ev("createSession_('" + DW + "', true).token");
const INV = () => J("appInvMap_()");
rep(call('api_appState', [TW, 'web', '안드로이드 크롬', 'v1']).inv === false, '1', '보내기 전: inv false');
const n0 = call('adm_appInvite', [TW, [DW], true]);
rep(!n0.ok && !INV()[DW], '2', '기사 토큰으로는 못 보냄 ' + JSON.stringify(n0).slice(0, 80));
const a1 = call('adm_appInvite', [tok, [DW, 'NOPE', DW, ''], true]);
rep(a1.ok && a1.n === 1 && !!a1.inv[DW] && !a1.inv.NOPE && Object.keys(INV()).length === 1, '3', '고른 기사만 대상 · 없는 기사 · 겹친 것은 뺌 ' + JSON.stringify(a1));
const l1 = call('adm_seenList', [tok]);
rep(l1.ok && l1.appInv && !!l1.appInv[DW], '4', '앱확인 목록(adm_seenList)에 대상이 같이 옴');
const s1 = call('api_appState', [TW, 'web', '안드로이드 크롬', 'v1']);
rep(s1.ok && s1.same === true && s1.inv === true, '5', '같은 상태라 기록을 건너뛸 때도 inv 는 알려 줌 ' + JSON.stringify(s1));
rep(call('api_appState', [TW, 'app', '안드로이드 크롬', 'v1']).inv === true && !!INV()[DW], '6', '러너S(홈 화면 앱)로 열어도 대상은 그대로');
rep(call('api_appState', [TW, 'inst', '안드로이드 크롬', '']).inv === true, '7', '설치 알림(inst) 답에도 inv');
const s2 = call('api_appState', [TW, 'app', '러너앱 1.2', 'v1']);
rep(s2.ok && s2.inv === false && !INV()[DW] && J("appStateMap_()['" + DW + "']").app.dev === '러너앱 1.2', '8', '러너 앱으로 열면 대상에서 빠짐 · 앱 상태는 그대로 기록 ' + JSON.stringify(s2));
call('adm_appInvite', [tok, DW, true]);
const c1 = call('adm_appInvite', [tok, [DW], false]);
rep(c1.ok && c1.n === 1 && !INV()[DW], '9', '한 명(글자)으로도 보냄 · 취소하면 빠짐');
rep(!call('adm_appInvite', [tok, [], true]).ok, '10', '아무도 안 고르면 거절');
ev("PropertiesService.getScriptProperties().setProperty('APP_INV', '[1,2]'); 1");
rep(JSON.stringify(INV()) === '{}' && call('api_appState', [TW, 'web', '아이폰 사파리', 'v2']).ok, '11', '속성이 깨져도 앱 상태 기록은 그대로');
const bad = R.filter((x) => !x[0]).length;
console.log('요약: 문제 ' + bad + ' · 정상 ' + (R.length - bad));
if (bad) process.exitCode = 1;
