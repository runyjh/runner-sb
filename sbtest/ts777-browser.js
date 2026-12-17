// (S777) 기사앱 일감 주기: 확정 방법 체크 2개 (기본 내가 골라서 · 둘 다 = 전날 18:00 안내 · 둘 다 끄면 막힘) → 선착순으로 맡기면 pick 저장 · 목록 배지 · 다음에 열면 지난번 값
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행 (ts777-setup.txt 를 /__eval 로 한 번)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts777-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e2 = [], dlg = []; q.on('pageerror', (e) => e2.push(e.message)); q.on('dialog', (d) => { dlg.push(d.message()); d.dismiss(); });
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  const openForm = async () => { await q.evaluate(() => document.getElementById('pmNew').click()); await q.waitForFunction(() => document.querySelectorAll('#pfDaySel option').length > 1, null, { timeout: 15000 }); await q.selectOption('#pfDaySel', S.d4); await q.waitForTimeout(400); };
  await openForm();
  const st = await q.evaluate(() => ({ vis: !document.getElementById('pfPickF').classList.contains('hidden'), a: document.getElementById('pfPkMine').checked, b: document.getElementById('pfPkFirst').checked, h: document.getElementById('pfPkHint').textContent }));
  ok(st.vis && st.a && !st.b && /내가 골라/.test(st.h), '1 처음엔 「내가 골라서 확정」만 체크 ' + JSON.stringify(st));
  await q.check('#pfPkFirst'); const h2 = await q.textContent('#pfPkHint');
  ok(/배차일 전날 18:00까지 내가 고르고/.test(h2) && /2시간 전에 알림/.test(h2), '2 둘 다 체크 → 전날 18:00 안내 (' + h2 + ')');
  if (shots) { await q.evaluate(() => document.getElementById('pfPickF').scrollIntoView({ block: 'center' })); await q.screenshot({ path: shots + '/S777_1_둘다.png' }); }
  await q.uncheck('#pfPkFirst'); await q.uncheck('#pfPkMine');
  const h3 = await q.evaluate(() => ({ t: document.getElementById('pfPkHint').textContent, bad: document.getElementById('pfPkHint').classList.contains('bad') }));
  ok(h3.bad && /하나 이상/.test(h3.t), '3 둘 다 끄면 빨간 안내 ' + JSON.stringify(h3));
  await q.click('#pfBtn'); await q.waitForTimeout(1200);
  const n0 = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function (j) { return j.posterId === '" + S.u.id + "'; }).length)");
  ok(n0 === 0, '4 하나도 안 고르면 안 올라감 (' + n0 + '건)');
  await q.check('#pfPkFirst'); const h5 = await q.textContent('#pfPkHint');
  ok(/먼저 지원한 기사님으로 바로 확정/.test(h5), '5 선착순만 → 바로 확정 안내 (' + h5 + ')');
  if (shots) { await q.evaluate(() => document.getElementById('pfPickF').scrollIntoView({ block: 'center' })); await q.screenshot({ path: shots + '/S777_2_선착순.png' }); }
  await q.click('#pfBtn'); await q.waitForTimeout(2500);
  const js = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function (j) { return j.posterId === '" + S.u.id + "'; }).map(function (j) { return { pick: j.pick, date: j.date, id: j.id }; }))");
  ok(js.length === 1 && js[0].pick === '선착순' && js[0].date === S.d4, '6 선착순으로 저장 ' + JSON.stringify(js));
  await q.waitForTimeout(1500);
  const lt = await q.evaluate(() => document.body.innerText);
  ok(/⚡ 선착순으로 맡김/.test(lt), '7 내 일감 목록에 「⚡ 선착순으로 맡김」 배지');
  if (shots) { const el = await q.$('text=⚡ 선착순으로 맡김'); if (el) await el.scrollIntoViewIfNeeded(); await q.screenshot({ path: shots + '/S777_3_목록.png' }); }
  const keep = await q.evaluate(() => localStorage.getItem('runner.pm.pick'));
  ok(keep === '선착순', '8 기기에 지난번 값 기억 (' + keep + ')');
  ok(!dlg.length, '9 브라우저 기본 확인창 안 뜸 ' + dlg.join(' | '));
  ok(!e2.length, '10 기사앱 오류 없음 ' + e2.slice(0, 2).join(' | '));
  await b.close();
})();
