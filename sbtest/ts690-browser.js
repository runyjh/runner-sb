// (S690·S691) 품앗이: 스케줄 확정 전 표시(맡긴 칸 「품▶ 모집/지원 N」 · 지원 칸 「✦ 지원」 빛남) · 표 위 요약 · 「당일 1,500원」 · 설정 시작 N일 전 · 매너 설정 · 기사앱 홈 ⚡ 지원 가능
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 ts690-setup.txt 를 /__eval 로 한 번 (아래에서 함)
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
  const cells = await p.evaluate(() => [...document.querySelectorAll('#sGrid td.c[data-pmo]')].map((td) => ({ t: td.getAttribute('data-pmo'), c: td.className, an: getComputedStyle(td).animationName, ol: getComputedStyle(td).outlineStyle })));
  const post1 = cells.find((x) => /🙋 지원 1/.test(x.t)), post0 = cells.find((x) => /🤝 모집/.test(x.t)), app = cells.find((x) => /✦ 지원/.test(x.t));
  ok(post1 && /pmop1/.test(post1.c) && post1.ol === 'solid', '1 지원 온 맡긴 칸: 「품▶ 지원 1」 주황 실선 ' + JSON.stringify(post1));
  ok(post0 && !/pmop1/.test(post0.c) && post0.ol === 'solid', '2 지원 없는 맡긴 칸: 「품▶ 모집」 주황 점선');
  ok(app && /pmap/.test(app.c) && app.an === 'pmGlow', '3 지원한 기사 칸: 「✦ 지원」 · 은은하게 빛남(계속)');
  const sum = await p.evaluate(() => (document.querySelector('#sChk') || {}).innerText || '');
  ok(/모집 2 \(지원 옴 1\) · 확정 0/.test(sum), '4 표 위 요약: 품앗이 모집 1 · 지원 1 · 확정 0 (' + (sum.match(/품앗이[^\n]*/) || [''])[0] + ')');
  if (shots) await p.screenshot({ path: shots + '/S690_스케줄.png', clip: { x: 0, y: 0, width: 1440, height: 900 } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  ok(await p.evaluate(() => { const td = document.querySelector('#sGrid td.c.pmap'); return td && getComputedStyle(td).animationName === 'none'; }), '5 움직임 줄이기 설정이면 빛남 멈춤');
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await nav('pumasi'); await p.waitForTimeout(3500);
  const lt = await p.evaluate(() => [...document.querySelectorAll('table tr')].map((r) => r.innerText).find((t) => /527B/.test(t)) || '');
  ok(/당일 1,500원/.test(lt) && !/1,100원/.test(lt), '6 관리자 품앗이 목록: 「당일 1,500원」 하나로 (' + lt.replace(/\s+/g, ' ').slice(0, 90) + ')');
  await nav('uiset'); await p.waitForTimeout(2000); await p.click('#cfgTabs [data-cfgt="pm"]'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const s = document.querySelector('#cfgPm [data-cpmsw="urg"]'); if (!/on/.test(s.className)) s.click(); });
  await p.fill('#cfgPm [data-cpm="urgAdd"]', '400'); await p.fill('#cfgPm [data-cpm="urgDays"]', '2'); await p.fill('#cfgPm [data-cpm="urgCut"]', '07:00');
  const pv = await p.textContent('#cpmPv');
  ok(/당일 1,500원/.test(pv) && /07:00 이후/.test(pv), '7 할증 미리보기: PDD 2일 전 07:00 → 당일 1,500원 (' + pv + ')');
  await p.click('#cfgPm [data-cpmqt="qtPm"][data-v="나중"]'); await p.fill('#cfgPm [data-cpm="qtTo"]', '07:30');
  const qv = await p.textContent('#cpmQv');
  ok(/01:00~07:30/.test(qv) && /지원·확정·취소 07:30에/.test(qv) && /그 밖 바로/.test(qv), '8 매너 설정 미리보기 (' + qv + ')');
  await p.click('#cpmSave'); await p.waitForTimeout(2500);
  const cfg = await evq('JSON.stringify(pmCfg_())');
  ok(cfg.urgDays === 2 && cfg.qtTo === '07:30' && cfg.qtPm === '나중' && cfg.qtNew === '나중' && cfg.qtEtc === '바로', '9 저장됨 ' + JSON.stringify([cfg.urgDays, cfg.qtFrom, cfg.qtTo, cfg.qtNew, cfg.qtPm, cfg.qtEtc]));
  if (shots) { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: shots + '/S689_설정_품앗이.png', fullPage: true }); }
  await evq("appSetPut_('pmQtTo','07:00',''); appSetPut_('pmQtPm','바로',''); appSetPut_('pmUrgDays','1',''); appSetPut_('pmUrgOn','OFF',''); _props = null; JSON.stringify(1)");
  ok(!errs.length, '10 관리자 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  // 기사앱: 그날 휴무인 기사 → 홈 「⚡ 2건 · 지원 가능」 → 누르면 품앗이
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e2 = []; q.on('pageerror', (e) => e2.push(e.message)); q.on('dialog', (d) => d.dismiss());
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await q.waitForFunction(() => document.querySelector('#hmPmS.able'), null, { timeout: 15000 }).catch(() => {});
  const h = await q.evaluate(() => ({ able: document.querySelector('#hmPmS').classList.contains('able'), b: document.querySelector('#hmPmN').textContent, l: document.querySelector('#hmPmL').textContent, col: getComputedStyle(document.querySelector('#hmPmN')).color }));
  ok(h.able && h.b === '⚡ 2건' && h.l === '품앗이 지원 가능' && /229, 56, 59/.test(h.col), '11 홈: 새 품앗이 칸 → 빨간 「⚡ 2건 · 품앗이 지원 가능」 ' + JSON.stringify(h));
  if (shots) await q.screenshot({ path: shots + '/S691_기사앱홈.png' });
  await q.setViewportSize({ width: 320, height: 700 }); const w3 = await q.evaluate(() => { const l = document.querySelector('#hmPmL'), s = document.querySelector('#hmPmS'); return { lw: Math.ceil(l.getBoundingClientRect().width), sw: Math.floor(s.getBoundingClientRect().width), h: Math.round(l.getBoundingClientRect().height) }; });
  if (shots) await q.screenshot({ path: shots + '/S691_320.png', clip: { x: 0, y: 150, width: 320, height: 250 } });
  ok(w3.lw <= w3.sw && w3.h < 22, '11b 좁은 폰(320)에서도 「품앗이 지원 가능」 안 잘림 · 한 줄 ' + JSON.stringify(w3)); await q.setViewportSize({ width: 390, height: 844 });
  await q.click('#hmPmS'); await q.waitForTimeout(2500);
  ok(await q.evaluate(() => document.getElementById('v-pumasi').classList.contains('on')), '12 누르면 품앗이 (내 스케줄 아님)');
  const card = await q.evaluate(() => (document.getElementById('v-pumasi').innerText.match(/당일[^\n]{0,12}/) || [''])[0]);
  ok(/당일\s*1,500원/.test(card), '13 기사앱 카드: 「당일 1,500원」 (' + card + ')');
  if (shots) await q.screenshot({ path: shots + '/S690_기사앱카드.png' });
  ok(!e2.length, '14 기사앱 오류 없음 ' + e2.slice(0, 2).join(' | '));
  await b.close();
})();
