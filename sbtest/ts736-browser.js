// S736 · S738(오류문 줄바꿈 · 이모지 제목) 카페 모집광고 「최근 기록」 지우기 (한 줄 · 모두) — 로컬 시험 서버 server3.js (NC_KEYS=1)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = (p, src) => p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src);
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
  p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.addStyleTag({ content: '#instPop,.inst-pop{display:none!important}' }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await ev(p, `ncSetProps_({ NC_RT: encrypt_('nrt1'), NC_INFO: JSON.stringify({ name: '러너대표', at: '2026-12-16 12:00' }), NC_LOG: JSON.stringify([
    { at: '2026-12-16 12:45:10', ad: 'A1', adName: '강서1캠프 527B', board: '러너 모집 게시판', ok: true, url: 'https://cafe.naver.com/x/1' },
    { at: '2026-12-16 12:45:05', ad: 'A1', adName: '강서1캠프 527B', board: '러너 모집 게시판', ok: false, err: '네이버 오류 403 / 999 — {\\r\\n  "message": "x" }', subject: '🚚🚚퀵플렉스🔸강서1캠프🔸목동5단지 아파트🔸야간🔸고정기사님 모십니다‼️🚚🚚퀵플렉스🔸강서1캠프🔸목동'.slice(0, 60) },
    { at: '2026-12-16 12:41:00', ad: 'A2', adName: '삼성1캠프 204ABC', board: '러너 모집 게시판', ok: true, url: 'https://cafe.naver.com/x/2' }]) }); "ok"`);
  await p.waitForTimeout(3000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('[data-view="cafead"]'); if (a) a.click(); });
  await p.waitForSelector('#ncLog [data-nclk]', { timeout: 20000 });
  ok((await p.$$('#ncLog tr')).length === 3 && (await p.$$('#ncLog [data-nclk]')).length === 3 && await p.isVisible('#ncLogAll'), '1 기록마다 [지우기] · 위에 [모두 지우기]');
  if (process.env.SHOT) { await p.$eval('#ncLog', (x) => x.closest('.nc-box').scrollIntoView()); await (await p.$('#ncLog')).evaluate((x) => x.closest('.nc-box')).then(() => 0); const box = await p.$('#ncLog >> xpath=..'); await box.screenshot({ path: process.env.SHOT }); }
  await p.click('#ncLog tr:nth-child(2) [data-nclk]');
  await p.waitForFunction(() => document.querySelectorAll('#ncLog tr').length === 2, null, { timeout: 15000 });
  const t = await p.textContent('#ncLog');
  ok(!/403/.test(t) && /527B/.test(t) && /204ABC/.test(t), '2 고른 한 줄만 지워짐 (실패 기록)');
  const left = JSON.parse(JSON.parse(await ev(p, 'props_().NC_LOG')));
  ok(left.length === 2 && left.every((x) => x.ok), '3 서버 기록에서도 지워짐');
  await p.click('#ncLogAll');
  await p.waitForFunction(() => /아직 없습니다/.test(document.querySelector('#ncLog').textContent), null, { timeout: 15000 });
  ok(await p.$eval('#ncLogAll', (x) => x.classList.contains('hidden')), '4 모두 지우기 → 「아직 없습니다」 · 버튼 숨김');
  ok(JSON.parse(JSON.parse(await ev(p, 'props_().NC_LOG || "[]"'))).length === 0, '5 서버 기록도 비움');
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
