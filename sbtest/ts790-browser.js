// (S790) 품앗이 정보 창 · 관리자 일감 창에 노선 수행률 · 프레시백 회수율 표 + 지원 확인창 주의 노선 한 줄
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄운 뒤 실행 (ts790-setup.txt 를 /__eval 로 한 번) · SHOTS=폴더 면 화면 저장
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts790-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const q = await (await b.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e2 = []; q.on('pageerror', (e) => e2.push(e.message)); q.on('dialog', (d) => d.dismiss());
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await q.evaluate(() => document.getElementById('mPm').click());
  await q.evaluate(() => { const t = document.querySelector('[data-pmt="take"]'); if (t) t.click(); });
  await q.waitForSelector('#pmList [data-pji="PJ790"]', { timeout: 20000 });
  // 카드 [품앗이 지원하기] → 확인창 맨 위 주의 노선
  await q.click('#pmList [data-ccgo]'); await q.waitForSelector('#pmAsk:not(.hidden)', { timeout: 5000 });
  const ab = await q.textContent('#pmAskB');
  ok(/^⚠ 주의 노선: 527B 수행률 4등급 · 프백 연계 미해당/.test(ab) && !/527A/.test(ab.split('\n')[0]), '1 카드 지원 확인창 맨 위: ' + ab.split('\n')[0]);
  if (shots) await q.screenshot({ path: shots + '/S790_3_지원확인창.png' });
  await q.click('#pmAskNo');
  await q.click('#pmList .ar[data-pji="PJ790"]');
  await q.waitForSelector('.pmrs table', { timeout: 15000 });
  const t = await q.evaluate(() => { const tb = document.querySelector('.pmrs table'); return { rows: [...tb.querySelectorAll('tr')].map((r) => [...r.children].map((c) => c.textContent.trim()).join('|')), w: tb.scrollWidth, cw: tb.parentElement.clientWidth, red: [...tb.querySelectorAll('.g4,.no')].map((x) => x.textContent).join(',') }; });
  ok(t.rows.length === 3 && /^노선\|수행률WK50\|최근 4주등급\|프백 연계95% 이상\|프백 단독75% 이상$/.test(t.rows[0]), '2 머리: ' + t.rows[0]);
  ok(/^527A\|98%1등급\|1111\|97.5%해당\|81%해당$/.test(t.rows[1]) && /^527B\|71%4등급개선 요청\|2344\|91.2%미해당\|77%해당$/.test(t.rows[2]), '3 줄: ' + t.rows.slice(1).join(' / '));
  ok(t.w <= t.cw, '4 360px 폰에서 표가 넘치지 않음 (' + t.w + '/' + t.cw + ')');
  ok(/71%/.test(t.red) && /91.2%/.test(t.red), '5 나쁜 값 빨강: ' + t.red);
  if (shots) { await q.evaluate(() => document.querySelector('.pmrs').closest('.pmd').scrollIntoView({ block: 'start' })); await q.waitForTimeout(300); await q.screenshot({ path: shots + '/S790_1_기사앱_정보창.png' }); }
  await q.evaluate(() => { const bt = document.querySelector('[data-sheettake]'); if (bt) bt.click(); });
  await q.waitForSelector('#pmAsk:not(.hidden)', { timeout: 5000 });
  ok(/^⚠ 주의 노선: 527B/.test(await q.textContent('#pmAskB')), '6 정보 창 [품앗이 지원하기] 확인창도 주의 노선');
  // 관리자 일감 창
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e1 = []; p.on('pageerror', (e) => e1.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="pumasi"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForSelector('#paRows [data-pa="PJ790"]', { timeout: 15000 });
  await p.click('#paRows [data-pa="PJ790"] td:nth-child(3)');
  await p.waitForSelector('#paBody .pmrs table', { timeout: 10000 });
  const at = await p.evaluate(() => [...document.querySelectorAll('#paBody .pmrs tr')].map((r) => [...r.children].map((c) => c.textContent.trim()).join('|')));
  ok(at.length === 3 && /^527B\|71%/.test(at[2]), '7 관리자 일감 창에도 같은 표: ' + at[2]);
  if (shots) { await p.evaluate(() => document.querySelector('#paBody .pmrs').scrollIntoView({ block: 'center' })); await p.screenshot({ path: shots + '/S790_2_관리자_일감창.png' }); }
  ok(!e1.length && !e2.length, '8 화면 오류 없음 ' + e1.concat(e2).join(' / '));
  await b.close();
})().catch((e) => { console.log('FAIL 예외 ' + e.message); process.exitCode = 1; process.exit(); });
