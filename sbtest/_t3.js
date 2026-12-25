// (S990) 기사앱 모양 잘림 점검: 글자 넘침만이 아니라 「칸 테두리 한쪽이 지워짐」 · 「칸이 감싼 틀 밖에서 잘림」까지 본다
//  준비: SB_URL=http://127.0.0.1:8773/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행 · SHOTS=폴더 면 걸린 화면 저장 · W=폭(기본 320,360,412)
const fs = require('fs');
const { chromium } = require('playwright');
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8773/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const scan = () => {
  const out = [], name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + [...e.classList].map((c) => '.' + c).join('') + ' 「' + (e.innerText || '').replace(/\s+/g, ' ').slice(0, 24) + '」';
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect(); if (r.width < 24 || r.height < 16 || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const s = getComputedStyle(e), side = ['Top', 'Right', 'Bottom', 'Left'], w = side.map((k) => (s['border' + k + 'Style'] === 'none' ? 0 : parseFloat(s['border' + k + 'Width'])));
    const off = side.filter((k, i) => !w[i]);
    if (parseFloat(s.borderTopLeftRadius) >= 6 && off.length === 1) out.push('테두리 ' + off[0] + ' 없음: ' + name(e));
    const boxed = w.some(Boolean) || s.backgroundColor !== 'rgba(0, 0, 0, 0)';
    for (let p = e.parentElement; p && boxed && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p); if (o.overflowX === 'visible' && o.overflowY === 'visible') continue;
      const q = p.getBoundingClientRect();
      if ((o.overflowX === 'hidden' && (r.left < q.left - 1 || r.right > q.right + 1)) || (o.overflowY === 'hidden' && (r.top < q.top - 1 || r.bottom > q.bottom + 1))) out.push('틀에 잘림: ' + name(e) + ' ← ' + name(p));
      break;
    }
    if (e.children.length === 0 && (e.innerText || '').trim() && e.clientWidth && e.scrollWidth > e.clientWidth + 1 && s.overflowX !== 'visible') out.push('글자 잘림: ' + name(e));
    if (r.right > innerWidth + 1 || r.left < -1) { let sc = false; for (let p = e.parentElement; p; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible' && p !== document.body && p !== document.documentElement) sc = true; if (!sc) out.push('화면 밖: ' + name(e)); }
  }
  return [...new Set(out)];
};
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts880-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '', found = new Map(), seen = [], skip = [];
  for (const W of (process.env.W || '320,360,412').split(',').map(Number)) {
    for (const u of [S.u, S.x]) {
      const ctx = await b.newContext({ viewport: { width: W, height: 780 } }), q0 = await ctx.newPage(); let q = q0; q.on('dialog', (d) => d.dismiss());
      await q.goto('http://127.0.0.1:8773/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
      await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
      const look = async (label) => { await q.waitForTimeout(900); seen.push(label); const r = await q.evaluate(scan); for (const x of r) if (!found.has(x)) found.set(x, label + ' 폭' + W); if (r.length && shots) await q.screenshot({ path: shots + '/' + label + '_' + W + '.png', fullPage: true }); };
      const click = async (sel) => { const ok = await q.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel); return ok; };
      const state = await ctx.storageState(); let c2 = null;
      const home = async () => { if (c2) await c2.close(); c2 = await b.newContext({ viewport: { width: W, height: 780 }, storageState: state }); q = await c2.newPage(); q.on('dialog', (d) => d.dismiss()); await q.goto('http://127.0.0.1:8773/runner-sb/'); await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' }); };
      const go = async (label, sels) => { await home(); for (const s of sels) { if (!(await click(s))) { skip.push(label + ' (' + s + ')'); return; } await q.waitForTimeout(1200); } await look(label); };
      await look('홈');
      // 홈의 모든 메뉴 단추
      const menus = await q.evaluate(() => [...document.querySelectorAll('#v-home [id^="m"]')].filter((e) => (e.tagName === 'BUTTON' || e.tagName === 'A') && e.checkVisibility()).map((e) => '#' + e.id));
      for (const m of menus) await go('홈' + m.slice(1), [m]);
      for (const t of ['give', 'take', 'chk']) await go('품앗이_' + t, ['#mPm', '#v-pumasi [data-pmt="' + t + '"], [data-pmtabs] [data-pmt="' + t + '"]']);
      for (const g of ['pm', 'st', 'acc']) await go('마이_' + g, ['#mMy', '[data-grp-t="' + g + '"]']);
      for (const k of ['alerts', 'docs', 'info', 'pw', 'snd', 'board']) await go('마이_' + k, ['#mMy', '#v-mypage [data-my="' + k + '"]']);
      // 일감 주기: 쉬는 날 올린 기사 고르기 (처음 · 고른 뒤 · 확인창)
      if (u === S.u) {
        await home(); await click('#pmNew'); await q.waitForFunction(() => document.querySelectorAll('#pfDaySel option').length > 1, null, { timeout: 15000 });
        await q.selectOption('#pfDaySel', S.d5); await q.waitForSelector('#pfAvTop [data-pfdir]', { timeout: 15000 }); await look('일감주기');
        await q.click('#pfAvTop [data-pfdir="' + S.x.id + '"]'); await look('일감주기_고름');
        await q.click('#pfBtn'); await look('일감주기_확인창');
      }
      await ctx.close(); if (c2) await c2.close();
    }
  }
  console.log('본 화면 ' + new Set(seen).size + '종: ' + [...new Set(seen)].join(' '));
  if (skip.length) console.log('못 연 곳: ' + [...new Set(skip)].join(', '));
  for (const [x, at] of found) console.log('FAIL ' + x + '  [' + at + ']');
  console.log(found.size ? found.size + '곳' : 'OK  0곳'); if (found.size) process.exitCode = 1;
  await b.close();
})();
