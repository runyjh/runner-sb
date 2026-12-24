// 아무 데나 눌러 보기: 화면을 무작위로 누르고 적으면서 ① 화면 오류(pageerror) ② 「서버 오류」 답 ③ 화면에 보이는 undefined · NaN · [object Object] 를 모음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움 · 사용: node sbtest/monkey-browser.js <admin|app> <폭> <씨앗> <초>
const { chromium } = require('playwright');
const CLK = process.env.CLK || '', PORT = process.env.PORT || '8765', [, , APP = 'admin', W = '1280', SD = '1', SEC = '50'] = process.argv; let sd = +SD * 7919 % 2147483647;
(async () => {
  const b = await chromium.launch(), m = +W < 700, ctx = await b.newContext({ viewport: { width: +W, height: 820 }, isMobile: m, hasTouch: m, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  if (CLK) { await fetch('http://127.0.0.1:' + PORT + '/__clock', { method: 'POST', body: CLK }); await ctx.addInitScript((off) => { const D = Date, now = () => D.now() + off; class F extends D { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } } window.Date = F; }, Date.parse(CLK) - Date.now()); } // CLK=2026-12-31T23:57:00+09:00 처럼 시계를 옮김 (서버 · 화면 같이)
  const q = await ctx.newPage(), T0 = Date.now(), seen = {}, trail = []; let n = 0, view = '';
  const FN = {}, R = () => { sd = (sd * 48271) % 2147483647; return sd / 2147483647; };
  const bug = (k, x) => { const key = k + String(x).slice(0, 90).replace(/\d+/g, '#'); if (seen[key]) { seen[key]++; return; } seen[key] = 1; console.log('■ ' + k, String(x).slice(0, 420).replace(/\n/g, ' ⏎ '), '\n    ← ' + trail.slice(-5).join(' › ')); };
  q.on('pageerror', (e) => bug('화면 오류', (e.stack || e.message || e)));
  q.on('console', (c) => { if (c.type() === 'error' && !/Failed to load resource|favicon|net::ERR|firebase|vibrate|integrity|CORS/i.test(c.text())) bug('콘솔', c.text()); });
  q.on('dialog', (d) => (R() < .6 ? d.accept(d.type() === 'prompt' ? ['1100', '2026-12-28', '테스트', ''][R() * 4 | 0] : undefined) : d.dismiss()).catch(() => {}));
  q.on('response', async (r) => { if (!/functions\/v1\/api/.test(r.url())) return; try { const fn0 = (JSON.parse(r.request().postData() || '{}').fn); FN[fn0] = (FN[fn0] || 0) + 1; const t = await r.text(); const i = t.indexOf('서버 오류'); if (i >= 0) { const j = JSON.parse(r.request().postData() || '{}'); if (!/adm_log|adm_err|Diag|adm_feed/.test(j.fn)) bug('서버 오류 ' + j.fn, t.slice(i, i + 160) + ' ← ' + JSON.stringify(j.args || '').slice(0, 260)); } } catch (e) { /* 닫힘 */ } });
  q.on('popup', (p) => p.close().catch(() => {}));
  await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/' + (APP === 'admin' ? 'admin/' : ''));
  const logSb = async () => { if (await q.locator('#sbEm').isVisible().catch(() => false)) { await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri'); await q.waitForTimeout(3000); } };
  if (APP === 'admin') { await q.waitForSelector('#sbEm', { state: 'visible' }); await logSb(); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(5000); }
  else { const tok = await (await fetch('http://127.0.0.1:' + PORT + '/__eval', { method: 'POST', body: "(function(){var L=readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]/.test(o.baseRoute)});return createSession_(L[" + (+SD % 60) + "].id,true).token})()" })).json(); const key = process.env.TOKKEY || 'runner_token'; await q.evaluate(([k, t]) => { try { localStorage.setItem(k, t); } catch (e) { /**/ } }, [key, typeof tok === 'string' ? tok.replace(/^"|"$/g, '') : tok]); await q.reload(); await q.waitForTimeout(4000); }
  const nav = await q.evaluate(() => [...new Set([...document.querySelectorAll('[data-view]')].map((e) => e.dataset.view))]);
  while (Date.now() - T0 < +SEC * 1000) {
    if (n % 25 === 0 && nav.length) { view = nav[R() * nav.length | 0]; trail.push('【' + view + '】'); await q.evaluate((v) => { document.querySelectorAll('.modal:not(.hidden)').forEach((x) => x.classList.add('hidden')); const e = document.querySelector('[data-view="' + v + '"]'); e && e.click(); }, view).catch(() => {}); await q.waitForTimeout(500); }
    n++;
    const act = await q.evaluate(([r1, r2, r3]) => {
      const vis = (e) => { const c = e.getBoundingClientRect(); return c.width > 2 && c.height > 2 && getComputedStyle(e).visibility !== 'hidden'; };
      const mods = [...document.querySelectorAll('.modal:not(.hidden), .sheet:not(.hidden), .pop:not(.hidden)')].filter(vis), root = mods.length && r3 < .85 ? mods[mods.length - 1] : document.querySelector('main [id^="view-"]:not(.hidden)') || document.body;
      const L = [...root.querySelectorAll('button,a,select,input,textarea,tr,td,summary,label,[role=button],[data-k],[data-id],[data-act]')].filter((e) => vis(e) && !e.disabled && !/로그아웃|logout|전체 삭제|초기화|수파베이스|앱 받기/i.test((e.textContent || '') + e.id));
      if (!L.length) return null; const G = {}; L.forEach((x) => { const k = x.tagName + (x.id && !/\d/.test(x.id) ? '#' + x.id : '.' + String(x.className).split(' ').slice(0, 2).join('.')); (G[k] = G[k] || []).push(x); }); const gk = Object.keys(G), g = G[gk[r1 * gk.length | 0]], e = g[(r1 * 9973 % 1) * g.length | 0], nm = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ' ' + (e.textContent || e.value || '').trim().slice(0, 18);
      if (e.tagName === 'SELECT') { if (e.options.length) { e.selectedIndex = r2 * e.options.length | 0; e.dispatchEvent(new Event('change', { bubbles: true })); } return nm + '=' + e.value; }
      if (/INPUT|TEXTAREA/.test(e.tagName) && !/checkbox|radio|button|submit|file/.test(e.type)) { const V = { date: ['2026-12-28', '2026-11-30', '', '2027-02-10'], month: ['2026-11', '2027-01', ''], number: ['0', '-1', '1100', ''], time: ['20:00', ''] }[e.type] || ['', '1100', '가나다', '2026-12-28', "a'b\"<i>", '201A', '99999999999']; e.focus(); e.value = V[r2 * V.length | 0]; ['input', 'change', 'blur'].forEach((t) => e.dispatchEvent(new Event(t, { bubbles: true }))); if (r3 < .3) e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return nm + '←' + e.value; }
      if (e.type === 'file') return null; if (e.tagName === 'A' && /^http/.test(e.getAttribute('href') || '')) return null;
      e.click(); if (r3 > .92) e.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); return nm; }, [R(), R(), R()]).catch((e) => { if (/Execution context|navigation/.test(e.message)) return null; return 'ERR ' + e.message.slice(0, 80); });
    if (act) { trail.push(act); if (trail.length > 40) trail.shift(); }
    await q.waitForTimeout(40 + R() * 110);
    if (n % 6 === 0) { const t = await q.evaluate(() => { const o = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) { const s = x.nodeValue; if (/\bundefined\b|\bNaN\b|\[object |Invalid Date|\bnull\b/.test(s) && x.parentElement && !/SCRIPT|STYLE/.test(x.parentElement.tagName) && x.parentElement.getClientRects().length) o.push(s.trim().slice(0, 100) + ' @' + (x.parentElement.closest('[id]') || {}).id); } return o.slice(0, 3); }).catch(() => []); t.forEach((s) => bug('이상한 글', s)); }
  }
  console.log(APP, W, '누른 수', n, '종류', Object.keys(seen).length, '서버 함수', Object.keys(FN).length, process.env.V ? JSON.stringify(FN) + trail.join(' › ') : ''); await b.close();
})();
