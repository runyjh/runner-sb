// (S699) 스케줄 품앗이를 눈에 띄게 + 실시간: 모집 칸 주황 칸·굵은 테두리 깜빡 · 지원 받음 보라 테두리 · 지원한 칸 보라 칸 빛남 · 글자 색 띠
//  날짜 머리 「🤝 N」 · 표 위 요약 칩 주황 · 기사가 새로 올리면(품앗이 변경 신호) 새로고침 없이 표가 바뀌고 칸 번쩍 + 오른쪽 아래 카드
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움 · ts690-setup.txt 를 /__eval 로 한 번 (아래에서 함)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts690-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const nav = (v) => p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); }, v);
  await nav('sched'); await p.waitForTimeout(5000);
  const cells = () => p.evaluate(() => [...document.querySelectorAll('#sGrid td.c[data-pmo]')].map((td) => { const cs = getComputedStyle(td), af = getComputedStyle(td, '::after'); return { r: td.dataset.r, c: td.dataset.c, t: td.getAttribute('data-pmo'), cls: td.className, an: cs.animationName, ow: cs.outlineWidth, oc: cs.outlineColor, bg: cs.backgroundColor, abg: af.backgroundColor, acol: af.color }; }));
  let C = await cells();
  const post0 = C.find((x) => x.t === '🤝 모집'), post1 = C.find((x) => /🙋 지원 1/.test(x.t)), app = C.find((x) => /✦ 지원함/.test(x.t));
  ok(post0 && post0.an === 'pmBlink' && post0.ow === '3px' && post0.abg === 'rgb(194, 65, 12)' && post0.acol === 'rgb(255, 255, 255)', '1 모집 칸: 「🤝 모집」 주황 띠(흰 글자) · 굵은 테두리 깜빡 ' + JSON.stringify(post0));
  ok(post1 && /pmop1/.test(post1.cls) && post1.oc === 'rgb(124, 58, 237)' && post1.abg === 'rgb(124, 58, 237)', '2 지원 받은 칸: 「🙋 지원 1」 보라 테두리 · 보라 띠');
  ok(app && app.an === 'pmGlow' && app.bg === 'rgb(243, 232, 255)', '3 지원한 칸: 「✦ 지원함」 보라 칸 · 빛남');
  const hd = await p.evaluate(() => [...document.querySelectorAll('#sGrid th.dc .tg-pm')].map((x) => ({ t: x.textContent, hot: x.classList.contains('hot'), col: x.closest('th').dataset.col })));
  ok(hd.length === 1 && hd[0].t === '🤝 2' && hd[0].hot, '4 날짜 머리: 「🤝 2」 (모집 있으면 주황 깜빡) ' + JSON.stringify(hd));
  const chip = await p.evaluate(() => { const x = document.querySelector('#sChk .tpm'); return x && { hot: x.classList.contains('hot'), an: getComputedStyle(x).animationName, t: x.textContent }; });
  ok(chip && chip.hot && chip.an === 'pmChip' && /모집 2 \(지원 옴 1\) · 확정 0/.test(chip.t), '5 표 위 요약 칩: 주황 · 깜빡 ' + JSON.stringify(chip));
  if (shots) await p.screenshot({ path: shots + '/S699_스케줄.png', clip: { x: 0, y: 0, width: 1440, height: 900 } });
  // 실시간: 다른 기사가 앱에서 새로 올림 + 지원 → 새로고침 없이
  const before = await p.evaluate(() => { window.__noReload = 1; return document.querySelectorAll('#sGrid td.c[data-pmo]').length; });
  const R = await evq(`var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; }); var now = nowText_(); var pdd = '${S.pdd}';
    appendObj_(SH.PJOB, { id: 'PJT9', status: PST.OPEN, posterId: D[4].id, poster: D[4].name, kind: '야간', date: pdd, time: '20:30', camp: '군포1캠프', route: '529A', price: 1100, pay: '정산 차감', createdAt: now, updatedAt: now });
    appendObj_(SH.PAPP, { id: 'PAT9', jobId: 'PJT2', driverId: D[5].id, name: D[5].name, date: pdd, status: PAST.APPLY, createdAt: now, updatedAt: now });
    try { _pmData = null; } catch (e) {} pmTouch_(); JSON.stringify({ n: D[4].name, a: D[5].name });`);
  await p.waitForFunction(() => document.querySelectorAll('#pmLive .pml').length >= 2, null, { timeout: 70000 }).catch(() => {});
  const L = await p.evaluate(() => ({ cards: [...document.querySelectorAll('#pmLive .pml')].map((x) => x.innerText.replace(/\s+/g, ' ')), flash: [...document.querySelectorAll('#sGrid td.c.pmnew')].map((td) => td.getAttribute('data-pmo')), n: document.querySelectorAll('#sGrid td.c[data-pmo]').length, still: window.__noReload === 1 }));
  ok(L.still && L.n > before, '6 새로고침 없이 표가 바뀜 (품앗이 칸 ' + before + ' → ' + L.n + ')');
  ok(L.cards.some((t) => /새 품앗이 모집/.test(t) && t.includes(R.n) && /529A/.test(t)) && L.cards.some((t) => /품앗이 지원/.test(t) && t.includes(R.a)), '7 오른쪽 아래 카드: 새 모집 · 새 지원 ' + JSON.stringify(L.cards));
  ok(L.flash.length >= 2, '8 바뀐 칸 번쩍 (pmnew) ' + JSON.stringify(L.flash));
  if (shots) await p.screenshot({ path: shots + '/S699_실시간.png', clip: { x: 0, y: 0, width: 1440, height: 900 } });
  await p.waitForTimeout(4600);
  ok(await p.evaluate(() => !document.querySelector('#sGrid td.c.pmnew')), '9 번쩍은 4초쯤 뒤 끝남 (그 뒤 평소 표시)');
  await p.evaluate(() => { const g = document.querySelector('#pmLive .pml .go'); window.scrollTo(0, 0); const w = document.querySelector('#sWrap'); if (w) w.scrollLeft = 0; g.click(); });
  await p.waitForTimeout(800);
  ok(await p.evaluate(() => !!document.querySelector('#sGrid td.c.pmnew')), '10 카드 「보기」 → 그 칸으로 가서 다시 번쩍');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  ok(await p.evaluate(() => [...document.querySelectorAll('#sGrid td.c.pmop, #sGrid td.c.pmap, #sChk .tpm.hot')].every((x) => getComputedStyle(x).animationName === 'none' || x.classList.contains('pmnew'))), '11 움직임 줄이기 설정이면 깜빡임 멈춤');
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await evq("try { var sh = SpreadsheetApp.getActive().getSheetByName(SH.PJOB); } catch (e) {} JSON.stringify(1)");
  ok(!errs.length, '12 관리자 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
})();
