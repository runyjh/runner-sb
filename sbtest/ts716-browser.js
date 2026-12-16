// (S716) 정산서 「확인」 단계: 숨겨진 명단 표의 검색 줄도 숨김 · 스케줄 「한 달」 보기 도구 줄 한 줄(1440px)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행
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
  const go = async (v, ms) => { await p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) { const h = g.querySelector('.ngh'); h && h.click(); } a.click(); }, v); await p.waitForTimeout(ms || 1800); };
  // ── 정산서
  await go('settle', 4000);
  const st = async (step) => { await p.evaluate((s) => document.querySelector('#stSteps [data-step="' + s + '"]').click(), step); await p.waitForTimeout(3500);
    return p.evaluate(() => { const s = document.getElementById('view-settle'), vis = (e) => !!e && e.getClientRects().length > 0; return { bar: Array.from(s.querySelectorAll('.tkbar')).filter(vis).length, tb: vis(document.querySelector('#stTable')), hx: Array.from(s.querySelectorAll('.tk-hx')).filter(vis).length, csv: Array.from(s.querySelectorAll('.tkbar .tk-csv')).filter(vis).length, q: vis(document.querySelector('#stQ')) }; }); };
  const l1 = await st('list');
  ok(l1.tb && l1.bar === 1 && l1.q && l1.hx === 1 && l1.csv === 0, '1 명단 단계: 표 · 검색 줄 · 제목 줄 「⬇ 엑셀」 그대로');
  const c1 = await st('check');
  ok(!c1.tb && c1.bar === 0 && !c1.q && c1.hx === 0 && c1.csv === 0, '2 확인 단계: 표가 숨겨진 동안 검색 줄 · 엑셀 단추도 없음');
  if (shots) await p.screenshot({ path: shots + '/S716_정산서_확인.png', clip: { x: 0, y: 0, width: 1440, height: 520 } });
  const l2 = await st('list');
  ok(l2.tb && l2.bar === 1 && l2.q && l2.hx === 1, '3 명단 단계로 돌아오면 다시 보임');
  // ── 스케줄 한 달 보기
  await go('sched', 4500);
  const m = () => p.evaluate(() => { const s = document.getElementById('view-sched'), st = s.querySelector('.stools'), vis = (e) => !!e && e.getClientRects().length > 0; return { h: Math.round(st.getBoundingClientRect().height), up: document.querySelector('#sUpload').innerText.trim(), basis: vis(document.querySelector('#sBasis')), all: ['#sMode', '#sPrev', '#sToday', '#sNext', '#sDate', '#sCamp', '#sQ', '#sUpload', '#cmOpen', '#sReload', '#sMoreWrap'].filter((q) => !vis(document.querySelector(q))).join(','), over: document.documentElement.scrollWidth > innerWidth + 2 }; });
  const w2 = await m();
  ok(w2.h <= 44 && w2.up === '업로드' && !w2.basis, '4 2주 보기(1440px): 한 줄 · 「' + w2.up + '」 (S740: 1440 폭도 줄인 글자)');
  await p.click('#sMode [data-mode="month"]'); await p.waitForTimeout(4500);
  const mo = await m();
  ok(mo.h <= 44 && mo.basis && mo.all === '' && !mo.over, '5 한 달 보기(1440px): 기준 칸이 생겨도 한 줄 (높이 ' + mo.h + ') · 단추 모두 그대로 ' + mo.all);
  if (shots) await p.screenshot({ path: shots + '/S716_한달_1440.png', clip: { x: 0, y: 0, width: 1440, height: 200 } });
  await p.click('#sMode [data-mode="2w"]'); await p.waitForTimeout(4000);
  const w3 = await m();
  ok(w3.h <= 44 && w3.up === '업로드' && !w3.basis, '6 2주로 돌아오면 기준 칸 없이 한 줄');
  // ── 오늘 PDD 팝업의 묶음 탭
  const tds = await p.$$eval('#sChk [data-td]:not([disabled])', (L) => L.map((x) => x.dataset.td));
  await p.click('#sChk [data-td="' + tds[0] + '"]'); await p.waitForTimeout(300);
  const tabs = () => p.evaluate(() => { const bx = document.querySelector('#sChkBox'), L = Array.from(bx.querySelectorAll('.chk-tb')); const hr = bx.querySelector('.chk-h').getBoundingClientRect(), tr = bx.querySelector('.chk-tabs').getBoundingClientRect();
    return { n: L.length, on: L.filter((x) => x.classList.contains('on')).map((x) => x.dataset.tdtab).join(','), dis: L.filter((x) => x.disabled).length, cnt: L.map((x) => +x.querySelector('i').textContent).join(','), rows: bx.querySelectorAll('.trw').length, title: bx.querySelector('.chk-h b').textContent, oneRow: Math.round(tr.height) <= 40, inHead: tr.bottom <= hr.bottom + 1, open: !bx.classList.contains('hidden'), left: Math.round(bx.getBoundingClientRect().left) }; });
  const t1 = await tabs();
  const top = await p.$$eval('#sChk [data-td]', (L) => L.map((x) => (x.textContent.match(/\d+/) || ['0'])[0]).join(','));
  ok(t1.n === 7 && t1.on === tds[0] && t1.cnt === top && t1.oneRow && t1.inHead, '7 팝업 제목 줄 아래 탭 7개 한 줄 · 건수가 위 칩과 같음 (' + t1.cnt + ')');
  ok(t1.dis === 7 - tds.length, '8 0건 탭은 자리 그대로 · 누를 수 없음 (' + t1.dis + '개)');
  if (shots) await p.screenshot({ path: shots + '/S716_팝업탭.png', clip: { x: 300, y: 120, width: 840, height: 560 } });
  if (tds.length > 1) {
    // 끌어 옮긴 뒤 탭을 바꿔도 자리 그대로 · 닫히지 않음
    const hb = await p.$eval('#sChkBox .chk-h b', (e) => { const c = e.getBoundingClientRect(); return { x: c.left + 4, y: c.top + 6 }; });
    await p.mouse.move(hb.x, hb.y); await p.mouse.down(); await p.mouse.move(hb.x - 100, hb.y + 20, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(500);
    const tA = await tabs();
    await p.click('#sChkBox .chk-tb[data-tdtab="' + tds[1] + '"]'); await p.waitForTimeout(300);
    const t2 = await tabs();
    ok(t2.open && t2.on === tds[1] && t2.title !== t1.title && t2.rows === +t2.cnt.split(',')[['mi', 'du', 'nov', 'pm', 'yc', 'is', 'nt'].indexOf(tds[1])] && t2.left === tA.left && tA.left === t1.left - 100, '9 탭을 누르면 닫지 않고 그 목록으로 (' + t2.title + ' ' + t2.rows + '줄) · 옮겨 둔 자리 그대로');
    const dz = await p.$('#sChkBox .chk-tb[disabled]'); if (dz) { await dz.click({ force: true }).catch(() => {}); await p.waitForTimeout(200); const t3 = await tabs(); ok(t3.on === tds[1] && t3.open, '10 0건 탭을 눌러도 그대로'); }
  }
  // 탭 줄의 틈을 끌어도 창이 움직이지 않음 · 다시 그려도(창 크기 바뀜 등) 탭에 있던 초점이 남음
  const gp = await p.evaluate(() => { const t = document.querySelector('#sChkBox .chk-tabs'), a = t.children[0].getBoundingClientRect(); return { x: a.right + 3, y: a.top + a.height / 2, left: Math.round(document.querySelector('#sChkBox').getBoundingClientRect().left) }; });
  await p.mouse.move(gp.x, gp.y); await p.mouse.down(); await p.mouse.move(gp.x + 60, gp.y + 30, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(500);
  const g2 = await p.evaluate(() => Math.round(document.querySelector('#sChkBox').getBoundingClientRect().left));
  ok(g2 === gp.left, '10-2 탭 줄의 틈을 끌어도 창은 그 자리');
  const ap = await p.evaluate(() => { const on = document.querySelector('#sChkBox .chk-tb.on'); return { pressed: on.getAttribute('aria-pressed'), role: on.getAttribute('role') }; });
  ok(ap.pressed === 'true' && !ap.role, '10-3 켜진 묶음은 누름 단추로 읽힘');
  await p.click('#sChkBox .trw'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelector('#sChkBox').classList.contains('hidden')), '11 줄을 누르면 예전처럼 닫히고 표로 감');
  await p.click('#sChk [data-chk]:not(.zero)').catch(() => {}); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const bx = document.querySelector('#sChkBox'); return bx.classList.contains('hidden') || !bx.querySelector('.chk-tabs'); }), '12 다른 점검 칩의 팝업에는 탭 없음 (그대로)');
  ok(!errs.length, '13 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exitCode = 1; });
