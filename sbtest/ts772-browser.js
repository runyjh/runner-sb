// (S772) 휴대폰 관리자 아래 탭 순서 = 오늘 · 스케줄 · 기사 · 더보기, 첫 화면 = 오늘. PC 는 그대로.
const { chromium } = require('playwright');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + m); };
async function login(b, vp, mobile) {
  const p = await (await b.newContext({ viewport: vp, hasTouch: mobile, isMobile: mobile })).newPage();
  let dl = false; p.on('dialog', (d) => { if (!dl) { dl = true; d.dismiss().catch(() => {}).then(() => { dl = false; }); } });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000);
  return p;
}
const st = (p) => p.evaluate(() => ({
  order: [...document.querySelectorAll('#mTab button')].map((x) => x.dataset.mt),
  labels: [...document.querySelectorAll('#mTab button')].map((x) => x.textContent.replace(/[^가-힣]/g, '')),
  on: [...document.querySelectorAll('#mTab button.on')].map((x) => x.dataset.mt),
  view: [...document.querySelectorAll('[id^="view-"]')].filter((v) => !v.classList.contains('hidden')).map((v) => v.id),
  seg: !document.querySelector('#mSeg').classList.contains('hidden'),
  xs: [...document.querySelectorAll('#mTab button')].map((x) => Math.round(x.getBoundingClientRect().left)),
  tabShown: getComputedStyle(document.querySelector('#mTab')).display !== 'none',
}));
(async () => {
  const b = await chromium.launch();
  const p = await login(b, { width: 390, height: 800 }, true);
  let s = await st(p);
  ok(s.order.join() === 'dash,mng,drivers,chk,more', '탭 순서 dash,mng,drivers,chk,more (S873 확인 탭): ' + s.order.join());
  ok(s.labels.join() === '오늘,스케줄,기사,확인,더보기', '탭 글자: ' + s.labels.join());
  ok(s.xs[0] < s.xs[1] && s.xs[1] < s.xs[2] && s.xs[2] < s.xs[3], '화면에서도 왼쪽부터 그 순서');
  ok(s.tabShown, '휴대폰에서 아래 탭 보임');
  ok(s.on.join() === 'dash', '첫 화면에서 켜진 탭 = 오늘: ' + s.on.join());
  ok(s.view.join() === 'view-sched', '첫 화면은 스케줄 화면의 오늘 모양: ' + s.view.join());
  ok(!s.seg, '첫 화면(오늘)에는 스케줄·품앗이·이슈 줄 없음');
  await p.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p.waitForTimeout(1500); s = await st(p);
  ok(s.on.join() === 'mng' && s.seg, '스케줄 탭 → 켜짐 + 스케줄·품앗이·이슈 줄 보임');
  ok(await p.evaluate(() => !!document.querySelector('#view-sched') && !document.querySelector('#view-sched').classList.contains('hidden')), '스케줄 탭 → 스케줄 화면');
  await p.evaluate(() => document.querySelector('#mTab [data-mt="drivers"]').click()); await p.waitForTimeout(1500); s = await st(p);
  ok(s.on.join() === 'drivers' && s.view.join() === 'view-drivers', '기사 탭 → 기사명단');
  await p.evaluate(() => document.querySelector('#mTab [data-mt="dash"]').click()); await p.waitForTimeout(1500); s = await st(p);
  ok(s.on.join() === 'dash' && !s.seg, '오늘 탭 → 다시 오늘');
  await p.evaluate(() => document.querySelector('#mTab [data-mt="more"]').click()); await p.waitForTimeout(600); s = await st(p);
  ok(s.on.join() === 'more', '더보기 탭 → 더보기');
  // 새로고침: 기사 화면에 있었으면 그대로 기사 화면
  await p.evaluate(() => { document.querySelector('#mTab [data-mt="more"]').click(); document.querySelector('#mTab [data-mt="drivers"]').click(); }); await p.waitForTimeout(1200);
  await p.reload(); await p.waitForTimeout(6000); s = await st(p);
  ok(s.on.join() === 'drivers', '기사 화면에서 새로고침 → 기사 그대로: ' + s.on.join());
  // 스케줄 탭에서 새로고침 → 스케줄 그대로 (오늘로 튀지 않음)
  await p.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p.waitForTimeout(1500);
  await p.reload(); await p.waitForTimeout(6000); s = await st(p);
  ok(s.on.join() === 'mng', '스케줄 탭에서 새로고침 → 스케줄 그대로: ' + s.on.join());
  // (S772-2) 스케줄 탭 = 늘 캠프 달력부터
  const camp = () => p.evaluate(() => ({ on: [...document.querySelectorAll('#mTab button.on')].map((x) => x.dataset.mt).join(), mode: [...document.querySelectorAll('#smbMode button.on')].map((x) => x.dataset.smb).join(), view: [...document.querySelectorAll('[id^="view-"]')].filter((v) => !v.classList.contains('hidden')).map((v) => v.id).join() }));
  await p.evaluate(() => document.querySelector('#mTab [data-mt="dash"]').click()); await p.waitForTimeout(1200);
  await p.evaluate(() => { localStorage.setItem('runner.sch.mob', 'drv'); });
  await p.reload(); await p.waitForTimeout(6000); s = await st(p);
  ok(s.on.join() === 'dash', '오늘에서 새로고침 → 오늘 그대로: ' + s.on.join());
  await p.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p.waitForTimeout(1500);
  let c = await camp(); ok(c.on === 'mng' && c.mode === 'camp' && c.view === 'view-sched', '오늘에서 새로고침 뒤 스케줄 탭 = 캠프 달력: ' + JSON.stringify(c));
  await p.evaluate(() => { localStorage.setItem('runner.m.mng', 'pumasi'); localStorage.setItem('runner.sch.mob', 'drv'); sessionStorage.removeItem('runner.admView'); sessionStorage.removeItem('runner.admMy'); });
  const p2 = await p.context().newPage(); await p2.goto('http://127.0.0.1:8765/runner-sb/admin/'); await p2.waitForTimeout(7000);
  const lg = await p2.evaluate(() => { const e = document.querySelector('#lgId'); return !!e && e.offsetParent !== null; });
  if (lg) { await p2.fill('#lgId', 'boss'); await p2.fill('#lgPw', 'anything1'); await p2.click('#lgBtn'); await p2.waitForTimeout(6000); }
  const f2 = await p2.evaluate(() => ({ on: [...document.querySelectorAll('#mTab button.on')].map((x) => x.dataset.mt).join(), mng: localStorage.getItem('runner.m.mng') }));
  ok(f2.on === 'dash' && f2.mng === 'sched', '새 창으로 들어옴 (예전에 품앗이를 봤던 폰) → 오늘 · 저장값 sched: ' + JSON.stringify(f2));
  await p2.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p2.waitForTimeout(1500);
  c = await p2.evaluate(() => ({ on: [...document.querySelectorAll('#mTab button.on')].map((x) => x.dataset.mt).join(), mode: [...document.querySelectorAll('#smbMode button.on')].map((x) => x.dataset.smb).join(), view: [...document.querySelectorAll('[id^="view-"]')].filter((v) => !v.classList.contains('hidden')).map((v) => v.id).join() }));
  ok(c.on === 'mng' && c.mode === 'camp' && c.view === 'view-sched', '그 폰에서 스케줄 탭 = 품앗이가 아니라 캠프 달력: ' + JSON.stringify(c));
  // 뒤로가기: 오늘 → 기사 → 뒤로 = 오늘
  await p2.evaluate(() => document.querySelector('#mTab [data-mt="dash"]').click()); await p2.waitForTimeout(1200);
  await p2.evaluate(() => document.querySelector('#mTab [data-mt="drivers"]').click()); await p2.waitForTimeout(1500);
  await p2.goBack().catch(() => {}); await p2.waitForTimeout(1500);
  const bk = await p2.evaluate(() => [...document.querySelectorAll('#mTab button.on')].map((x) => x.dataset.mt).join());
  ok(bk === 'dash', '오늘 → 기사 → 뒤로 = 오늘: ' + bk);
  // PC: 아래 탭 안 보이고 첫 화면 = 대시보드 그대로
  const q = await login(b, { width: 1400, height: 900 }, false); s = await st(q);
  ok(!s.tabShown, 'PC 에서는 아래 탭 안 보임');
  ok(s.view.join() === 'view-dash', 'PC 첫 화면 = 오늘 현황 그대로: ' + s.view.join());
  await b.close();
  console.log(bad ? 'FAIL ' + bad + ' / ' + n : 'ALL OK ' + n); process.exit(bad ? 1 : 0);
})();
