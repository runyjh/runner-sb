// 늦은 답 점검 (관리자): 메뉴마다 단추 하나를 누르고 답이 오기 전에 바로 다른 메뉴로 감 → 늦게 온 답이 화면을 바꾸거나 창을 새로 띄우면 보고
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움 · 사용: node sbtest/scan-late-admin-browser.js [초] [몇째/몇]
const { chromium } = require('playwright'); const PORT = process.env.PORT || 8765, SEC = +process.argv[2] || 60, [PA, PN] = (process.argv[3] || '0/1').split('/').map(Number);
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 860 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(), T0 = Date.now(); let delay = 0, calls = [];
  q.on('dialog', (d) => d.dismiss().catch(() => {})); q.on('popup', (p) => p.close().catch(() => {}));
  await q.route(/functions\/v1\/api/, async (r) => { const d = delay; if (d) { calls.push((JSON.parse(r.request().postData() || '{}').fn) || ''); await new Promise((ok) => setTimeout(ok, d)); } return r.fallback().catch(() => {}); });
  await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 }); await q.waitForTimeout(1500);
  const state = () => q.evaluate(() => { const vis = (e) => e.getBoundingClientRect().width > 2, v = [...document.querySelectorAll('[id^="view-"]')].filter(vis).map((e) => e.id).join(','), o = [...document.querySelectorAll('.modal, .pop, body > div')].filter((e) => { const c = getComputedStyle(e); if (c.position !== 'fixed' || c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0 || !vis(e) || /toast|busy|loading|uiBar/i.test(e.id + e.className)) return false; const r = e.getBoundingClientRect(); return r.width * r.height > 60000; }).map((e) => e.id || e.className); return { v, o }; });
  const shut = () => q.evaluate(() => { document.querySelectorAll('.modal:not(.hidden)').forEach((e) => e.classList.add('hidden')); document.querySelectorAll('body > div[id$="Ov"]').forEach((e) => e.remove()); });
  const N = await q.evaluate(() => [...document.querySelectorAll('.nav a[data-view]')].map((a, i) => [i, a.dataset.view, a.dataset.stGo || '', a.textContent.trim().slice(0, 12)])), nav = (i) => q.evaluate((k) => document.querySelectorAll('.nav a[data-view]')[k].click(), i);
  const LIST = 'button, a, .tab, tr[data-id], [data-k], td.c, tbody tr'; let tried = 0, sent = 0; const seen = {};
  const press = (k) => q.evaluate(([S, i]) => { const v = [...document.querySelectorAll('[id^="view-"]')].find((e) => e.getBoundingClientRect().width > 2), seen = {}, L = [...v.querySelectorAll(S)].filter((e) => { if (e.getBoundingClientRect().width < 3 || e.disabled || /저장|삭제|지우|지움|초기화|로그아웃|마감|확정|보내|되돌/.test(e.textContent.slice(0, 30)) || /^http/.test(e.getAttribute('href') || '')) return false; const g = e.tagName + e.className + Object.keys(e.dataset).join(); seen[g] = (seen[g] || 0) + 1; return seen[g] <= 2; }); const e = L[i]; if (!e) return null; const nm = (e.id || Object.keys(e.dataset)[0] || e.className || e.tagName) + ' ' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 24); e.click(); return nm; }, [LIST, k]);
  const mine = N.filter((x, i) => i % PN === PA);
  for (const m of mine) {
    const other = N.find((x) => x[1] === (m[1] === 'memo' ? 'notice' : 'memo'))[0], END = T0 + SEC * 1000 * (mine.indexOf(m) + 1) / mine.length; // 메뉴마다 시간을 똑같이
    let k = 0; for (; Date.now() < END; k++) {
      delay = 0; await nav(m[0]); await q.waitForTimeout(k ? 350 : 1100); await shut();
      calls = []; delay = 500; const nm = await press(k); if (nm === null) break; tried++; await q.waitForTimeout(50); if (!calls.length) { delay = 0; await shut(); continue; } sent++;
      const fn = calls.slice(0, 3).join('+'); await shut(); await nav(other); await q.waitForTimeout(40); const s2 = await state(); delay = 0; await q.waitForTimeout(720); const s3 = await state(), add = s3.o.filter((x) => !s2.o.includes(x));
      if (s2.v !== s3.v || add.length) { const key = m[3] + ' › ' + nm; if (!seen[key]) { seen[key] = 1; console.log('■ ' + key + ' [' + fn + ']  ' + s2.v + ' → ' + s3.v + (add.length ? ' · 뜬 창 ' + add : '')); } }
    }
    console.log('  ' + m[3] + ': ' + k + '개까지' + (Date.now() >= END ? ' (시간 모자람)' : ' (모두)'));
  }
  console.log('눌러 본 것', tried, '· 서버를 부른 것', sent, '· 이상', Object.keys(seen).length); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
