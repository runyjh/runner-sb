// (S786) 품앗이 협업 화면: 확정된 일감 창 「🤝 협업 기사」 — 기사 더하기 · 같은 아이디 · 저장 · 빼기
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 로 빌드한 사본을 SB_OUT 으로 _uisrv.js 실행 → node sbtest/ts786-browser.js (SHOTS=폴더 면 화면 저장)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts786-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="pumasi"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForSelector('#paRows [data-pa="PJC1"]', { timeout: 15000 });
  await p.click('#paRows [data-pa="PJC1"] td:nth-child(3)');
  await p.waitForSelector('#pacBox', { timeout: 15000 }); await p.waitForTimeout(300);
  const s1 = await p.evaluate(() => ({ t: document.querySelector('#pacBox').innerText.replace(/\s+/g, ' '), opts: [...document.querySelectorAll('#pacSel option')].map((o) => o.textContent), save: !!document.querySelector('[data-pacsave]') }));
  ok(/협업 기사/.test(s1.t) && s1.opts.includes(S.names[2]) && s1.opts.includes(S.names[3]) && !s1.opts.includes(S.names[0]) && !s1.opts.includes(S.names[1]) && !s1.save, '1 지난 날짜 확정 일감 창에 「🤝 협업 기사」 · 후보에 같은 캠프 기사 (맡긴 · 받은 기사 없음) · 저장 버튼은 바뀌면');
  await p.selectOption('#pacSel', S.ids[2]); await p.waitForTimeout(100);
  await p.selectOption('#pacSel', S.ids[3]); await p.waitForTimeout(100);
  await p.check('[data-pacsh="1"]'); await p.waitForTimeout(100);
  const s2 = await p.evaluate(() => ({ n: document.querySelectorAll('#pacBox .pac-i').length, save: !!document.querySelector('[data-pacsave]'), sh: [...document.querySelectorAll('[data-pacsh]')].map((x) => x.checked).join() }));
  ok(s2.n === 2 && s2.save && s2.sh === 'false,true', '2 두 명 더함 · 둘째 「같은 아이디」 · 저장 버튼 보임');
  if (shots) await (await p.$('#paModal .m-box')).screenshot({ path: shots + '/S786_협업기사.png' });
  await p.click('[data-pacsave]'); await p.waitForTimeout(1500);
  const col = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function (j) { return j.id === 'PJC1'; })[0].collab)");
  const s3 = await p.evaluate(() => ({ n: document.querySelectorAll('#pacBox .pac-i').length, save: !!document.querySelector('[data-pacsave]'), sh: [...document.querySelectorAll('[data-pacsh]')].map((x) => x.checked).join() }));
  ok(String(col).includes(S.ids[2]) && String(col).includes(S.ids[3]) && s3.n === 2 && !s3.save && s3.sh === 'false,true', '3 저장됨 · 창을 다시 그려도 그대로 ' + col);
  await p.click('[data-pacdel="0"]'); await p.waitForTimeout(100); await p.click('[data-pacsave]'); await p.waitForTimeout(1500);
  const s4 = await p.evaluate(() => [...document.querySelectorAll('#pacBox .pac-i')].map((x) => x.innerText.replace(/\s+/g, ' ')).join('|'));
  ok(s4.includes(S.names[3]) && !s4.includes(S.names[2]), '4 ✕ 로 빼고 저장 → 한 명 남음 (' + s4 + ')');
  ok(!errs.length, '5 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
