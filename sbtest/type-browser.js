// 모든 입력칸에 진짜 자판으로 「1234 ⌫ 56」 을 쳐서 12356 이 되는지 (치는 중에 다시 그려 숫자가 섞이거나 커서가 밀리거나 초점을 잃는 칸 찾기)
//  준비: _uisrv.js (SEED=./seed-big.js) · 사용: PORT=8765 node sbtest/type-browser.js <admin|app> <폭> <씨앗> <초>
const { chromium } = require('playwright');
const [, , APP = 'admin', W = '1280', SD = '1', SEC = '60'] = process.argv, PORT = process.env.PORT || 8765;
let r = +SD * 7919 + 1; const R = () => { r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff; return (r >>> 8 & 0xffff) / 65536; };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: +W, height: 900 }, isMobile: +W < 600, hasTouch: +W < 600, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage();
  q.on('dialog', (d) => (R() < .5 ? d.accept('1') : d.dismiss()).catch(() => {}));
  const base = 'http://127.0.0.1:' + PORT;
  await q.goto(base + '/runner-sb/' + (APP === 'admin' ? 'admin/' : ''));
  if (APP === 'admin') { await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(4000); }
  const nav = await q.evaluate(() => [...new Set([...document.querySelectorAll('[data-view]')].map((e) => e.dataset.view))]);
  const T0 = Date.now(), done = {}; let n = 0, tested = 0, view = '';
  while (Date.now() - T0 < +SEC * 1000) {
    if (n++ % (+process.env.EACH || 9) === 0 && nav.length) { view = process.env.VIEW || nav[R() * nav.length | 0]; await q.evaluate((v) => { document.querySelectorAll('.modal:not(.hidden)').forEach((x) => x.classList.add('hidden')); const e = document.querySelector('[data-view="' + v + '"]'); if (e) e.click(); }, view).catch(() => {}); await q.waitForTimeout(700); }
    const L = await q.evaluate(() => { const vis = (e) => { const c = e.getBoundingClientRect(); return c.width > 8 && c.height > 8 && getComputedStyle(e).visibility !== 'hidden'; }; const mods = [...document.querySelectorAll('.modal:not(.hidden)')].filter(vis), root = mods.length ? mods[mods.length - 1] : document.body;
      const seen = {}; document.querySelectorAll('[data-ty]').forEach((e) => e.removeAttribute('data-ty')); return [...root.querySelectorAll('input,textarea')].filter((e) => vis(e) && !e.disabled && !e.readOnly && !/checkbox|radio|button|submit|file|date|time|month|range|color|password/.test(e.type)).map((e, i) => { const k = e.id ? '#' + e.id : (e.className || '') + ' ' + Object.keys(e.dataset).join(',') + (e.dataset.k ? '=' + e.dataset.k : '') + (e.dataset.f ? '=' + e.dataset.f : ''); if (seen[k]) return null; seen[k] = 1; e.setAttribute('data-ty', 'T' + i); return { k, i, ph: e.placeholder, max: e.maxLength, im: e.inputMode, ty: e.type }; }).filter(Boolean); }).catch(() => []);
    for (const x of L) {
      if (done[x.k] || (x.max > 0 && x.max < 5)) continue; done[x.k] = 1; tested++;
      const el = q.locator('[data-ty="T' + x.i + '"]').first(); if (!await el.count().catch(() => 0)) continue;
      try { await el.focus({ timeout: 800 }); } catch (e) { continue; }
      await q.keyboard.press('Control+A'); await q.keyboard.press('Delete');
      for (const c of ['1', '2', '3', '4', 'Backspace', '5', '6']) { await q.keyboard.press(c); await q.waitForTimeout(+process.env.GAP || 70); }
      await q.waitForTimeout(500);
      const v = await q.evaluate(() => { const e = document.activeElement; return { t: e.tagName, id: e.id || Object.keys(e.dataset).join(), v: e.value === undefined ? null : e.value }; }).catch(() => null);
      const d = v && v.v != null ? String(v.v).replace(/[^\d]/g, '') : null;
      if (d !== '12356') console.log('■ ' + view + ' ' + x.k + ' [' + x.ph + ' ' + x.im + ' ' + x.ty + ' max' + x.max + '] → ' + JSON.stringify(v));
      await q.keyboard.press('Control+A'); await q.keyboard.press('Delete');
    }
    await q.evaluate(([a]) => { const vis = (e) => { const c = e.getBoundingClientRect(); return c.width > 2 && c.height > 2; }; const mods = [...document.querySelectorAll('.modal:not(.hidden)')].filter(vis), root = mods.length ? mods[mods.length - 1] : document.querySelector('main [id^="view-"]:not(.hidden)') || document.body; const B = [...root.querySelectorAll('button,summary,tr[data-id],[role=tab],[role=button],td')].filter((e) => vis(e) && !e.disabled && !/로그아웃|초기화|수파베이스|전체 삭제/.test(e.textContent + e.id)); if (B.length) B[a * B.length | 0].click(); }, [R()]).catch(() => {});
    await q.waitForTimeout(+process.env.EACH > 9 ? 180 : 350);
  }
  console.log(APP, W, '친 칸', tested); await b.close();
})();
