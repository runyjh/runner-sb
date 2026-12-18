// S814 퇴사예정일: 재직 그대로 + 퇴사 요청일 → 예정일 = +2달 · 예정일 다음 날부터 스케줄·품앗이에서 미리 빠짐 · 새벽에 자동 퇴사 · 철회
//  준비: SB_OUT=<out> node sbtest/_uisrv.js 를 띄운 뒤 실행
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var tk = 't';
  out.plan = [leavePlanOf_('2026-12-18'), leavePlanOf_('2026-12-31'), leavePlanOf_('2027-01-31'), leavePlanOf_('2026-11-30'), leavePlanOf_('')];
  var drv = readAll_(SH.DRIVERS).filter(function (o) { return o.id && o.status === ST.ACTIVE && str_(o.workStatus) !== '퇴사' && o.schCampId; });
  var d = drv[0], id = d.id;
  var today = todayText_(), t0 = parseYmd_(today);
  var req = ymd_(addDays_(t0, -61)), past = ymd_(addDays_(t0, -1)), fut = ymd_(addDays_(t0, 20));
  // 1) 요청일만 넣으면 예정일 자동 · 근무상태 그대로
  var r1 = adm_updateDriver(tk, id, { leaveReq: '2026-12-18' }, null);
  var o1 = driverById_(id);
  out.s1 = { ok: r1.ok, ws: str_(o1.workStatus), req: o1.leaveReq, plan: o1.leavePlan, ld: str_(o1.leaveDate), list: r1.driver && r1.driver.leavePlan };
  // 2) schLeaveFrom_ = 예정일 다음 날 · 품앗이 막힘 판정
  out.s2 = { from: schLeaveFrom_(o1), pmBefore: pmLeaveBlock_(o1, '2027-02-18'), pmAfter: pmLeaveBlock_(o1, '2027-02-19'), app: appLeftNow_(id) };
  // 3) 예정일 직접 고치기 (앞날)
  adm_updateDriver(tk, id, { leavePlan: fut }, null);
  var o3 = driverById_(id); out.s3 = { plan: o3.leavePlan, req: o3.leaveReq, sd: schDriver_(o3).leaveDate, sdPlan: schDriver_(o3).leavePlan };
  // 4) 예정일이 요청일보다 앞이면 막음
  var r4 = adm_updateDriver(tk, id, { leaveReq: fut, leavePlan: past }, null); out.s4 = r4;
  // 5) 철회: 요청일 지우면 예정일도 지워짐
  adm_updateDriver(tk, id, { leaveReq: '', leavePlan: '' }, null); // (S814-2) 직접 고친 예정일은 둘 다 비워야 철회
  adm_updateDriver(tk, id, { leaveReq: '2026-12-18' }, null); adm_updateDriver(tk, id, { leaveReq: '' }, null); // 자동 예정일은 요청일만 지워도 지워짐
  var o5 = driverById_(id); out.s5 = { req: str_(o5.leaveReq), plan: str_(o5.leavePlan), from: schLeaveFrom_(o5) };
  // 6) 새벽 자동 퇴사: 예정일이 어제
  adm_updateDriver(tk, id, { leaveReq: req, leavePlan: past }, null);
  var n6 = leavePlanFlip_(), o6 = driverById_(id);
  out.s6 = { names: n6, ws: o6.workStatus, ld: o6.leaveDate, plan: str_(o6.leavePlan), req: o6.leaveReq, from: schLeaveFrom_(o6), again: leavePlanFlip_() };
  var lg = readAll_(SH.ALOG).slice(-3).map(function (r) { return Object.keys(r).map(function (k) { return r[k]; }).join('|'); }).join(' / '); out.s6.log = lg.indexOf('퇴사예정일 자동 퇴사') >= 0 || lg.indexOf('자동') >= 0;
  // 7) 오늘이 예정일이면 아직 안 바뀜
  adm_updateDriver(tk, id, { workStatus: '재직', leaveDate: '' }, null);
  adm_updateDriver(tk, id, { leaveReq: req, leavePlan: today }, null);
  leavePlanFlip_(); out.s7 = str_(driverById_(id).workStatus);
  // 8) 즉시 퇴사(근무상태 퇴사, 퇴사일 안 보냄) → 퇴사일 = 예정일 · 예정일 지움
  adm_updateDriver(tk, id, { workStatus: '퇴사' }, null);
  var o8 = driverById_(id); out.s8 = { ws: o8.workStatus, ld: o8.leaveDate, plan: str_(o8.leavePlan) };
  // 9) 즉시 퇴사 + 퇴사일 직접 → 그 퇴사일
  adm_updateDriver(tk, id, { workStatus: '재직', leaveDate: '' }, null);
  adm_updateDriver(tk, id, { leaveReq: req, leavePlan: fut }, null);
  adm_updateDriver(tk, id, { workStatus: '퇴사', leaveDate: past }, null);
  var o9 = driverById_(id); out.s9 = { ws: o9.workStatus, ld: o9.leaveDate, plan: str_(o9.leavePlan) };
  // 10) 퇴사인 기사에 예정일을 넣어도 남지 않음
  adm_updateDriver(tk, id, { leavePlan: fut }, null); out.s10 = str_(driverById_(id).leavePlan);
  adm_updateDriver(tk, id, { workStatus: '재직', leaveDate: '', leaveReq: '' }, null);
  out.end = { ws: str_(driverById_(id).workStatus), plan: str_(driverById_(id).leavePlan) };
  // 12) (S814-2) 직접 고친 예정일은 요청일만 고쳐도 그대로 · 예정일만 요청일보다 앞으로 고치면 막음 · 퇴사 번복하면 요청일·예정일 지움
  adm_updateDriver(tk, id, { leaveReq: '2026-12-18' }, null);
  adm_updateDriver(tk, id, { leavePlan: '2027-03-10' }, null);
  adm_updateDriver(tk, id, { leaveReq: '2026-12-19' }, null);
  out.s12a = driverById_(id).leavePlan;
  out.s12b = adm_updateDriver(tk, id, { leavePlan: '2026-12-01' }, null);
  adm_updateDriver(tk, id, { workStatus: '퇴사', leaveDate: past }, null);
  adm_updateDriver(tk, id, { workStatus: '재직' }, null);
  var o12 = driverById_(id); out.s12c = { req: str_(o12.leaveReq), plan: str_(o12.leavePlan), from: schLeaveFrom_(o12) };
  // 11) 홈: 퇴사 예정 목록 · 인원
  adm_updateDriver(tk, id, { leaveReq: today, leavePlan: ymd_(addDays_(t0, 3)) }, null);
  var hm = homeMain_(); out.s11 = { n: hm.tiles.leavePlan, soon: (hm.soon || []).some(function (x) { return x.label === '퇴사 예정 · ' + d.name; }) };
  adm_updateDriver(tk, id, { leaveReq: '' }, null);
} catch (e) { out.err = String(e && e.stack || e); }
requireAdmin_ = oa;
JSON.stringify(out);`);
  console.log(JSON.stringify(a).slice(0, 2500));
  ok(!a.err, '오류 없음 ' + (a.err || ''));
  ok(JSON.stringify(a.plan) === JSON.stringify(['2027-02-18', '2027-02-28', '2027-03-31', '2027-01-30', '']), '+2달 계산 (말일 맞춤) ' + JSON.stringify(a.plan));
  ok(a.s1 && a.s1.ok && a.s1.ws === '' && a.s1.req === '2026-12-18' && a.s1.plan === '2027-02-18' && a.s1.ld === '' && a.s1.list === '2027-02-18', '요청일만 → 예정일 자동 · 재직 그대로 · 퇴사일 비움');
  ok(a.s2 && a.s2.from === '2027-02-19' && !a.s2.pmBefore && a.s2.pmAfter && !a.s2.app, '예정일 다음 날부터 빠짐 · 품앗이 막힘 · 앱은 그대로');
  ok(a.s3 && a.s3.req === '2026-12-18' && a.s3.plan === a.s3.sdPlan && a.s3.sd > a.s3.plan, '예정일 직접 고침 · 스케줄용 요약에 반영');
  ok(a.s4 && a.s4.ok === false && /퇴사예정일/.test(a.s4.msg), '예정일이 요청일보다 앞이면 막음');
  ok(a.s5 && a.s5.req === '' && a.s5.plan === '' && a.s5.from === '', '철회: 요청일 지우면 예정일도 지움');
  ok(a.s6 && a.s6.names.length === 1 && a.s6.ws === '퇴사' && a.s6.ld && a.s6.plan === '' && a.s6.req && a.s6.again.length === 0, '새벽: 예정일 지난 기사 → 퇴사 · 퇴사일 = 예정일 · 두 번째는 할 일 없음 ' + JSON.stringify(a.s6));
  ok(a.s7 === '', '예정일 당일에는 아직 재직');
  ok(a.s8 && a.s8.ws === '퇴사' && a.s8.ld && a.s8.plan === '', '즉시 퇴사 → 퇴사일 = 예정일 · 예정일 지움');
  ok(a.s9 && a.s9.ws === '퇴사' && a.s9.plan === '' && a.s9.ld < a.s3.plan, '즉시 퇴사 + 퇴사일 직접 → 그 날짜');
  ok(a.s10 === '', '퇴사인 기사에는 예정일이 남지 않음');
  ok(a.end && a.end.ws === '' && a.end.plan === '', '재직으로 되돌림');
  ok(a.s12a === '2027-03-10', '직접 고친 예정일은 요청일만 고쳐도 그대로 ' + a.s12a);
  ok(a.s12b && a.s12b.ok === false && /퇴사예정일/.test(a.s12b.msg), '예정일만 요청일보다 앞으로 고치면 막음');
  ok(a.s12c && a.s12c.req === '' && a.s12c.plan === '' && a.s12c.from === '', '퇴사 번복(재직) → 요청일 · 예정일 지움 ' + JSON.stringify(a.s12c));
  ok(a.s11 && a.s11.n >= 1 && a.s11.soon, '홈: 퇴사예정 인원 · 다가오는 일정 ' + JSON.stringify(a.s11));
})();
