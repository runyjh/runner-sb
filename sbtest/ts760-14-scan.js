// (S760-14) 기사앱 글씨 크기 점검기: 모든 화면 × 글씨 배율(폰 설정 「글자 크기」 · 러너 앱 화면의 글자 확대 흉내)에서 칸 밖으로 나가거나 잘리는 곳을 찾음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움 · 사용: node sbtest/ts760-14-scan.js [너비=360] · SCALES=1,1.3,1.5,2 · SHOTS=<폴더>
//  흉내: 보이는 모든 글자의 크기를 배율만큼 곱함 (text-size-adjust: 100% 로 고정한 곳은 그대로 — 폰도 그렇게 함)
const { chromium } = require('playwright'); const fs = require('fs');
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const W = +process.argv[2] || 360, SCALES = (process.env.SCALES || '1,1.3,1.5,2').split(',').map(Number);
const scale = (k) => {
  document.querySelectorAll('[data-fz0]').forEach((e) => { e.style.fontSize = e.dataset.fz1 || ''; delete e.dataset.fz0; delete e.dataset.fz1; });
  if (window.dispatchEvent) window.dispatchEvent(new Event('resize'));
  if (k === 1) return;
  const L = [...document.querySelectorAll('body *')].filter((e) => e.offsetParent !== null || e.tagName === 'BODY').map((e) => { const cs = getComputedStyle(e); return [e, parseFloat(cs.fontSize), (cs.webkitTextSizeAdjust || cs.textSizeAdjust || 'auto')]; });
  L.forEach(([e, f, adj]) => { e.dataset.fz0 = f; e.dataset.fz1 = e.style.fontSize || ''; e.style.fontSize = (adj === '100%' ? f : f * k) + 'px'; });
};
const scan = () => {
  const iw = document.documentElement.clientWidth, out = [];
  const name = (e) => { let s = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''); const p = e.parentElement; if (p && !e.id) s = (p.id ? '#' + p.id : (p.className && typeof p.className === 'string' ? '.' + p.className.trim().split(/\s+/)[0] : p.tagName.toLowerCase())) + ' > ' + s; return s; };
  const scrollX = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if ((o === 'auto' || o === 'scroll') && p.scrollWidth > p.clientWidth) return true; } return false; };
  if (document.documentElement.scrollWidth > iw + 1) out.push(['page', '화면 전체가 옆으로 밀림 ' + document.documentElement.scrollWidth + ' > ' + iw, '']);
  document.querySelectorAll('.view.on *, .pop:not(.hidden) *, .modal:not(.hidden) *').forEach((e) => {
    if (e.offsetParent === null) return; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
    const tx = (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    if ((r.right > iw + 1 || r.left < -1) && !scrollX(e)) { out.push(['out', name(e), tx]); return; }
    const cs = getComputedStyle(e);
    if (e.children.length === 0 && tx && cs.overflowX !== 'visible' && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 1 && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) out.push(['cut', name(e), tx]);
    if (e.children.length === 0 && tx && cs.overflowY === 'hidden' && e.scrollHeight > e.clientHeight + 3 && cs.webkitLineClamp === 'none' && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) out.push(['cutY', name(e), tx]);
    // 높이가 고정된 단추 · 칸 안에서 글자가 위아래로 넘침
    if (/^(BUTTON|A)$/.test(e.tagName) && e.scrollHeight > e.clientHeight + 3 && cs.overflowY === 'visible' && cs.display !== 'inline') out.push(['tall', name(e), tx]);
  });
  const seen = new Set(); return out.filter((x) => { const k = x[0] + '|' + x[1]; if (seen.has(k)) return false; seen.add(k); return true; });
};
(async () => {
  const S = await evq(`var out = {};
try {
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인' && o.loginId; });
  var r0 = readAll_(SH.DRIVERS).filter(function (x) { return x.id === D[0].id; })[0]; writeFields_(SH.DRIVERS, r0._row, { pwSalt: 'c2FsdHNhbHQ=', pwHash: hashPassword_('Test12345', 'c2FsdHNhbHQ='), pwMustChange: '' });
  out.u = { id: D[0].id, loginId: D[0].loginId };
} catch (e) { out.err = String(e && e.message || e); }
JSON.stringify(out);`);
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 16; SM-S948N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36' });
  const q = await ctx.newPage(); q.on('dialog', (d) => d.dismiss());
  const all = [], say = async (view) => {
    for (const k of SCALES) {
      await q.evaluate(scale, k); await q.waitForTimeout(250);
      const r = await q.evaluate(scan); if (process.env.DBG) console.log('  ..', view, k, r.length);
      r.forEach((x) => all.push([view, k].concat(x)));
      if (process.env.SHOTS && k > 1 && r.length) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await q.screenshot({ path: process.env.SHOTS + '/' + view.replace(/\W+/g, '_') + '_' + k + '.png', fullPage: true }); }
    }
    await q.evaluate(scale, 1);
  };
  const home = async () => { await q.evaluate(() => { try { sessionStorage.removeItem('runner.view'); } catch (e) { /* 무시 */ } }); await q.goto('http://127.0.0.1:8765/runner-sb/index.html'); await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.waitForTimeout(1200); await q.evaluate(() => { const p = document.getElementById('pushPop'); if (p) p.classList.add('hidden'); document.querySelectorAll('.pop:not(.hidden), .modal:not(.hidden)').forEach((x) => x.classList.add('hidden')); }); };
  await q.goto('http://127.0.0.1:8765/runner-sb/index.html'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await say('login');
  for (const g of ['signup', 'reset']) { await q.click('[data-go="' + g + '"]'); await q.waitForTimeout(400); await say(g); await q.click('.view.on [data-go="login"]'); await q.waitForTimeout(300); }
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.waitForTimeout(2500);
  await q.evaluate(() => { const p = document.getElementById('pushPop'); if (p) p.classList.add('hidden'); });
  await say('home');
  if (await q.$('#eodBan:not(.hidden)')) { await q.click('#eodBan'); await q.waitForTimeout(1500); await say('eod'); }
  for (const m of ['mSched', 'mPm', 'mBoard', 'mMemo', 'mSettle', 'mMy']) {
    await home(); if (!(await q.$('#' + m))) continue; try { await q.click('#' + m, { timeout: 5000 }); } catch (e) { all.push([m, 0, 'skip', '못 누름', '']); continue; } await q.waitForTimeout(1800); await say(m);
  }
  const mys = await (async () => { await home(); await q.click('#mMy'); await q.waitForTimeout(1200); return q.$$eval('.view.on [data-my]', (L) => L.filter((x) => x.offsetParent !== null).map((x) => x.dataset.my)); })();
  for (const k of mys.filter((x, i, a) => a.indexOf(x) === i && x !== 'logout')) {
    await home(); await q.click('#mMy'); await q.waitForTimeout(900);
    try { await q.click('.view.on [data-my="' + k + '"]', { timeout: 4000 }); } catch (e) { continue; } await q.waitForTimeout(1500); await say('my:' + k);
  }
  await b.close();
  const by = {}; all.forEach((x) => { const k = x[0] + ' ×' + x[1]; (by[k] = by[k] || []).push(x[2] + ' ' + x[3] + (x[4] ? ' 「' + x[4] + '」' : '')); });
  Object.keys(by).forEach((k) => { console.log('■ ' + k + ' (' + by[k].length + ')'); by[k].slice(0, +process.env.MAXL || 12).forEach((l) => console.log('   ' + l)); });
  const n1 = all.filter((x) => x[1] === 1).length, n = all.length;
  console.log('요약: 너비 ' + W + ' · 보통 글씨 ' + n1 + '곳 · 전체 ' + n + '곳');
  if (process.env.STRICT && n) process.exitCode = 1;
})();
