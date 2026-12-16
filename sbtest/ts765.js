// S765 러너 관리자 앱 알림: 폰 등록(로그인에 묶음) · 종류 켜고 끄기 · 밤 시간 · 로그아웃 · 비밀번호 변경 · 정지 · 품앗이 · 자료 · 가입 알림
//  「문제」 줄 = 바라는 동작과 다름 · 「정상」 줄 = 바라는 대로
//  사용: TZ=UTC node sbtest/ts765.js <runner-allinone 폴더>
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

// 1) 등록 · 내 설정
const r1 = call('adm_pushReg', [tok, tk(1), 'SM-S948N']);
call('adm_pushReg', [tok2, tk(2), 'SM-A556N']);
rep(r1.ok && devs() === 'A1:adm1_,A2:adm2_', '1', '관리자 둘이 앱 등록 ' + devs());
const me = call('adm_pushMe', [tok, tk(1)]);
rep(me.ok && me.ready && me.kinds.length === 5 && me.kinds.every((k) => k.on) && me.devs.length === 1 && me.devs[0].me && me.night === 1, '2', '내 설정: 종류 5개 모두 켬 · 밤 시간 켬 · 내 폰 1대(이 폰) ' + JSON.stringify(me.devs));
const rd = call('adm_pushReg', [TB, tk(9), 'X']);
rep(!rd.ok && devs() === 'A1:adm1_,A2:adm2_', '3', '기사 로그인으로는 관리자 폰 등록 불가 (' + (rd.code || rd.msg) + ')');
const rbad = call('adm_pushReg', [tok, 'bad token!', 'X']);
rep(!rbad.ok, '3b', '이상한 토큰은 거절');

// 2) 품앗이: 러너 일감 → 기사 지원(바로 확정) → 관리자 둘 다 알림 · 금액 없음
const job = { posterId: 'RUNNER', mode: 'open', kind: '야간', date: '2026-11-22', time: '', area: '군포', campId: CAMP, route: '212B', qty: '200', price: 1000, okLow: true };
const c = call('adm_pmCreate', [tok, job]);
rep(c.ok, '4a', '러너 일감 올림 ' + (c.ok ? c.id : c.msg));
let x = sent(() => call('api_pmApply', [TB, c.id, '']));
let adm = x.s.filter((m) => /^adm/.test(m.token));
rep(x.r.ok && adm.length === 2 && adm.every((m) => m.data.kind === 'adm_pm' && m.data.jobId === 'pumasi' && m.data.adm === '1' && m.android.priority === 'HIGH'), '4', '지원 → 관리자 폰 2대 알림 (kind adm_pm · 열 화면 pumasi) ' + JSON.stringify(adm.map((m) => m.data.title)));
rep(adm.every((m) => !/\d[\d,]*\s*원/.test(m.data.body + m.data.title)), '4b', '알림 글에 금액 없음 · ' + (adm[0] && adm[0].data.body));
// 3) 확정 기사 취소 (배차일 내일) → 급한 알림 pri hi
x = sent(() => call('api_pmCancelApply', [TB, c.id]));
adm = x.s.filter((m) => /^adm/.test(m.token));
rep(x.r.ok && adm.length === 2 && adm.every((m) => m.data.pri === 'hi'), '5', '확정 기사 취소 (내일 배차) → 급한 알림 ' + JSON.stringify(adm.map((m) => m.data.title + '/' + m.data.pri)));

// 4) 종류 끄기 (A2 품앗이 끔) → A2 안 받음
call('adm_pushSet', [tok2, { on: { pm: false } }]);
const me2 = call('adm_pushMe', [tok2, '']);
rep(me2.kinds.find((k) => k.k === 'pm').on === false && me2.kinds.find((k) => k.k === 'doc').on === true, '6a', '실장 품앗이만 끔');
const c2 = call('adm_pmCreate', [tok, Object.assign({}, job, { route: '212A', date: '2026-11-23' })]);
x = sent(() => call('api_pmApply', [TB, c2.id, '']));
adm = x.s.filter((m) => /^adm/.test(m.token));
rep(adm.length === 1 && adm[0].token === tk(1), '6', '품앗이 끈 관리자는 안 받음 → ' + adm.map((m) => m.token.slice(0, 4)).join(','));

// 5) 자료 · 가입 (직접 부름) · 밤 시간: 급하지 않으면 pri lo
x = sent(() => ev("admPushDoc_({ type: '진료확인서', bibId: '' }, '기사B'); admPushJoin_('새기사'); 1"));
adm = x.s.filter((m) => /^adm/.test(m.token));
rep(adm.length === 4 && adm.filter((m) => m.data.kind === 'adm_doc').length === 2 && adm.filter((m) => m.data.kind === 'adm_join').length === 2 && adm.every((m) => m.data.pri === ''), '7', '낮: 자료 · 가입 알림 둘 다 · 소리 보통 ' + adm.map((m) => m.data.kind).join(','));
at('2026-11-21T23:30:00');
call('adm_pushSet', [tok2, { night: false }]);
x = sent(() => ev("admPushDoc_({ type: '진료확인서', bibId: 'B1' }, '기사B'); admPushEod_('기사B', 2); 1"));
adm = x.s.filter((m) => /^adm/.test(m.token));
const p = (t, k) => (adm.find((m) => m.token === t && m.data.kind === k) || { data: {} }).data.pri;
rep(p(tk(1), 'adm_bib') === 'lo' && p(tk(2), 'adm_bib') === '' && p(tk(1), 'adm_eod') === 'hi' && p(tk(2), 'adm_eod') === 'hi', '8', '밤 11시 반: 밤 시간 켠 대표는 배번호 소리 없이(lo) · 끈 실장은 보통 · 마감보고는 둘 다 급함 ' + adm.map((m) => m.token.slice(0, 4) + m.data.kind + '/' + m.data.pri).join(','));
at('2026-11-21T10:15:00');

// 6) 비밀번호 바꾼 관리자: 그 전 로그인에 묶인 폰은 안 받음
ev("var o = readAll_(SH.ADMINS).filter(function (x) { return x.id === 'A2'; })[0]; writeFields_(SH.ADMINS, o._row, { pwChangedAt: '2026-11-21 10:14:00' }); cache_().remove('av:A2'); 1");
x = sent(() => ev("admPushJoin_('새기사2'); 1"));
adm = x.s.filter((m) => /^adm/.test(m.token));
rep(adm.length === 1 && adm[0].token === tk(1), '9', '비밀번호를 바꾼 관리자(예전 로그인 폰)는 안 받음 → ' + adm.map((m) => m.token.slice(0, 4)).join(','));
// 7) 정지된 관리자
const tok3 = fresh().__sbLogin('mgr', true);
const t3 = tok3 && tok3.token;
if (t3) call('adm_pushReg', [t3, tk(3), 'SM-A556N']);
ev("var o = readAll_(SH.ADMINS).filter(function (x) { return x.id === 'A2'; })[0]; writeFields_(SH.ADMINS, o._row, { status: AST.STOPPED }); cache_().remove('av:A2'); 1");
x = sent(() => ev("admPushJoin_('새기사3'); 1"));
adm = x.s.filter((m) => /^adm/.test(m.token));
rep(!!t3 && adm.length === 1 && adm[0].token === tk(1), '10', '정지된 관리자는 새로 등록한 폰도 안 받음 → ' + adm.map((m) => m.token.slice(0, 4)).join(','));

// 8) 시험 알림 · 없어진 폰 정리
DEAD.add(tk(1));
const tt = call('adm_pushTest', [tok]);
rep(tt.ok && tt.sent === 0 && devs().indexOf('A1:') < 0, '11', '시험 알림에서 없어진 폰(404)은 지움 ' + JSON.stringify(tt) + ' ' + devs());
DEAD.clear();
call('adm_pushReg', [tok, tk(4), 'SM-S948N']);
ev("admPushResult_([{ token: '" + tk(4) + "', code: 404, text: 'UNREGISTERED' }]); 1");
rep(devs().indexOf('adm4') < 0, '12', '저장 뒤 보낸 결과(pmPushResult_ 경로)로도 없어진 폰을 지움 ' + devs());

// 9) 남의 폰 지우기 불가 · 로그아웃하면 그 로그인 폰 지움
call('adm_pushReg', [tok, tk(5), 'SM-S948N']);
const before = devs();
call('adm_pushUnreg', [t3 || tok2, tk(5)]);
rep(devs() === before, '13', '다른 관리자는 내 폰을 지우지 못함 ' + devs());
call('adm_logout', [tok]);
rep(devs().indexOf('A1:') < 0, '14', '로그아웃 → 그 로그인에 묶인 폰 지움 ' + devs());
x = sent(() => ev("admPushJoin_('새기사4'); 1"));
rep(!x.s.some((m) => /^adm/.test(m.token)), '15', '로그아웃 뒤에는 관리자 알림 없음');
// 10) 기사 품앗이 알림은 그대로 (기사끼리 맡긴 일감에는 관리자 알림 없음)
const me5 = call('adm_pushMe', [tok, '']);
rep(!me5.ok, '16', '로그아웃한 로그인으로는 설정도 못 봄 (' + (me5.code || me5.msg) + ')');

// ── (S765-2) 검토 반영 ──
const tokA = fresh().__sbLogin('boss', true).token, tokB = fresh().__sbLogin('boss', true).token;
call('adm_pushReg', [tokB, tk(7), 'SM-B']);
// 끝난 로그인(만료)의 폰: 내 설정 목록에 안 보이고 · 다음 등록 때 치워짐
ev("var th = tokenHash_('" + tokB + "'); cache_().remove('ss:' + th); writeByKey_(SH.SESSIONS, 'tokenHash', th, 0, { expiresAt: '2026-11-21 10:00:00' }); 1");
call('adm_pushReg', [tokA, tk(6), 'SM-S948N']);
rep(devs() === 'A1:adm6_', '17', '등록할 때 끝난 로그인 · 정지 계정의 폰을 치움 → ' + devs());
call('adm_pushReg', [tokB, tk(8), 'X']);
const me6 = call('adm_pushMe', [tokA, tk(6)]);
rep(me6.ok && me6.devs.length === 1 && me6.devs[0].me, '18', '내 설정에는 살아 있는 로그인의 폰만 ' + JSON.stringify(me6.devs.map((d) => d.m)));
// 민감 서류: 누가 · 무엇을 올렸는지 알림에 없음
x = sent(() => ev("admPushDoc_({ type: '진료확인서', sens: 'Y', bibId: '' }, '기사B'); 1"));
adm = x.s.filter((m) => /^adm/.test(m.token));
rep(adm.length === 1 && adm[0].data.kind === 'adm_doc' && !/진료|기사B/.test(adm[0].data.title + adm[0].data.body), '19', '민감 서류 알림에는 이름 · 서류 종류 없음 · ' + (adm[0] && adm[0].data.body));
// 마감보고: 새 줄 = 급함 · 고치기만 = 보통
x = sent(() => ev("admPushEod_('기사B', 0, 2); admPushEod_('기사B', 1, 1); admPushEod_('기사B', 0, 0); 1"));
adm = x.s.filter((m) => /^adm/.test(m.token));
rep(adm.length === 2 && adm[0].data.pri === '' && /고침/.test(adm[0].data.title) && adm[1].data.pri === 'hi', '20', '마감보고: 고치기만 하면 보통 · 새 줄은 급한 알림 · 바뀐 것 없으면 없음 ' + adm.map((m) => m.data.title + '/' + m.data.pri).join(' , '));
// 같은 알림을 연달아 만들어도 빠지지 않음 (예전 10분 기억 없음)
const c3 = call('adm_pmCreate', [tokA, Object.assign({}, job, { route: '212A', date: '2026-11-24' })]);
x = sent(() => { call('api_pmApply', [TB, c3.id, '']); call('api_pmCancelApply', [TB, c3.id]); return call('api_pmApply', [TB, c3.id, '']); });
adm = x.s.filter((m) => /^adm/.test(m.token) && /확정/.test(m.data.title) && !/취소/.test(m.data.title));
rep(adm.length === 2, '21', '지원 → 취소 → 다시 지원: 확정 알림이 두 번 다 감 (' + x.s.filter((m) => /^adm/.test(m.token)).map((m) => m.data.title).join(' , ') + ')');
// 보낸 결과: 관리자 폰 것은 빼고 돌려줌 (기사 알림 기록에 안 섞임)
const rest = J("admPushResult_([{ token: '" + tk(6) + "', code: 200, text: '{}' }, { token: 'drv_tok', driverId: 'D1', code: 200, text: '{}' }])");
const plogN = J("readAll_(SH.PLOG).length");
ev("pmPushResult_([{ token: '" + tk(6) + "', code: 200, text: '{}' }]); 1");
rep(rest.length === 1 && rest[0].token === 'drv_tok' && J("readAll_(SH.PLOG).length") === plogN && !!J("admPushRead_().d[0].ok"), '22', '보낸 결과에서 관리자 폰은 따로 정리 · 기사 알림 기록에는 안 들어감 (남은 ' + rest.length + '건)');

// ── (S765-3) 2차 검토 반영 ──
const nLive = J("(function () { var o = admPushRead_(), n = o.d.length; adminInfo_ = function () { throw new Error('잠깐 오류'); }; return [n, admPushLive_(o).length]; })()");
rep(nLive[0] >= 1 && nLive[0] === nLive[1], '23', '관리자 정보를 읽다 오류가 나면 폰 등록을 지우지 않음 (' + nLive.join(' → ') + ')');
x = sent(() => ev("admPushPm_([{ kind: 'apply', jobId: '" + c3.id + "', w: 'z1', title: '지원', text: '기사B 기사님 지원 · 단가 1,200원' }, { kind: 'apply', jobId: '" + c3.id + "', w: 'z2', title: '지원', text: '기사B 기사님이 212A 2회전에 지원' }]); 1"));
adm = x.s.filter((m) => /^adm/.test(m.token));
rep(adm.length === 2 && !/원/.test(adm[0].data.body) && /2회전/.test(adm[1].data.body), '24', '품앗이 문구에 금액이 섞여 오면 관리자 알림에는 싣지 않음 · ' + adm.map((m) => m.data.body).join(' / '));

const bad = R.filter((r) => !r[0]);
console.log(bad.length ? '\n문제 ' + bad.length + '건' : '\n모두 정상 (' + R.length + ')');
process.exit(bad.length ? 1 : 0);
