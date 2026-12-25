// 늦은 답 점검 (기사앱): 화면마다 단추 하나를 누르고 답이 오기 전에 바로 다른 탭으로 감 → 늦게 온 답이 화면을 바꾸거나 창을 띄우면 보고
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움 · 사용: node sbtest/scan-late-browser.js [씨앗=기사 번호] [초] [몇째/몇]
const { chromium } = require('playwright'); const PORT = process.env.PORT || 8765, SD = +process.argv[2] || 1, SEC = +process.argv[3] || 60, [PA, PN] = (process.argv[4] || '0/1').split('/').map(Number);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 820 }, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul' }), q = await ctx.newPage(), T0 = Date.now(); let delay = 0, calls = 0;
  q.on('dialog', (d) => d.accept(d.type() === 'prompt' ? '시험' : undefined).catch(() => {})); q.on('popup', (p) => p.close().catch(() => {}));
  await q.route(/functions\/v1\/api/, async (r) => { const d = delay; if (d) { calls++; await new Promise((ok) => setTimeout(ok, d)); } return r.fallback().catch(() => {}); });
  const tok = await (await fetch('http://127.0.0.1:' + PORT + '/__eval', { method: 'POST', body: "(function(){var L=readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]/.test(o.baseRoute)});return createSession_(L[" + (SD % 60) + "].id,true).token})()" })).json();
  await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/'); await q.evaluate((t) => localStorage.setItem('runner.token', t), String(tok).replace(/"/g, '')); await q.reload(); await q.waitForTimeout(4000);
  const state = () => q.evaluate(() => { const v = (document.querySelector('.view.on') || {}).id || '', o = [...document.querySelectorAll('body > *, body > * > *')].filter((e) => { const c = getComputedStyle(e); if (c.position !== 'fixed' || c.visibility === 'hidden' || c.display === 'none' || +c.opacity === 0 || e.id === 'loading' || e.id === 'busy') return false; const r = e.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * .4; }).map((e) => e.id || e.className); return { v, o: o.join(','), busy: !!document.querySelector('#loading.on') }; });
  const shut = () => q.evaluate(() => { ['ntPop', 'pmAsk', 'pmSheet', 'instPop', 'slPop', 'pushPop', 'instP'].forEach((id) => { const e = document.getElementById(id); if (e) { e.classList.add('hidden'); e.classList.remove('on'); } }); });
  const tab = (t) => q.evaluate((x) => { const e = document.querySelector('[data-ht="' + x + '"]'); if (e) e.click(); }, t);
  const wait = (n) => q.waitForTimeout(n);
  const st0 = await state(); console.log('시작', JSON.stringify(st0)); if (st0.v === 'v-login') { console.log('로그인 안 됨'); process.exit(2); }
  await shut(); const tabs = await q.evaluate(() => [...document.querySelectorAll('[data-ht]')].map((e) => e.dataset.ht));
  // 화면으로 가는 길: 탭 → (그 안의 단추 하나씩)
  const paths = []; for (const t of tabs) { await tab(t); await wait(900); await shut(); paths.push([t]); const n = await q.evaluate(() => { const v = document.querySelector('.view.on'); return [...v.querySelectorAll('button,a,[role=button],[data-id],[data-d]')].filter((e) => e.getBoundingClientRect().width > 2 && !e.disabled).length; }); for (let i = 0; i < n; i++) paths.push([t, i]); }
  const mine = paths.filter((p, i) => i % PN === PA); console.log('길', paths.length, '내 몫', mine.length); const seen = {}; let tried = 0;
  for (const p of mine) {
    if (Date.now() - T0 > SEC * 1000) { console.log('시간 모자람: 남은 길', mine.length - mine.indexOf(p)); break; }
    delay = 0; await tab(p[0]); await wait(500); await shut();
    const lab = (i) => q.evaluate((k) => { const v = [...document.querySelectorAll('#pmSheet:not(.hidden)')][0] || document.querySelector('.view.on'); const L = [...v.querySelectorAll('button,a,[role=button],[data-id],[data-d]')].filter((e) => e.getBoundingClientRect().width > 2 && !e.disabled); const e = L[k]; if (!e || /로그아웃|앱 받기|전화|삭제|탈퇴/.test(e.textContent) || /^(tel|http|sms)/.test(e.getAttribute('href') || '')) return ''; const nm = (e.id || Object.keys(e.dataset)[0] || e.className || '') + ' ' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 24); e.click(); return nm; }, i);
    const one = async (i, where) => { // 누르고 바로 떠남
      calls = 0; delay = 700; const nm = await lab(i); if (!nm) { delay = 0; return; } tried++; await wait(60); const s1 = await state(); if (!calls || s1.busy) { delay = 0; await wait(s1.busy ? 900 : 0); return; }
      const to = s1.v === 'v-home' ? 'my' : 'home'; await shut(); await tab(to); await wait(30); const s2 = await state(); delay = 0; await wait(1000); await wait(0); const s3 = await state();
      if (s2.v !== s3.v || s3.o.split(',').some((x) => x && !s2.o.split(',').includes(x))) { const k = where + ' › ' + nm; if (!seen[k]) { seen[k] = 1; console.log('■ ' + k + '  떠난 뒤 ' + JSON.stringify(s2) + ' → ' + JSON.stringify(s3)); } } await shut(); };
    if (p.length === 1) continue;
    await one(p[1], p[0]);
    // 한 단계 더: 그 단추로 들어간 화면의 단추들
    await tab(p[0]); await wait(400); await shut(); const v0 = (await state()).v; const nm = await lab(p[1]); if (!nm) continue; await wait(500); const s = await state(); if (s.v === v0 || (seen['v' + s.v] || 0) >= 2) continue; seen['v' + s.v] = (seen['v' + s.v] || 0) + 1;
    const n = Math.min(14, await q.evaluate(() => [...document.querySelector('.view.on').querySelectorAll('button,a,[role=button],[data-id],[data-d]')].filter((e) => e.getBoundingClientRect().width > 2 && !e.disabled).length));
    for (let i = 0; i < n && Date.now() - T0 < SEC * 1000; i++) { await one(i, p[0] + ' › ' + nm + ' (' + s.v + ')'); await tab(p[0]); await wait(300); await shut(); await lab(p[1]); await wait(400); }
  }
  console.log('눌러 본 것', tried, '· 이상', Object.keys(seen).filter((k) => k[0] !== 'v').length); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
