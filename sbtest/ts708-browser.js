// (S708) 팝업의 닫는 단추는 하나만: 창에 보이는 [닫기] · [취소] 가 있으면 자동 ✕ 는 숨김 · 닫는 단추가 하나도 없는 창에만 ✕ 가 남음 · 휴대폰 화면은 그대로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  // 모든 창을 하나씩 보이게 해서: ✕ 와 [닫기]/[취소] 가 같이 보이는 창이 없는지 · 닫을 길이 없는 창이 없는지
  const scan = () => p.evaluate(async () => { const re = /^([✕×]\s*)?(닫기|취소|아니오)(\s*[✕×])?$/, out = { all: 0, xOnly: [], both: [], none: [], btn: 0 };
    const raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    for (const m of Array.from(document.querySelectorAll('.modal[id]'))) { out.all++; const was = m.classList.contains('hidden'); m.classList.remove('hidden'); await raf(); await raf();
      const x = m.querySelector(':scope > .m-box > .m-x'), xv = !!x && x.getClientRects().length > 0;
      const bs = Array.from(m.querySelectorAll('button, a.btn')).filter((q) => !q.classList.contains('m-x') && q.getClientRects().length > 0);
      const cl = bs.filter((q) => re.test((q.textContent || '').trim()) || /(Close|Cancel)$/.test(q.id || ''));
      if (xv && cl.length) out.both.push(m.id + ':' + cl.map((q) => q.textContent.trim()).join('/')); else if (xv) out.xOnly.push(m.id); else if (cl.length) out.btn++; else out.none.push(m.id);
      if (was) m.classList.add('hidden'); }
    return out; });
  const s1 = await scan();
  ok(!s1.both.length, '1 PC: ✕ 와 [닫기]·[취소] 가 같이 보이는 창 없음 (전체 ' + s1.all + ' · 단추로 닫는 창 ' + s1.btn + ') ' + s1.both.join(', '));
  ok(!s1.none.length, '2 닫을 길이 없는 창 없음 ' + s1.none.join(','));
  console.log('     ✕ 만 남은 창(닫는 단추가 원래 없던 창): ' + (s1.xOnly.join(', ') || '없음'));
  // 서류 보기 창: [닫기] 그대로 · ✕ 없음 · 겹침 없음
  const doc = await p.evaluate(async () => { const c = document.querySelector('#docClose'), m = c.closest('.modal'); m.classList.remove('hidden'); document.querySelector('#docDl').classList.remove('hidden'); await new Promise((r) => setTimeout(r, 120)); return { id: m.id, cls: c.getClientRects().length > 0, x: m.querySelector('.m-x').getClientRects().length > 0 }; });
  ok(doc.cls && !doc.x, '3 서류 보기 창(' + doc.id + '): [닫기]만 · ✕ 없음');
  if (shots) await p.screenshot({ path: shots + '/S708_서류보기.png', clip: { x: 0, y: 0, width: 1440, height: 300 } });
  await p.click('#docClose'); await p.waitForTimeout(200);
  ok(await p.evaluate((id) => document.getElementById(id).classList.contains('hidden'), doc.id), '4 [닫기]로 닫힘');
  // 안이 다시 그려져 [닫기]가 없어지면 ✕ 가 돌아오고, 다시 생기면 ✕ 가 사라짐
  const dyn = await p.evaluate(async () => { const c = document.querySelector('#docClose'), m = c.closest('.modal'), x = m.querySelector('.m-x'); m.classList.remove('hidden'); const w = () => new Promise((r) => setTimeout(r, 120)); await w();
    const r = { a: x.getClientRects().length > 0 }; c.classList.add('hidden'); await w(); r.b = x.getClientRects().length > 0; c.classList.remove('hidden'); await w(); r.c = x.getClientRects().length > 0; m.classList.add('hidden'); return r; });
  ok(!dyn.a && dyn.b && !dyn.c, '5 [닫기]가 사라지면 ✕ 가 대신 나오고, 다시 생기면 ✕ 는 숨음');
  // 실제 창: 칸 입력 창
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="sched"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForTimeout(4500);
  await p.evaluate(() => { const c = document.querySelector('#sGrid td.c'); c.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
  await p.waitForTimeout(600);
  const ce = await p.evaluate(() => { const m = document.querySelector('.modal:not(.hidden)'); if (!m) return null; const re = /^(닫기|취소)$/; const cl = Array.from(m.querySelectorAll('button')).filter((q) => !q.classList.contains('m-x') && re.test(q.textContent.trim()) && q.getClientRects().length > 0); return { id: m.id, cls: cl.map((q) => q.textContent.trim()), x: m.querySelector('.m-x').getClientRects().length > 0 }; });
  ok(!!ce && !ce.x && ce.cls.length >= 1, '6 칸 입력 창(' + (ce && ce.id) + '): [' + (ce ? ce.cls.join('/') : '') + '] 만 · ✕ 없음');
  if (shots) await p.screenshot({ path: shots + '/S708_칸입력창.png' });
  // 끌어 옮기기는 그대로
  if (ce) { const r = (sel) => p.evaluate((sel) => { const c = document.querySelector(sel).getBoundingClientRect(); return { x: Math.round(c.left), y: Math.round(c.top) }; }, sel); const bs = '#' + ce.id + ' .m-box', m0 = await r(bs), hh = await r(bs + ' h3');
    await p.mouse.move(hh.x + 6, hh.y + 6); await p.mouse.down(); await p.mouse.move(hh.x - 74, hh.y + 36, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(150); const m1 = await r(bs);
    ok(m1.x - m0.x === -80 && m1.y - m0.y === 30, '7 창 끌어 옮기기 그대로 (' + (m1.x - m0.x) + ', ' + (m1.y - m0.y) + ')');
    await p.waitForTimeout(400); await p.evaluate((id) => { const m = document.getElementById(id); const q = Array.from(m.querySelectorAll('button')).filter((z) => /^(닫기|취소)$/.test(z.textContent.trim()) && z.getClientRects().length > 0).pop(); q.click(); }, ce.id); await p.waitForTimeout(250);
    ok(await p.evaluate((id) => document.getElementById(id).classList.contains('hidden'), ce.id), '8 [닫기]로 닫힘'); }
  // 스케줄 점검 팝업(닫는 단추가 ✕ 뿐)은 그대로
  const hasTd = await p.$('#sChk [data-td]:not([disabled])');
  if (hasTd) { await hasTd.click(); await p.waitForTimeout(250); const sp = await p.evaluate(() => { const x = document.querySelector('#sChkBox [data-chkx]'); return !!x && x.getClientRects().length > 0; }); ok(sp, '9 스케줄 점검 팝업의 ✕ 는 그대로 (닫는 단추가 그것뿐)'); await p.keyboard.press('Escape'); } else ok(true, '9 (건너뜀)');
  // 휴대폰 화면 모드: 그대로
  const mob = await p.evaluate(async () => { document.documentElement.classList.add('m'); const c = document.querySelector('#docClose'), m = c.closest('.modal'); m.classList.remove('hidden'); await new Promise((r) => setTimeout(r, 100)); const r = { cls: c.getClientRects().length > 0, x: m.querySelector('.m-x').getClientRects().length > 0 }; m.classList.add('hidden'); document.documentElement.classList.remove('m'); return r; });
  ok(mob.cls && !mob.x, '10 휴대폰 화면: [닫기] 그대로 · ✕ 없음');
  ok(!errs.length, '11 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
