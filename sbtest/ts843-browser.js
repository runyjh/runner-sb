// (S843) 빈칸 자동 채우기 = 지난달 같은 요일 스케줄 기준 (대표 12-21 「전달로 확인해서 고정휴무 넣고 휴무는 비워 두고, 백업자도 한 달 패턴대로」)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄운 뒤 실행 (오늘 = 실제 날짜 · 12월 날짜만 봄 → 11월 칸을 넣어 시험)
const { chromium } = require('playwright');
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
(async () => {
  // 기사 둘: A = 고정 (기본노선 200AB, 기사 정보 고정휴무 = 금 — 지난달 자료가 있으면 안 씀) · B = 백업
  const ds = await evq("var L = readAll_(SH.DRIVERS).filter(function (x) { return x.id && x.name && x.status === ST.ACTIVE && str_(x.workStatus) !== '퇴사' && !titleOf_(x); }).slice(0, 2); var c = (readAll_(SH.DRIVERS).find(function (x) { return x.schCampId; }) || {}).schCampId || ''; " +
    "L.forEach(function (o, i) { writeFields_(SH.DRIVERS, o._row, { schCampId: c, driverType: i ? '백업' : '고정', baseRoute: i ? '백업' : '200AB', fixedOff: i ? '' : '금', leaveReq: '', leavePlan: '' }); forgetDriver_(o); }); JSON.stringify(L.map(function (o) { return { id: o.id, name: o.name }; }))");
  const A = ds[0].id, B = ds[1].id;
  const t = new Date(), today = ymd(t), Y = t.getFullYear(), Mo = t.getMonth(); // 이번 달 = 채울 달 · 지난달 = 기준
  const prevDays = []; for (let d = new Date(Y, Mo - 1, 1); d.getMonth() === ((Mo + 11) % 12); d.setDate(d.getDate() + 1)) prevDays.push(new Date(d));
  const byDow = (w) => prevDays.filter((d) => d.getDay() === w).map(ymd);
  const ch = [];
  const put = (row, dates, vals) => dates.forEach((d, i) => ch.push({ row, date: d, value: vals[i % vals.length], old: '' }));
  // A: 월 = 고정휴무 3 · 휴무 나머지 → 고정휴무 / 화 = 휴무 많고 출근 2 → 출근 / 수 = 휴무만 + 출근 1 → 빈칸 / 목 = 200AB 글자 → 출근 / 금 = 출근 (기사 정보 금 고정휴무는 무시) / 토·일 = 빈칸 → 빈칸
  put(A, byDow(1), ['고정휴무', '휴무', '고정휴무', '고정휴무', '휴무']);
  put(A, byDow(2), ['휴무', '출근', '휴무', '출근', '휴무']);
  put(A, byDow(3), ['휴무', '휴무', '출근', '휴무', '휴무']);
  put(A, byDow(4), ['200AB', '200AB [라우트,입차지 변경]']);
  put(A, byDow(5), ['200AB', '고정휴무', '201AB', '202AB']); // (S843-2) 고정 기사는 근무 글자를 모두 출근으로 셈 → 출근 3 > 고정휴무 1 (예전: 글자마다 1번씩이라 2번 넘는 값이 없어 빈칸)
  // B: 월 = 527B / 화 = 530AB (F3) (한글 메모 대괄호 뺌) / 수 = 휴무 → 빈칸 / 목 = 고정휴무 / 금 = 2:2 동률 → 최근 값 / 토 = 한 번씩만 → 빈칸
  put(B, byDow(1), ['527B']);
  put(B, byDow(2), ['530AB (F3) [라우트,입차지 변경]', '530AB (F3)']);
  put(B, byDow(3), ['휴무']);
  put(B, byDow(4), ['고정휴무']);
  const fri = byDow(5); put(B, fri, fri.map((d, i) => (i < fri.length - 2 ? (i % 2 ? '군포1 212CD' : '안양1 723ABC') : '안양1 209ABC')));
  put(B, byDow(6).slice(0, 2), ['서초1 410AB', '강서1 527B']);
  const fri2 = fri.slice(0, fri.length - 2), friLast = '안양1 209ABC';
  // 동률 확인용: 앞쪽 금요일을 723 / 212 번갈아, 마지막 둘을 209 → 209 (2번 이상 · 다른 값들과 같거나 많음 · 최근)
  const tmr = ymd(new Date(Y, Mo, t.getDate() + 1)), from = ymd(prevDays[0]), to = ymd(new Date(Y, Mo + 1, 0));
  // 지난달 · 이번 달 두 기사 칸을 모두 비우고 (seed 칸 있음) 위 값 + 내일 A 「병가」(이미 적힌 칸은 그대로인지)
  const sv = await evq("var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1', loginId: 'boss' }; }; var r; try { var R = adm_schRange('x', '" + from + "', '" + to + "'); var want = {}; " + JSON.stringify(ch.concat([{ row: A, date: tmr, value: '병가' }])) + ".forEach(function (x) { want[x.row + '|' + x.date] = x.value; }); var L = []; [" + JSON.stringify(A) + ", " + JSON.stringify(B) + "].forEach(function (row) { R.dates.forEach(function (d) { var o = (R.cells[row] || {})[d] || '', v = want[row + '|' + d] || ''; if (o !== v) L.push({ row: row, date: d, value: v, old: o }); }); }); r = adm_schSave('x', L); r.n = L.length; } finally { requireAdmin_ = oa; } JSON.stringify(r)");
  ok(sv && sv.ok && sv.saved === sv.n && !(sv.conflicts || []).length, '0 지난달 칸 넣음 ' + (sv && (sv.saved + '/' + sv.n + ' ' + (sv.msg || ''))));

  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })).newPage();
  const errs = [], dlg = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => { dlg.push(d.message()); d.accept(); });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click());
  await p.waitForSelector('#sGrid td.c', { timeout: 30000 }).catch(() => null); await p.waitForTimeout(2000);
  ok(/지난달 같은 요일/.test(await p.$eval('#sFill', (x) => x.textContent + x.title)), '1 단추 설명 = 지난달 같은 요일');
  await p.$eval('#sFill', (x) => x.click());
  await p.waitForFunction(() => true, null, { timeout: 1000 });
  for (let i = 0; i < 60 && !dlg.length; i++) await p.waitForTimeout(500);
  ok(dlg.length === 1 && /지난달 같은 요일/.test(dlg[0]) && /백업 노선/.test(dlg[0]), '2 확인 창 ' + (dlg[0] || '').split('\n').slice(0, 2).join(' / '));
  await p.waitForTimeout(6000);
  const end = new Date(Y, Mo + 1, 0), cur = await evq("var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1', loginId: 'boss' }; }; var r; try { r = adm_schRange('x', '" + today + "', '" + ymd(end) + "'); } finally { requireAdmin_ = oa; } JSON.stringify({ a: r.cells['" + A + "'] || {}, b: r.cells['" + B + "'] || {}, dates: r.dates })");
  const seen = await p.evaluate(() => [...document.querySelectorAll('#sGrid th.dc')].length);
  const expA = { 0: '', 1: '고정휴무', 2: '출근', 3: '', 4: '출근', 5: '출근', 6: '' }, expB = { 0: '', 1: '527B', 2: '530AB (F3)', 3: '', 4: '고정휴무', 5: friLast, 6: '' };
  // 화면에 보이는 날짜만 채움 → 화면 날짜 (오늘 이후 · 이번 달) 를 page 에서 읽어 비교
  const st = await p.$eval('#sDate', (x) => x.value), s0 = new Date(+st.slice(0, 4), +st.slice(5, 7) - 1, +st.slice(8, 10));
  const days = []; for (let i = 0; i < 14; i++) { const d = ymd(new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + i)); if (d >= today && d <= ymd(end)) days.push(d); }
  const bad = [];
  days.forEach((d) => { const w = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)).getDay();
    const ea = d === tmr ? '병가' : expA[w];
    if ((cur.a[d] || '') !== ea) bad.push('A ' + d + ' ' + (cur.a[d] || '-') + '≠' + (ea || '-'));
    if ((cur.b[d] || '') !== expB[w]) bad.push('B ' + d + ' ' + (cur.b[d] || '-') + '≠' + (expB[w] || '-')); });
  ok(days.length >= 1 && !bad.length, '3 칸 비교 ' + days.length + '일 (머리 ' + seen + ') ' + bad.join(' | '));
  ok(!errs.length, '4 화면 오류 없음 ' + errs.join(' / '));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/S843_채운뒤.png' });
  await b.close();
})().catch((e) => { console.log('ERR', e && e.stack || e); process.exitCode = 1; });
