// 특수글자 점검: 서버 답의 이름 · 메모 · 제목 · 사유 같은 글에 따옴표와 꺾쇠를 붙여 화면을 두루 눌러 봄 → 글자가 아니라 화면 요소로 들어가면(칸이 깨지거나 남의 글이 실행됨) 보고
//  준비: SEED=./seed-big.js _uisrv.js · 사용: node sbtest/scan-esc-browser.js [admin|app] [초] [몇째/몇] [기사 토큰(app)]
const { chromium } = require('playwright'); const PORT = process.env.PORT || 8765, APP = process.argv[2] || 'admin', SEC = +process.argv[3] || 60, [PA, PN] = (process.argv[4] || '0/1').split('/').map(Number), TK = process.argv[5] || '';
const X = '"\'><i class=xq>', KEY = /name|memo|text|title|body|reason|content|author|note|desc|label|poster|addr|remark|area|crew|vendor|bank|biz|ceo|item|spec|cut|link|want|driver$|sub$|who|by$|detail|info|what|admin/i;
const bad = (v, k) => Array.isArray(v) ? v.map((x) => bad(x, k)) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).map((x) => [x, bad(v[x], x)])) : typeof v === 'string' && v && KEY.test(k || '') && !/^[\d.,:\- |]*$|^https?:|^data:|^[A-Za-z_]+$/.test(v) && v.length < 300 ? v + X : v;
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: APP === 'app' ? { width: 390, height: 820 } : { width: 1280, height: 860 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(), T0 = Date.now(); let on = false, n = 0;
  q.on('dialog', (d) => d.dismiss().catch(() => {})); q.on('popup', (p) => p.close().catch(() => {}));
  await q.addInitScript(() => { window.__xq = {}; window.__see = new Set(); const look = () => { document.querySelectorAll('td, b, span, small, div, option, button').forEach((e) => { if (!e.children.length && e.textContent.includes('<i class=xq>')) window.__see.add(e.tagName + (e.closest('[id]') || {}).id); }); document.querySelectorAll('i.xq').forEach((e) => { const p = []; for (let x = e.parentElement, k = 0; x && k < 5; x = x.parentElement, k++) p.push(x.tagName.toLowerCase() + (x.id ? '#' + x.id : x.className && typeof x.className === 'string' ? '.' + x.className.split(' ')[0] : '')); const key = p.join(' < '); if (!window.__xq[key]) window.__xq[key] = (e.parentElement.outerHTML || '').slice(0, 260); }); }; let lt = 0; new MutationObserver(() => { if (!lt) lt = setTimeout(() => { lt = 0; look(); }, 120); }).observe(document, { childList: true, subtree: true }); });
  await q.route(/functions\/v1\/api/, async (r) => { if (!on) return r.fallback().catch(() => {}); try { const a = await r.fetch(), t = await a.text(); let j; try { j = JSON.parse(t); } catch (e) { return r.fulfill({ response: a, body: t }); } n++; if (j.r && typeof j.r === 'string') { try { j.r = JSON.stringify(bad(JSON.parse(j.r))); } catch (e) { /* 글자 답 */ } } else j = bad(j); return r.fulfill({ response: a, body: JSON.stringify(j) }); } catch (e) { return r.fallback().catch(() => {}); } });
  if (APP === 'app') { await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/'); await q.evaluate((t) => localStorage.setItem('runner.token', t), TK); on = true; await q.reload(); await q.waitForTimeout(4000); if (process.env.SHOT) await q.screenshot({ path: process.env.SHOT }); }
  else {
    await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/admin/');
    await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
    await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); on = true; await q.click('#lgBtn');
    await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 }); await q.waitForTimeout(1500);
  }
  const NAV = APP === 'app' ? '[data-go], [data-nav], .tabbar button, .menu button' : '.nav a[data-view]', N = await q.evaluate((s) => document.querySelectorAll(s).length, NAV); let tried = 0;
  const shut = () => q.evaluate(() => { document.querySelectorAll('.modal:not(.hidden)').forEach((e) => e.classList.add('hidden')); });
  const mine = [...Array(N).keys()].filter((i) => i % PN === PA);
  for (const i of mine) {
    const END = T0 + SEC * 1000 * (mine.indexOf(i) + 1) / mine.length; await shut(); await q.evaluate(([s, k]) => { const e = document.querySelectorAll(s)[k]; if (e) e.click(); }, [NAV, i]); await q.waitForTimeout(900);
    for (let k = 0; Date.now() < END; k++) {
      const r = await q.evaluate(([k, admin]) => { const v = admin ? [...document.querySelectorAll('.modal:not(.hidden)')].filter((e) => e.getBoundingClientRect().width > 2).pop() || [...document.querySelectorAll('[id^="view-"]')].find((e) => e.getBoundingClientRect().width > 2) : document.body; if (!v) return 0; const seen = {}; window.__done = window.__done || {}; const L = [...v.querySelectorAll('button, a, .tab, tr[data-id], td.c, tbody tr, .card, summary, select')].filter((e) => { if (e.getBoundingClientRect().width < 3 || e.disabled || /로그아웃|삭제|탈퇴|퇴사/.test(e.textContent.slice(0, 30)) || /^http/.test(e.getAttribute('href') || '')) return false; const g = v.id + e.tagName + (e.id || '') + e.className + Object.keys(e.dataset).join() + (e.closest('tr') ? '' : e.textContent.slice(0, 8)); seen[g] = (seen[g] || 0) + 1; e.__g = g + seen[g]; return seen[g] <= 2 && !window.__done[e.__g]; }); const e = L[0]; if (!e) return 0; window.__done[e.__g] = 1; e.click(); return 1; }, [k, APP !== 'app']);
      if (!r) { const m = await q.evaluate(() => [...document.querySelectorAll('.modal:not(.hidden)')].some((e) => e.getBoundingClientRect().width > 2)); if (!m) break; await shut(); continue; } tried++; await q.waitForTimeout(220);
    }
  }
  const o = await q.evaluate(() => window.__xq), see = await q.evaluate(() => window.__see.size); Object.keys(o).forEach((k) => console.log('■ ' + k + '\n     ' + o[k].replace(/\s+/g, ' ')));
  console.log('눌러 본 것', tried, '· 바꾼 답', n, '· 메뉴', N, '· 붙인 글이 글자로 보인 자리', see, '· 이상', Object.keys(o).length); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
