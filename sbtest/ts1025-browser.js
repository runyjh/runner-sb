// (S1025) 카페 모집광고 포스터 — 조건 없는 지역은 「모집 조건」 소제목 빼기 · 지역을 더하면 미리보기에 다 보이게
// (S755) 카페 모집광고 — 시안 고르기: 2 그림 옐로 · 4 그림 네이비 (PNG) · 7 글 구분선·이모지 (기본) · 8 글 형광펜·체크 (S754)
//   글 시안 = 본문 모두 글 · 지도 사진만 그림 / 그림 시안 = PNG 조각 · 지도 원본 · PNG 조각
// (S754) 카페 모집광고 — 포스터 그림(PNG) 없앰
// (ts746 · ts753 은 HTML · PNG 포스터 기준 — S754 부터 이 시험이 대신)
// (S746) 카페 모집광고 — 내용 칸을 모집 포스터 편집으로 (네이버식 편집창 S626 대신): 지역별 조건 · 지도 · 장점 → 본문 = HTML 포스터(글자 · 표 · 칸 색 — 검색에 잡히게 그림이 아닌 글자) + 지도 그림
//  사용: SB_URL=http://127.0.0.1:8765/sbfake 로 만든 사본을 SB_OUT=<그 폴더> node sbtest/_uisrv746.js 로 띄운 뒤 node sbtest/ts746-browser.js
//  (_uisrv746.js = _uisrv.js + 공개 저장소 cafeimg 흉내 · 공개 주소 https://sbfake.test/… 는 여기서 시험 서버로 돌림)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (p, src) => JSON.parse(JSON.parse(await p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src)));
const ups = (p) => p.evaluate(async () => (await fetch('/__up')).json());
const OLD = { id: 'adorig00001', name: '강서1캠프 527B', src: '', subject: '🚚퀵플렉스🔶강서1캠프🔶목동5단지 아파트🔶야간🔶고정기사님 모십니다‼️', content: "<p><img src='https://x.supabase.co/storage/v1/object/public/cafeimg/cafe/a.jpg'><b>모집지역</b> : 강서1캠프</p><table border='1' cellpadding='6' cellspacing='0' style='border-collapse:collapse'><tbody><tr><td>근무</td><td>야간</td></tr></tbody></table>", rich: true, open: true,
  boards: [{ club: '31828942', menu: '2', url: 'https://cafe.naver.com/f-e/cafes/31828942/menus/2', label: '' }], times: ['07:00', '18:00'], days: [1, 2, 3, 4, 5, 6, 7], on: true, at: '2026-12-16 12:14:45', last: null, fmt: 'b' };
const MAP = { name: 'map.png', mimeType: 'image/png', buffer: null };
const toastTxt = (p) => p.evaluate(() => [...document.querySelectorAll('.toast,#toast')].map((x) => x.textContent).join('|'));
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const vw of [1400, 390]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: 1100 }, bypassCSP: true });
    await ctx.route('https://sbfake.test/storage/v1/object/public/cafeimg/**', async (r) => { const x = await ctx.request.get('http://127.0.0.1:8765/sbfake/pub/' + new URL(r.request().url()).pathname.split('/cafeimg/')[1]); return r.fulfill({ status: x.status(), headers: { 'content-type': x.headers()['content-type'] || 'image/jpeg', 'access-control-allow-origin': '*' }, body: await x.body() }); });
    await ctx.route('https://x.supabase.co/**', (r) => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept());
    await p.route('https://cdn.jsdelivr.net/**', (r) => r.abort()); await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
    await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
    await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
    await p.waitForTimeout(2500);
    await ev(p, 'const P = PropertiesService.getScriptProperties(); ["NC_LOG","NC_DONE","NC_POSTS"].forEach(function (k) { P.deleteProperty(k); }); ncSetProps_({ NC_RT: "x", NC_ADS: ' + JSON.stringify(JSON.stringify([OLD])) + ' }); JSON.stringify(1)');
    if (!MAP.buffer) MAP.buffer = Buffer.from((await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#dfe8d8'; g.fillRect(0, 0, 600, 400); g.strokeStyle = '#e00'; g.lineWidth = 6; g.strokeRect(60, 50, 480, 300); return c.toDataURL('image/png'); })).split(',')[1], 'base64');
    await p.addStyleTag({ content: '#instPop{display:none!important}' });
    await p.evaluate(() => document.querySelector('.nav a[data-view="cafead"]').click());
    await p.waitForSelector('#ncAdList .nc-ad', { timeout: 30000 });
    const T = vw + 'px ', PV = () => p.$eval('#pstPv', (c) => c.innerText), n0 = (await ups(p)).length;
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    // (S1025) 새 광고 → 지역 2 를 더하고 조건을 모두 비움
    await p.click('#ncAdNew'); await p.waitForSelector('#pstForm');
    await p.fill('#pstForm [data-pr="0"] [data-pk="name"]', '목동5단지아파트'); await p.fill('#pstForm [data-pr="0"] [data-pf="0"] [data-pk="v"]', '강서1캠프');
    await p.click('#pstForm [data-pa="radd"]'); await p.waitForTimeout(200);
    await p.fill('#pstForm [data-pr="1"] [data-pk="name"]', '목동7단지아파트');
    for (let k = 0; k < 20; k++) { const n = await p.$$eval('#pstForm [data-pr="1"] [data-pf]', (L) => L.length); if (!n) break; await p.click('#pstForm [data-pr="1"] [data-pf="0"] [data-pa="fdel"]'); await p.waitForTimeout(80); }
    await p.fill('#pstForm [data-pr="1"] [data-pk="adv"]', '엘베 없는 5층 저층 아파트 있음!'); await p.waitForTimeout(400);
    for (const sty of ['h', 'e']) {
      await p.click('#pstForm [data-pa="sty"][data-v="' + sty + '"]'); await p.waitForTimeout(400);
      const r = await p.evaluate(() => { const t = document.querySelector('#pstPv').innerText, i7 = t.indexOf('목동7단지아파트'); return { all: (t.match(/모집 조건/g) || []).length, after7: i7 >= 0 && t.slice(i7).indexOf('모집 조건') < 0, adv: /엘베 없는 5층/.test(t.slice(i7)) }; });
      ok(r.all === 1 && r.after7 && r.adv, T + '1 (S1025) 시안 ' + sty + ': 조건이 없는 지역은 「모집 조건」 소제목도 없음 · 조건 있는 지역은 그대로 ' + JSON.stringify(r));
    }
    for (let k = 0; k < 3; k++) { await p.click('#pstForm [data-pa="radd"]'); await p.waitForTimeout(150); }
    const cnt = () => p.evaluate(() => { const t = document.querySelector('#pstPv').innerText; return { regs: (t.match(/📌/g) || []).length, empty: /지역 [345]/.test(t) }; });
    const e0 = await cnt();
    for (let k = 0; k < 12; k++) { const n = await p.$$eval('#pstForm [data-pr="3"] [data-pf]', (L) => L.length); if (!n) break; await p.click('#pstForm [data-pr="3"] [data-pf="0"] [data-pa="fdel"]'); await p.waitForTimeout(60); }
    for (const i of [2, 3, 4]) { await p.fill('#pstForm [data-pr="' + i + '"] [data-pk="name"]', '신정' + i); await p.fill('#pstForm [data-pr="' + i + '"] [data-pk="adv"]', '장점 ' + i); }
    await p.waitForTimeout(400);
    const pv = await p.evaluate(() => { const v = document.querySelector('.pst-view'), cs = getComputedStyle(v), t = document.querySelector('#pstPv').innerText; return { mh: cs.maxHeight, inner: v.scrollHeight <= v.clientHeight + 1, regs: (t.match(/📌/g) || []).length, all: ['신정2', '신정3', '신정4', '장점 4'].every((x) => t.includes(x)), n: document.querySelectorAll('#pstForm [data-pr]').length }; });
    ok(!e0.empty && pv.mh === 'none' && pv.inner && pv.regs === 5 && pv.all && pv.n === 5, T + '2 (S1025) 빈 지역은 제목까지 빠지고, 내용을 넣으면 더한 지역이 미리보기에 끝까지 다 보임 (안쪽 스크롤 · 높이 제한 없음) ' + JSON.stringify([e0, pv]));
    await p.click('#pstForm [data-pa="sty"][data-v="h"]'); await p.waitForTimeout(300);
    const h4 = await p.evaluate(() => { const t = document.querySelector('#pstPv').innerText, i = t.indexOf('신정3'); return i >= 0 && t.slice(i, t.indexOf('신정4')).indexOf('모집 조건') < 0; });
    ok(h4, T + '2-1 (S1025) 형광펜 시안도 조건 없는 지역(신정3)은 「모집 조건」 없음');
    if (process.env.SHOT) await (await p.$('.pst-view')).screenshot({ path: process.env.SHOT + '-pst.png' });
    // (S1026) 지역 이름이 빈칸이면 지역 제목 없음 · 내용은 그대로
    await p.fill('#pstForm [data-pr="1"] [data-pk="name"]', ''); await p.waitForTimeout(300);
    for (const sty of ['h', 'e']) {
      await p.click('#pstForm [data-pa="sty"][data-v="' + sty + '"]'); await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const t = document.querySelector('#pstPv').innerText; return { regs: (t.match(/📌/g) || []).length, no: !/지역 2/.test(t), adv: /엘베 없는 5층/.test(t) }; });
      ok(r.regs === 4 && r.no && r.adv, T + '4 (S1026) 시안 ' + sty + ': 지역 이름이 빈칸이면 「📌 지역 2」 제목 없음 · 내용은 그대로 ' + JSON.stringify(r));
      if (process.env.SHOT && sty === 'h') await (await p.$('.pst-view')).screenshot({ path: process.env.SHOT + '-noname.png' });
    }
    const dr = await p.evaluate(() => [...document.querySelectorAll('#pstForm [data-pa="sty"]')].map((x) => x.dataset.v).filter((v) => v !== 'h' && v !== 'e'));
    for (const sty of dr) { const hh = async () => { await p.waitForTimeout(500); return p.$$eval('#pstPv canvas', (L) => L.reduce((a, c) => a + c.height, 0)); };
      await p.click('#pstForm [data-pa="sty"][data-v="' + sty + '"]'); const h0 = await hh(); await p.fill('#pstForm [data-pr="1"] [data-pk="name"]', '이름'); const h1 = await hh(); await p.fill('#pstForm [data-pr="1"] [data-pk="name"]', '');
      ok(h0 > 0 && h1 > h0, T + '5 (S1026) 그림 시안 ' + sty + ': 이름이 빈칸이면 지역 제목 칸 없음 ' + h0 + ' < ' + h1); }
    // (S1027) 규칙: 칸에 글이 있으면 표시 · 없으면 뺌 (모든 칸)
    const F = '#pstForm ', RG = F + '[data-pr="0"] ', set = async (q, v) => { await p.fill(q, v); };
    const txt = async () => { await p.waitForTimeout(250); return p.$eval('#pstPv', (x) => x.innerText); };
    const hgt = async () => { await p.waitForTimeout(500); return p.$$eval('#pstPv canvas', (L) => L.reduce((a, c) => a + c.height, 0)); };
    const DEF = ['배송기사 모집', '문의전화', '편하게 연락 주세요', '배송 구역 지도', '이 노선은 이런 장점이 있어요', '모집 조건', '모집지역', '장점'];
    while ((await p.$$(F + '[data-pr]')).length > 1) { await p.click(F + '[data-pr="1"] [data-pa="rdel"]'); await p.waitForTimeout(100); }
    const KEYS = [['badge', F], ['camp', F], ['title', F], ['intro', F], ['telLabel', F], ['telSub', F], ['tels', F], ['name', RG], ['mapTitle', RG], ['mapNote', RG], ['advTitle', RG], ['adv', RG]];
    for (const [k, q] of KEYS) await set(q + '[data-pk="' + k + '"]', '');
    while ((await p.$$(RG + '[data-pf]')).length) { await p.click(RG + '[data-pf="0"] [data-pa="fdel"]'); await p.waitForTimeout(60); }
    for (const sty of ['h', 'e', 'y', 'n']) {
      await p.click(F + '[data-pa="sty"][data-v="' + sty + '"]'); const im = sty === 'y' || sty === 'n';
      const t0 = im ? await hgt() : (await txt()).trim();
      ok(im ? t0 < 320 : t0 === '', T + '6 (S1027) 시안 ' + sty + ': 모든 칸이 빈칸이면 아무 글도 안 들어감 (기본 글로 채우지 않음) ' + JSON.stringify(t0));
      const bad = []; for (const [k, q] of KEYS) { const el = q + '[data-pk="' + k + '"]'; await set(el, '가나' + k); const r = im ? await hgt() : await txt(); if (im ? !(r > t0) : !r.includes('가나' + k)) bad.push(k); await set(el, ''); }
      ok(!bad.length, T + '7 (S1027) 시안 ' + sty + ': 칸 하나만 써도 그 글은 표시 (12칸) ' + bad.join());
      await p.click(RG + '[data-pa="fadd"]'); const fb = []; for (const k of ['l', 'v', 's']) { const el = RG + '[data-pf="0"] [data-pk="' + k + '"]'; await set(el, '조건' + k); const r = im ? await hgt() : await txt(); if (im ? !(r > t0) : !r.includes('조건' + k)) fb.push(k); await set(el, ''); } await p.click(RG + '[data-pf="0"] [data-pa="fdel"]');
      ok(!fb.length, T + '8 (S1027) 시안 ' + sty + ': 조건의 항목 · 내용 · 작은 글씨도 하나만 써도 표시 ' + fb.join());
    }
    await p.click(F + '[data-pa="sty"][data-v="h"]'); await p.click(F + '[data-pa="radd"]'); await set(F + '[data-pk="telLabel"]', '문의전화'); await set(F + '[data-pk="telSub"]', '편하게 연락 주세요');
    const d0 = await txt(); ok(DEF.every((x) => !d0.includes(x)), T + '9 (S1027) 처음부터 채워진 기본 제목 · 항목 이름은 딸린 내용이 없으면 안 보임 ' + JSON.stringify(d0.trim()));
    // (S1028) 모집 조건 위 · 아래로
    { const Q = '#pstForm [data-pr="0"] ', V = () => p.$$eval(Q + '[data-pf] [data-pk="v"]', (L) => L.map((x) => x.value).join());
      while ((await p.$$(Q + '[data-pf]')).length) { await p.click(Q + '[data-pf="0"] [data-pa="fdel"]'); await p.waitForTimeout(50); }
      for (let k = 0; k < 3; k++) { await p.click(Q + '[data-pa="fadd"]'); await p.fill(Q + '[data-pf="' + k + '"] [data-pk="l"]', '항목' + k); await p.fill(Q + '[data-pf="' + k + '"] [data-pk="v"]', '값' + k); }
      const dis = await p.evaluate((Q) => [Q + '[data-pf="0"] [data-pa="fup"]', Q + '[data-pf="2"] [data-pa="fdn"]', Q + '[data-pf="1"] [data-pa="fup"]'].map((x) => document.querySelector(x).disabled).join(), Q);
      await p.click(Q + '[data-pf="2"] [data-pa="fup"]'); const a1 = await V(), fo = await p.evaluate(() => { const x = document.activeElement; return x.dataset.pa + x.closest('[data-pf]').dataset.pf; }); await p.keyboard.press('Enter'); const a2 = await V();
      await p.click(Q + '[data-pf="0"] [data-pa="fdn"]'); const a3 = await V(); await p.waitForTimeout(300); const pv = await p.$eval('#pstPv', (x) => x.innerText);
      ok(dis === 'true,true,false' && a1 === '값0,값2,값1' && fo === 'fup1' && a2 === '값2,값0,값1' && a3 === '값0,값2,값1' && pv.indexOf('값0') < pv.indexOf('값2') && pv.indexOf('값2') < pv.indexOf('값1'), T + '10 (S1028) 조건 ▲ ▼: 옮기면 미리보기도 같은 차례 · 이어서 누를 수 있음 · 맨 위 ▲ · 맨 아래 ▼ 는 꺼짐 ' + [dis, a1, fo, a2, a3].join(' / '));
      ok(await p.evaluate((Q) => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll(Q + '[data-pf] input, ' + Q + '[data-pf] button')].every((x) => { const r = x.getBoundingClientRect(), f = document.querySelector('#pstForm').getBoundingClientRect(); return r.left >= f.left - 1 && r.right <= f.right + 1 && r.width > 28; }), Q), T + '11 (S1028) 칸 · 단추가 화면 밖으로 안 나감');
      if (process.env.SHOT) await (await p.$(Q)).screenshot({ path: process.env.SHOT + '-mv' + vw + '.png' }); }
    // (S1029) 지도 여러 장
    { const Q = '#pstForm [data-pr="0"] ', mk = async (c) => Buffer.from((await p.evaluate((c) => { const k = document.createElement('canvas'); k.width = 300; k.height = 200; const g = k.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 300, 200); return k.toDataURL('image/png'); }, c)).split(',')[1], 'base64');
      const up = async (sel, n) => { const files = []; for (let i = 0; i < n; i++) files.push({ name: 'm' + i + '.png', mimeType: 'image/png', buffer: await mk(['#cde', '#edc', '#dce'][i % 3]) }); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(sel)]); const mul = fc.isMultiple(); await fc.setFiles(files); await p.waitForFunction(() => /넣었습니다|못했습니다/.test(document.querySelector('#pstMsg').textContent), null, { timeout: 20000 }); await p.waitForTimeout(300); return mul; };
      const no0 = await p.$(Q + '[data-pa="madd"]'); const m1 = await up(Q + '[data-pa="map"]', 1); await p.fill(Q + '> .pst-2 [data-pk="mapTitle"]', '1일 배송');
      await p.evaluate(() => { document.querySelector('#pstMsg').textContent = ''; }); const m2 = await up(Q + '[data-pa="madd"]', 2);
      await p.fill(Q + '[data-pm="0"] [data-pk="mapTitle"]', '2일 배송'); await p.fill(Q + '[data-pm="0"] [data-pk="mapNote"]', '7단지'); await p.waitForTimeout(300);
      const g = async () => p.evaluate(() => ({ img: [...document.querySelectorAll('#pstPv img')].map((x) => x.getAttribute('src')), t: document.querySelector('#pstPv').innerText })), v1 = await g();
      ok(!no0 && !m1 && m2 && v1.img.length === 3 && new Set(v1.img).size === 3 && v1.t.indexOf('1일 배송') >= 0 && v1.t.indexOf('1일 배송') < v1.t.indexOf('2일 배송') && /7단지/.test(v1.t), T + '12 (S1029) [+ 지도 추가]: 두 장을 한꺼번에 · 지도마다 제목 · 표기 · 미리보기에 3장 ' + JSON.stringify([!!no0, m1, m2, v1.img.length]));
      if (process.env.SHOT) { await (await p.$(Q)).screenshot({ path: process.env.SHOT + '-maps' + vw + '.png' }); await (await p.$('.pst-view')).screenshot({ path: process.env.SHOT + '-mapspv' + vw + '.png' }); }
      await p.click(Q + '[data-pm="0"] [data-pa="mup"]'); await p.waitForTimeout(300); const v2 = await g();
      await p.click(Q + '> .nc-row [data-pa="mapx"]'); await p.waitForTimeout(300); const v3 = await g();
      ok(v2.t.indexOf('2일 배송') < v2.t.indexOf('1일 배송') && v2.img[0] === v1.img[1] && v3.img.length === 2 && v3.img[0] === v1.img[0] && !/2일 배송/.test(v3.t), T + '13 (S1029) [위로]로 차례 바꾸기 · 첫 지도를 빼면 다음 지도가 첫 자리로');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), T + '14 (S1029) 화면 밖으로 안 나감');
      await p.evaluate(() => { document.querySelector('#pstMsg').textContent = ''; }); await up(Q + '[data-pa="madd"]', 12); const full = await p.$$eval(Q + '[data-pm]', (L) => L.length), btn = await p.$(Q + '[data-pa="madd"]');
      for (let k = 0; k < 9; k++) await p.fill(Q + '[data-pm="' + k + '"] [data-pk="mapTitle"]', '지도' + k);
      await p.click('#pstForm [data-pa="sty"][data-v="y"]'); await p.waitForTimeout(600); const segs = await p.$$eval('#pstPv .pst-seg', (L) => L.length);
      await p.fill('#ncEName', '지도여러장'); await p.fill('#ncESubj', '지도 여러 장 시험'); await p.fill('#ncEBoards [data-k="url"]', 'https://cafe.naver.com/f-e/cafes/31828942/menus/2'); await p.fill('#pstForm [data-pk="title"]', '큰 제목');
      await p.click('#ncESave'); await p.waitForFunction(() => document.querySelector('#ncEd').classList.contains('hidden'), null, { timeout: 40000 }).catch(() => {});
      const ad = (await ev(p, 'JSON.stringify(ncAds_())')).find((x) => x.name === '지도여러장'), imgs = ad ? (ad.content.match(/<img/g) || []).length : 0;
      ok(full === 9 && !btn && ad && ad.pst.regions[0].maps.length === 9 && ad.pst.regions[0].maps[8].mapTitle === '지도8' && imgs === segs && segs > 20 - 1, T + '15 (S1029) 지역마다 10장까지 · 그림 시안도 저장됨(조각 10장 넘어도) · 저장된 광고에 지도 · 제목 그대로 ' + JSON.stringify([full, imgs, segs, await toastTxt(p)])); }
    ok(!errs.length, T + '3 화면 오류 없음 ' + errs.join(' / '));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
