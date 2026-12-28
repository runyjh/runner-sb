// (S1030) 견적 안내문 — 노선 고르기 → 최근 수량 × 고정단가 → 예상 매출 · 지도 · 시안 A · B · C 이미지 저장/복사 · 보관
//  사용: SB_URL=http://127.0.0.1:8765/sbfake 로 만든 사본을 SB_OUT=<그 폴더> node sbtest/_uisrv746.js 로 띄운 뒤 node sbtest/ts1030-browser.js (SHOT=<길> 이면 사진)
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
    ok(/^11월 정산서\(10\/26~11\/25\)/.test(await p.evaluate(() => { document.querySelector('#qtForm [data-qr]').click(); const v = document.querySelector('[data-qk="note"]').value; document.querySelector('#qtForm [data-qr]').click(); return v; })), T + '0 안내 문구에 정산서 기간');
    ok(await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="quote"]'); return !!a.closest('.g-com') && a.textContent === '견적 안내문'; }), T + '1 게시판관리 묶음에 「견적 안내문」');
    ok(await p.evaluate(() => !document.querySelector('#qtNo').classList.contains('hidden') && [...document.querySelectorAll('.qt-act .btn')].every((x) => x.disabled)), T + '2 노선을 고르기 전: 안내 글 · 단추 잠김');
    await p.selectOption('#qtCamp', info.id);
    const chip = (c) => p.evaluate((c) => [...document.querySelectorAll('#qtForm [data-qr]')].find((x) => x.textContent.replace('✓ ', '') === c).click(), c);
    await chip(info.codes[0]); await p.waitForSelector('[data-qi="0"]');
    const u0 = await p.$$eval('[data-qi="0"] [data-qn]', (L) => L.map((x) => x.value)), W0 = () => p.$eval('[data-qi="0"] [data-qw]', (x) => (x.classList.contains('hidden') ? '' : x.textContent)), M0 = () => p.$eval('[data-qi="0"] [data-qm]', (x) => x.textContent);
    ok(JSON.stringify(u0) === '["234","820","240","770"]' && !(await W0()), T + '3 글자(A · B)마다 정산서 평균 수량 · 고정단가를 저절로 불러옴 ' + JSON.stringify(u0));
    const put = async (i, j, k, v) => { await p.fill(`[data-qi="${i}"] [data-qu="${j}"] [data-qn="${k}"]`, String(v)); };
    ok(await M0() === '월 8,286,960원', T + '4 (234×820 + 240×770) × 22 = 8,286,960');
    await put(0, 1, 'q', ''); ok(await M0() === '' && /수량 칸이 비어/.test(await W0()), T + '5 한 글자라도 비면 금액을 안 냄 (덜 센 금액 막기) · 알림: ' + await W0());
    await p.click('[data-qa="reset"]'); ok(await M0() === '월 8,286,960원', T + '6 [노선관리 값으로] 되돌림');
    await p.click('[data-qwk="6"]'); ok(await p.$eval('[data-qi="0"] [data-qm]', (x) => x.textContent) === '월 9,793,680원', T + '7 주 6일 26일 = 9,793,680');
    await p.click('[data-qwk="x"]'); await p.fill('[data-qday]', '20'); ok(await p.$eval('[data-qi="0"] [data-qm]', (x) => x.textContent) === '월 7,533,600원', T + '8 직접 20일 = 7,533,600');
    await p.click('[data-qwk="5"]'); await p.fill('[data-qk="to"]', '홍길동'); await p.fill('[data-qi="0"] [data-qx="area"]', '목동5단지 아파트');
    const img = process.env.MAP ? fs.readFileSync(process.env.MAP) : Buffer.from((await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#dfe8d8'; g.fillRect(0, 0, 600, 400); g.strokeStyle = '#e00'; g.lineWidth = 8; g.strokeRect(4, 4, 592, 392); return c.toDataURL(); })).split(',')[1], 'base64');
    const hgt = () => p.$eval('#qtCv', (c) => c.height), st = async () => { await p.waitForTimeout(700); return hgt(); };
    const h0 = await st(); await p.click('[data-qi="0"] [data-qa="file"]'); await p.setInputFiles('#qtFile', { name: 'm.png', mimeType: 'image/png', buffer: img }); await p.waitForSelector('[data-qi="0"] .qt-mp > img'); const h1 = await st();
    ok(h1 > h0 + 300, T + '9 지도를 올리면 안내문에 들어감 ' + h0 + ' → ' + h1);
    const shot = async (n) => { for (const s of ['a', 'b', 'c']) { await p.click('[data-qs="' + s + '"]'); await p.waitForTimeout(700); const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-qa="png"]')]), buf = fs.readFileSync(await dl.path()), z = png(buf); ok(buf.length > 20000 && z.w === 1080 && z.h === await hgt() && /^견적안내_홍길동_.*\.png$/.test(dl.suggestedFilename()), T + n + ' 시안 ' + s.toUpperCase() + ' 이미지 저장 ' + dl.suggestedFilename() + ' ' + z.w + '×' + z.h); if (process.env.SHOT && vw === 1400) fs.writeFileSync(process.env.SHOT + '-' + n + s + '.png', buf); } };
    await shot('10'); await p.click('[data-qsm="1"]'); await shot('10-1'); await p.click('[data-qsm=""]'); await p.click('[data-qi="0"] [data-qfb="25"]'); await shot('10-2'); await p.click('[data-qi="0"] [data-qfb=""]');
    await chip(info.codes[1]); await p.waitForSelector('[data-qi="1"]'); await put(1, 0, 'q', 147); await put(1, 1, 'q', 163); await p.fill('[data-qi="1"] [data-qx="adv"]', '엘베 없는 5층 저층 아파트');
    ok(await p.$eval('[data-qi="1"] [data-qm]', (x) => x.textContent) === '월 5,592,400원', T + '11 노선 두 개째 (147 + 163) × 820 × 22 = 5,592,400');
    await p.click('[data-qi="1"] [data-qa="file"]'); await p.setInputFiles('#qtFile', { name: 'm.png', mimeType: 'image/png', buffer: img }); await p.waitForSelector('[data-qi="1"] .qt-mp > img');
    await shot('12');
    // (S1031) 노선마다 근무일수 · 간단히
    const M = (i) => p.$eval(`[data-qi="${i}"] [data-qm]`, (x) => x.textContent);
    await p.click('[data-qi="1"] [data-qwk="6"]'); ok(await M(0) === '월 8,286,960원' && await M(1) === '월 6,609,200원', T + '12-1 (S1031) 둘째 노선만 주 6일: 254,200 × 26 = 6,609,200 · 첫 노선은 그대로');
    await shot('12-2'); const hF = await st(); await p.click('[data-qa="text"]'); await p.waitForTimeout(300); const t1 = await p.evaluate(() => navigator.clipboard.readText()); ok(/근무: 주 5일, 월 22일/.test(t1) && /근무: 주 6일, 월 26일/.test(t1), T + '12-3 글에도 노선마다 근무일수');
    await p.click('[data-qsm="1"]'); await shot('12-4'); const hS = await st(); await p.click('[data-qa="text"]'); await p.waitForTimeout(300); const t2 = await p.evaluate(() => navigator.clipboard.readText());
    ok(hS < hF * 0.7 && /474개/.test(t2) && /8,286,960원/.test(t2) && !/단가|820원|엘베|목동/.test(t2), T + '12-5 간단히: 평균 수량 · 금액만 (단가 · 지역 · 장점 · 지도 빠짐) ' + hF + ' → ' + hS);
    if (vw === 1400) console.log(t2);
    await p.click('[data-qwa="5"]'); ok(await M(1) === '월 5,592,400원', T + '12-6 모든 노선 한 번에 주 5일'); await shot('12-7'); await p.click('[data-qi="1"] [data-qwk="6"]');
    ok((await p.$$eval('[data-qx="area"]', (L) => L[0].value)) === '목동5단지 아파트', T + '12-8 간단히로 봐도 적은 글 · 지도는 그대로 남음');
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-eds' + vw + '.png', fullPage: true });
    await p.click('[data-qsm=""]'); await p.click('[data-qwa="5"]');
    // (S1032) 프레시백 인센티브 (노선마다)
    await p.click('[data-qi="0"] [data-qfb="25"]'); ok(await M(0) === '월 8,547,660원' && await M(1) === '월 5,592,400원' && /260,700원/.test(await p.$eval('[data-qi="0"] [data-qfs]', (x) => x.textContent)), T + '12-9 (S1032) 첫 노선만 25원: 8,286,960 + 474×25×22(260,700) = 8,547,660 ' + await M(0));
    await shot('12-10'); await p.click('[data-qa="text"]'); await p.waitForTimeout(300); const t3 = await p.evaluate(() => navigator.clipboard.readText()); ok(/8,547,660원 \(프레시백 인센티브 건당 25원, 월 260,700원 포함\)/.test(t3) && /회수율 기준을 달성했을 때/.test(t3), T + '12-11 글에도 포함 금액 · 달성 조건');
    await p.click('[data-qsm="1"]'); await shot('12-12'); await p.click('[data-qsm=""]');
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-edf' + vw + '.png', fullPage: true });
    await p.click('[data-qi="0"] [data-qfb=""]'); ok(await M(0) === '월 8,286,960원', T + '12-13 없음 → 원래 금액');
    await p.fill('[data-qi="1"] [data-qfi]', '15'); ok(await M(1) === '월 5,694,700원', T + '12-14 직접 15원: 5,592,400 + 310×15×22 = 5,694,700'); await p.fill('[data-qi="1"] [data-qfi]', '');
    await p.click('[data-qfa="25"]'); ok(await M(1) === '월 5,762,900원', T + '12-15 모든 노선 한 번에 25원');
    const keepFb = async () => { const v = await ev(p, 'JSON.stringify(qtList_())'); return v[0] && v[0].items.every((x) => x.fb === 25); };
    await p.click('[data-qa="copy"]'); await p.waitForFunction(() => /복사했/.test(document.querySelector('#qtMsg').textContent), null, { timeout: 8000 }).catch(() => {});
    const cp = await p.evaluate(async () => { try { const L = await navigator.clipboard.read(); const o = await L[0].getType('image/png'); return o.size; } catch (e) { return e.message; } }); ok(cp > 20000, T + '13 이미지 복사 → 클립보드에 PNG ' + cp);
    await p.click('[data-qa="text"]'); await p.waitForTimeout(300); const tx = await p.evaluate(() => navigator.clipboard.readText());
    ok(/8,547,660원/.test(tx) && /5,762,900원/.test(tx) && /010-1111-2222/.test(tx) && !/9,?111/.test(tx) && !/원청|수수료/.test(await p.$eval('#view-quote', (x) => x.innerText)), T + '14 글로 복사 · 전화번호는 모집광고 것 · 원청단가 · 수수료는 화면에도 글에도 없음');
    if (vw === 1400) console.log(tx);
    // (S1038) 백업단가 (조합마다)
    { await p.click('[data-qfa=""]'); const P = () => p.$$eval('[data-qi="0"] [data-qn="p"]', (L) => L.map((x) => x.value).join()), clip = async () => { await p.click('[data-qa="text"]'); await p.waitForTimeout(300); return p.evaluate(() => navigator.clipboard.readText()); };
      await p.click('[data-qi="0"] [data-qpt="b"]'); ok(await P() === '850,800' && await M(0) === '월 8,599,800원' && await M(1) === '월 5,592,400원', T + '13-1 (S1038) 첫 노선만 백업단가: (234×850 + 240×800) × 22 = 8,599,800 ' + await P());
      const t = await clip(); ok(/백업 단가: /.test(t) && /건당 단가: 820원/.test(t) && !/9,?111/.test(t), T + '13-2 글에 백업 단가 · 고정은 건당 단가 · 원청단가 없음'); await shot('13-3');
      await put(0, 0, 'p', 860); await p.click('[data-qi="0"] [data-qpt=""]'); ok(await P() === '820,770', T + '13-4 고정단가로 되돌림'); await p.click('[data-qi="0"] [data-qpt="b"]'); ok(await P() === '860,800', T + '13-5 손으로 고친 백업단가가 남아 있음');
      await p.click('[data-qa="reset"]'); ok(await P() === '850,800', T + '13-6 [노선관리 값으로] → 백업단가로 다시'); await put(1, 0, 'q', 147); await put(1, 1, 'q', 163);
      const cs = await p.$$eval('[data-qi="0"] [data-qz]', (L) => L.map((x) => x.dataset.qz)); await p.click(`[data-qi="0"] [data-qz="${cs[1]}"]`); await p.click(`[data-qi="0"] [data-qz="${cs[1]}"]`); ok(await P() === '850,800', T + '13-7 구역을 껐다 켜도 백업단가');
      if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-edb' + vw + '.png', fullPage: true });
      await p.click('[data-qsm="1"]'); await shot('13-8'); ok(/백업/.test(await clip()), T + '13-9 간단히에도 백업 표시'); await p.click('[data-qsm=""]');
      await p.click('[data-qpa="b"]'); ok(await M(1) === '월 ' + ((147 * 850 + 163 * 800) * 22).toLocaleString('ko-KR') + '원', T + '13-10 모든 노선 한 번에 백업단가 ' + await M(1));
      await p.click('[data-qa="save"]'); await p.waitForFunction(() => document.querySelector('#qtMsg').textContent.startsWith('새로 보관했습니다.')); const v = (await ev(p, 'JSON.stringify(qtList_())'))[0]; ok(v.items.every((x) => x.pt === 'b') && v.items[0].units[0].alt === 820 && !/9111/.test(JSON.stringify(v)), T + '13-11 단가 종류도 보관');
      await p.click('[data-qpa=""]'); ok(await P() === '820,770' && await M(0) === '월 8,286,960원', T + '13-12 모두 고정단가로'); await p.click('[data-qfa="25"]'); }
    // (S1032) 세부 조합 · 총 근무일
    { const n0 = info.codes[0].slice(0, 3), n1 = info.codes[1].slice(0, 3), nm = (i) => p.$eval(`[data-qi="${i}"] .qt-ih b`, (x) => x.textContent), tot = () => p.$eval('#qtTot', (x) => x.textContent);
      await p.click('[data-qa="save"]'); await p.waitForFunction(() => document.querySelector('#qtMsg').textContent.startsWith('새로 보관했습니다.')); await p.click('[data-qfa=""]');
      ok(await tot() === '', T + '14-1 주 5일 · 주 6일만 있으면 총 근무일을 안 보임');
      await p.click(`[data-qi="0"] [data-qz="${n0}B"]`); ok((await nm(0)).endsWith(n0 + 'A') && await M(0) === '월 4,221,360원', T + '14-2 구역 B 를 끄면 A 만: 234×820×22 = 4,221,360 ' + await nm(0));
      await p.click(`[data-qi="0"] [data-qz="${n0}A"]`); ok((await p.$$('[data-qi="0"] [data-qu]')).length === 1, T + '14-3 마지막 구역은 못 끔');
      await p.selectOption('[data-qi="0"] [data-qadd]', n1 + 'B'); ok((await nm(0)).endsWith(n0 + 'A + ' + n1 + 'B') && await p.$eval('[data-qi="0"] [data-qu="1"] [data-qn="p"]', (x) => x.value) === '820', T + '14-4 다른 노선 구역을 더하면 이름 · 단가가 따라옴 ' + await nm(0));
      await p.fill('[data-qi="0"] [data-qu="1"] [data-qn="q"]', '163'); await p.click('[data-qi="0"] [data-qwk="x"]'); await p.fill('[data-qi="0"] [data-qday]', '8');
      await p.click('[data-qi="0"] [data-qa="dup"]'); await p.click(`[data-qi="1"] [data-qz="${n0}A"]`); await p.fill('[data-qi="1"] [data-qday]', '6'); ok((await p.$$('[data-qi]')).length === 3 && (await nm(1)).endsWith(' ' + n1 + 'B'), T + '14-5 조합 복사 → 따로 고침 ' + await nm(1));
      await p.click('[data-qi="2"] [data-qwk="x"]'); await p.fill('[data-qi="2"] [data-qday]', '8');
      ok(/^총 근무일 22일/.test(await tot()), T + '14-6 총 근무일 8 + 6 + 8 = 22일 ' + await tot());
      const want = (234 * 820 + 163 * 820) * 8 + 163 * 820 * 6 + 310 * 820 * 8; ok((await tot()).includes(want.toLocaleString('ko-KR') + '원'), T + '14-7 합계 ' + want.toLocaleString('ko-KR'));
      await shot('14-8'); await p.click('[data-qa="text"]'); await p.waitForTimeout(300); ok(/총 근무일: 22일 · 합계 월 예상 매출: /.test(await p.evaluate(() => navigator.clipboard.readText())), T + '14-9 글에도 총 근무일'); await p.click('[data-qsm="1"]'); await shot('14-10'); await p.click('[data-qsm=""]');
      if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-edz' + vw + '.png', fullPage: true });
      await p.click('[data-qi="1"] [data-qa="nomap"]'); ok(!(await p.$('[data-qi="1"] .qt-mp > img')) && !!(await p.$('[data-qi="0"] .qt-mp > img')), T + '14-11 복사한 조합의 지도만 빠짐');
      await p.fill('[data-qi="2"] [data-qday]', '20'); ok(/31일\)을 넘습니다/.test(await tot()), T + '14-12 한 달을 넘으면 알림');
      await p.click('[data-qa="reset"]'); ok((await nm(0)).endsWith(n0 + 'A + ' + n1 + 'B') && await p.$eval('[data-qi="0"] [data-qu="0"] [data-qn="q"]', (x) => x.value) === '234', T + '14-13 [노선관리 값으로]는 조합을 그대로 두고 값만');
      await p.click('[data-qa="save"]'); await p.waitForTimeout(1500); const z = (await ev(p, 'JSON.stringify(qtList_())'))[0]; ok(z.items.length === 3 && z.items[0].units.length === 2 && z.items[0].code === n0 + 'A + ' + n1 + 'B', T + '14-14 조합 그대로 보관'); 
      await ev(p, `{ const L0 = readAll_(SH.QTN); delRows_(sheet_(SH.QTN), L0.map(function (o) { return o._row; })); } JSON.stringify(1)`); await p.click('#qtReload'); await p.waitForTimeout(1500); await p.click('#qtNew'); for (const c of info.codes) await chip(c);
      await p.fill('[data-qi="0"] [data-qx="area"]', '목동5단지 아파트'); await put(1, 0, 'q', 147); await put(1, 1, 'q', 163); await p.click('[data-qfa="25"]'); await p.fill('[data-qk="to"]', '홍길동');
      for (const i of [0, 1]) { await p.click(`[data-qi="${i}"] [data-qa="file"]`); await p.setInputFiles('#qtFile', { name: 'm.png', mimeType: 'image/png', buffer: img }); await p.waitForSelector(`[data-qi="${i}"] .qt-mp > img`); } }
    await p.click('[data-qi="1"] [data-qa="up"]'); ok((await p.$eval('[data-qi="0"] .qt-ih b', (x) => x.textContent)).endsWith(info.codes[1]), T + '15 ▲ 로 순서 바꿈'); await p.click('[data-qi="0"] [data-qa="dn"]');
    await p.click('[data-qi="0"] [data-qa="pick"]'); ok(await p.evaluate(() => !!document.querySelector('.qt-pick') || /참고 이미지가 없습니다/.test(document.querySelector('#qtForm').innerText)), T + '16 참고 이미지 고르기'); await p.click('[data-qi="0"] [data-qa="pick"]');
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-ed' + vw + '.png', fullPage: true });
    await p.click('[data-qa="save"]'); await p.waitForFunction(() => /^(새로 )?보관|^방금/.test(document.querySelector('#qtMsg').textContent) && !/중…/.test(document.querySelector('#qtMsg').textContent), null, { timeout: 15000 }); 
    const sv = await ev(p, 'JSON.stringify(qtList_())'); ok(sv.length === 1 && sv[0].items.length === 2 && /^https:/.test(sv[0].items[0].map) && !/9111/.test(JSON.stringify(sv)), T + '17 보관 1건 · 지도는 올린 주소로 · 원청단가 없음 ' + await p.$eval('#qtMsg', (x) => x.textContent));
    await p.click('[data-qa="save"]'); await p.waitForTimeout(1500); ok((await ev(p, 'JSON.stringify(qtList_())')).length === 1, T + '18 내용이 똑같으면 또 쌓지 않음 ' + await p.$eval('#qtMsg', (x) => x.textContent));
    ok(sv[0].items.every((x) => x.wk === '5' && x.days === 22) && sv[0].simple === false, T + '18-1 근무일수는 노선마다 보관');
    ok(await keepFb(), T + '18-2 프레시백 25원도 보관');
    await ev(p, `const L = qtList_(); { const L0 = readAll_(SH.QTN); delRows_(sheet_(SH.QTN), L0.map(function (o) { return o._row; })); } L[0].wk = '6'; L[0].days = 26; L[0].items.forEach(function (x) { delete x.wk; delete x.days; delete x.fb; }); delete L[0].simple; ncSetProps_({ QT_LIST: JSON.stringify(L) }); JSON.stringify(1)`); await p.click('#qtReload'); await p.waitForTimeout(2500);
    await p.click('#qtNew'); await p.waitForTimeout(500); ok(!(await p.$('[data-qi]')), T + '19 새로 쓰기 → 빈 안내문');
    await p.click('#qtSaved [data-qa="open"]'); await p.waitForSelector('[data-qi="1"]'); await p.waitForTimeout(800); ok(await M(1) === '월 6,609,200원', T + '19-1 S1030 때 보관한 것(안내문 하나에 주 6일)도 그대로 열림 ' + await M(1));
    const [d2] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.click('[data-qa="png"]')]).catch((e) => [null]); ok(d2 && png(fs.readFileSync(await d2.path())).h === await hgt(), T + '20 보관한 것을 열어 이미지 저장 (올린 지도 주소로도 막히지 않음) ' + await p.$eval('#qtMsg', (x) => x.textContent));
    await p.fill('[data-qi="0"] [data-qx="area"]', ''); await p.fill('[data-qk="note"]', ''); await p.fill('[data-qk="tels"]', ''); await p.fill('[data-qk="to"]', ''); const h3 = await st(); await p.fill('[data-qk="note"]', '안내'); await p.fill('[data-qk="tels"]', '010'); ok(await st() > h3, T + '21 빈칸은 안내문에서 빠짐');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), T + '22 옆으로 안 넘침');
    // (S1033) 누적 보관
    { const W = () => p.waitForTimeout(1500), n = async () => (await ev(p, 'JSON.stringify(qtList_())')).length; ok(await n() === 1 && !(await ev(p, "JSON.stringify(PropertiesService.getScriptProperties().getProperty('QT_LIST') || '')")), T + '22-1 (S1033) 예전 보관함의 것이 새 보관함으로 한 번만 옮겨짐');
      await p.fill('[data-qk="to"]', '김철수'); await p.click('[data-qa="save"]'); await W(); const L = await ev(p, 'JSON.stringify(qtList_())'); ok(L.length === 2 && L[0].to === '김철수' && L[1].to === '홍길동' && /모두 2건/.test(await p.$eval('#qtMsg', (x) => x.textContent)), T + '22-2 열어서 고친 뒤 보관하면 새로 쌓이고 앞의 것은 그대로 ' + await p.$eval('#qtMsg', (x) => x.textContent));
      await ev(p, `const q = qtList_()[0]; for (let i = 0; i < 130; i++) { const y = JSON.parse(JSON.stringify(q)); y.id = 'zz' + i; y.to = '지원자' + i; qtPut_(y, 'x'); } JSON.stringify(1)`); await p.click('#qtReload'); await p.waitForTimeout(2500);
      const c = () => p.$$eval('#qtSaved .qt-sv', (x) => x.length); ok(await c() === 30 && /132건/.test(await p.$eval('#qtCnt', (x) => x.textContent)), T + '22-3 100개를 넘어도 쌓임 (132건) · 최근 30건부터'); await p.click('[data-qa="more"]'); await W(); ok(await c() === 60, T + '22-4 더 보기 → 60건');
      await p.fill('#qtQ', '김철수'); await W(); ok(await c() === 1, T + '22-5 받는 분으로 찾기'); if (process.env.SHOT) await (await p.$('#view-quote .qt-box:last-of-type')).screenshot({ path: process.env.SHOT + '-sv' + vw + '.png' }).catch(() => {});
      await p.click('#qtSaved [data-qa="rm"]'); await W(); ok(await n() === 131 && await c() === 0, T + '22-6 고른 것 하나만 지워짐'); await p.fill('#qtQ', ''); await W(); if (process.env.SHOT) { await p.evaluate(() => document.querySelector('#qtSaved').scrollIntoView()); await p.screenshot({ path: process.env.SHOT + '-sl' + vw + '.png' }); }
      await ev(p, `{ const L1 = readAll_(SH.QTN).filter(function (o) { return /^zz/.test(o.id); }); delRows_(sheet_(SH.QTN), L1.map(function (o) { return o._row; })); } JSON.stringify(1)`); await p.click('#qtReload'); await p.waitForTimeout(2500); }
    await p.click('#qtSaved [data-qa="rm"]'); await p.waitForTimeout(1200); ok((await ev(p, 'JSON.stringify(qtList_())')).length === 0, T + '23 보관 삭제');
    ok(!errs.length && !csp.length, T + '24 오류 · 보안 막힘 없음 ' + JSON.stringify([errs, csp])); await ctx.close();
  }
  await b.close();
})().catch((e) => { console.log('ERR ' + e.message); process.exit(1); });
