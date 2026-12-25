// 모든 입력칸에 진짜 자판으로 「1234 ⌫ 56」 을 쳐서 12356 이 되는지 (치는 중에 다시 그려 숫자가 섞이거나 커서가 밀리거나 초점을 잃는 칸 찾기)
//  HAN=1 = 숫자 대신 한글 조합으로 「한글표」 를 침 (조합 중에 다시 그리는 칸 찾기)
//  MID=1 = 친 숫자의 가운데를 고쳐 봄 (커서 밀림 찾기)
//  준비: _uisrv.js (SEED=./seed-big.js) · 사용: PORT=8765 node sbtest/type-browser.js <admin|app> <폭> <씨앗> <초>
const { chromium } = require('playwright');
const [, , APP = 'admin', W = '1280', SD = '1', SEC = '60'] = process.argv, PORT = process.env.PORT || 8765;
let r = +SD * 7919 + 1; const R = () => { r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff; return (r >>> 8 & 0xffff) / 65536; };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: +W, height: 900 }, isMobile: +W < 600, hasTouch: +W < 600, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(), cdp = await q.context().newCDPSession(q);
  q.on('dialog', (d) => (R() < .5 ? d.accept('1') : d.dismiss()).catch(() => {}));
  const base = 'http://127.0.0.1:' + PORT;
  await q.goto(base + '/runner-sb/' + (APP === 'admin' ? 'admin/' : ''));
  if (APP === 'admin') { await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(4000); }
  else { const tok = await (await fetch(base + '/__eval', { method: 'POST', body: "(function(){var L=readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]/.test(o.baseRoute)});return createSession_(L[" + (+SD % 60) + "].id,true).token})()" })).json();
    await q.evaluate((t) => localStorage.setItem('runner.token', t), typeof tok === 'string' ? tok.replace(/^"|"$/g, '') : tok.token || tok.out || tok.result || ''); await q.reload(); await q.waitForTimeout(5000); }
  const nav = await q.evaluate(() => [...new Set([...document.querySelectorAll('[data-view]')].map((e) => e.dataset.view))]);
  const T0 = Date.now(), done = {}; let n = 0, tested = 0, view = '';
  while (Date.now() - T0 < +SEC * 1000) {
    if (APP !== 'admin' && n && n % (+process.env.EACH || 9) === 0) { await q.reload().catch(() => {}); await q.waitForTimeout(3500); }
    if (n++ % (+process.env.EACH || 9) === 0 && nav.length) { view = process.env.VIEW || nav[R() * nav.length | 0]; await q.evaluate((v) => { document.querySelectorAll('.modal:not(.hidden)').forEach((x) => x.classList.add('hidden')); const e = document.querySelector('[data-view="' + v + '"]'); if (e) e.click(); }, view).catch(() => {}); await q.waitForTimeout(700); }
    const L = await q.evaluate(() => { const vis = (e) => { const c = e.getBoundingClientRect(); return c.width > 8 && c.height > 8 && getComputedStyle(e).visibility !== 'hidden'; }; const mods = [...document.querySelectorAll('.modal:not(.hidden)')].filter(vis), root = mods.length ? mods[mods.length - 1] : document.body;
      const seen = {}; document.querySelectorAll('[data-ty]').forEach((e) => e.removeAttribute('data-ty')); return [...root.querySelectorAll('input,textarea')].filter((e) => vis(e) && !e.disabled && !e.readOnly && !/checkbox|radio|button|submit|file|date|time|month|range|color|password/.test(e.type)).map((e, i) => { const k = e.id ? '#' + e.id : (e.className || '') + ' ' + Object.keys(e.dataset).join(',') + (e.dataset.k ? '=' + e.dataset.k : '') + (e.dataset.f ? '=' + e.dataset.f : ''); if (seen[k]) return null; seen[k] = 1; e.setAttribute('data-ty', 'T' + i); return { k, i, ph: e.placeholder, max: e.maxLength, im: e.inputMode, ty: e.type }; }).filter(Boolean); }).catch(() => []);
    for (const x of L) {
      if (done[x.k] || (x.max > 0 && x.max < 5)) continue; done[x.k] = 1; tested++;
      const el = q.locator('[data-ty="T' + x.i + '"]').first(); if (!await el.count().catch(() => 0)) continue;
      try { await el.focus({ timeout: 800 }); } catch (e) { continue; }
      await q.keyboard.press('Control+A'); await q.keyboard.press('Delete');
      if (process.env.HAN) { // 한글 조합 (ㅎ → 하 → 한 · 확정 …): 조합 중에 다시 그리거나 값을 바꾸면 자모가 갈라지거나 글자가 겹침
        if (/tel|number|email|url/.test(x.ty) || /numeric|decimal|tel/.test(x.im)) continue;
        for (const [steps, fin] of [[['ㅎ', '하', '한'], '한'], [['ㄱ', '그', '글'], '글'], [['ㅍ', '표'], '표']]) {
          for (const t of steps) { await cdp.send('Input.imeSetComposition', { text: t, selectionStart: 1, selectionEnd: 1 }).catch(() => {}); await q.waitForTimeout(+process.env.GAP || 70); }
          await cdp.send('Input.insertText', { text: fin }).catch(() => {}); await q.waitForTimeout(+process.env.GAP || 70);
        }
        await q.waitForTimeout(400);
        const h = await q.evaluate(() => { const e = document.activeElement; return { t: e.tagName, id: e.id || Object.keys(e.dataset).join(), v: e.value === undefined ? null : e.value }; }).catch(() => null);
        if (!h || h.v !== '한글표') console.log('■ ' + view + ' ' + x.k + ' [' + x.ph + ' ' + x.ty + ' max' + x.max + '] → ' + JSON.stringify(h));
        await q.keyboard.press('Control+A'); await q.keyboard.press('Delete'); continue;
      }
      if (process.env.MID) { // 가운데 고치기: 123456 → 커서를 가운데로 → 9 넣고 두 글자 지우고 78 → 1278456 (다시 쓰면서 커서가 끝으로 밀리면 다른 숫자가 됨)
        for (const c of ['1', '2', '3', '4', '5', '6']) { await q.keyboard.press(c); await q.waitForTimeout(40); }
        await q.waitForTimeout(150);
        const v0 = await q.evaluate(() => { const e = document.activeElement; if (!('selectionStart' in e) || e.selectionStart == null) return e.value; let p = 0, k = 3; const v = e.value; while (k && p < v.length) { if (/\d/.test(v[p])) k--; p++; } e.setSelectionRange(p, p); return v; }).catch(() => null);
        if (String(v0).replace(/\D/g, '') !== '123456') continue; // 여섯 자리를 못 넣는 칸
        for (const c of ['9', 'Backspace', 'Backspace', '7', '8']) { await q.keyboard.press(c); await q.waitForTimeout(+process.env.GAP || 70); }
        await q.waitForTimeout(400);
        const m = await q.evaluate(() => { const e = document.activeElement; return { t: e.tagName, id: e.id || Object.keys(e.dataset).join(), v: e.value === undefined ? null : e.value }; }).catch(() => null);
        if (!m || String(m.v).replace(/\D/g, '') !== '1278456') console.log('■ ' + view + ' ' + x.k + ' [' + x.ph + ' ' + x.im + ' ' + x.ty + ' max' + x.max + '] ' + v0 + ' → ' + JSON.stringify(m));
        await q.keyboard.press('Control+A'); await q.keyboard.press('Delete'); continue;
      }
      for (const c of ['1', '2', '3', '4', 'Backspace', '5', '6']) { await q.keyboard.press(c); await q.waitForTimeout(+process.env.GAP || 70); }
      await q.waitForTimeout(500);
      const v = await q.evaluate(() => { const e = document.activeElement; return { t: e.tagName, id: e.id || Object.keys(e.dataset).join(), v: e.value === undefined ? null : e.value }; }).catch(() => null);
      const d = v && v.v != null ? String(v.v).replace(/[^\d]/g, '') : null;
      if (d !== '12356') console.log('■ ' + view + ' ' + x.k + ' [' + x.ph + ' ' + x.im + ' ' + x.ty + ' max' + x.max + '] → ' + JSON.stringify(v));
      await q.keyboard.press('Control+A'); await q.keyboard.press('Delete');
    }
    await q.evaluate(([a]) => { const vis = (e) => { const c = e.getBoundingClientRect(); return c.width > 2 && c.height > 2; }; const mods = [...document.querySelectorAll('.modal:not(.hidden)')].filter(vis), root = mods.length ? mods[mods.length - 1] : document.querySelector('main [id^="view-"]:not(.hidden)') || document.body, top = root === document.body; const B = [...root.querySelectorAll('button,summary,tr[data-id],[role=tab],[role=button],td' + (top ? ',[data-go],[data-view]' : ''))].filter((e) => vis(e) && (!top || (() => { const c = e.getBoundingClientRect(), h = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2); return !h || e.contains(h) || h.contains(e) || c.top > innerHeight; })()) && !e.disabled && !/로그아웃|초기화|수파베이스|전체 삭제/.test(e.textContent + e.id)); if (B.length) B[a * B.length | 0].click(); }, [R()]).catch(() => {});
    await q.waitForTimeout(+process.env.EACH > 9 ? 180 : 350);
  }
  console.log(APP, W, '친 칸', tested); await b.close();
})();
