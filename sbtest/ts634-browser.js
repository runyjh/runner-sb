// S634 기사앱 첫 화면 새 디자인 (A안): 파란 머리 · 다음 출근 카드 · 선 아이콘 타일 · 아래 탭 (로컬 시험 서버 server3.js · seed.js 의 김민수 minsu@df)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  ok(await p.$eval('#hTab', (x) => x.classList.contains('hidden')), '1 로그인 화면에는 아래 탭 없음');
  await p.fill('#lgId', 'minsu@df'); await p.fill('#lgPw', 'Demo12345'); await p.click('#lgBtn');
  await p.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await p.waitForTimeout(4000);
  await p.addStyleTag({ content: '#instPop,.inst-pop,.pmbanner{display:none!important}' });
  const h = await p.evaluate(() => ({ tab: !document.getElementById('hTab').classList.contains('hidden'), on: (document.querySelector('#hTab .on') || {}).dataset, r: document.getElementById('hmDayR').textContent, l: document.getElementById('hmDayL').textContent, x: document.getElementById('hmDayX').textContent, s: document.getElementById('hmDayS').textContent, w: document.getElementById('hmWork').textContent, bg: getComputedStyle(document.querySelector('.hmhd')).backgroundImage }));
  ok(h.tab && h.on && h.on.ht === 'home', '2 첫 화면: 아래 탭 · 「홈」 켜짐');
  ok(/군포1 212C · 212D/.test(h.r) && /^내일 배송 · \d+\/\d+ \(.\) PDD$/.test(h.l) && /저녁 입차 · 군포1 캠프/.test(h.x) && h.s === '예정' && /^\d+일$/.test(h.w), '3 다음 출근 카드: 내일(PDD) 내 노선 · 입차일 · 예정 · 이번 달 근무 (' + h.r + ' / ' + h.x + ')');
  ok(/linear-gradient/.test(h.bg) && await p.$$eval('#v-home .menu .ti svg.hi', (L) => L.length) >= 4 && !/📅|💰|👤/.test(await p.textContent('#v-home .menu')), '4 파란 머리 · 타일은 선 아이콘 (이모지 없음)');
  const tiles = await p.$$eval('#v-home .tile b', (L) => L.map((x) => x.textContent));
  ok(['내 스케줄', '정산서 보기', '품앗이', '마이페이지'].every((t) => tiles.includes(t)), '5 타일 이름은 그대로 (관리자앱 화면 문구 바꾸기 그대로 됨)');
  for (const [k, v] of [['sched', 'v-sched'], ['pumasi', 'v-pumasi'], ['settle', 'v-settle'], ['mypage', 'v-mypage'], ['home', 'v-home']]) {
    await p.click('#hTab [data-ht="' + k + '"]'); await p.waitForTimeout(1800);
    const st = await p.evaluate((v) => ({ view: document.getElementById(v).classList.contains('on'), tab: !document.getElementById('hTab').classList.contains('hidden'), on: (document.querySelector('#hTab .on') || {}).dataset }), v);
    ok(st.view && st.tab && st.on && st.on.ht === k, '6 탭 「' + k + '」 → 그 화면 · 탭 켜짐');
  }
  await p.click('#hmDay'); await p.waitForTimeout(1500);
  ok(await p.$eval('#v-sched', (x) => x.classList.contains('on')), '7 다음 출근 카드를 누르면 내 스케줄');
  await p.click('#hTab [data-ht="home"]'); await p.waitForTimeout(800);
  await p.evaluate(() => { const b = document.querySelector('#mBoard'); if (b) { b.classList.remove('hidden'); b.click(); } }); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !document.getElementById('v-home').classList.contains('on') ? document.getElementById('hTab').classList.contains('hidden') : true), '8 그 밖의 화면(게시판 등)에는 탭 없음');
  ok(await p.evaluate(() => document.body.classList.contains('has-htab') === !document.getElementById('hTab').classList.contains('hidden')), '9 탭이 있을 때만 아래 여백');
  await p.click('#bdBack').catch(() => {}); await p.waitForSelector('#hmBell', { state: 'visible', timeout: 10000 }).catch(() => {});
  await p.click('#hmBell'); await p.waitForTimeout(1200);
  ok(await p.$eval('#v-pmalerts', (x) => x.classList.contains('on')), '10 종을 누르면 알림');
  if (process.env.SHOT) { await p.click('#pmBack, #paBack').catch(() => {}); await p.evaluate(() => { try { history.back(); } catch (e) {} }); await p.waitForTimeout(1500); await p.screenshot({ path: process.env.SHOT }); }
  // (S636) 로그인한 채로 새로고침해도 다음 출근 카드가 채워짐
  await p.evaluate(() => { try { sessionStorage.removeItem('runner.view'); } catch (e) {} });
  await p.goto('http://127.0.0.1:8765/runner-sb/'); await p.waitForSelector('#hmDay', { state: 'visible', timeout: 30000 }); await p.waitForTimeout(5000);
  const rr = await p.$eval('#hmDayR', (x) => x.textContent);
  ok(/군포1 212C · 212D/.test(rr), '12 새로고침 뒤에도 다음 출근 카드 채워짐 (' + rr + ')');
  ok(!errs.length, '11 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 800)); process.exitCode = 1; });
