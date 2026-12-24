// 입력 칸 훑기: 관리자 모든 메뉴 · 탭의 보이는 글자 칸에 「12」를 치고 0.7초 쉬었다 「34」를 이어 쳐서, 칸이 다시 그려지며 글자가 뒤섞이거나 사라지는 곳을 찾음 (S989-21 같은 것)
// 준비: ts989-18-browser.js 와 같음 · node sbtest/scan-type-browser.js [몇 번째 묶음] [묶음 수]
const { chromium } = require('playwright');
const part = +process.argv[2] || 0, parts = +process.argv[3] || 1, END = Date.now() + (+process.env.SEC || 95) * 1000;
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1360, height: 900 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage();
  q.on('dialog', (d) => d.accept().catch(() => {}));
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 }); await q.waitForTimeout(2000);
  const navs = await q.evaluate(() => [...document.querySelectorAll('.nav a[data-view]')].map((a, i) => [i, a.textContent.trim()]));
  const seen = new Set(); let n = 0, bad = 0;
  const scan = async (where) => {
    const L = await q.evaluate(() => [...document.querySelectorAll('input:not([type]),input[type=text],input[type=number],input[type=search],input[type=tel],textarea')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 5 && r.height > 5 && !e.disabled && !e.readOnly && getComputedStyle(e).visibility !== 'hidden'; }).map((e) => {
      const at = [...e.attributes].filter((a) => /^data-|^id$/.test(a.name)).map((a) => [a.name, a.value]); const k = e.id ? '#' + e.id : at.map((a) => a[0]).sort().join('+') || e.className; return { at, k, tag: e.tagName }; }));
    const cnt = {};
    for (const x of L) {
      if (Date.now() > END) return; const key = where.split(' › ')[0] + '|' + x.k; if (seen.has(key)) continue; seen.add(key);
      if (!x.at.length) continue;
      const sel = x.tag.toLowerCase() + x.at.map((a) => '[' + a[0] + '="' + a[1].replace(/["\\]/g, '\\$&') + '"]').join('');
      try {
        const f = q.locator(sel).first(); await f.click({ timeout: 1500 }); await q.keyboard.press('Control+a'); await q.keyboard.press('Delete'); await q.waitForTimeout(80); await q.keyboard.type('12', { delay: 30 }); await q.waitForTimeout(700); await q.keyboard.type('34', { delay: 30 }); await q.waitForTimeout(120);
        n++; if (process.env.LOG) console.log('· ' + where + ' ' + x.k); const v = await q.evaluate((s) => { const e = document.querySelector(s); return e ? e.value : null; }, sel);
        if (v === null || v.replace(/\D/g, '') !== '1234') { bad++; console.log('■ ' + where + ' ' + x.k + ' → ' + JSON.stringify(v)); }
        await q.keyboard.press('Control+a'); await q.keyboard.press('Delete'); await q.waitForTimeout(60);
      } catch (e) { if (process.env.LOG) console.log('  못 침 ' + where + ' ' + x.k); }
    }
  };
  for (const [i, name] of navs) {
    if (i % parts !== part) continue; if (Date.now() > END) { console.log('시간 끝: ' + name + ' 부터 못 봄'); break; }
    await q.evaluate((k) => { document.querySelectorAll('.modal:not(.hidden)').forEach((m) => m.classList.add('hidden')); document.querySelectorAll('.nav a[data-view]')[k].click(); }, i); await q.waitForTimeout(1500); await scan(name);
    const tabs = await q.evaluate(() => { const s = [...document.querySelectorAll('main section[id^="view-"], section[id^="view-"]')].find((x) => x.getClientRects().length); return s ? [...s.querySelectorAll('.tab, .tabs button, [role=tab]')].filter((x) => x.getClientRects().length).map((x, j) => { x.dataset.scn = j; return x.textContent.trim().slice(0, 14); }) : []; });
    for (let j = 0; j < tabs.length && Date.now() < END; j++) { const okk = await q.evaluate((k) => { const x = document.querySelector('[data-scn="' + k + '"]'); if (x) x.click(); return !!x; }, j); if (okk) { await q.waitForTimeout(900); await scan(name + ' › ' + tabs[j]); } }
  }
  if (Date.now() > END) console.log('시간 모자람');
  console.log('친 칸 ' + n + ' · 이상 ' + bad); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
