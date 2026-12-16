// (S729) 모든 팝업 크기 바꾸기: 가장자리 · 모서리를 실제 마우스로 끌어 본다 (모달 전부 + 옆 창) · 닫으면 처음 크기 · 옮기기(S717)와 함께 동작
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄운 뒤 실행 · SHOTS=<폴더> 면 화면 저장
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const rect = (sel) => p.evaluate((sel) => { const e = document.querySelector(sel); const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, sized: e.classList.contains('pop-sized'), sw: e.style.width, sh: e.style.height, cur: document.documentElement.className }; }, sel);
  const drag = async (x, y, dx, dy) => { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx / 2, y + dy / 2, { steps: 3 }); await p.mouse.move(x + dx, y + dy, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(50); };
  const near = (a, b2) => Math.abs(a - b2) <= 1.5;
  // 창 하나를 세 번 끈다: 오른쪽 가장자리(줄이기) · 아래 가장자리(줄이기) · 왼쪽 위 모서리(키우기)
  const tryBox = async (sel, show, hide) => {
    await p.evaluate(show); await p.waitForTimeout(120);
    const r0 = await rect(sel); if (!r0.w) { await p.evaluate(hide); return { skip: '안 보임' }; }
    if (r0.w >= 1440 - 8 && r0.h >= 900 - 8) { await p.evaluate(hide); return { skip: '화면 꽉 참' }; }
    const out = [];
    const mw = Math.min(280, r0.w), mh = Math.min(140, r0.h);
    // 1) 오른쪽 가장자리 (바깥 4px)를 왼쪽으로 60
    await drag(Math.min(1438, r0.r + 4), r0.t + r0.h / 2, -60, 0); const r1 = await rect(sel);
    const w1 = Math.max(mw, r0.w - 60 - (r0.r + 4 > 1438 ? 0 : 0));
    if (!(near(r1.w, w1) && near(r1.l, r0.l) && near(r1.t, r0.t))) out.push('오른쪽 ' + Math.round(r0.w) + '→' + Math.round(r1.w) + ' (기대 ' + Math.round(w1) + ') l ' + Math.round(r1.l - r0.l));
    // 2) 아래 가장자리를 위로 50
    await p.waitForTimeout(380);
    await drag(r1.l + r1.w / 2, Math.min(898, r1.b + 4), 0, -50); const r2 = await rect(sel);
    const h2 = Math.max(mh, r1.h - 50);
    if (!(near(r2.h, h2) && near(r2.t, r1.t) && near(r2.l, r1.l))) out.push('아래 ' + Math.round(r1.h) + '→' + Math.round(r2.h) + ' (기대 ' + Math.round(h2) + ') t ' + Math.round(r2.t - r1.t));
    // 3) 왼쪽 위 모서리를 바깥으로 20,20 (오른쪽 · 아래는 제자리)
    await p.waitForTimeout(380);
    const gx = Math.min(20, r2.l), gy = Math.min(20, r2.t);
    await drag(Math.max(1, r2.l - 4), Math.max(1, r2.t - 4), -20, -20); const r3 = await rect(sel);
    if (!(near(r3.w, r2.w + Math.min(20, Math.max(0, r2.l - 0))) || near(r3.w, r2.w + gx)) || !(near(r3.h, r2.h + gy)) || !near(r3.r, r2.r) || !near(r3.b, r2.b)) out.push('모서리 ' + Math.round(r2.w) + 'x' + Math.round(r2.h) + '→' + Math.round(r3.w) + 'x' + Math.round(r3.h) + ' r ' + Math.round(r3.r - r2.r) + ' b ' + Math.round(r3.b - r2.b));
    if (!r3.sized) out.push('표시 없음');
    const open = await p.evaluate((sel) => document.querySelector(sel).getClientRects().length > 0, sel); if (!open) out.push('닫힘');
    await p.evaluate(hide); await p.waitForTimeout(60); await p.evaluate(() => localStorage.removeItem('runner.popSz')); // 기억은 따로 시험 (아래 13~)
    await p.evaluate(show); await p.waitForTimeout(80); const r4 = await rect(sel); await p.evaluate(hide);
    if (!(near(r4.w, r0.w) && near(r4.h, r0.h) && near(r4.l, r0.l) && near(r4.t, r0.t) && !r4.sized)) out.push('닫은 뒤 처음 크기로 안 돌아옴 ' + Math.round(r4.w) + 'x' + Math.round(r4.h) + ' (처음 ' + Math.round(r0.w) + 'x' + Math.round(r0.h) + ')');
    await p.waitForTimeout(380);
    return { bad: out };
  };
  const ids = await p.$$eval('.modal[id]', (L) => L.filter((m) => m.querySelector(':scope > .m-box')).map((m) => m.id));
  const good = [], bad = [], skip = [];
  for (const id of ids) {
    const r = await tryBox('#' + id + ' > .m-box', `document.getElementById(${JSON.stringify(id)}).classList.remove('hidden')`, `document.getElementById(${JSON.stringify(id)}).classList.add('hidden')`);
    if (r.skip) skip.push(id + '(' + r.skip + ')'); else if (r.bad.length) bad.push(id + '[' + r.bad.join(' / ') + ']'); else good.push(id);
  }
  ok(!bad.length, '1 모달 ' + (good.length + bad.length) + '개 모두 오른쪽 · 아래 가장자리 · 왼쪽 위 모서리로 크기가 바뀌고 닫으면 처음 크기 ' + bad.join(' '));
  ok(good.length >= 45, '2 살펴본 모달 수 ' + good.length + ' (전체 ' + ids.length + (skip.length ? ' · 제외 ' + skip.join(',') : '') + ')');
  // 옆에서 나오는 창
  const side = [];
  await p.evaluate(() => { const a = document.querySelector('a[data-view="route"]'); if (a) a.click(); }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const d = document.getElementById('rtDet'); if (!d.innerHTML.trim()) d.innerHTML = '<div class="rtd-h"><div><b class="code">X</b><small>시험</small></div><span><button type="button" class="btn sm ghost" data-rtd="close">닫기</button></span></div><div style="height:300px"></div>'; });
  for (const sel of ['#drawer', '#bdrawer', '#rtDet']) {
    const has = await p.$(sel); if (!has) { side.push(sel + '(없음)'); continue; }
    const r = await tryBox(sel, `document.querySelector(${JSON.stringify(sel)}).classList.remove('hidden')`, `document.querySelector(${JSON.stringify(sel)}).classList.add('hidden')`);
    side.push(sel + (r.skip ? '(' + r.skip + ')' : r.bad.length ? '[' + r.bad.join(' / ') + ']' : ' OK'));
  }
  ok(side.every((x) => / OK$/.test(x)), '3 옆 창(기사 상세 · 신청서 · 노선 한 창)도 같은 방식 ' + side.join(' · '));

  // 커서 모양 · 안쪽 가장자리 · 옮기기와 함께
  await p.evaluate(() => document.getElementById('rcModal').classList.remove('hidden')); await p.waitForTimeout(150);
  const a0 = await rect('#rcModal > .m-box');
  await p.mouse.move(a0.l + 2, a0.t + a0.h / 2); await p.waitForTimeout(60); const c1 = await rect('#rcModal > .m-box');
  await p.mouse.move(a0.l + 3, a0.t + 3); await p.waitForTimeout(60); const c2 = await rect('#rcModal > .m-box');
  await p.mouse.move(a0.l + a0.w / 2, a0.t + a0.h / 2); await p.waitForTimeout(60); const c3 = await rect('#rcModal > .m-box');
  ok(/pop-rs-ew/.test(c1.cur) && /pop-rs-nwse/.test(c2.cur) && !/pop-rs-/.test(c3.cur), '4 가장자리에 올리면 커서가 바뀜 (왼쪽 ↔ · 모서리 ⤡ · 가운데는 그대로) ' + [c1.cur, c2.cur, c3.cur].join(' | '));
  await drag(a0.l + 2, a0.t + a0.h / 2, -80, 0); const a1 = await rect('#rcModal > .m-box');
  ok(near(a1.w, a0.w + 80) && near(a1.r, a0.r), '5 창 안쪽 가장자리(왼쪽)를 잡아도 넓어짐 · 오른쪽은 제자리 (' + Math.round(a0.w) + '→' + Math.round(a1.w) + ')');
  await p.waitForTimeout(380);
  const hd = await p.evaluate(() => { const h = document.querySelector('#rcModal .m-top b').getBoundingClientRect(); return { x: h.right + 40, y: h.top + h.height / 2 }; });
  await drag(hd.x, hd.y, 50, 30); const a2 = await rect('#rcModal > .m-box');
  ok(near(a2.l, a1.l + 50) && near(a2.t, a1.t + 30) && near(a2.w, a1.w) && near(a2.h, a1.h), '6 크기를 바꾼 뒤 제목 줄로 옮겨도 크기 그대로 (' + Math.round(a2.l - a1.l) + ',' + Math.round(a2.t - a1.t) + ')');
  await p.waitForTimeout(380);
  await drag(a2.r + 4, a2.b + 4, 60, 40); const a3 = await rect('#rcModal > .m-box');
  ok(near(a3.w, a2.w + 60) && near(a3.l, a2.l) && near(a3.t, a2.t) && a3.h > a2.h, '7 옮긴 뒤 오른쪽 아래 모서리로 다시 키움 · 왼쪽 위는 제자리');
  const help = await p.evaluate(() => [...document.querySelectorAll('#rcBody p.sub')].length);
  ok(help === 0, '8 「노선 변경 예약 · 노선 이관」 창 위쪽 설명 문장 없음');
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/S729_크기조절.png' });
  await p.waitForTimeout(380);
  // 단추 · 입력칸 위에서는 시작되지 않음 · 본문 가운데도
  const cl = await p.evaluate(() => { const c = document.getElementById('rcClose').getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height / 2 }; });
  await drag(a3.l + a3.w / 2, a3.t + a3.h / 2, 40, 40); const a4 = await rect('#rcModal > .m-box');
  ok(near(a4.w, a3.w) && near(a4.h, a3.h) && near(a4.l, a3.l), '9 창 가운데를 끌면 아무 일도 없음');
  await p.mouse.click(cl.x, cl.y); await p.waitForTimeout(200);
  const closed = await p.evaluate(() => document.getElementById('rcModal').classList.contains('hidden'));
  ok(closed, '10 닫기 단추는 그대로 눌림');
  // 기억: 다시 열면 바꾼 크기 그대로 · 자리는 처음 자리 · 새로고침 뒤에도 · 제목 줄 두 번 누르면 처음 크기
  await p.evaluate(() => document.getElementById('rcModal').classList.remove('hidden')); await p.waitForTimeout(250);
  const m1 = await rect('#rcModal > .m-box');
  ok(near(m1.w, a3.w) && near(m1.h, a3.h) && m1.sized && Math.abs((m1.l + m1.r) / 2 - 720) < 2, '13 닫았다 다시 열면 바꾼 크기 그대로 · 자리는 처음(가운데) (' + Math.round(m1.w) + 'x' + Math.round(m1.h) + ')');
  const saved = await p.evaluate(() => localStorage.getItem('runner.popSz'));
  ok(/"rcModal":\{"w":\d+,"h":\d+\}/.test(saved || ''), '14 창별로 기억 (' + saved + ')');
  await p.evaluate(() => { const o = document.getElementById('docModal'); o.classList.remove('hidden'); }); await p.waitForTimeout(150);
  const dm = await rect('#docModal > .m-box'); await p.evaluate(() => document.getElementById('docModal').classList.add('hidden'));
  ok(!dm.sized, '15 손대지 않은 다른 창은 처음 크기 그대로');
  const hd2 = await p.evaluate(() => { const h = document.querySelector('#rcModal .m-top b').getBoundingClientRect(); return { x: h.right + 40, y: h.top + h.height / 2 }; });
  await p.mouse.dblclick(hd2.x, hd2.y); await p.waitForTimeout(150);
  const m2 = await rect('#rcModal > .m-box'); const saved2 = await p.evaluate(() => localStorage.getItem('runner.popSz'));
  ok(near(m2.w, a0.w) && !m2.sized && !/rcModal/.test(saved2 || ''), '16 제목 줄을 두 번 누르면 처음 크기로 · 기억도 지움 (' + Math.round(m2.w) + ' · ' + saved2 + ')');
  await p.evaluate(() => document.getElementById('rcModal').classList.add('hidden')); await p.waitForTimeout(100);
  // (S729-3) 바탕을 눌러 닫는 창: 창 바로 바깥(8px 띠)을 그냥 누르면 예전처럼 닫힘 · 끌면 크기만 바뀌고 안 닫힘
  await p.evaluate(() => document.getElementById('stFcModal').classList.remove('hidden')); await p.waitForTimeout(200);
  const f0 = await rect('#stFcModal > .m-box'); await drag(f0.r + 5, f0.t + f0.h / 2, 50, 0); const f1 = await rect('#stFcModal > .m-box');
  const fOpen = await p.evaluate(() => !document.getElementById('stFcModal').classList.contains('hidden'));
  await p.mouse.click(f1.r + 5, f1.t + f1.h / 2); await p.waitForTimeout(200);
  const fShut = await p.evaluate(() => document.getElementById('stFcModal').classList.contains('hidden'));
  ok(f1.w > f0.w + 20 && fOpen && fShut, '17 창 바로 바깥을 끌면 넓어지고 안 닫힘 · 그냥 누르면 닫힘 (' + Math.round(f0.w) + '→' + Math.round(f1.w) + ' · ' + fOpen + ' · ' + fShut + ')');
  await p.evaluate(() => { const m = document.getElementById('stFcModal'); m.classList.add('hidden'); try { const o = JSON.parse(localStorage.getItem('runner.popSz') || '{}'); delete o.stFcModal; localStorage.setItem('runner.popSz', JSON.stringify(o)); } catch (e) { /* 없음 */ } });
  // (S729-3) 스케줄 점검 창: 바탕(#sChkBk)이 창의 형제 — 바깥 가장자리로도 크기가 바뀜
  await p.evaluate(() => { const x = document.getElementById('sChkBox'), k = document.getElementById('sChkBk'); let v = x; while (v && !/^view-/.test(v.id || '')) v = v.parentElement; if (v) { window.__chkV = [v, v.className]; v.classList.remove('hidden'); } x.innerHTML = '<div class="chk-h"><b>점검</b></div><div style="height:200px"></div>'; x.classList.remove('hidden'); x.classList.add('pop'); k.classList.remove('hidden'); }); await p.waitForTimeout(200);
  const k0 = await rect('#sChkBox'); await drag(k0.r + 5, k0.t + k0.h / 2, 40, 0); const k1 = await rect('#sChkBox');
  const kOpen = await p.evaluate(() => !document.getElementById('sChkBox').classList.contains('hidden'));
  ok(k0.w > 0 && k1.w > k0.w + 15 && kOpen, '18 스케줄 점검 창도 바깥 가장자리로 크기 바뀜 · 안 닫힘 (' + Math.round(k0.w) + '→' + Math.round(k1.w) + ')');
  await p.evaluate(() => { const x = document.getElementById('sChkBox'), k = document.getElementById('sChkBk'); x.classList.add('hidden'); x.classList.remove('pop'); x.innerHTML = ''; k.classList.add('hidden'); if (window.__chkV) window.__chkV[0].className = window.__chkV[1]; try { const o = JSON.parse(localStorage.getItem('runner.popSz') || '{}'); delete o.sChkBox; localStorage.setItem('runner.popSz', JSON.stringify(o)); } catch (e) { /* 없음 */ } });
  // 좁은 화면(휴대폰 모양)에서는 꺼짐
  await p.setViewportSize({ width: 700, height: 900 }); await p.waitForTimeout(200);
  await p.evaluate(() => document.getElementById('rcModal').classList.remove('hidden')); await p.waitForTimeout(150);
  const n0 = await rect('#rcModal > .m-box'); await drag(n0.r - 2, n0.t + n0.h / 2, -60, 0); const n1 = await rect('#rcModal > .m-box');
  ok(near(n1.w, n0.w) && !n1.sized, '11 좁은 화면에서는 크기 바꾸기 없음');
  ok(errs.length === 0, '12 화면 오류 없음 ' + errs.slice(0, 3).join(' / '));
  await b.close();
})();
