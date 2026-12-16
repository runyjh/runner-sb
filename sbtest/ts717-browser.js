// (S717 · S717-3) 모든 팝업을 같은 방식으로 끌어 옮기기 (모달 50개 + 옆 창 · 직원 설정/고르기 · 문구 고치기): 제목 줄이 h3 가 아닌 창(.m-top · .gs-top) · 제목 줄이 없는 창도 맨 위 띠로 · 닫으면 제자리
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
  // (S717-3) 모달이 아닌 떠 있는 창도 같은 방식: 기사 상세 · 신청서 상세 · 노선 한 창 · 직원 설정 · 직원 고르기 · 문구 고치기
  const dragAt = async (sel, hsel) => {
    const pt = await p.evaluate(([sel, hsel]) => { const bx = document.querySelector(sel); if (!bx) return null; const r = bx.getBoundingClientRect(), h = hsel ? bx.querySelector(hsel) : null, hr = h ? h.getBoundingClientRect() : { top: r.top, bottom: r.top + 40, left: r.left, right: r.right };
      const bad = 'button, a, input, select, textarea, label, summary, table, img';
      for (let y = hr.top + 9; /* (S729) 맨 위 6px 는 크기 바꾸기 자리 */ y < hr.bottom - 2; y += 5) for (let x = hr.left + 8; x < hr.right - 8; x += 12) { const e = document.elementFromPoint(x, y); if (e && bx.contains(e) && !e.closest(bad) && getComputedStyle(e).cursor !== 'pointer') return { x, y, l: r.left, t: r.top }; }
      return { nopoint: 1 }; }, [sel, hsel]);
    if (!pt || pt.nopoint) return pt ? '잡을 자리 없음' : '창 없음';
    await p.mouse.move(pt.x, pt.y); await p.mouse.down(); await p.mouse.move(pt.x - 40, pt.y + 30, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(80);
    const a = await p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top }; });
    await p.waitForTimeout(380);
    return Math.round(a.l - pt.l) + ',' + Math.round(a.t - pt.t);
  };
  const side = [];
  for (const id of ['drawer', 'bdrawer']) {
    await p.evaluate((id) => { document.getElementById('shade').classList.remove('hidden'); document.getElementById(id).classList.remove('hidden'); }, id); await p.waitForTimeout(80);
    const d = await dragAt('#' + id, '.d-head');
    const back = await p.evaluate(async (id) => { const m = document.getElementById(id); m.classList.add('hidden'); document.getElementById('shade').classList.add('hidden'); await new Promise((r) => setTimeout(r, 40)); return m.style.transform; }, id);
    side.push(id + ' ' + d + (back ? ' 제자리로 안 돌아옴' : ''));
  }
  ok(side.every((x) => / -40,30$/.test(x)), '7 기사 상세 · 신청서 상세 창: 제목 줄을 잡고 끌어 옮겨짐 · 닫으면 제자리 (' + side.join(' / ') + ')');
  // 노선 한 창: 실제로 노선 줄을 눌러 연다
  await p.evaluate(() => { const a = document.querySelector('a[data-view="route"]'); if (a) a.click(); }); await p.waitForTimeout(1500);
  const rtOpen = await p.evaluate(async () => { const t = document.querySelector('#rRows tr[data-rid] td'); if (t) t.click(); await new Promise((r) => setTimeout(r, 300)); const d = document.getElementById('rtDet'); if (d.classList.contains('hidden')) { d.innerHTML = '<div class="rtd-h"><div><b class="code">X</b><small>시험</small></div><span><button type="button" class="btn sm ghost" data-rtd="close">닫기</button></span></div>'; d.classList.remove('hidden'); return 'made'; } return 'real'; });
  const rd = await dragAt('#rtDet', '.rtd-h');
  const rback = await p.evaluate(async () => { const d = document.getElementById('rtDet'); const b = d.querySelector('[data-rtd="close"]'); b.click(); await new Promise((r) => setTimeout(r, 60)); if (!d.classList.contains('hidden')) d.classList.add('hidden'); await new Promise((r) => setTimeout(r, 40)); return d.style.transform; });
  ok(rd === '-40,30' && !rback, '8 노선 한 창: 제목 줄을 잡고 끌어 옮겨짐 · 닫으면 제자리 (' + rd + ' · ' + rtOpen + ')');
  // 직원 설정 창: 실제로 열어 끌고, 줄을 더해 다시 그려져도 자리 유지
  await p.evaluate(() => { const a = document.querySelector('a[data-view="payroll"]'); if (a) a.click(); }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.getElementById('prStaff').click()); await p.waitForSelector('#prStaffOv > div', { timeout: 8000 }).catch(() => {});
  const sd = await dragAt('#prStaffOv > div', 'h3');
  const keep = await p.evaluate(async () => { const ov = document.getElementById('prStaffOv'); if (!ov) return 'x'; const a = ov.firstElementChild.style.transform; ov.querySelector('[data-psadd]').click(); await new Promise((r) => setTimeout(r, 80)); const b = ov.firstElementChild.style.transform; ov.querySelector('[data-psx]').click(); return a && a === b ? 'keep' : a + ' → ' + b; });
  ok(sd === '-40,30' && keep === 'keep', '9 직원 설정 창: 제목을 잡고 끌어 옮겨짐 · 줄을 더해도 그 자리 (' + sd + ' · ' + keep + ')');
  // 직원 고르기 창 · 문구 고치기 창 (같은 틀을 만들어 확인)
  await p.evaluate(() => { const ov = document.createElement('div'); ov.id = 'prPickOv'; ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px'; ov.innerHTML = '<div style="background:#fff;border-radius:12px;max-width:620px;width:100%;max-height:90vh;overflow:auto;padding:18px"><h3 style="margin:0 0 6px">지급 완료로 체크할 직원</h3><table style="width:100%"><tr><td><input type="checkbox"></td><td>기사1</td></tr></table><button type="button" class="btn ghost sm" data-pkx>취소</button></div>'; document.body.appendChild(ov); });
  const pd = await dragAt('#prPickOv > div', 'h3'); await p.evaluate(() => document.getElementById('prPickOv').remove());
  await p.evaluate(() => { const u = document.createElement('div'); u.id = 'uiPop'; u.style.left = '400px'; u.style.top = '300px'; u.innerHTML = '<div class="sub" style="font-size:12px">문구 · 기본: 시험</div><input class="inp" id="uiPopIn" value="시험"><div class="r"><span style="flex:1"></span><button class="btn ghost" type="button">취소</button><button class="btn" type="button">저장</button></div>'; document.body.appendChild(u); });
  const ud = await dragAt('#uiPop', ''); await p.evaluate(() => document.getElementById('uiPop').remove());
  ok(pd === '-40,30' && ud === '-40,30', '10 직원 고르기 창 · 문구 고치기 창도 맨 위를 잡고 끌어 옮겨짐 (' + pd + ' / ' + ud + ')');
  // (S717-4) 옆 창 본문의 작은 제목(h3)은 손잡이가 아님 · 제목 줄 안의 누르는 것(role=button)도 끌기 시작 안 함 · 좁은 화면이 되면 옮긴 자리 버림
  const body = await p.evaluate(async () => { document.getElementById('shade').classList.remove('hidden'); const d = document.getElementById('drawer'); d.classList.remove('hidden'); const bd = document.getElementById('dBody'); bd._old = bd.innerHTML; bd.innerHTML = '<h3 id="tH3" style="margin:40px 0">본문 작은 제목 시험</h3>'; const hd = d.querySelector('.d-head'); const sp = document.createElement('span'); sp.id = 'tRb'; sp.setAttribute('role', 'button'); sp.textContent = '누름'; hd.insertBefore(sp, hd.firstChild); await new Promise((r) => setTimeout(r, 80)); const a = document.getElementById('tH3').getBoundingClientRect(), b = sp.getBoundingClientRect(), r = d.getBoundingClientRect(); return { x: a.left + 6, y: a.top + 6, rx: b.left + 4, ry: b.top + 4, l: r.left }; });
  await p.mouse.move(body.x, body.y); await p.mouse.down(); await p.mouse.move(body.x + 40, body.y + 30, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(400);
  const b1 = await p.$eval('#drawer', (e) => e.getBoundingClientRect().left);
  await p.mouse.move(body.rx, body.ry); await p.mouse.down(); await p.mouse.move(body.rx + 40, body.ry + 30, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(400);
  const b2 = await p.$eval('#drawer', (e) => e.getBoundingClientRect().left);
  ok(Math.round(b1 - body.l) === 0 && Math.round(b2 - body.l) === 0, '11 기사 상세 본문의 작은 제목 · 제목 줄 안 누르는 자리에서는 끌리지 않음 (' + Math.round(b1 - body.l) + ' / ' + Math.round(b2 - body.l) + ')');
  await p.evaluate(() => { document.getElementById('tRb').remove(); });
  const nd = await dragAt('#drawer', '.d-head');
  await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(200);
  const tf = await p.$eval('#drawer', (e) => e.style.transform);
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(200);
  await p.evaluate(() => { const bd = document.getElementById('dBody'); bd.innerHTML = bd._old || ''; document.getElementById('drawer').classList.add('hidden'); document.getElementById('shade').classList.add('hidden'); });
  ok(nd === '-40,30' && tf === '', '12 옮긴 뒤 화면이 좁아지면 제자리로 (' + nd + ' · ' + (tf || '비움') + ')');
  // 휴대폰 화면 모드에서는 끌기 없음
  const mob = await p.evaluate(async () => { document.documentElement.classList.add('m'); const m = document.getElementById('docModal'), bx = m.querySelector('.m-box'); m.classList.remove('hidden'); await new Promise((r) => setTimeout(r, 80)); const t = bx.querySelector('.m-top b').getBoundingClientRect(), r = bx.getBoundingClientRect(); return { x: t.left + 3, y: t.top + 3, l: r.left, t: r.top }; });
  await p.mouse.move(mob.x, mob.y); await p.mouse.down(); await p.mouse.move(mob.x + 40, mob.y + 30, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(100);
  const m1 = await p.$eval('#docModal .m-box', (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top }; });
  ok(Math.round(m1.l - mob.l) === 0 && Math.round(m1.t - mob.t) === 0, '5 휴대폰 화면: 끌기 없음 (그대로)');
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exitCode = 1; });
