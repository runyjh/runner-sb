// S760 러너 앱(안드로이드 APK) 알림 등록: 같은 폰의 브라우저 등록과 겹치지 않게 · 보내는 알림에 android 우선순위
//  「문제」 줄 = 지금 동작이 바라는 동작과 다름 · 「정상」 줄 = 바라는 대로
//  사용: TZ=UTC node sbtest/ts760.js <runner-allinone 폴더>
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
const PAIR = () => J("pmPairMap_()");
call('api_pmPushSave', [TW, tk('WEB1'), '안드로이드 크롬', 'devWEBaaaaaa', 'SM-S948N']);
rep(mine() === 'tokWE:안드로이드 크롬', '1', '브라우저 등록 ' + mine());
const n1 = call('api_pmPushSave', [TW, tk('APP1'), '안드로이드 러너앱', 'devAPPbbbbbb', 'SM-S948N']);
rep(n1.ok && n1.cand === 1 && mine() === 'tokAP:안드로이드 러너앱,tokWE:안드로이드 크롬', '2', '러너 앱 등록 → 같은 기종 브라우저 등록은 지우지 않고 수만 알려 줌 (cand 1) ' + JSON.stringify(n1) + ' ' + mine());
const w2 = call('api_pmPushSave', [TW, tk('WEB1'), '안드로이드 크롬', 'devWEBaaaaaa', 'SM-S948N']);
rep(w2.ok && !w2.app && mine() === 'tokAP:안드로이드 러너앱,tokWE:안드로이드 크롬', '3', '짝을 짓기 전에는 브라우저가 다시 등록해도 앱 등록을 지우지 않음 ' + mine());
// 같은 기종 폰 2대: 둘째 폰 브라우저 → 후보가 2 → 끄기 거절 · 아무것도 안 지움
call('api_pmPushSave', [TW, tk('WEB9'), '안드로이드 크롬', 'devWEB2zzzzz', 'SM-S948N']);
const p0 = call('api_pmPushPair', [TW, tk('APP1')]);
rep(!p0.ok && p0.n === 2 && mine().split(',').length === 3, '4', '같은 기종 브라우저가 둘이면 끄지 않음 (같은 기종 폰 2대 보존) ' + JSON.stringify(p0) + ' ' + mine());
call('api_pmPushDel', [TW, tk('WEB9')]);
const px = call('api_pmPushPair', [TW, tk('WEB1')]);
rep(!px.ok, '5', '앱 토큰이 아니면 끄기 거절 ' + JSON.stringify(px));
const p1 = call('api_pmPushPair', [TW, tk('APP1')]);
rep(p1.ok && mine() === 'tokAP:안드로이드 러너앱' && PAIR().devWEBaaaaaa && PAIR().devWEBaaaaaa.a === 'devAPPbbbbbb', '6', '「크롬 알림 끄기」 → 그 브라우저 등록 지움 · 짝 기록 ' + mine() + ' ' + JSON.stringify(PAIR()));
const w3 = call('api_pmPushSave', [TW, tk('WEB2'), '안드로이드 크롬', 'devWEBaaaaaa', 'SM-S948N']);
rep(w3.ok && w3.app === true && mine() === 'tokAP:안드로이드 러너앱', '7', '짝인 브라우저는 다시 등록해도 받지 않음 (app) ' + JSON.stringify(w3) + ' ' + mine());
const w4 = call('api_pmPushSave', [TW, tk('WEB3'), '안드로이드 크롬', 'devOTHERccccc', 'SM-S948N']);
rep(w4.ok && !w4.app && mine() === 'tokAP:안드로이드 러너앱,tokWE:안드로이드 크롬', '8', '같은 기종 다른 폰(다른 기기 번호) 브라우저는 그대로 받음 ' + mine());
call('api_pmPushDel', [TW, tk('WEB3')]);
const w5 = call('api_pmPushSave', [TW, tk('WEB4'), 'PC 크롬', 'devPCddddddd', '']);
rep(w5.ok && !w5.app, '9', '모델 없는 PC 는 그대로');
call('api_pmPushDel', [TW, tk('WEB4')]);
// 앱 삭제 · 앱 알림 끔 → 앱 등록이 없어짐 → 짝이던 브라우저가 다시 받음 · 짝 기록 지움
call('api_pmPushDel', [TW, tk('APP1')]);
const w6 = call('api_pmPushSave', [TW, tk('WEB2'), '안드로이드 크롬', 'devWEBaaaaaa', 'SM-S948N']);
rep(w6.ok && !w6.app && mine() === 'tokWE:안드로이드 크롬' && !PAIR().devWEBaaaaaa, '10', '앱 등록이 없어지면 브라우저가 다시 받음 ' + JSON.stringify(w6) + ' ' + mine());
// 다른 기사의 짝 기록은 쓰지 않음
call('adm_createDriver', [tok, { name: '기사V', loginId: 'v@df', driverType: '고정', phone: '010-4000-2020', schCampId: CAMP, baseRoute: '212B' }]);
const DV = call('adm_listDrivers', [tok]).rows.find((d) => d.name === '기사V').id;
ev("readAll_(SH.DRIVERS).forEach(function (o) { writeFields_(SH.DRIVERS, o._row, { qualNo: '1234567890' }); }); 1");
const TV = ev("createSession_('" + DV + "', true).token");
call('api_pmPushSave', [TW, tk('APP2'), '안드로이드 러너앱', 'devAPPbbbbbb', 'SM-S948N']);
call('api_pmPushPair', [TW, tk('APP2')]);
const v1 = call('api_pmPushSave', [TV, tk('WEB5'), '안드로이드 크롬', 'devWEBaaaaaa', 'SM-S948N']);
rep(v1.ok && !v1.app, '11', '같은 브라우저로 다른 기사가 로그인하면 등록 받음 ' + JSON.stringify(v1));
rep(mine() === 'tokAP:안드로이드 러너앱', '12', '기사W 는 앱만 ' + mine());
// (S760-4) 앱이 없는 폰의 브라우저가 짝을 풂 → 다시 등록 받음 · 남의 짝은 못 풂
const u0 = call('api_pmPushUnpair', [TV, 'devWEBaaaaaa']);
rep(u0.ok && !!PAIR().devWEBaaaaaa, '12-2', '다른 기사는 이 짝을 못 풂');
const u1 = call('api_pmPushUnpair', [TW, 'devWEBaaaaaa']);
call('api_pmPushDel', [TV, tk('WEB5')]);
const w7 = call('api_pmPushSave', [TW, tk('WEB6'), '안드로이드 크롬', 'devWEBaaaaaa', 'SM-S948N']);
rep(u1.ok && !PAIR().devWEBaaaaaa && w7.ok && !w7.app && mine() === 'tokAP:안드로이드 러너앱,tokWE:안드로이드 크롬', '12-3', '짝을 풀면 브라우저 등록을 다시 받음 (앱 등록은 그대로) ' + mine());
SENT.length = 0;
J("pmPushSend_([{ driverId: '" + DW + "', title: 't', text: 'x', jobId: '', kind: 'slip' }])");
const sa = SENT.filter((x) => /^tokAPP2/.test(x.token))[0];
rep(!!sa && sa.android && sa.android.priority === 'HIGH' && sa.webpush && sa.webpush.headers.Urgency === 'high', '13', '보내는 알림에 android 우선순위 HIGH (웹 설정도 그대로) ' + JSON.stringify(sa || {}).slice(0, 120));
const bad = R.filter((x) => !x[0]).length;
console.log('요약: 문제 ' + bad + ' · 정상 ' + (R.length - bad));
if (bad) process.exitCode = 1;
