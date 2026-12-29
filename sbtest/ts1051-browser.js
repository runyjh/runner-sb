// (S1051) 견적 안내문 산재 · 고용 (대표 확인용) — 정산서(stlFinish_)와 같은 값 · 안내문 이미지 · 글 · 보관에는 안 들어감
//  사용: ts1030-browser.js 와 같음 (_uisrv746.js)
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (p, src) => { const t = await p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src); try { return JSON.parse(JSON.parse(t)); } catch (e) { throw new Error(t.slice(0, 300)); } };
const png = (b) => ({ w: b.readUInt32BE(16), h: b.readUInt32BE(20) });
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const vw of [1400, 390]) {
    const T = vw + 'px ', ctx = await b.newContext({ viewport: { width: vw, height: 1000 }, bypassCSP: false, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
    await ctx.route('https://sbfake.test/storage/v1/object/public/cafeimg/**', async (r) => { const x = await ctx.request.get('http://127.0.0.1:8765/sbfake/pub/' + new URL(r.request().url()).pathname.split('/cafeimg/')[1]); return r.fulfill({ status: x.status(), body: await x.body(), headers: { 'content-type': 'image/jpeg', 'access-control-allow-origin': '*' } }); });
    const F = process.env.FONT && fs.readFileSync(process.env.FONT);
    await ctx.route('https://cdn.jsdelivr.net/**', (r) => !F ? r.abort() : /woff2/.test(r.request().url()) ? r.fulfill({ body: F, contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ contentType: 'text/css', headers: { 'access-control-allow-origin': '*' }, body: "@font-face{font-family:Pretendard;src:url(https://cdn.jsdelivr.net/pv.woff2);font-weight:45 920}" }));
    const p = await ctx.newPage(), errs = [], csp = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept()); p.on('console', (m) => { if (/Content Security|tainted/i.test(m.text()) && !/sbfake\.test/.test(m.text()) /* 시험용 저장소 주소만 보안 목록에 없음 (진짜 주소는 있음) */) csp.push(m.text().slice(0, 200)); });
    await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
    await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
    await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn'); await p.waitForTimeout(2500);
    // 시험 자료: 첫 캠프의 노선 2개에 단가 (원청 9,111 은 절대 나오면 안 됨)
    const info = await ev(p, `const P = PropertiesService.getScriptProperties(); P.deleteProperty('QT_LIST'); { const L0 = readAll_(SH.QTN); delRows_(sheet_(SH.QTN), L0.map(function (o) { return o._row; })); } P.setProperty('NC_ADS', JSON.stringify([{ id: 'x', name: 'x', boards: [], times: [], days: [], pst: { tels: '010-1111-2222' } }])); _props = null;
      const ms = master_(), c = ms.camps[0], rs = ms.routes.filter(function (r) { return r.campId === c.id; }).slice(0, 2); const rows = []; rs.forEach(function (r, i) { rows.push({ num: r.g1, level: 2, value: r.g2, p1: 9111, p2: 820, p3: 850 }); rows.push({ num: r.g1, level: 3, value: r.g3, p1: 9111, p2: i ? 820 : 770, p3: 800 }); });
      const h = readAll_(SH.PRICES).filter(function (o) { return o.campId === c.id; }).length; JSON.stringify({ camp: c.name, id: c.id, codes: rs.map(function (r) { return r.code; }), rows: rows, had: h })`);
    if (!info.had) await ev(p, `JSON.stringify(priceSaveCore_({ id: 'A1', loginId: 'boss', name: '대표' }, ${JSON.stringify(info.id)}, ${JSON.stringify(info.rows)}))`).catch((e) => console.log('price', e.message));
    // 정산서 수량: 첫 노선의 A · B 만 있는 것으로 (둘째 노선은 없음 → 알림)
    const cs = info.camp.replace(/\s*캠프$/, '').toUpperCase(), r0 = info.rows; await ev(p, `stlCachePut_('stl:vol5:' + rvVer_(), { ok: true, months: ['2026-11'], pm: '2026-11', pmPeriod: { from: '2026-10-26', to: '2026-11-25' }, vol: { ${JSON.stringify(cs + '|' + r0[0].num + r0[0].value)}: { avg: 234.2, qty: 6557, days: 28 }, ${JSON.stringify(cs + '|' + r0[1].num + r0[1].value)}: { avg: 239.8, qty: 6714, days: 28 } } }); JSON.stringify(1)`);
    await p.evaluate(() => document.querySelector('.nav a[data-view="quote"]').click());
    await p.addStyleTag({ content: '#instPop{display:none!important}' });
    await p.waitForSelector('#qtForm [data-qr]', { timeout: 30000 });
    await p.selectOption('#qtCamp', info.id);
    const chip = (c) => p.evaluate((c) => [...document.querySelectorAll('#qtForm [data-qr]')].find((x) => x.textContent.replace('✓ ', '') === c).click(), c);
    // 화면의 표 → [산재 · 고용 기사/러너/공단, 받는 돈]
    const box = (i) => p.evaluate((i) => { const e = document.querySelectorAll('#qtIns .qt-ins')[i]; if (!e) return null; const n = (x) => Number(x.textContent.replace(/[^\d-]/g, '')); return { t: [...e.querySelectorAll('td')].filter((x) => x.textContent).map(n), net: e.querySelector('.nt') ? n(e.querySelector('.nt b')) : null, s: e.innerText }; }, i);
    // 정답 = 진짜 정산서 계산(stlFinish_)에 같은 월 매출을 넣은 값
    const want = (parts) => ev(p, `const c = stlCfg_(), cp = {}, P = ${JSON.stringify(parts)}, ms = master_(); let sum = 0; P.forEach(function (x) { const n = stlShort_(ms.camps.filter(function (y) { return y.id === x[0]; })[0].name); cp[n] = (cp[n] || 0) + x[1]; sum += x[1]; });
      const s = { id: 'zz', mode: '', campPay: cp, base: sum, inc: 0, fresh: 0, unc: 0, etc: 0, loss: 0, yongPay: 0, yongCut: 0 }, r = stlFinish_(s, [], { list: [] }, c, stlCampIns_(c)); const a = r.san, b = r.goy, T = r.ins.totalAct || 0; JSON.stringify({ d: [a, b, a + b], run: T - a - b, all: T, net: r.net })`);
    const same = async (i, parts, m) => { const g = await box(i), w = await want(parts); ok(g && JSON.stringify(g.t.slice(0, 3)) === JSON.stringify(w.d) && g.t[5] === w.run && g.t[8] === w.all && g.net === w.net && g.t[3] + g.t[4] === g.t[5] && g.t[6] + g.t[7] === g.t[8], T + m + ' ' + JSON.stringify(g && g.t.concat(g.net)) + ' = 정산서 ' + JSON.stringify(w)); };
    const put = (i, j, k, v) => p.fill(`[data-qi="${i}"] [data-qu="${j}"] [data-qn="${k}"]`, String(v));
    await chip(info.codes[0]); await p.waitForSelector('[data-qi="0"]'); const q = (234 * 820 + 240 * 770) * 22;
    await same(0, [[info.id, q]], '1 노선 하나'); ok(/대표 확인용 · 안내문에 안 나옴/.test(await p.$eval('.qt-own', (e) => e.innerText)), T + '1-1 안내문에 안 나온다는 표시');
    for (const v of [111, 97, 333]) { await put(0, 0, 'q', v); await same(0, [[info.id, (v * 820 + 240 * 770) * 22]], '2 수량 ' + v + ' 바로 다시 계산'); }
    await p.click('[data-qi="0"] [data-qfb="25"]'); await same(0, [[info.id, (333 * 820 + 240 * 770 + 573 * 25) * 22]], '3 프레시백 인센티브도 더해 계산'); await p.click('[data-qi="0"] [data-qfb=""]');
    await p.click('[data-qi="0"] [data-qpt="b"]'); const pb = await p.$$eval('[data-qi="0"] [data-qn]', (L) => L.map((x) => Number(x.value.replace(/,/g, '')))); await same(0, [[info.id, (pb[0] * pb[1] + pb[2] * pb[3]) * 22]], '4 백업단가'); await p.click('[data-qi="0"] [data-qpt=""]');
    await put(0, 0, 'q', 20); await put(0, 1, 'q', 20); await same(0, [[info.id, 20 * 1590 * 22]], '5 보수액 80만원 미만 → 고용보험 0'); ok(/고용보험 적용 최저 800,000원 미만/.test((await box(0)).s), T + '5-1 까닭 표시');
    await put(0, 1, 'q', ''); ok(/비어 있어 계산하지 않았습니다/.test((await box(0)).s), T + '6 빈칸이면 계산 안 함'); await put(0, 0, 'q', 234); await put(0, 1, 'q', 240);
    // 캠프별 요율을 따로 정한 캠프
    await ev(p, `const c0 = master_().camps.filter(function (c) { return c.id === ${JSON.stringify(info.id)}; })[0]; stlRead_('stl_camps'); stlAppend_('stl_camps', [{ camp: stlShort_(c0.name), basis: '공급가', expense: '30%', san: '2%', goy: '1.8%', runner: '40%', memo: 'T1051' }]); JSON.stringify(1)`);
    await p.reload(); await p.waitForTimeout(3500); await p.evaluate(() => document.querySelector('.nav a[data-view="quote"]').click()); await p.addStyleTag({ content: '#instPop{display:none!important}' }); await p.waitForSelector('#qtForm [data-qr]', { timeout: 30000 }); await p.selectOption('#qtCamp', info.id); await chip(info.codes[0]); await p.waitForSelector('[data-qi="0"]');
    await same(0, [[info.id, q]], '7 캠프별 요율(경비율 30% · 러너 40%)'); 
    await chip(info.codes[1]); await p.waitForSelector('[data-qi="1"]'); await put(1, 0, 'q', 147); await put(1, 1, 'q', 163); const p2 = await p.$$eval('[data-qi="1"] [data-qn]', (L) => L.map((x) => Number(x.value.replace(/,/g, '')))), d2 = p2[0] * p2[1] + p2[2] * p2[3];
    ok(await box(2) === null, T + '8 총 근무일이 없으면 합계 칸도 없음'); for (const [i, n] of [[0, 12], [1, 10]]) { await p.click(`[data-qi="${i}"] [data-qwk="x"]`); await p.fill(`[data-qi="${i}"] [data-qday]`, String(n)); }
    await same(1, [[info.id, d2 * 10]], '8-1 둘째 노선'); await same(2, [[info.id, q / 22 * 12 + d2 * 10]], '8-2 합계 = 한 사람이 모두 할 때'); ok(/합계 · 한 사람이 모두 할 때 · 월 22일/.test((await box(2)).s), T + '8-3 합계 이름');
    // 안내문(이미지 · 글 · 보관)에는 안 들어감
    const cv = () => p.evaluate(() => { const c = document.querySelector('#qtCv'); return c.toDataURL(); }); await p.waitForTimeout(900); const A = await cv();
    await p.evaluate(() => { document.querySelector('.qt-own').remove(); }); await put(0, 0, 'q', 235); await put(0, 0, 'q', 234); await p.waitForTimeout(900); ok(A === await cv(), T + '9 산재 · 고용 칸이 있든 없든 안내문 그림이 똑같음');
    await p.click('[data-qa="text"]'); await p.waitForTimeout(300); const tx = await p.evaluate(() => navigator.clipboard.readText()), bad = /기사 부담|러너 부담|공단 납부|보수액|공급가/; ok(tx.length > 50 && !bad.test(tx), T + '10 글에도 없음');
    await p.click('[data-qa="save"]'); await p.waitForTimeout(1800); const sv = await ev(p, 'JSON.stringify(qtList_())'); ok(sv.length === 1 && !/insBasis|expense|bosu|"ins"/.test(JSON.stringify(sv)), T + '11 보관에도 없음');
    await p.click('#qtSaved [data-qa="open"]'); await p.waitForTimeout(800); ok((await box(0)) && /산재/.test((await box(0)).s), T + '12 보관한 것을 열면 다시 계산해 보임');
    if (process.env.SHOT) await (await p.$('.qt-own')).screenshot({ path: process.env.SHOT + '-' + vw + '.png' }); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-full' + vw + '.png', fullPage: true });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.qt-own, .qt-own table')].every((e) => e.scrollWidth <= e.clientWidth + 1)), T + '13 옆으로 안 넘침');
    ok(!errs.length && !csp.length, T + '14 오류 없음 ' + JSON.stringify([errs, csp]));
    await ev(p, `{ const L = stlRead_('stl_camps').filter(function (o) { return o.memo === 'T1051' || (o.expense === '30%' && o.san === '2%'); }); delRows_(stlSheet_('stl_camps'), L.map(function (o) { return o._row; })); const Q = readAll_(SH.QTN); delRows_(sheet_(SH.QTN), Q.map(function (o) { return o._row; })); } JSON.stringify(1)`).catch((e) => console.log('정리', e.message));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.log('ERR ' + e.message); process.exit(1); });
