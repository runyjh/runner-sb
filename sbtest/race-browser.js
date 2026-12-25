// 늦은 답 시험: 달 · 주 · 탭 · 고르기 칸을 다른 것으로 바꿨다(답 1.3초) 곧바로 되돌리면(답 0.05초) 처음과 같은 화면이어야 함 — 늦게 온 앞 답이 지금 화면을 덮는 곳을 찾음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움 · 사용: node sbtest/race-browser.js [메뉴,메뉴>탭선택자…]   PORT= V=1
const { chromium } = require('playwright'), PORT = process.env.PORT || 8765;
(async () => {
  const b = await chromium.launch(), q = await b.newPage({ viewport: { width: 1500, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' }); q.on('dialog', (d) => d.accept().catch(() => {})); q.on('popup', (p) => p.close().catch(() => {}));
  q.on('pageerror', (e) => console.log('■ 화면 오류', String(e.stack || e).slice(0, 300)));
  await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/admin/'); await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(3500);
  let lag = 0, live = 0; await q.route(/functions\/v1\/api/, async (r) => { const l = lag; live++; if (l) await new Promise((x) => setTimeout(x, l)); r.continue().catch(() => {}); }); q.on('requestfinished', (r) => { if (/functions\/v1\/api/.test(r.url())) live--; }); q.on('requestfailed', (r) => { if (/functions\/v1\/api/.test(r.url())) live--; });
  const quiet = async (min) => { await q.waitForTimeout(min || 250); let k = 0; for (let i = 0; i < 60 && k < 3; i++) { k = live <= 0 ? k + 1 : 0; await q.waitForTimeout(60); } };
  const text = () => q.evaluate(() => { const v = document.querySelector('main [id^="view-"]:not(.hidden)') || document.body; const val = [...v.querySelectorAll('input,select')].filter((e) => e.getBoundingClientRect().width > 2).map((e) => e.type === 'checkbox' ? e.checked : e.value).join('|'); return v.innerText.replace(/\d\d:\d\d(:\d\d)?/g, '').replace(/[\s]+/g, ' ') + ' ## ' + val; });
  // 바꿀 수 있는 것 목록 → 하나씩 표시
  const list = () => q.evaluate(() => { const v = document.querySelector('main [id^="view-"]:not(.hidden)') || document.body, vis = (e) => { const c = e.getBoundingClientRect(); return c.width > 2 && c.height > 2 && !e.disabled; }; let n = 0; const o = [], path = (e) => { const p = []; while (e && e !== document.body && !(e.id && document.querySelectorAll('#' + CSS.escape(e.id)).length === 1)) { p.unshift(':nth-child(' + ([...e.parentNode.children].indexOf(e) + 1) + ')'); e = e.parentNode; } p.unshift(e === document.body ? 'body' : '#' + CSS.escape(e.id)); return p.join(' > '); };
    v.querySelectorAll('[data-rc]').forEach((e) => e.removeAttribute('data-rc'));
    const add = (kind, a, x) => { const i = ++n; a.setAttribute('data-rc', i); if (x) x.setAttribute('data-rc', i + 'b'); o.push([kind, i, a.id || a.outerHTML.slice(0, 70)]); };
    v.querySelectorAll('select').forEach((e) => { if (vis(e) && e.options.length > 1 && !e.closest('tbody')) add('sel', e); });
    v.querySelectorAll('input[type=month],input[type=date]').forEach((e) => { if (vis(e) && e.value && !e.closest('tbody') && !/copy|new|add/i.test(e.id)) add('date', e); });
    const B = [...v.querySelectorAll('button')].filter(vis); B.forEach((e) => { if (/^[‹◀〈<◂]/.test(e.textContent.trim())) { const x = B.find((y) => y.parentNode === e.parentNode && /[›▶〉>▸]$/.test(y.textContent.trim())); if (x) add('nav', x, e); } });
    v.querySelectorAll('button.on,button.active,[role=tab].on,[aria-selected=true]').forEach((e) => { if (!vis(e)) return; const s = [...e.parentNode.children].filter((y) => y !== e && y.tagName === e.tagName && vis(y) && !/저장|삭제|추가|켜|끄|열기/.test(y.textContent)); if (s.length && s.length < 14) s.slice(0, 5).forEach((x) => { const i = ++n; o.push(['tab', i, (e.id || e.textContent.trim().slice(0, 12)) + ' ↔ ' + x.textContent.trim().slice(0, 12)]); (window.__P = window.__P || {})[i] = path(x); window.__P[i + 'b'] = path(e); }); });
    return o; });
  const step = (k, i, back) => q.evaluate(([k, i, back]) => { const g = (s) => k === 'tab' ? document.querySelector(window.__P[s]) : document.querySelector('[data-rc="' + s + '"]');
    if (k === 'sel' || k === 'date') { const e = (back && window.__id && document.getElementById(window.__id)) || g(i); if (!e || (k === 'date' && !e.value && !back)) return 'x'; if (!back) { e.dataset.was = e.value; if (k === 'sel') e.selectedIndex = (e.selectedIndex + 1) % e.options.length; else e.value = e.type === 'month' ? (e.value.slice(5) === '01' ? '2026-11' : e.value.slice(0, 5) + String(+e.value.slice(5) - 1).padStart(2, '0')) : new Date(+new Date(e.value) - 7 * 864e5).toISOString().slice(0, 10); window.__was = e.dataset.was; window.__id = e.id; } else e.value = window.__was; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return ''; }
    const e = g(back ? i + 'b' : i); if (!e) return 'x'; e.click(); return ''; }, [k, i, back]);
  const all = process.argv[2] ? process.argv[2].split(',') : await q.evaluate(() => [...document.querySelectorAll('.nav a[data-view]')].map((e) => e.dataset.view + (e.dataset.stGo ? '@' + e.dataset.stGo : ''))); let n = 0, bad = 0, skip = 0;
  for (const v of all) { try {
    const go = async () => { await q.evaluate((w) => { document.querySelectorAll('.modal:not(.hidden)').forEach((x) => x.classList.add('hidden')); const [a, st] = w.split('@'); [...document.querySelectorAll('.nav a[data-view="' + a + '"]')].find((x) => (x.dataset.stGo || '') === (st || '')).click(); }, v.split('>')[0]); await quiet(500); for (const s of v.split('>').slice(1)) { await q.evaluate((x) => { const e = document.querySelector(x); if (e) e.click(); }, s); await quiet(400); } };
    await go(); const L = await list();
    for (let j = 0; j < L.length; j++) {
      await go(); const M = await list(), c = M[j]; if (!c || c[2] !== L[j][2]) { skip++; continue; }
      const t1 = await text(); lag = 1300; if (await step(c[0], c[1], false)) { lag = 0; skip++; continue; } await q.waitForTimeout(90); lag = 50; const miss = await step(c[0], c[1], true); lag = 0; await quiet(1500); if (miss) { skip++; if (process.env.V) console.log('건너뜀', v, c.join(' ')); continue; }
      let t2 = await text(); n++; if (t1 !== t2) { await q.waitForTimeout(600); t2 = await text(); }
      if (t1 !== t2) { bad++; let i = 0; while (t1[i] === t2[i]) i++; console.log('■ 다름', v, c[0], c[2].replace(/\s+/g, ' '), '\n   처음:', t1.slice(Math.max(0, i - 40), i + 110), '\n   지금:', t2.slice(Math.max(0, i - 40), i + 110)); }
    }
  } catch (e) { console.log('시험 끊김', v, String(e.message).slice(0, 160)); lag = 0; } }
  console.log('바꿨다 되돌린 수', n, '· 다름', bad, '· 건너뜀', skip); await b.close();
})();
