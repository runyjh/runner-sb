// (S754) 포스터 그림(PNG)을 없애고 글 본문으로 바뀜 → 이 시험은 해당 없음 · ts755-browser.js 가 대신
if (!process.env.OLD_PNG_POSTER) { console.log('OK   해당 없음 — S755 부터 ts755-browser.js'); process.exit(0); }
// (S753) 카페 모집광고 — 모집 포스터를 그림(PNG)으로: 지도마다 나눔 [지도 제목까지 PNG] · [지도 원본(누르면 크게)] · [나머지 ~ 문의전화 PNG] · 시안 A 옐로
// (예전 ts746-browser 는 S746~S750 HTML 포스터 기준 — S753 부터 이 시험이 대신)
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
    const T = vw + 'px ', H = () => p.$$eval('#pstPv canvas', (L) => L.reduce((a, c) => a + c.height, 0)), NC = () => p.$$eval('#pstPv canvas', (L) => L.length), n0 = (await ups(p)).length;
    const png = async (path) => { const b = await (await ctx.request.get('http://127.0.0.1:8765/sbfake/pub/' + path)).body(); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), sig: b.slice(1, 4).toString() }; };
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    // 새 광고 → 포스터 편집
    await p.click('#ncAdNew'); await p.waitForSelector('#pstForm');
    ok(await p.evaluate(() => !document.querySelector('#reEd') && !!document.querySelector('#pstPv') && document.querySelectorAll('#pstPv canvas').length === 1 && !document.querySelector('#pstPv img') && document.querySelectorAll('#pstForm [data-pr]').length === 1 && document.querySelectorAll('#pstForm [data-pr="0"] [data-pf]').length === 4), T + '1 새 광고: 포스터 편집 · 미리보기는 그림 1장 (지도 없음)');
    const R0 = '#pstForm [data-pr="0"] ';
    await p.fill('#ncEName', '강서1 목동5단지'); await p.fill('#ncESubj', '🚚강서1캠프 목동5단지 기사님 모집'); await p.fill('#ncEBoards [data-k="url"]', 'https://cafe.naver.com/f-e/cafes/31828942/menus/5');
    await p.click('#ncESave'); await p.waitForTimeout(700);
    ok(/큰 제목/.test(await toastTxt(p)) && (await ev(p, 'JSON.stringify(ncAds_())')).length === 1 && (await ups(p)).length === n0, T + '2 큰 제목 없이 [저장] → 안내만 · 광고 · 그림 안 만들어짐');
    const h0 = await H();
    await p.fill('#pstForm [data-pk="camp"]', '강서1캠프 · 퀵플렉스'); await p.fill('#pstForm [data-pk="title"]', '목동5단지아파트\n배송 기사님을 모십니다');
    const vals = [['강서1캠프', ''], ['2인 1조 근무', ''], ['목동5단지아파트', '서울 양천구 목동'], ['360개', '']];
    for (let j = 0; j < 4; j++) { await p.fill(R0 + '[data-pf="' + j + '"] [data-pk="v"]', vals[j][0]); if (vals[j][1]) await p.fill(R0 + '[data-pf="' + j + '"] [data-pk="s"]', vals[j][1]); }
    await p.fill(R0 + '[data-pk="adv"]', '배송 구역이 좁아요.\n초보자 분들도 환영합니다.'); await p.fill('#pstForm [data-pk="tels"]', '010-8841-9895\n010-9599-0808');
    await p.waitForTimeout(400); const h1 = await H();
    ok(h1 > h0 + 300 && await p.$$eval('#pstPv canvas', (L) => L.every((c) => c.width === 1080)), T + '3 입력하면 미리보기 그림이 바로 바뀜 (폭 1080 · 높이 ' + h0 + ' → ' + h1 + ')');
    // 지도
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(R0 + '[data-pa="map"]')]); await fc.setFiles(MAP);
    await p.waitForFunction(() => /지도를 넣었습니다|못했습니다/.test(document.querySelector('#pstMsg').textContent), null, { timeout: 20000 });
    await p.waitForFunction(() => { const i = document.querySelector('#pstPv img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {}); const u1 = await ups(p);
    const order1 = await p.$$eval('#pstPv > *', (L) => L.map((x) => x.tagName).join());
    ok(/넣었습니다/.test(await p.$eval('#pstMsg', (x) => x.textContent)) && u1.length === n0 + 1 && order1 === 'CANVAS,A,CANVAS' && await p.$eval('#pstPv img', (i) => i.naturalWidth === 600), T + '4 [지도 넣기] → 미리보기 3분할: 그림 · 지도 · 그림 (' + order1 + ')');
    ok(await p.$eval('#pstPv img', (i) => { const l = i.closest('a'); return !!l && l.getAttribute('href') === i.getAttribute('src') && l.target === '_blank'; }), T + '4-2 지도는 누르면 원본 그림으로 (확대)');
    // 지역 추가 · 복사 · 위로 · 삭제
    const h2 = await H();
    await p.click('#pstForm [data-pa="radd"]'); await p.fill('#pstForm [data-pr="1"] [data-pk="name"]', '신정동'); await p.fill('#pstForm [data-pr="1"] [data-pf="0"] [data-pk="v"]', '강서2캠프'); await p.fill('#pstForm [data-pr="0"] [data-pk="name"]', '목동5단지');
    await p.waitForTimeout(400); const h3 = await H();
    await p.click('#pstForm [data-pr="1"] [data-pa="rcp"]'); await p.waitForTimeout(200);
    const three = await p.$$eval('#pstForm [data-pr] > .pst-l [data-pk="name"]', (L) => L.map((x) => x.value));
    await p.click('#pstForm [data-pr="2"] [data-pa="rup"]'); await p.click('#pstForm [data-pr="2"] [data-pa="rdel"]'); await p.waitForTimeout(200);
    const two = await p.$$eval('#pstForm [data-pr] > .pst-l [data-pk="name"]', (L) => L.map((x) => x.value));
    ok(h3 > h2 + 100 && three.join() === '목동5단지,신정동,신정동' && two.join() === '목동5단지,신정동' && await NC() === 2, T + '5 [+ 지역 추가] → 지역 2 (구분 띠로 그림이 길어짐) · [복사] · [위로] · [삭제] · 지도 없는 지역은 셋째 그림에');
    await p.click('#pstForm [data-pr="1"] [data-pa="fadd"]'); const f5 = await p.$$eval('#pstForm [data-pr="1"] [data-pf]', (L) => L.length); await p.click('#pstForm [data-pr="1"] [data-pf="4"] [data-pa="fdel"]');
    ok(f5 === 5 && await p.$$eval('#pstForm [data-pr="1"] [data-pf]', (L) => L.length) === 4, T + '6 [+ 조건] · 조건 ✕');
    ok(await wide(), T + '7 편집 중 화면이 옆으로 넘치지 않음');
    // 저장
    await p.click('#ncESave'); await p.waitForFunction(() => document.querySelectorAll('#ncAdList .nc-ad').length === 2, null, { timeout: 30000 });
    let L = await ev(p, 'JSON.stringify(ncAds_())'), a = L[1]; const mapUrl = 'https://sbfake.test/storage/v1/object/public/cafeimg/' + u1[u1.length - 1].path;
    const u2 = await ups(p), pngs = u2.slice(u1.length), PUB = 'https://sbfake.test/storage/v1/object/public/cafeimg/';
    ok(pngs.length === 2 && pngs.every((x) => x.type === 'image/png' && x.size > 20000), T + '8 [저장] → PNG 2장을 올림 (' + pngs.map((x) => Math.round(x.size / 1024) + 'KB').join(' · ') + ')');
    ok(a.content === "<p><img src='" + PUB + pngs[0].path + "' style='width:100%'></p><p><a href='" + mapUrl + "' target='_blank'><img src='" + mapUrl + "' style='width:100%'></a></p><p><img src='" + PUB + pngs[1].path + "' style='width:100%'></p>", T + '9 본문 = 1분할 PNG · 2분할 지도(원본 링크 · 누르면 크게) · 3분할 PNG 순서');
    const i1 = await png(pngs[0].path), i3 = await png(pngs[1].path);
    ok(i1.sig === 'PNG' && i3.sig === 'PNG' && i1.w === 1080 && i3.w === 1080 && i1.h > 600 && i3.h > 500, T + '10 그림은 PNG · 폭 1080 (높이 ' + i1.h + ' · ' + i3.h + ')');
    ok(a.rich === true && a.pst.regions.length === 2 && a.pst.regions[0].map === mapUrl && a.pst.regions[1].map === '' && a.pst.tels === '010-8841-9895\n010-9599-0808' && JSON.stringify(L[0]) === JSON.stringify(OLD), T + '11 포스터 입력값(지역 2 · 지도 주소)을 광고에 보관 · 다른 광고는 그대로');
    // 다시 열기 → 그대로 · 그대로 저장하면 그림 다시 안 만듦
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="ed"]'); await p.waitForSelector('#pstPv canvas');
    ok(await p.$eval('#pstForm [data-pk="title"]', (x) => x.value) === '목동5단지아파트\n배송 기사님을 모십니다' && await p.$eval('#pstForm [data-pr="1"] [data-pk="name"]', (x) => x.value) === '신정동' && await p.$$eval('#pstPv > *', (L) => L.map((x) => x.tagName).join()) === 'CANVAS,A,CANVAS', T + '12 [수정] → 입력값 · 3분할 미리보기 그대로');
    await p.fill('#ncESubj', '🚚강서1캠프 기사님 모집 (수정)'); await p.click('#ncESave'); await p.waitForFunction(() => /수정\)/.test(document.querySelectorAll('#ncAdList .nc-ad')[1].textContent), null, { timeout: 15000 });
    L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(L[1].content === a.content && (await ups(p)).length === u2.length && L[1].subject === '🚚강서1캠프 기사님 모집 (수정)', T + '13 포스터를 안 고치고 저장 → 그림 다시 안 올림 · 본문 그대로');
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="ed"]'); await p.waitForSelector('#pstPv canvas'); await p.fill('#pstForm [data-pk="tels"]', '010-1111-2222');
    await p.click('#ncESave'); await p.waitForFunction((n) => fetch('/__up').then((r) => r.json()).then((x) => x.length === n), u2.length + 2, { timeout: 20000 }); await p.waitForTimeout(800);
    L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(L[1].content !== a.content && L[1].content.indexOf(mapUrl) > 0 && L[1].pst.tels === '010-1111-2222', T + '14 포스터를 고치면 그림 2장을 새로 만듦 · 지도는 같은 원본');
    // 복사 → 포스터 값도 같이
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="cp"]'); await p.waitForSelector('#pstPv canvas');
    ok(await p.$eval('#pstForm [data-pk="tels"]', (x) => x.value) === '010-1111-2222' && await p.$$eval('#pstForm [data-pr]', (R) => R.length) === 2, T + '15 [복사] → 포스터 입력값도 같이');
    await p.click('#ncECancel');
    // 예전 편집창으로 쓴 광고
    await p.click('#ncAdList .nc-ad:nth-child(1) [data-nca="ed"]'); await p.waitForSelector('#pstOld');
    ok(await p.evaluate(() => !document.querySelector('#pstForm') && !!document.querySelector('#pstOld img') && !!document.querySelector('#pstOld table') && document.querySelector('#pstOld').getAttribute('contenteditable') == null && !!document.querySelector('[data-pa="start"]')), T + '16 예전 편집창으로 쓴 광고: 예전 내용(사진 · 표) 보기만 + [포스터로 새로 만들기]');
    await p.fill('#ncEName', '강서1캠프 527B 야간'); await p.click('#ncESave'); await p.waitForFunction(() => /527B 야간/.test(document.querySelector('#ncAdList .nc-ad b').textContent), null, { timeout: 15000 });
    L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(L[0].content === OLD.content && L[0].rich === true && L[0].pst === null && L[0].fmt === 'b' && L[0].name === '강서1캠프 527B 야간' && (await ups(p)).length === n0 + 5, T + '17 예전 광고는 이름 · 시간만 고쳐 저장해도 내용 · 올리기 방식 그대로');
    await p.click('#ncAdList .nc-ad:nth-child(1) [data-nca="ed"]'); await p.waitForSelector('#pstOld'); await p.click('[data-pa="start"]'); await p.waitForSelector('#pstForm');
    const blank = await p.$eval('#pstForm [data-pk="title"]', (x) => x.value === ''); await p.click('#ncECancel');
    ok(blank && (await ev(p, 'JSON.stringify(ncAds_())'))[0].content === OLD.content, T + '18 [포스터로 새로 만들기] → 빈 포스터 편집 · [취소] 하면 예전 내용 그대로');
    ok(await wide(), T + '19 화면이 옆으로 넘치지 않음');
    ok(!errs.length, T + '20 화면 오류 없음 ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 1500)); process.exitCode = 1; });
