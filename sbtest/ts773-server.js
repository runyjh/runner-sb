// S773 스케줄 변경 알림 설정 (올인원 설정 › 기사앱): 앱에 띄우는 날짜 · 바로 휴대폰 알림 · 고친 뒤 기다림 · 저녁 다시 알림 시각
//  준비: SB_OUT=<out> node sbtest/_uisrv.js 를 띄운 뒤 실행 (서버를 새로 띄워서)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
const j = JSON.stringify;
(async () => {
  const r = await ev(`var out = {}, alerts = [], pushes = [];
try {
  var AD = readAll_(SH.ADMINS).filter(function (x) { return x.id && x.status === AST.ACTIVE; });
  var ME = { name: '시험관리', id: String(AD[0].id), loginId: 'adm1' };
  requireAdmin_ = function () { return ME; };
  pmAlertAdd_ = function (L) { alerts = alerts.concat(L); }; pmPushSend_ = function (L) { pushes = pushes.concat(L); return L.length; };
  seenSchReset_(); // 한 번 비우기(S64)를 먼저 끝내 둠 — 안 그러면 확인 기록 화면을 처음 열 때 시험 줄이 지워짐
  var set = function (v) { appSetPut_('schAlert', JSON.stringify(v)); _schAl = null; };
  // 1 기본값 = 예전 규칙
  out.def = schAlertCfg_(true);
  // 2 이번 주 규칙 그대로 (목 12/17 → 토 12/19 까지 · 토 12/19 → 일 12/20 까지)
  out.week = [seenWeekOk_('2026-12-19', '2026-12-17'), seenWeekOk_('2026-12-20', '2026-12-17'), seenWeekOk_('2026-12-20', '2026-12-19'), seenWeekOk_('2026-12-21', '2026-12-19')];
  out.weekFrom = [seenFrom_('2026-12-22'), seenFrom_('2026-12-27'), seenFrom_('2026-12-26')];
  // 3 앞으로 7일 · 14일 (오늘 포함)
  set({ win: '7', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' });
  out.w7 = [seenWeekOk_('2026-12-23', '2026-12-17'), seenWeekOk_('2026-12-24', '2026-12-17'), seenFrom_('2026-12-24')];
  set({ win: '14', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' });
  out.w14 = [seenWeekOk_('2026-12-30', '2026-12-17'), seenWeekOk_('2026-12-31', '2026-12-17'), seenFrom_('2026-12-31')];
  // 4 검증
  var bad = function (v) { try { schAlertCheck_(v); return 'pass'; } catch (e) { return 'fail'; } };
  var G = { win: 'week', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' }, M = function (p) { return Object.assign({}, G, p); };
  out.chk = [bad(G), bad(M({ rmHm: '06:55' })), bad(M({ rmHm: '21:05' })), bad(M({ rmHm: '18:03' })), bad(M({ win: '30' })), bad(M({ push: '3' })), bad(M({ quiet: 15 })), bad(M({ rmOn: 'yes' })), bad(null), bad(M({ rmHm: '21:00' })), bad(M({ rmHm: '07:00' }))];
  // 5 이상한 값이 저장돼 있으면 기본값
  appSetPut_('schAlert', JSON.stringify({ win: 'x', push: 9, quiet: 'a', rmOn: 'y', rmHm: '25:00' })); out.junk = schAlertCfg_(true);
  appSetPut_('schAlert', '깨진 글자'); out.junk2 = schAlertCfg_(true);
  // 6 기다림 · 바로 알림 날짜는 바로 띄움
  var today = todayText_(), tom = schAddDays_(today, 1), d2 = schAddDays_(today, 2), d3 = schAddDays_(today, 3), ago = function (m) { return Utilities.formatDate(new Date(Date.now() - m * 60000), CFG.TZ, 'yyyy-MM-dd HH:mm:ss'); };
  set({ win: '14', push: '1', quiet: 5, rmOn: true, rmHm: '18:05' });
  out.due = [seenChangeDue_({ key: d3, at: ago(6) }, tom, Date.now()), seenChangeDue_({ key: d3, at: ago(4) }, tom, Date.now()), seenChangeDue_({ key: d2, at: ago(1) }, tom, Date.now()), seenChangeDue_({ key: tom, at: ago(0) }, tom, Date.now())];
  set({ win: '14', push: '2', quiet: 30, rmOn: true, rmHm: '18:05' });
  out.due2 = [seenChangeDue_({ key: d2, at: ago(1) }, tom, Date.now()), seenChangeDue_({ key: d3, at: ago(20) }, tom, Date.now()), seenChangeDue_({ key: d3, at: ago(31) }, tom, Date.now())];
  out.plast = [schPushLast_(today)];
  set({ win: 'week', push: 'off', quiet: 10, rmOn: true, rmHm: '18:05' }); out.plast.push(schPushLast_(today));
  set({ win: 'week', push: '0', quiet: 10, rmOn: true, rmHm: '18:05' }); out.plast.push(schPushLast_(today));
  // 7 바로 휴대폰 알림: 모레까지면 모레 칸도 보냄 · 끄기면 내일 칸도 안 보냄
  var drv = readAll_(SH.DRIVERS).filter(function (d) { return d.id && d.name; })[0];
  set({ win: '14', push: '2', quiet: 10, rmOn: true, rmHm: '18:05' });
  seenSchChanges_(ME, [{ row: drv.id, date: d2, old: '군포1 212A', value: '군포1 212B' }]);
  out.p2 = pushes.length; pushes = [];
  set({ win: '14', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' });
  seenSchChanges_(ME, [{ row: drv.id, date: d3, old: '군포1 212A', value: '군포1 213C' }]);
  out.p1 = pushes.length; pushes = [];
  set({ win: '14', push: 'off', quiet: 10, rmOn: true, rmHm: '18:05' });
  seenSchChanges_(ME, [{ row: drv.id, date: tom, old: '군포1 212A', value: '군포1 214D' }]);
  out.p0 = pushes.length; pushes = [];
  // 8 관리자 저장 · 읽기
  var s1 = adm_appCfgSet('x', { schAlert: { win: '7', push: '2', quiet: 20, rmOn: false, rmHm: '19:30' } });
  var s2; try { s2 = adm_appCfgSet('x', { schAlert: { win: '7', push: '2', quiet: 20, rmOn: false, rmHm: '23:00' } }).ok ? 'saved' : 'blocked'; } catch (e) { s2 = 'blocked'; }
  var g = adm_appCfg('x');
  out.adm = [s1.ok, j_(s1.schAlert), s2, j_(g.schAlert), typeof g.schPend, Object.keys(g.schPend).some(function (k) { return k.slice(0, 10) === d2 && g.schPend[k] >= 1; })] /* (S842) 키 = 날짜|고친 날 */;
  // 9 확인 기록 화면: 아직 안 뜨는 줄에 뜨는 날(from)
  set({ win: 'week', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' }); // (S842) 다음 주 날짜 = 아직 안 보냄(from) · 그보다 먼 날짜 = 알림 안 함(never)
  var far = schAddDays_(today, 7), far2 = schAddDays_(today, 20);
  seenSchChanges_(ME, [{ row: drv.id, date: far, old: '군포1 212A', value: '군포1 215E' }, { row: drv.id, date: far2, old: '군포1 212A', value: '군포1 215F' }]);
  var LL = adm_seenList('x').rows, L = LL.filter(function (x) { return x.k === 'sch' && x.key === far && !x.ack; })[0], L2 = LL.filter(function (x) { return x.k === 'sch' && x.key === far2 && !x.ack; })[0];
  out.list = [!!L && L.skip === 1 && !L.never, !!L && L.from === seenFrom_(far), !!L2 && L2.skip === 1 && L2.never === 1];
  // 10 저녁 다시 알림은 따로 (처음 가는 노선 작업에서 뺌 · 5분 작업에서 부름)
  out.split = [String(firstRunNotify).indexOf('seenAutoRemind_(') < 0, String(cafeAdTick).indexOf('seenRemindTick_') > 0];
  set({ win: 'week', push: '1', quiet: 10, rmOn: false, rmHm: '18:05' }); out.off = seenRemindTick_().due;
  var hm = Utilities.formatDate(new Date(), CFG.TZ, 'HH:mm'), h5 = hm.slice(0, 3) + String(Math.floor(+hm.slice(3) / 5) * 5).padStart(2, '0');
  out.inWin = h5 >= '07:00' && h5 <= '21:00';
  if (out.inWin) {
    PropertiesService.getScriptProperties().deleteProperty(SCH_AL.DAY); _props = null;
    set({ win: 'week', push: '1', quiet: 10, rmOn: true, rmHm: h5 });
    var t1 = seenRemindTick_(), t2 = seenRemindTick_();
    out.tick = [t1.due, t2.due, PropertiesService.getScriptProperties().getProperty(SCH_AL.DAY) === today];
  }
  appSetPut_('schAlert', ''); out.reset = schAlertCfg_(true).win;
} catch (e) { out.err = String(e && e.stack || e); }
function j_(x) { return JSON.stringify(x); }
JSON.stringify(out)`);
  if (r.err) { console.log('ERR', r.err); process.exitCode = 1; return; }
  ok(j(r.def) === j({ ahead: '2', win: 'week', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' }), '1 설정이 없으면 예전 규칙 (이번 주 · 내일까지 · 10분 · 18:05 켬)');
  ok(j(r.week) === j([true, false, true, false]), '2 이번 주: 목요일엔 토요일까지 · 토요일엔 내일(일)까지');
  ok(j(r.weekFrom) === j(['2026-12-20', '2026-12-26', '2026-12-20']), '3 이번 주: 뜨기 시작하는 날 = 그 주 일요일 (일요일 칸은 전날 토요일)');
  ok(j(r.w7) === j([true, false, '2026-12-18']), '4 앞으로 7일: 오늘 포함 7일 · 12/24 칸은 12/18부터');
  ok(j(r.w14) === j([true, false, '2026-12-18']), '5 앞으로 14일: 오늘 포함 14일 · 12/31 칸은 12/18부터');
  ok(j(r.chk) === j(['pass', 'fail', 'fail', 'fail', 'fail', 'fail', 'fail', 'fail', 'fail', 'pass', 'pass']), '6 검증: 시각 07:00~21:00 · 5분 단위 · 고를 수 있는 값만');
  ok(j(r.junk) === j(r.def) && j(r.junk2) === j(r.def), '7 저장된 값이 이상하면 기본값');
  ok(j(r.due) === j([true, false, false, true]), '8 기다림 5분: 6분 지난 칸은 뜸 · 4분은 아직 · 바로 알림(내일까지) 밖 모레 칸도 기다림 · 내일은 바로');
  ok(j(r.due2) === j([true, false, true]), '9 바로 알림 모레까지면 모레 칸은 바로 뜸 · 기다림 30분');
  ok(r.plast[1] === '' && r.plast[2] && r.plast[0] > r.plast[2], '10 바로 알림 마지막 날: 끄기 = 없음 · 오늘만 = 오늘');
  ok(r.p2 === 1 && r.p1 === 0 && r.p0 === 0, '11 휴대폰 알림: 모레까지면 모레 칸 보냄 · 내일까지면 3일 뒤 칸은 안 보냄 · 끄기면 내일 칸도 안 보냄');
  ok(r.adm[0] === true && r.adm[1] === j({ ahead: '2', win: '7', push: '2', quiet: 20, rmOn: false, rmHm: '19:30' }) && r.adm[2] === 'blocked' && r.adm[3] === r.adm[1] && r.adm[4] === 'object' && r.adm[5] === true, '12 관리자 저장 · 읽기 · 틀린 시각은 저장 안 됨 · 아직 확인 안 한 변경 날짜 수');
  ok(j(r.list) === j([true, true, true]), '13 확인 기록: 아직 안 뜨는 줄에 뜨기 시작하는 날(from)');
  ok(r.split[0] && r.split[1], '14 저녁 다시 알림은 처음 가는 노선(18시) 작업에서 빠지고 5분 작업에서 고른 시각에');
  ok(r.off === 0, '15 다시 알림을 끄면 안 보냄');
  if (r.inWin) ok(j(r.tick) === j([1, 0, true]), '16 고른 시각이 되면 하루 한 번만 (두 번째는 건너뜀)');
  else console.log('SKIP 16 지금은 07~21시 밖');
  ok(r.reset === 'week', '17 설정을 비우면 기본값');
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
