// S753 러너 앱(안드로이드 APK) 알림 등록: 같은 폰의 브라우저 등록과 겹치지 않게 · 보내는 알림에 android 우선순위
//  「문제」 줄 = 지금 동작이 바라는 동작과 다름 · 「정상」 줄 = 바라는 대로
//  사용: node sbtest/ts110a.js <runner-allinone 폴더>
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
const tk = (n) => 'tok' + n + '_' + 'x'.repeat(24);
const mine = () => J("readAll_(SH.PPUSH).filter(function (o) { return o.driverId === '" + DW + "'; }).map(function (o) { return o.token.slice(0, 5) + ':' + o.device; })").sort().join(',');
call('api_pmPushSave', [TW, tk('WEB1'), '안드로이드 크롬', 'devWEBaaaaaa', 'SM-S948N']);
rep(mine() === 'tokWE:안드로이드 크롬', '1', '브라우저 등록 ' + mine());
const n1 = call('api_pmPushSave', [TW, tk('APP1'), '안드로이드 러너앱', 'devAPPbbbbbb', 'SM-S948N']);
rep(n1.ok && mine() === 'tokAP:안드로이드 러너앱', '2', '러너 앱 등록 → 같은 폰 브라우저 등록은 지움 ' + mine());
const w2 = call('api_pmPushSave', [TW, tk('WEB2'), '안드로이드 크롬', 'devWEBaaaaaa', 'SM-S948N']);
rep(w2.ok && w2.app === true && mine() === 'tokAP:안드로이드 러너앱', '3', '러너 앱이 있는 폰의 브라우저 등록은 받지 않음 ' + JSON.stringify(w2) + ' ' + mine());
const w3 = call('api_pmPushSave', [TW, tk('WEB3'), '안드로이드 크롬', 'devOTHERccccc', 'SM-A556N']);
rep(w3.ok && !w3.app && mine() === 'tokAP:안드로이드 러너앱,tokWE:안드로이드 크롬', '4', '다른 폰 브라우저는 그대로 ' + mine());
const w4 = call('api_pmPushSave', [TW, tk('WEB4'), 'PC 크롬', 'devPCddddddd', '']);
rep(w4.ok && !w4.app, '5', '모델 없는 PC 는 그대로');
SENT.length = 0;
J("pmPushSend_([{ driverId: '" + DW + "', title: 't', text: 'x', jobId: '', kind: 'slip' }])");
const sa = SENT.filter((x) => /^tokAP/.test(x.token))[0];
rep(!!sa && sa.android && sa.android.priority === 'HIGH' && sa.webpush && sa.webpush.headers.Urgency === 'high', '6', '보내는 알림에 android 우선순위 HIGH (웹 설정도 그대로) ' + JSON.stringify(sa || {}).slice(0, 120));
const bad = R.filter((x) => !x[0]).length;
console.log('요약: 문제 ' + bad + ' · 정상 ' + (R.length - bad));
if (bad) process.exitCode = 1;
