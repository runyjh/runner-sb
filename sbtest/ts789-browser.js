// (S789) 스케줄 날짜 머리 주차 = 쿠팡 주차 (WK50 = 12/6 일 ~ 12/12 토 · 수행률 파일과 같은 번호). 예전: 그 달의 N주차 (1 · 2 · 3주차)
//  SEED=./seed-big.js 로 _uisrv.js 를 띄우고 실행
const { chromium } = require('playwright');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + m); };
// 기대값: 노선 수행률(route_perf) 실제 기록 — 2026-W40 = 9/27~10/3 · W50 = 12/6~12/12 · 해 넘김은 ISO 주차(목요일 기준)를 하루 당긴 일~토
const expectWk = (ds) => { const p = ds.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + 1)), day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - day); return Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7); };
[['2026-09-27', 40], ['2026-10-03', 40], ['2026-12-06', 50], ['2026-12-12', 50], ['2026-12-13', 51], ['2026-12-27', 53], ['2027-01-02', 53], ['2027-01-03', 1], ['2025-12-27', 52], ['2025-12-28', 1]]
  .forEach(([d, w]) => ok(expectWk(d) === w, d + ' → ' + w + '주차 (쿠팡 기록과 같음)'));
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 2000, height: 1000 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss().catch(() => {}));
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click());
  await p.waitForSelector('#sGrid td.c', { timeout: 30000 }); await p.waitForTimeout(6000);
  const read = () => p.evaluate(() => [...document.querySelectorAll('#sGrid thead th.dc')].map((th) => {
    const sm = th.querySelector('small'), r = sm.getBoundingClientRect(), t = th.getBoundingClientRect();
    return { d: th.dataset.date || '', b: th.querySelector('b').textContent, s: sm.textContent, fit: r.left >= t.left - 1 && r.right <= t.right + 1 };
  }));
  // 머리 '12/6 (일)' → 날짜 (해는 오늘 기준 가까운 쪽)
  const now = new Date(), Y = now.getFullYear(), M = now.getMonth() + 1;
  const toDs = (b) => { const m = /^(\d+)\/(\d+)/.exec(b); const mo = +m[1], y = M >= 11 && mo <= 2 ? Y + 1 : M <= 2 && mo >= 11 ? Y - 1 : Y; return y + '-' + String(mo).padStart(2, '0') + '-' + String(+m[2]).padStart(2, '0'); };
  for (const step of ['처음', '다음', '이전']) {
    if (step === '다음') { await p.evaluate(() => document.querySelector('#sNext').click()); await p.waitForTimeout(5000); }
    if (step === '이전') { await p.evaluate(() => document.querySelector('#sPrev').click()); await p.waitForTimeout(5000); }
    const H = await read(), D = H.map((h) => toDs(h.b));
    ok(H.length === D.length && H.length > 0, step + ': 날짜 머리 ' + H.length + '칸');
    ok(H.every((h, i) => h.s === expectWk(D[i]) + '주차'), step + ': 주차 = 쿠팡 주차 (' + [...new Set(H.map((h) => h.s))].join(' · ') + ')');
    ok(H.every((h, i) => { const sun = new Date(D[i] + 'T00:00:00').getDay() === 0; return i === 0 || sun === (H[i].s !== H[i - 1].s); }), step + ': 주차는 일요일에만 바뀜');
    ok(H.every((h) => h.fit), step + ': 주차 글자가 머리 칸 안');
  }
  // 지난 미입차 (주차별) 단추도 같은 번호
  await p.evaluate(() => { const b = document.querySelector('[data-chkmt="past"]') || document.querySelector('[data-chk="mi"]'); if (b) b.click(); }); await p.waitForTimeout(800);
  await p.evaluate(() => { const t = document.querySelector('[data-mitab="past"]'); if (t && !t.classList.contains('on')) t.click(); }); await p.waitForTimeout(800);
  const mi = await p.evaluate(() => [...document.querySelectorAll('[data-miwk]')].filter((x) => x.dataset.miwk !== 'all').map((x) => ({ k: x.dataset.miwk, t: x.textContent })));
  if (mi.length) ok(mi.every((x) => x.t.startsWith(expectWk(x.k) + '주차')), '지난 미입차 주차 단추 = 쿠팡 주차 (' + mi.map((x) => x.t.split(' ')[0]).join(' · ') + ')');
  else console.log('(지난 미입차 단추는 창을 열어야 보임 — 건너뜀)');
  ok(!errs.length, '페이지 오류 없음 ' + errs.join(' | '));
  console.log(n - bad + '/' + n + ' OK');
  await b.close(); process.exit(bad ? 1 : 0);
})();
