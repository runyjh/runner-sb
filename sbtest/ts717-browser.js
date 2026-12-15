// (S717) 모든 팝업을 같은 방식으로 끌어 옮기기: 제목 줄이 h3 가 아닌 창(.m-top · .gs-top) · 제목 줄이 없는 창도 맨 위 띠로 · 닫으면 제자리
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const ids = await p.$$eval('.modal[id]', (L) => L.map((m) => m.id));
  const moved = [], bad = [], full = []; const kinds = {};
  for (const id of ids) {
    // 창을 보이게 하고, 맨 위 띠에서 단추 · 입력칸이 아닌 점을 찾아 실제 마우스로 끈다
    const pt = await p.evaluate(async (id) => { const m = document.getElementById(id), bx = m.querySelector(':scope > .m-box'); if (!bx) return null; m.classList.remove('hidden'); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const r = bx.getBoundingClientRect(); if (!r.width) return { none: 1 };
      if (r.width >= innerWidth - 8 && r.height >= innerHeight - 8) return { full: 1 };
      const kind = bx.querySelector('h3') ? 'h3' : bx.querySelector('.m-top') ? 'm-top' : bx.querySelector('.gs-top') ? 'gs-top' : '없음';
      const bad = 'button, a, input, select, textarea, label, summary, canvas, video, iframe, [contenteditable], [draggable="true"], table, img';
      for (let y = r.top + 14; y <= r.top + 40; y += 8) for (let x = r.left + 18; x < r.right - 18; x += 14) { const e = document.elementFromPoint(x, y); if (e && bx.contains(e) && !e.closest(bad)) return { x, y, l: r.left, t: r.top, kind }; }
      return { nopoint: 1, kind }; }, id);
    if (!pt || pt.none) { if (pt) await p.evaluate((id) => document.getElementById(id).classList.add('hidden'), id); continue; }
    if (pt.full) { full.push(id); await p.evaluate((id) => document.getElementById(id).classList.add('hidden'), id); continue; }
    if (pt.nopoint) { bad.push(id + '(잡을 자리 없음)'); await p.evaluate((id) => document.getElementById(id).classList.add('hidden'), id); continue; }
    await p.mouse.move(pt.x, pt.y); await p.mouse.down(); await p.mouse.move(pt.x - 40, pt.y + 30, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(60);
    const r = await p.evaluate(async (id) => { const m = document.getElementById(id), bx = m.querySelector(':scope > .m-box'), a = bx.getBoundingClientRect(); const open = !m.classList.contains('hidden'); m.classList.add('hidden'); await new Promise((r) => setTimeout(r, 30)); return { l: a.left, t: a.top, open, tf: bx.style.transform }; }, id);
    const dx = Math.round(r.l - pt.l), dy = Math.round(r.t - pt.t);
    kinds[pt.kind] = (kinds[pt.kind] || 0) + 1;
    if (dx === -40 && dy === 30 && r.open && r.tf === '') moved.push(id); else bad.push(id + '[' + pt.kind + ' ' + dx + ',' + dy + (r.open ? '' : ' 닫힘') + (r.tf ? ' 제자리로 안 돌아옴' : '') + ']');
    await p.waitForTimeout(380); // 끈 직후의 누름 한 번은 삼켜지므로 다음 창 전에 잠깐
  }
  ok(!bad.length, '1 창 ' + (moved.length + bad.length) + '개 모두 맨 위를 잡고 끌어 옮겨짐 · 닫으면 제자리 ' + bad.join(' '));
  console.log('     제목 모양별: ' + Object.keys(kinds).map((k) => k + ' ' + kinds[k]).join(' · ') + (full.length ? ' / 화면을 꽉 채워 제외: ' + full.join(',') : ''));
  ok(moved.length >= 45, '2 살펴본 창 수 ' + moved.length + ' (전체 ' + ids.length + ')');
  // 단추 · 입력칸 · 표 위에서는 끌기가 시작되지 않음 / 본문(맨 위 띠 아래)도
  const safe = await p.evaluate(async () => { const m = document.getElementById('docModal'), bx = m.querySelector('.m-box'); m.classList.remove('hidden'); await new Promise((r) => setTimeout(r, 80)); const c = document.getElementById('docClose').getBoundingClientRect(), r = bx.getBoundingClientRect(); return { cx: c.left + c.width / 2, cy: c.top + c.height / 2, bx: r.left + r.width / 2, by: r.top + Math.min(r.height - 10, 140), l: r.left }; });
  await p.mouse.move(safe.bx, safe.by); await p.mouse.down(); await p.mouse.move(safe.bx + 50, safe.by + 20, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(100);
  const s1 = await p.$eval('#docModal .m-box', (e) => e.getBoundingClientRect().left);
  ok(Math.round(s1 - safe.l) === 0, '3 창 본문을 끌면 움직이지 않음 (글자 고르기 등 그대로)');
  await p.waitForTimeout(400); await p.mouse.click(safe.cx, safe.cy); await p.waitForTimeout(200);
  ok(await p.$eval('#docModal', (m) => m.classList.contains('hidden')), '4 제목 줄의 단추는 그대로 눌림 (닫기)');
  // 휴대폰 화면 모드에서는 끌기 없음
  const mob = await p.evaluate(async () => { document.documentElement.classList.add('m'); const m = document.getElementById('docModal'), bx = m.querySelector('.m-box'); m.classList.remove('hidden'); await new Promise((r) => setTimeout(r, 80)); const t = bx.querySelector('.m-top b').getBoundingClientRect(), r = bx.getBoundingClientRect(); return { x: t.left + 3, y: t.top + 3, l: r.left, t: r.top }; });
  await p.mouse.move(mob.x, mob.y); await p.mouse.down(); await p.mouse.move(mob.x + 40, mob.y + 30, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(100);
  const m1 = await p.$eval('#docModal .m-box', (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top }; });
  ok(Math.round(m1.l - mob.l) === 0 && Math.round(m1.t - mob.t) === 0, '5 휴대폰 화면: 끌기 없음 (그대로)');
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exitCode = 1; });
