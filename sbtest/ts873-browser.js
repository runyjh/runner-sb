// (S873) 휴대폰 관리자: 「러너 올인원」 옆 🔔 (안 읽은 수 · 새 알림 팝업 · 목록 · 목록 지우기) · 아래 탭 5개(오늘 · 스케줄 · 기사 · 확인 · 더보기)
//  · 더보기 = PC 왼쪽 메뉴 전부 · 정산 설정 · 매입·매출 설정이 휴대폰에서도 보임 · 스케줄 첫 캠프 = 계정에 맞춰 관리자·운영자·대표
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움
const { chromium } = require('playwright');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + m); };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const login = async (q) => {
  await q.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(6000);
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, locale: 'ko-KR' });
  await ctx.addInitScript(() => { try { localStorage.setItem('sbt:runner.dashMode', 'list'); localStorage.setItem('runner.dashMode', 'list'); } catch (e) {} }); // (S916) 이 시험은 「목록」 모양을 봄 (사무실 모양은 ts916) · 시험 사본은 저장 이름에 sbt: 가 붙음
  const q = await ctx.newPage(); const errs = []; q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss().catch(() => {}));
  await login(q);
  // 1) 종 위치 · 처음엔 숫자 없음
  const s1 = await q.evaluate(() => { const bell = document.querySelector('#abBtn'), lg = document.querySelector('.side .logo'); const r = bell.getBoundingClientRect(), l = lg.getBoundingClientRect(); return { vis: !!bell.getClientRects().length, right: r.left >= l.right - 2 && r.left - l.right < 40, top: Math.abs((r.top + r.height / 2) - (l.top + l.height / 2)) < 12, n: document.querySelector('#abN').classList.contains('hidden') }; });
  ok(s1.vis && s1.right && s1.top, '「러너 올인원」 바로 옆에 🔔 ' + JSON.stringify(s1));
  ok(s1.n, '알림 없으면 숫자 없음');
  // 2) 새 알림 → 40초 안에 숫자 · 팝업
  await evq("(function(){ admPushJoin_('새기사'); admPushEod_('기사3', 1); return 1; })()");
  await q.waitForTimeout(9000); await q.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await q.waitForTimeout(3000); // 화면으로 돌아오면(또는 40초마다) 새 것을 물어봄
  const s2 = await q.evaluate(() => ({ n: document.querySelector('#abN').textContent, pop: !document.querySelector('#abPop').classList.contains('hidden'), txt: document.querySelector('#abPop').textContent }));
  ok(s2.n === '2', '새 알림 2개 → 종 숫자 2 (' + s2.n + ')');
  const bp = await q.evaluate(() => { const e = document.querySelector('#abN').getBoundingClientRect(), b = document.querySelector('#abBtn').getBoundingClientRect(); return e.left >= b.left - 2 && e.right <= b.right + 14 && e.top >= b.top - 10; });
  ok(bp, '숫자 배지가 종 위에 붙음');
  ok(s2.pop && /마감보고/.test(s2.txt) && /외 1개/.test(s2.txt), '새 알림 팝업 (가장 새 것 + 외 1개) 「' + s2.txt + '」');
  // 3) 팝업 누르면 목록 · 읽음
  await q.click('#abPop'); await q.waitForTimeout(1500);
  const s3 = await q.evaluate(() => ({ open: !document.querySelector('#abModal').classList.contains('hidden'), items: [...document.querySelectorAll('#abList .ab-it')].map((x) => x.querySelector('b').textContent), n: document.querySelector('#abN').classList.contains('hidden'), clr: !document.querySelector('#abClr').disabled }));
  ok(s3.open && s3.items.length === 2 && /마감보고/.test(s3.items[0]), '목록 열림 · 새 것이 위 ' + s3.items.join(' / '));
  ok(s3.n, '목록을 열면 숫자 사라짐 (읽음)');
  // 4) 줄 누르면 그 화면
  await q.evaluate(() => [...document.querySelectorAll('#abList .ab-it')].find((x) => /가입/.test(x.textContent)).click()); await q.waitForTimeout(1500);
  const s4 = await q.evaluate(() => ({ closed: document.querySelector('#abModal').classList.contains('hidden'), drv: !document.querySelector('#view-drivers').classList.contains('hidden') }));
  ok(s4.closed && s4.drv, '가입 신청 알림 → 기사명단으로');
  // 5) 목록 지우기
  await q.click('#abBtn'); await q.waitForTimeout(1200); await q.click('#abClr'); await q.waitForTimeout(1200);
  const s5 = await q.evaluate(() => ({ empty: !!document.querySelector('#abList .ab-empty'), dis: document.querySelector('#abClr').disabled }));
  ok(s5.empty && s5.dis, '목록 지우기 → 빈 목록');
  await q.click('#abClose'); await q.waitForTimeout(300);
  await q.reload(); await q.waitForTimeout(500);
  // 다시 들어와도 지운 것은 안 나옴
  await q.waitForTimeout(6000).catch(() => {});
  if (await q.evaluate(() => !document.querySelector('#app').classList.contains('hidden'))) { await q.click('#abBtn'); await q.waitForTimeout(1500); ok(await q.evaluate(() => !!document.querySelector('#abList .ab-empty')), '다시 열어도 지운 알림 안 나옴'); await q.click('#abClose'); }
  else ok(true, '(다시 로그인 화면 — 지운 기록 확인 건너뜀)');
  // 6) 아래 탭 5개 · 확인 = 오늘 현황 · 숫자
  const tabs = await q.$$eval('#mTab button', (L) => L.map((x) => x.dataset.mt + ':' + x.lastChild.textContent.trim()));
  ok(tabs.join(',') === 'dash:오늘,mng:스케줄,drivers:기사,chk:확인,more:더보기', '아래 탭 5개 ' + tabs.join(','));
  const tw = await q.$$eval('#mTab button', (L) => L.map((x) => x.scrollWidth <= x.clientWidth + 1).every(Boolean));
  ok(tw, '탭 글자 안 잘림');
  await q.evaluate(() => document.querySelector('#mTab [data-mt="chk"]').click()); await q.waitForTimeout(3500);
  const s6 = await q.evaluate(() => ({ dash: !document.querySelector('#view-dash').classList.contains('hidden'), on: document.querySelector('#mTab .on').dataset.mt, todo: !!document.querySelector('#dsRes .hm-todo, #dsRes .hm-ok'), badge: document.querySelector('#mtChkN').textContent, memoAfter: (() => { const a = document.querySelector('#dsRes').getBoundingClientRect().top, m = document.querySelector('.ds-memo-card').getBoundingClientRect().top; return m > a; })() }));
  ok(s6.dash && s6.on === 'chk' && s6.todo, '확인 탭 = 오늘 현황(확인할 것) ' + JSON.stringify(s6));
  ok(s6.memoAfter, '확인 탭: 확인할 것이 업무스케줄보다 위');
  // 7) 더보기 = PC 메뉴 전부
  await q.evaluate(() => document.querySelector('#mTab [data-mt="more"]').click()); await q.waitForTimeout(800);
  const s7 = await q.evaluate(() => {
    const lab = (a) => { const c = a.cloneNode(true); c.querySelectorAll('em, i').forEach((x) => x.remove()); return c.textContent.trim(); };
    const pc = [...document.querySelectorAll('.nav a')].filter((a) => !a.classList.contains('hidden')).map((a) => (a.dataset.view === 'dash' ? '오늘 현황' : lab(a)));
    const mm = [...document.querySelectorAll('#mmGroups button')].map(lab);
    const over = [...document.querySelectorAll('#mmGroups button')].filter((x) => x.getBoundingClientRect().right > document.documentElement.clientWidth || x.scrollWidth > x.clientWidth + 1).length;
    return { miss: pc.filter((x) => !mm.includes(x)), mm, over, g: [...document.querySelectorAll('#mmGroups .mm-g > p')].map((x) => x.textContent) };
  });
  ok(!s7.miss.length, '더보기에 PC 메뉴 빠짐 없음 ' + (s7.miss.join(',') || s7.mm.length + '개'));
  ok(['자료제출', '정산 설정', '매입·매출 설정', '품앗이', '이슈'].every((x) => s7.mm.includes(x)), '예전에 빠졌던 메뉴도 있음');
  ok(s7.over === 0, '더보기 칸 넘침 없음');
  // 8) 정산 설정 · 매입·매출 설정이 빈 화면이 아님
  for (const nm of ['정산 설정', '매입·매출 설정']) {
    await q.evaluate(() => { const m = document.querySelector('#mMore'); if (m.classList.contains('hidden')) document.querySelector('#mTab [data-mt="more"]').click(); }); await q.waitForTimeout(400);
    await q.evaluate((nm) => [...document.querySelectorAll('#mmGroups button')].find((x) => { const c = x.cloneNode(true); c.querySelectorAll('em, i').forEach((y) => y.remove()); return c.textContent.trim() === nm; }).click(), nm); await q.waitForTimeout(3500);
    const h = await q.evaluate(() => { const v = document.querySelector('#view-settle'); return [...v.children].filter((x) => x.getClientRects().length && !x.matches('.head')).reduce((s, x) => s + x.getBoundingClientRect().height, 0); });
    ok(h > 300, nm + ' 휴대폰에서 내용 보임 (높이 ' + Math.round(h) + ')');
  }
  // 9) 스케줄 첫 캠프 = 관리자·운영자·대표 (대표 계정)
  await q.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await q.waitForTimeout(2500);
  const camp = await q.evaluate(() => { const s = document.querySelector('#smbCamp'); return s ? s.options[s.selectedIndex].textContent : ''; });
  ok(/관리자·운영자·대표/.test(camp), '스케줄 첫 캠프 = 관리자·운영자·대표 (' + camp + ')');
  ok(!errs.length, '화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
  console.log((bad ? 'FAIL ' : 'OK   ') + bad + ' / ' + n);
  process.exitCode = bad ? 1 : 0;
})();
