// (S697) 스케줄 표 위를 2줄로: 제목 · 저장 표시 = 도구 줄 왼쪽 · 「다른 날짜」 = 버튼 하나(목록 → 팝업) · ⚙ 오른쪽 칸 = 더 보기 안 · 0건 버튼은 회색으로 자리 유지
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
  const geo = () => p.evaluate(() => { const q = (s) => document.querySelector(s), r = (s) => { const x = q(s); if (!x || !x.getClientRects().length) return null; const c = x.getBoundingClientRect(); return { t: Math.round(c.top), b: Math.round(c.bottom), l: Math.round(c.left), r: Math.round(c.right) }; };
    const main = q('#view-sched').getBoundingClientRect(); const kids = Array.from(q('.stools').children).concat(Array.from(q('.stools .grow').children)).filter((x) => x.getClientRects().length);
    const cut = Array.from(document.querySelectorAll('#view-sched .stools .btn, #view-sched .stools .inp, #view-sched .tk, #view-sched .pddp')).filter((x) => x.getClientRects().length && x.tagName !== 'INPUT' && x.tagName !== 'SELECT' && x.scrollWidth > x.clientWidth + 1).map((x) => x.id || x.textContent.trim().slice(0, 10));
    return { wrap: r('#sWrap'), head: r('#view-sched > .head h2'), tools: r('.stools'), day: r('#sChk .tday'), over: kids.filter((x) => x.getBoundingClientRect().right > main.right + 1).length, rows: new Set(kids.map((x) => Math.round((x.getBoundingClientRect().top + x.getBoundingClientRect().bottom) / 2 / 12))).size, cut: cut, right: Math.round(main.right) }; });
  const g = await geo();
  ok(g.head && g.tools && Math.abs((g.head.t + g.head.b) / 2 - (g.tools.t + g.tools.b) / 2) <= 6 && g.head.r <= g.tools.l + 1, '1 제목이 도구 줄 왼쪽에 같은 줄로 (제목 ' + JSON.stringify(g.head) + ' · 도구 ' + JSON.stringify(g.tools) + ')');
  ok(g.tools.b - g.tools.t <= 40 && !g.over, '2 도구 줄 한 줄 · 화면 밖으로 안 나감 (높이 ' + (g.tools.b - g.tools.t) + ' · 넘침 ' + g.over + ')');
  ok(!g.cut.length, '3 버튼 글자가 잘리지 않음 ' + g.cut.join(','));
  ok(g.day && g.day.b - g.day.t <= 48 && g.wrap.t <= 170, '4 표 위는 2줄 · 표 시작 ' + g.wrap.t + 'px (전에는 312)');
  const z = await p.evaluate(() => ({ tk: document.querySelectorAll('#sChk .tks [data-td]').length, zero: document.querySelectorAll('#sChk .tks .tk.z').length, zv: Array.from(document.querySelectorAll('#sChk .tks .tk.z')).every((x) => x.getClientRects().length > 0), col: !!document.querySelector('#sColBtn'), r2: !!document.querySelector('#sChk .trow2') }));
  ok(z.tk === 7 && z.zv, '5 오늘 버튼 7개 모두 보임 (0건 ' + z.zero + '개는 회색)');
  ok(!z.col && !z.r2, '6 표 위의 ⚙ 오른쪽 칸 · 다른 날짜 줄이 없어짐');
  if (shots) await p.screenshot({ path: shots + '/S697_표위2줄.png' });
  // 다른 날짜 버튼
  const od = await p.evaluate(() => { const x = document.querySelector('#sOdBtn'); return x ? { t: x.textContent.replace(/\s+/g, ' ').trim(), dis: x.disabled, n: document.querySelectorAll('#sOdBox [data-chk]').length } : null; });
  ok(!!od && od.n >= 7, '7 「다른 날짜」 버튼 하나 (' + (od && od.t) + ' · 안에 ' + (od && od.n) + '개)');
  await p.click('#sOdBtn'); await p.waitForTimeout(150);
  const open1 = await p.evaluate(() => { const x = document.querySelector('#sOdBox'), r = x.getBoundingClientRect(); return { on: !x.classList.contains('hidden'), in: r.right <= window.innerWidth && r.left >= 0 }; });
  ok(open1.on && open1.in, '8 누르면 목록이 화면 안에 열림');
  if (shots) await p.screenshot({ path: shots + '/S697_다른날짜.png', clip: { x: 0, y: 0, width: 1440, height: 560 } });
  await p.mouse.click(700, 700); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelector('#sOdBox').classList.contains('hidden')), '9 바깥을 누르면 닫힘');
  await p.click('#sOdBtn'); await p.waitForTimeout(150); await p.click('#sOdBox [data-chk]:not([disabled])'); await p.waitForTimeout(300);
  const pop = await p.evaluate(() => { const x = document.querySelector('#sChkBox'); return { open: !x.classList.contains('hidden') && x.classList.contains('pop'), h: (x.querySelector('.chk-h b') || {}).textContent || '', od: document.querySelector('#sOdBox').classList.contains('hidden') }; });
  ok(pop.open && !!pop.h && pop.od, '10 목록에서 고르면 팝업 「' + pop.h + '」 · 목록은 닫힘');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // 더 보기 안의 오른쪽 칸
  await p.click('#sMore'); await p.waitForTimeout(200);
  const ex = await p.evaluate(() => { const bx = document.querySelector('#sMoreBox'), r = bx.getBoundingClientRect(); return { n: bx.querySelectorAll('[data-excol]').length, on: bx.querySelectorAll('[data-excol]:checked').length, in: r.bottom <= window.innerHeight + 1 && r.right <= window.innerWidth + 1, cols: document.querySelectorAll('#sGrid thead th').length }; });
  ok(ex.n >= 5 && ex.in, '11 더 보기 안에 오른쪽 칸 ' + ex.n + '개 (켜짐 ' + ex.on + ') · 화면 안');
  if (shots) await p.screenshot({ path: shots + '/S697_더보기.png' });
  const first = await p.evaluate(() => { const c = document.querySelector('#sMoreBox [data-excol]'); return { k: c.dataset.excol, on: c.checked }; });
  await p.click('#sMoreBox [data-excol="' + first.k + '"]'); await p.waitForTimeout(400);
  const ex2 = await p.evaluate((k) => ({ on: document.querySelector('#sMoreBox [data-excol="' + k + '"]').checked, open: !document.querySelector('#sMoreBox').classList.contains('hidden'), cols: document.querySelectorAll('#sGrid thead th').length }), first.k);
  ok(ex2.on === !first.on && ex2.cols !== ex.cols && ex2.open, '12 체크를 바꾸면 표 칸이 바뀜 (' + ex.cols + ' → ' + ex2.cols + ') · 더 보기는 열린 채');
  await p.click('#sMoreBox [data-excol="' + first.k + '"]'); await p.waitForTimeout(400);
  ok((await p.evaluate(() => document.querySelectorAll('#sGrid thead th').length)) === ex.cols, '13 되돌리면 원래대로');
  // 키보드로 체크해도 자리(포커스) 유지
  await p.focus('#sMoreBox [data-excol="' + first.k + '"]'); await p.keyboard.press('Space'); await p.waitForTimeout(400);
  const kb = await p.evaluate((k) => ({ foc: document.activeElement === document.querySelector('#sMoreBox [data-excol="' + k + '"]'), on: document.querySelector('#sMoreBox [data-excol="' + k + '"]').checked }), first.k);
  ok(kb.foc && kb.on === !first.on, '13b 키보드(Space)로 바꿔도 그 자리에 그대로');
  await p.keyboard.press('Space'); await p.waitForTimeout(400);
  await p.keyboard.press('Escape');
  await p.click('#sOdBtn'); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => document.querySelector('#sOdBtn').getAttribute('aria-expanded') === 'false' && document.querySelector('#sOdBox').classList.contains('hidden')), '13c 다른 날짜 목록: Esc 로 닫히고 상태 표시도 닫힘');
  // 주 이동 · 한 달
  const t0 = await p.evaluate(() => (document.querySelector('#sGrid th.dc') || {}).textContent);
  await p.click('#sNext'); await p.waitForTimeout(2500);
  const t1 = await p.evaluate(() => (document.querySelector('#sGrid th.dc') || {}).textContent);
  await p.click('#sPrev'); await p.waitForTimeout(2500);
  const t2 = await p.evaluate(() => (document.querySelector('#sGrid th.dc') || {}).textContent);
  ok(t0 !== t1 && t2 === t0, '14 ◀ ▶ 로 주 이동 (' + t0 + ' → ' + t1 + ' → ' + t2 + ')');
  await p.click('#sMode [data-mode="month"]'); await p.waitForTimeout(3000);
  const gm = await geo();
  ok(!gm.over && !gm.cut.length && gm.wrap.t <= 215, '15 한 달 보기에서도 넘치거나 잘리지 않음 (표 시작 ' + gm.wrap.t + ')');
  await p.click('#sMode [data-mode="2w"]'); await p.waitForTimeout(2500);
  // 창 폭 1280 · 좁은 화면
  await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForTimeout(400);
  const g2 = await geo();
  ok(!g2.over && !g2.cut.length, '16 1280px: 넘치거나 잘리지 않음 (도구 줄 높이 ' + (g2.tools.b - g2.tools.t) + ' · 표 시작 ' + g2.wrap.t + ')');
  if (shots) await p.screenshot({ path: shots + '/S697_1280.png' });
  await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(400);
  const nar = await p.evaluate(() => { const lw = document.querySelector('#sPrev .lw'); return { lw: !!lw && lw.getClientRects().length > 0, x: document.documentElement.scrollWidth <= window.innerWidth + 1 }; });
  ok(nar.lw, '17 좁은 화면은 긴 글자 그대로 (◀ 이전주)');
  ok(!errs.length, '18 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
