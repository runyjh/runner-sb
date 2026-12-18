// S814 기사 정보관리: 재직 그대로 + 퇴사 요청일 → 예정일 자동(+2달) · 명단 배지 · 「퇴사예정」 탭 · 즉시 퇴사 단추 · 스케줄 예정일 다음 날부터 빗금 (ts1 seed)
//  SHOT=<폴더> 를 주면 화면 사진을 남김
const { chromium } = require('playwright');
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: process.env.SHOT ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  const d0 = await evq("var d = readAll_(SH.DRIVERS).filter(function (x) { return x.id && x.name && x.status === ST.ACTIVE && str_(x.workStatus) !== '퇴사' && x.schCampId; })[0]; JSON.stringify({ id: d.id, name: d.name })");
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const nav = (v) => p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); }, v);
  await nav('drivers'); await p.waitForTimeout(2500);
  await p.click('#rows tr[data-id="' + d0.id + '"] td:nth-child(4)'); await p.waitForTimeout(2000);
  const box = () => p.evaluate(() => { const pl = document.querySelector('#wsPlan'); return pl ? { shown: pl.style.display !== 'none', req: pl.querySelector('[data-k="leaveReq"]').value, plan: pl.querySelector('[data-k="leavePlan"]').value, now: !!pl.querySelector('[data-leavenow]'), txt: pl.innerText } : null; });
  let s = await box();
  ok(s && s.shown && !s.req && !s.plan && !s.now, '1 재직 기사: 퇴사 요청일 · 퇴사예정일 칸이 보임 (비어 있음)');
  await p.fill('#wsPlan [data-k="leaveReq"]', '2026-12-31'); await p.waitForTimeout(300);
  s = await box();
  ok(s.plan === '2027-02-28', '2 요청일 12/31 → 예정일 2/28 (말일 맞춤) 자동 ' + s.plan);
  await p.fill('#wsPlan [data-k="leavePlan"]', '2027-03-05'); await p.fill('#wsPlan [data-k="leaveReq"]', '2027-01-02'); await p.waitForTimeout(300);
  ok((await box()).plan === '2027-03-05', '3 예정일을 직접 고쳤으면 요청일을 바꿔도 그대로');
  // 예정일을 이틀 뒤로 두고 저장 → 스케줄에서 확인
  const t0 = await evq("JSON.stringify({ t: todayText_(), p: ymd_(addDays_(parseYmd_(todayText_()), 2)), r: ymd_(addDays_(parseYmd_(todayText_()), -59)) })");
  await p.fill('#wsPlan [data-k="leaveReq"]', t0.r); await p.fill('#wsPlan [data-k="leavePlan"]', t0.p); await p.waitForTimeout(300);
  await p.click('#dSave'); await p.waitForTimeout(3000);
  const sv = await evq("var o = driverById_('" + d0.id + "'); JSON.stringify({ ws: str_(o.workStatus), req: o.leaveReq, plan: o.leavePlan })");
  ok(sv.ws === '' && sv.req === t0.r && sv.plan === t0.p, '4 저장: 재직 그대로 · 요청일 · 예정일 ' + JSON.stringify(sv));
  s = await box();
  ok(s.now, '5 예정일이 있으면 「즉시 퇴사」 단추');
  const row = await p.evaluate((id) => { const tr = document.querySelector('#rows tr[data-id="' + id + '"]'); return tr ? tr.innerText : ''; }, d0.id);
  ok(/퇴사예정 \d+\/\d+ · D-2/.test(row) && /재직/.test(row), '6 명단: 재직 + 「퇴사예정 M/D · D-2」 배지 ' + row.replace(/\s+/g, ' ').slice(0, 160));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/S814_1_명단.png' });
  const tab = await p.evaluate(() => { const b = [...document.querySelectorAll('#wtabs .tab')].find((x) => /퇴사예정/.test(x.innerText)); if (!b) return null; b.click(); return b.innerText; });
  await p.waitForTimeout(800);
  const vis = await p.evaluate(() => [...document.querySelectorAll('#rows tr[data-id]')].length);
  ok(tab && /1/.test(tab) && vis === 1, '7 「퇴사예정」 탭 = 1명만 ' + tab + ' / ' + vis);
  // 즉시 퇴사 단추 → 근무상태 퇴사 · 퇴사일 칸 보임
  await p.click('#wsPlan [data-leavenow]'); await p.waitForTimeout(500);
  const ln = await p.evaluate(() => ({ on: (document.querySelector('[data-ws].on') || {}).innerText, lv: document.querySelector('#wsLeave').style.display !== 'none', plan: document.querySelector('#wsPlan').style.display === 'none', ld: document.querySelector('[data-k="leaveDate"]').value }));
  ok(ln.on === '퇴사' && ln.lv && ln.plan && !!ln.ld, '8 즉시 퇴사: 퇴사 선택 · 퇴사일 칸 보이고 예정 칸 숨김 ' + JSON.stringify(ln));
  await p.click('#dReset').catch(() => {}); await p.waitForTimeout(500);
  // 스케줄: 예정일 다음 날 칸은 빗금(rcoff), 예정일 당일은 아님
  await nav('sched'); await p.waitForTimeout(4000);
  const sc = await p.evaluate(([nm, pd]) => {
    const heads = [...document.querySelectorAll('#sGrid thead th')]; const rows = [...document.querySelectorAll('#sGrid tbody tr')];
    const tr = rows.find((r) => r.innerText.indexOf(nm) >= 0); if (!tr) return { none: true };
    const cells = [...tr.querySelectorAll('td.c')];
    return { n: cells.length, off: cells.filter((c) => c.classList.contains('rcoff')).length, titles: cells.filter((c) => c.classList.contains('rcoff')).map((c) => c.title).slice(0, 1) };
  }, [d0.name, t0.p]);
  ok(sc && !sc.none && sc.off > 0 && sc.off < sc.n && /퇴사예정일 이후/.test(sc.titles[0] || ''), '9 스케줄: 예정일 다음 날부터 빗금 ' + JSON.stringify(sc));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/S814_2_스케줄.png' });
  ok(!errs.length, '10 화면 오류 없음 ' + errs.join(' | '));
  await evq("adm_updateDriver = adm_updateDriver; var o = driverById_('" + d0.id + "'); writeFields_(SH.DRIVERS, o._row, { leaveReq: '', leavePlan: '' }); forgetDriver_(o); JSON.stringify('ok')");
  await b.close();
})();
