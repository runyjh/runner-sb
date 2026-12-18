// S806 화면: 어드민 업로드 테이블 — 올린 뒤 바뀌어 쿠팡 어드민을 고쳐야 하는 주 · 줄을 주황 반짝이로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄우고 실행 (업로드 표 · 바뀐 줄 답은 이 시험이 가짜로 넣음)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const W0 = '2026-12-20', dates = []; for (let i = 0; i < 28; i++) { const d = new Date(Date.UTC(2026, 11, 20 + i)); dates.push(d.toISOString().slice(0, 10)); }
const row = (d, camp, id, rt, nm) => [d, '654-37-01141', camp, 'WAVE1', id, '출근', 'D1,D2', rt, '', '', nm];
const weeks = [[row(dates[0], '강서1', 'corpsehost', '527B', '유정훈'), row(dates[0], '인천7 캠프', 'JoonKun31', '919C', '김준근'), row(dates[1], '군포1', 'hok6606', '212C', '이현모')],
  [row(dates[7], '강서1', 'corpsehost', '527B', '유정훈')], [row(dates[14], '강서1', 'corpsehost', '527B', '유정훈')], []];
const table = { ok: true, target: W0, dates, weeks, keys: weeks.map((w) => w.map(() => false)), missing: [], dups: [], over7: [], roster: [] };
const dif = (k, week, date, late, work, name) => ({ k, drv: '', week, date, camp: k.split('|')[1], id: k.split('|')[2], name, was: '출근 · 527B', now: work ? '출근 · 919C' : '휴무', work, rots: 'D1', routes: '919C', late, why: '' });
let diff = { ok: true, has: true, pdd: '2026-12-20', today: '2026-12-18', cp: [], cpRetry: 0, expNow: '',
  diffs: [dif('2026-12-20|인천7|joonkun31', W0, dates[0], false, true, '김준근'), dif('2026-12-21|강서1|leftguy', W0, dates[1], false, false, '빠진기사'), dif('2026-12-27|강서1|corpsehost', dates[7], dates[7], true, true, '유정훈'), dif('2027-01-04|강서1|offguy', dates[14], dates[15], false, false, '쉬는기사')],
  weeks: [{ week: W0, target: W0, to: dates[6], at: '2026-12-18 10:28', by: '유정훈', how: '엑셀', n: 3, changed: 2 }, { week: dates[7], target: dates[7], to: dates[13], at: '2026-12-18 10:28', by: '유정훈', how: '엑셀', n: 1, changed: 1 }, { week: dates[14], target: dates[14], to: dates[20], at: '2026-12-18 10:28', by: '유정훈', how: '엑셀', n: 1, changed: 1 }],
  log: [] };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: +process.env.DSF || 1 });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.route('**/functions/v1/api', async (route) => {
    const d = route.request().postData() || '';
    if (/"fn":"adm_schUploadTable"/.test(d)) return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ out: table }) });
    if (/"fn":"adm_schUpDiff"/.test(d)) return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ out: diff }) });
    return route.continue();
  });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click()); await p.waitForTimeout(4000);
  await p.$eval('#sUpload', (x) => x.click());
  await p.waitForSelector('#upTabs [data-up="w1"]', { timeout: 30000 }); await p.waitForTimeout(1500);
  const tabs = await p.$$eval('#upTabs button', (L) => L.map((x) => ({ up: x.dataset.up, t: x.textContent, need: x.classList.contains('up-need'), anim: getComputedStyle(x).animationName })));
  const T = (k) => tabs.find((x) => x.up === k) || {};
  console.log('  ' + tabs.map((x) => x.up + (x.need ? '✨' : '') + ':' + x.t).join(' | '));
  ok(T('w1').need && T('w1').anim === 'upNeed' && /✨ 바뀜 2/.test(T('w1').t), '1 1주 탭 = 반짝이 + 「✨ 바뀜 2」 (마감 전 바뀐 줄 2개)');
  ok(!T('w2').need && /✓올림 · 바뀜 1/.test(T('w2').t), '2 마감 지난 줄만 있는 2주 = 반짝이 없음 · 예전 글자');
  ok(T('w3').need && /✨ 바뀜 1/.test(T('w3').t), '3 휴무로만 바뀐 3주도 반짝 「바뀜 1」');
  ok(T('chg').need, '4 「올린 뒤 바뀜」 탭도 반짝이');
  const rows = await p.$$eval('#upWrap table.up tbody tr', (L) => L.map((x) => x.className));
  ok(rows.length === 3 && !/upchg/.test(rows[0]) && /upchg/.test(rows[1]) && !/upchg/.test(rows[2]), '5 바뀐 줄만 주황 반짝 (캠프 「인천7 캠프」 · 아이디 대문자도 맞춤) ' + rows.join(','));
  const ra = await p.$eval('#upWrap tr.upchg td', (x) => getComputedStyle(x).animationName).catch(() => '');
  ok(ra === 'upChg', '5b 바뀐 줄 칸에 반짝 애니메이션이 실제로 걸림 (' + ra + ')');
  const band = await p.$eval('#upWrap .up-need-band', (x) => x.textContent).catch(() => '');
  ok(/2줄/.test(band) && /휴무로 바뀐 줄 1개/.test(band) && /빠진기사/.test(band), '6 표 위 주황 띠 (휴무로 바뀐 줄 이름 포함) ' + band.slice(0, 120));
  if (process.env.SHOT) await (await p.$('#upModal .m-box')).screenshot({ path: process.env.SHOT + '_1주.png' });
  await p.click('#upWrap .up-need-band [data-up="chg"]'); await p.waitForTimeout(500);
  ok(await p.$eval('#upTabs button.on', (x) => x.dataset.up) === 'chg', '7 띠 [반영할 줄 보기] → 올린 뒤 바뀜 탭');
  await p.click('#upTabs [data-up="w2"]'); await p.waitForTimeout(300);
  ok(!(await p.$('#upWrap .up-need-band')) && !(await p.$('#upWrap tr.upchg')), '8 2주(마감 지난 줄만) = 띠 · 반짝 줄 없음');
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.click('#upTabs [data-up="w1"]'); await p.waitForTimeout(300);
  ok(await p.$eval('#upTabs [data-up="w1"]', (x) => getComputedStyle(x).animationName) === 'none', '9 움직임 줄이기 설정이면 반짝임 멈춤 (색은 그대로)');
  await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.click('#upTabs [data-up="w3"]'); await p.waitForTimeout(300);
  const b3 = await p.$eval('#upWrap .up-need-band', (x) => x.textContent).catch(() => '');
  ok(/휴무로 바뀐 줄 1개/.test(b3) && !/반짝이는 줄/.test(b3) && !(await p.$('#upWrap tr.upchg')), '9b 휴무로만 바뀐 주 = 띠는 있고 「반짝이는 줄」 안내는 없음 ' + b3.slice(0, 80));
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.click('#upTabs [data-up="w1"]'); await p.waitForTimeout(300);
  ok(await p.$eval('#upWrap tr.upchg td', (x) => getComputedStyle(x).animationName) === 'none', '9c 움직임 줄이기면 줄 반짝임도 멈춤');
  // (S815) 「반영했어요」 뒤: 바뀐 줄(diffs)은 없어졌지만 마지막으로 내보낸 뒤 바뀐 줄(hl)은 남음 → 강조 그대로 · 반영할 줄 단추는 없음
  diff = Object.assign({}, diff, { diffs: diff.diffs.filter((x) => x.late), hl: diff.diffs.map((x) => ({ k: x.k, week: x.week, date: x.date, id: x.id, name: x.name, work: x.work, late: x.late })) });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.click('#upModal .m-box button:has-text("닫기")').catch(() => {}); await p.waitForTimeout(500);
  await p.$eval('#sUpload', (x) => x.click()); await p.waitForTimeout(2500);
  await p.click('#upTabs [data-up="w1"]'); await p.waitForTimeout(400);
  const w1b = await p.$eval('#upTabs [data-up="w1"]', (x) => ({ need: x.classList.contains('up-need'), t: x.textContent }));
  const bd2 = await p.$eval('#upWrap .up-need-band', (x) => x.textContent).catch(() => '');
  ok(w1b.need && /바뀜 2/.test(w1b.t) && (await p.$$('#upWrap tr.upchg')).length === 1 && /어드민 반영함/.test(bd2) && !(await p.$('#upWrap .up-need-band [data-up]')), '11 반영했어요 뒤에도 주 탭 · 줄 강조 남음 · 띠 「어드민 반영함」 · 반영할 줄 단추 없음 ' + bd2.slice(0, 90));
  ok(!(await p.$('#upTabs [data-up="chg"].up-need')), '12 「올린 뒤 바뀜」 탭은 반영할 줄이 없으니 반짝 안 함');
  diff = Object.assign({}, diff, { hl: [] });
  await p.click('#upModal .m-box button:has-text("닫기")').catch(() => {}); await p.waitForTimeout(500);
  await p.$eval('#sUpload', (x) => x.click()); await p.waitForTimeout(2500);
  ok(!(await p.$('#upTabs [data-up="w1"].up-need')) && !(await p.$('#upWrap tr.upchg')), '13 다시 복사 · 엑셀로 내보내면(hl 빔) 강조 없어짐');
  diff = Object.assign({}, diff, { hl: [], diffs: [dif('2026-12-20|인천7|joonkun31', W0, dates[0], false, true, '김준근')] });
  await p.click('#upModal .m-box button:has-text("닫기")').catch(() => {}); await p.waitForTimeout(500);
  await p.$eval('#sUpload', (x) => x.click()); await p.waitForTimeout(2500); await p.click('#upTabs [data-up="w1"]'); await p.waitForTimeout(300);
  const bd4 = await p.$eval('#upWrap .up-need-band', (x) => x.textContent).catch(() => '');
  ok(!!(await p.$('#upTabs [data-up="w1"].up-need')) && (await p.$$('#upWrap tr.upchg')).length === 1 && /아직 쿠팡 어드민 반영 전/.test(bd4), '14 내보낸 표로 되돌려 hl 이 비어도 반영할 줄(diffs)은 강조 · 「반영 전」 ' + bd4.slice(0, 60));
  ok(!errs.length, '10 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
