// 적던 글자가 가만히 두는 동안(자동 새로고침 · 다른 창 갔다 옴) 사라지는지 : PORT= node sbtest/wait-browser.js <폭> <초> [메뉴,메뉴]
//  준비: 시험 서버 (ts989-65-browser.js 와 같음) · 메뉴마다 탭마다 글자 칸을 채우고 시계를 3분 돌린 뒤 비교
const { chromium } = require('playwright');
(async () => {
  const W = +process.argv[2] || 1280, SEC = +process.argv[3] || 200, T0 = Date.now(), b = await chromium.launch(), c = await b.newContext({ viewport: { width: W, height: 900 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' }), q = await c.newPage(); let n = 0, bad = 0;
  await q.clock.install(); await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/'); const w = (ms) => new Promise((r) => setTimeout(r, ms));
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await w(4000);
  const views = process.argv[4] ? process.argv[4].split(',') : await q.evaluate(() => [...new Set([...document.querySelectorAll('[data-view]')].map((e) => e.dataset.view))]);
  const PICK = `(() => { const r = document.querySelector('main [id^="view-"]:not(.hidden)') || document.body; return [...r.querySelectorAll('input,textarea')].filter((e) => { const k = e.getBoundingClientRect(); return k.width > 8 && k.height > 8 && !e.disabled && !e.readOnly && !e.closest('[inert]') && !/checkbox|radio|button|submit|file|date|time|month|range|color/.test(e.type); }).slice(0, 25); })()`;
  const key = `((e) => e.id ? '#' + e.id : JSON.stringify(e.dataset) + (e.name || '') + (e.placeholder || ''))`;
  for (const v of views) {
    if (Date.now() - T0 > SEC * 1000) break;
    await q.evaluate((x) => { const e = document.querySelector('[data-view="' + x + '"]'); if (e) e.click(); }, v); await w(1500);
    const tabs = await q.evaluate(`(() => { const r = document.querySelector('main [id^="view-"]:not(.hidden)') || document.body; return [...r.querySelectorAll('button')].filter((e) => e.getBoundingClientRect().width > 8 && Object.keys(e.dataset).some((k) => /^(cfgt|tab|rtv|sst|stt|cfg|stab|t|pt|st)$/.test(k))).map((e) => { const k = Object.keys(e.dataset)[0]; return '[data-' + k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()) + '="' + e.dataset[k] + '"]'; }).filter((x, i, a) => a.indexOf(x) === i).slice(0, 16); })()`);
    for (const t of [''].concat(tabs)) {
      if (Date.now() - T0 > SEC * 1000) break;
      if (t) { await q.evaluate((s) => { const e = document.querySelector('main ' + s); if (e) e.click(); }, t).catch(() => {}); await w(1500); }
      const m = await q.evaluate(`(() => { const L = ${PICK}; L.forEach((e, j) => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, /numeric|decimal/.test(e.inputMode) || e.type === 'number' ? '7' + j : '시험' + j); e.dispatchEvent(new Event('input', { bubbles: true })); }); return L.length; })()`).catch(() => 0);
      if (!m) continue; n += m; await w(500);
      const was = await q.evaluate(`(() => { const o = {}; ${PICK}.forEach((e) => { o[${key}(e)] = e.value; }); return o; })()`);
      for (let i = 0; i < 3; i++) { await q.clock.fastForward(61000); await q.evaluate(() => { window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); }); await w(1200); }
      const lost = await q.evaluate(`((was) => { const o = {}; ${PICK}.forEach((e) => { o[${key}(e)] = e.value; }); return Object.keys(was).filter((k) => /시험|^7\\d$/.test(was[k]) && o[k] !== was[k]).map((k) => k + ' ' + was[k] + '→' + o[k]); })(${JSON.stringify(was)})`).catch((e) => [String(e).slice(0, 80)]);
      if (lost.length) { bad++; console.log('■ ' + v + ' ' + t + ' → ' + lost.slice(0, 5).join(' · ').slice(0, 300)); }
    }
  }
  console.log('채운 칸 ' + n + ' · 사라진 곳 ' + bad); await b.close();
})();
