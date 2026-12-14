// (S701) 스케줄 위 「오늘 PDD」 = 한 줄 (묶음마다 건수 버튼) · 누르면 팝업에 한 줄씩 · 올리면 미리보기 · 팝업은 제목 줄을 끌어 옮김 (공통 창도)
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
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="sched"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForTimeout(5000);
  const rect = (sel) => p.evaluate((sel) => { const x = document.querySelector(sel); if (!x) return null; const r = x.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; }, sel);
  const st = () => p.evaluate(() => { const x = document.querySelector('#sChkBox'); return { open: !x.classList.contains('hidden') && x.classList.contains('pop'), h: (x.querySelector('.chk-h b') || {}).textContent || '', n: (x.querySelector('.chk-h i') || {}).textContent || '', rows: x.querySelectorAll('.tdl .trw').length }; });
  const d = await p.evaluate(() => { const t = document.querySelector('#sChk .tday'); if (!t) return null; const ks = Array.from(t.querySelectorAll('[data-td]')); const tops = ks.concat([t.querySelector('.pddp')]).map((x) => Math.round(x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2)); return { one: t.classList.contains('one'), n: ks.length, on: ks.filter((x) => !x.disabled).map((x) => x.dataset.td), h: Math.round(t.getBoundingClientRect().height), line: Math.max.apply(null, tops) - Math.min.apply(null, tops), grid: !!t.querySelector('.tgrid'), fold: !!document.querySelector('#sTodayTg'), txt: t.textContent.replace(/\s+/g, ' ').trim() }; });
  ok(!!d && d.one && d.n === 7, '1 오늘 PDD 줄에 묶음 버튼 7개 (' + (d ? d.txt : '없음') + ')');
  ok(!!d && !d.grid && !d.fold && d.h <= 48 && d.line <= 3, '2 카드 없이 한 줄 (높이 ' + (d && d.h) + 'px · 줄 어긋남 ' + (d && d.line) + ')');
  if (shots) await p.screenshot({ path: shots + '/S701_한줄.png', clip: { x: 0, y: 0, width: 1440, height: 420 } });
  ok(!!d && d.on.length > 0, '3 누를 수 있는 묶음: ' + (d ? d.on.join(' ') : ''));
  const k = d.on[0], sel = '#sChk [data-td="' + k + '"]';
  // 미리보기
  await p.hover(sel); await p.waitForTimeout(250);
  const tip = await p.evaluate(() => { const x = document.querySelector('#sTdTip'); return x && !x.classList.contains('hidden') ? { n: x.querySelectorAll('.tr').length, t: x.textContent.slice(0, 80) } : null; });
  ok(!!tip && tip.n > 0, '4 마우스를 올리면 미리보기 (' + (tip ? tip.n + '줄 · ' + tip.t : '안 뜸') + ')');
  if (shots) await p.screenshot({ path: shots + '/S701_미리보기.png', clip: { x: 0, y: 0, width: 1440, height: 420 } });
  await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(100);
  ok(await p.evaluate(() => document.querySelector('#sTdTip').classList.contains('hidden')), '4b 화면 크기가 바뀌면 미리보기 닫힘');
  const top0 = (await rect('#sWrap')).y;
  await p.click(sel); await p.waitForTimeout(300);
  const s1 = await st(), tipOff = await p.evaluate(() => { const x = document.querySelector('#sTdTip'); return !x || x.classList.contains('hidden'); });
  ok(s1.open && /오늘 PDD/.test(s1.h) && s1.rows > 0 && +s1.n === s1.rows && tipOff, '5 누르면 팝업 「' + s1.h + '」 ' + s1.n + '건 · 한 줄씩 ' + s1.rows + '줄 · 미리보기 닫힘');
  ok((await rect('#sWrap')).y === top0, '6 표가 밀리지 않음');
  if (shots) await p.screenshot({ path: shots + '/S701_팝업.png' });
  // 끌어 옮기기
  const r0 = await rect('#sChkBox'), h0 = await rect('#sChkBox .chk-h b');
  await p.mouse.move(h0.x + 4, h0.y + 8); await p.mouse.down(); await p.mouse.move(h0.x + 124, h0.y + 68, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150);
  const r1 = await rect('#sChkBox');
  ok(r1.x - r0.x === 120 && r1.y - r0.y === 60 && (await st()).open, '7 제목 줄을 끌면 팝업이 옮겨짐 (' + (r1.x - r0.x) + ', ' + (r1.y - r0.y) + ')');
  await p.mouse.move(h0.x + 124, h0.y + 68); await p.mouse.down(); await p.mouse.move(3000, 3000, { steps: 4 }); await p.mouse.up();
  const r2 = await rect('#sChkBox');
  ok(r2.x + r2.w <= 1440 && r2.y <= 900 - 60, '8 화면 밖으로 끌어도 ✕ 와 제목 줄은 화면 안 (' + r2.x + ', ' + r2.y + ')');
  await p.mouse.move(r2.x + 40, r2.y + 30); await p.mouse.down(); await p.mouse.move(-3000, -3000, { steps: 4 }); await p.mouse.up();
  const r2b = await rect('#sChkBox'); ok(r2b.x + r2b.w >= 60 && r2b.y >= 0 && (await st()).open, '8b 왼쪽 위로 끌어도 ✕ 가 남고 닫히지 않음 (' + r2b.x + ', ' + r2b.y + ')');
  // 끌다가 Esc 로 닫힌 뒤의 첫 클릭은 먹지 않음
  const hx = await rect('#sChkBox .chk-h b'); await p.mouse.move(hx.x + 4, hx.y + 8); await p.mouse.down(); await p.mouse.move(hx.x + 40, hx.y + 40, { steps: 3 }); await p.keyboard.press('Escape'); await p.mouse.up(); await p.waitForTimeout(100);
  ok(!(await st()).open, '9 끄는 중 Esc 로 닫힘');
  await p.click(sel); await p.waitForTimeout(250);
  ok((await st()).open, '9b 닫힌 직후의 클릭이 그대로 먹힘 (다시 열림)');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.click(sel); await p.waitForTimeout(250);
  const r3 = await rect('#sChkBox');
  ok(r3.x === r0.x && r3.y === r0.y, '10 다시 열면 가운데 (' + r3.x + ', ' + r3.y + ')');
  const go = await p.$('#sChkBox .trw[data-chkgo]');
  if (go) { await go.click(); await p.waitForTimeout(400); const fl = await p.evaluate(() => !!document.querySelector('#sGrid .flash')); ok(!(await st()).open && fl, '11 줄을 누르면 닫히고 그 칸으로 이동'); } else { ok(true, '11 (이동할 줄 없음 — 건너뜀)'); await p.keyboard.press('Escape'); }
  // 묶음마다 제목
  const heads = [];
  for (const kk of d.on) { await p.click('#sChk [data-td="' + kk + '"]'); await p.waitForTimeout(200); const s = await st(); heads.push(s.open ? s.h + ' ' + s.n : kk + '(안 열림)'); await p.keyboard.press('Escape'); await p.waitForTimeout(150); }
  ok(heads.every((h) => !/안 열림/.test(h)), '12 묶음마다 팝업: ' + heads.join(' · '));
  // 다른 날짜 칩(S693)도 그대로
  const oc = await p.$('#sChk [data-chk]:not([disabled])');
  if (oc) { await p.click('#sOdBtn'); await p.waitForTimeout(150); await oc.click(); await p.waitForTimeout(250); const s = await st(); ok(s.open && !/오늘 PDD/.test(s.h) && !s.rows, '13 다른 날짜 칩 팝업은 그대로 (「' + s.h + '」)'); await p.keyboard.press('Escape'); await p.waitForTimeout(150); } else ok(true, '13 (다른 날짜 칩 없음 — 건너뜀)');
  // 공통 창도 끌어 옮김 · 닫으면 제자리
  await p.evaluate(() => { const c = document.querySelector('#sGrid td.c'); c.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
  await p.waitForTimeout(500);
  const mid = await p.evaluate(() => { const m = document.querySelector('.modal:not(.hidden)'); return m ? m.id : ''; });
  if (mid) {
    const bs = '#' + mid + ' .m-box', m0 = await rect(bs), hh = await rect(bs + ' h3');
    await p.mouse.move(hh.x + 6, hh.y + 6); await p.mouse.down(); await p.mouse.move(hh.x - 94, hh.y + 46, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150);
    const m1 = await rect(bs);
    ok(m1.x - m0.x === -100 && m1.y - m0.y === 40, '14 공통 창(' + mid + ')도 제목을 끌면 옮겨짐 (' + (m1.x - m0.x) + ', ' + (m1.y - m0.y) + ')');
    await p.evaluate((id) => document.getElementById(id).classList.add('hidden'), mid); await p.waitForTimeout(100);
    await p.evaluate((id) => document.getElementById(id).classList.remove('hidden'), mid); await p.waitForTimeout(100);
    const m2 = await rect(bs);
    ok(m2.x === m0.x && m2.y === m0.y, '15 닫았다 열면 제자리');
    await p.evaluate((id) => document.getElementById(id).classList.add('hidden'), mid);
  } else { ok(false, '14 칸 입력 창이 열리지 않음'); }
  // 좁은 화면: 끌기 없음
  await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(300);
  const vis = await p.evaluate((sel) => { const c = document.querySelector(sel); return !!c && c.getClientRects().length > 0; }, sel);
  if (vis) { await p.click(sel); await p.waitForTimeout(250); const a = await rect('#sChkBox'), hb = await rect('#sChkBox .chk-h b'); await p.mouse.move(hb.x + 4, hb.y + 8); await p.mouse.down(); await p.mouse.move(hb.x + 80, hb.y + 80, { steps: 4 }); await p.mouse.up(); const c = await rect('#sChkBox'); ok(a.w === 800 && c.x === a.x && c.y === a.y, '16 좁은 화면: 전체 폭 · 끌어도 그대로'); await p.keyboard.press('Escape'); } else ok(true, '16 (좁은 화면에서는 줄이 없음 — 건너뜀)');
  ok(!errs.length, '17 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
