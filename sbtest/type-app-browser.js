// 로그인한 기사앱의 화면을 하나씩 열어 모든 입력칸에 진짜 자판으로 쳐 봄: 끝에서 치기 · 가운데 고치기 · 한글 조합 (다시 그려 글자가 섞이거나 커서가 밀리는 칸 찾기)
//  준비: _uisrv.js (SEED=./seed-big.js) · 사용: PORT=8765 node sbtest/type-app-browser.js [기사 순번]
const { chromium } = require('playwright'), PORT = process.env.PORT || 8765, SD = +process.argv[2] || 3;
const OPEN = { myedit: 'openMyEdit()', give: "openGive('me')", give2: "openGive('give')", quick: 'openPmQuick()', form: 'openPmForm()', eod: 'openEod()', pumasi: 'openPumasi()', board: 'openBoard()', bdform: 'openBdForm()', memo: 'openMemo()', guide: 'openGuide()', sched: 'openSched()', docs: 'openDocs()', settle: 'openSettle()', pw: 'openChangePw()', notices: 'openNotices()' };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 900 }, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul' }), q = await c.newPage(), cdp = await c.newCDPSession(q), base = 'http://127.0.0.1:' + PORT; let bad = 0, n = 0;
  q.on('dialog', (d) => d.dismiss().catch(() => {}));
  await c.route('**/runner-sb/**', async (r) => { const s = await r.fetch(), t = await s.text(); if (!/function openGive\(mode, from\) \{/.test(t)) return r.fulfill({ response: s }); return r.fulfill({ response: s, body: t.replace('function openGive(mode, from) {', 'window.__run = (x) => eval(x); function openGive(mode, from) {') }); });
  await q.goto(base + '/runner-sb/');
  const tok = await (await fetch(base + '/__eval', { method: 'POST', body: "(function(){var L=readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]/.test(o.baseRoute)});return createSession_(L[" + SD + '].id,true).token})()' })).json();
  await q.evaluate((t) => localStorage.setItem('runner.token', t), tok);
  const act = () => q.evaluate(() => { const e = document.activeElement; return { t: e.tagName, id: e.id || Object.keys(e.dataset).join(), v: e.value === undefined ? null : e.value }; });
  const wipe = async () => { await q.keyboard.press('Control+A'); await q.keyboard.press('Delete'); };
  for (const k in OPEN) {
    await q.reload(); await q.waitForTimeout(3500); const e = await q.evaluate((x) => { try { window.__run(x); return ''; } catch (e) { return String(e); } }, OPEN[k]); await q.waitForTimeout(2000);
    const L = await q.evaluate(() => [...document.querySelectorAll('input,textarea')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 8 && r.height > 8 && !e.disabled && !e.readOnly && !/checkbox|radio|button|submit|file|date|time|month|range|color/.test(e.type); }).slice(0, 25).map((e, i) => { e.setAttribute('data-ty', 'T' + i); return { i, k: e.id || JSON.stringify(e.dataset).slice(0, 60), im: e.inputMode, ty: e.type, max: e.maxLength }; }));
    console.log('· ' + k + (e ? ' ' + e : '') + ' 칸 ' + L.length + ' ' + L.map((x) => x.k).join(' '));
    for (const x of L) {
      const el = q.locator('[data-ty="T' + x.i + '"]').first(); n++; if (x.max > 0 && x.max < 6) continue;
      try { await el.focus({ timeout: 800 }); } catch (er) { console.log('  초점 못 줌 ' + x.k); continue; }
      const say = (w, a) => { bad++; console.log('■ ' + k + ' ' + x.k + ' ' + w + ' → ' + JSON.stringify(a)); };
      await wipe(); for (const h of ['1', '2', '3', '4', 'Backspace', '5', '6']) { await q.keyboard.press(h); await q.waitForTimeout(60); } await q.waitForTimeout(350);
      let a = await act(); if (String(a.v).replace(/\D/g, '') !== '12356') say('끝에서 치기', a);
      if (x.ty !== 'number') { const p = await q.evaluate(() => { const e = document.activeElement; let p = 0, k = 2; while (k && p < e.value.length) if (/\d/.test(e.value[p++])) k--; try { e.setSelectionRange(p, p); } catch (er) { /* */ } return p; }); void p;
        for (const h of ['Backspace', '7', '8']) { await q.keyboard.press(h); await q.waitForTimeout(60); } await q.waitForTimeout(350); a = await act(); if (String(a.v).replace(/\D/g, '') !== '178356' && !(x.max === 6)) say('가운데 고치기', a); }
      if (!/number|tel|password|email/.test(x.ty) && !/numeric|decimal|tel/.test(x.im)) { await wipe(); for (const s of [['ㅎ', '하', '한'], ['ㄱ', '그', '글'], ['ㅍ', '표']]) { for (const t of s) { await cdp.send('Input.imeSetComposition', { text: t, selectionStart: 1, selectionEnd: 1 }); await q.waitForTimeout(50); } await cdp.send('Input.insertText', { text: s[s.length - 1] }); await q.waitForTimeout(50); } await q.waitForTimeout(350); a = await act(); if (a.v !== '한글표') say('한글', a); }
      await wipe();
    }
  }
  console.log('친 칸 ' + n + ' · 이상 ' + bad); await b.close();
})();
