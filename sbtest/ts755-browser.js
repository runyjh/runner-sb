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
    // 새 광고 → 포스터 편집
    await p.click('#ncAdNew'); await p.waitForSelector('#pstForm');
    ok(await p.evaluate(() => !document.querySelector('#reEd') && !!document.querySelector('#pstPv .pst-txt') && !document.querySelector('#pstPv canvas, #pstPv img') && !document.querySelector('#pstForm [data-pk="main"]') && document.querySelectorAll('#pstForm [data-pr]').length === 1 && [...document.querySelectorAll('#pstForm [data-pa="sty"]')].map((b) => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join('|') === '그림 옐로|그림 네이비|글 구분선·이모지*|글 형광펜·체크'), T + '1 새 광고: 시안 4가지 중 고르기 (번호 표시 없음 · 기본 글 구분선·이모지) · 미리보기는 글');
    const R0 = '#pstForm [data-pr="0"] ';
    await p.fill('#ncEName', '강서1 목동5단지'); await p.fill('#ncESubj', '🚚강서1캠프 목동5단지 기사님 모집'); await p.fill('#ncEBoards [data-k="url"]', 'https://cafe.naver.com/f-e/cafes/31828942/menus/5');
    await p.click('#ncESave'); await p.waitForTimeout(700);
    ok(/큰 제목/.test(await toastTxt(p)) && (await ev(p, 'JSON.stringify(ncAds_())')).length === 1, T + '2 큰 제목 없이 [저장] → 안내만 · 광고 안 만들어짐');
    await p.fill('#pstForm [data-pk="camp"]', '강서1캠프 · 퀵플렉스'); await p.fill('#pstForm [data-pk="title"]', '목동5단지아파트\n배송 기사님을 모십니다'); await p.fill('#pstForm [data-pk="intro"]', '초보자도 환영');
    const vals = [['강서1캠프', ''], ['2인 1조 근무', ''], ['목동5단지아파트', '서울 양천구 목동'], ['360개', '']];
    for (let j = 0; j < 4; j++) { await p.fill(R0 + '[data-pf="' + j + '"] [data-pk="v"]', vals[j][0]); if (vals[j][1]) await p.fill(R0 + '[data-pf="' + j + '"] [data-pk="s"]', vals[j][1]); }
    await p.fill(R0 + '[data-pk="adv"]', '배송 구역이 좁아요.\n초보자 분들도 환영합니다.'); await p.fill('#pstForm [data-pk="tels"]', '010-8841-9895\n010-9599-0808');
    await p.waitForTimeout(300); const pv1 = (await PV()).replace(/\n+/g, '\n');
    ok(/🚚 배송기사 모집/.test(pv1) && /목동5단지아파트\n배송 기사님을 모십니다/.test(pv1) && /━━━━\n📋 모집 조건\n━━━━/.test(pv1) && /▪️ 근무형태 : 2인 1조 근무/.test(pv1) && /서울 양천구 목동/.test(pv1) && /2️⃣ 초보자 분들도 환영합니다\./.test(pv1) && /📞 문의전화[\s\S]*010-9599-0808/.test(pv1) && /초보자도 환영/.test(pv1), T + '3 입력하면 미리보기 글이 바로 바뀜 (머리말 · 제목 · ━━ 소제목 · ▪️ 조건 · 1️⃣ 장점 · 📞 전화)');
    // 지도
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(R0 + '[data-pa="map"]')]); await fc.setFiles(MAP);
    await p.waitForFunction(() => /지도를 넣었습니다|못했습니다/.test(document.querySelector('#pstMsg').textContent), null, { timeout: 20000 });
    await p.waitForFunction(() => { const i = document.querySelector('#pstPv img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {}); const u1 = await ups(p);
    ok(/넣었습니다/.test(await p.$eval('#pstMsg', (x) => x.textContent)) && u1.length === n0 + 1 && await p.$eval('#pstPv img', (i) => i.naturalWidth === 600) && /배송 구역 지도[\s\S]*지도를 누르면 크게/.test(await PV()), T + '4 [지도 넣기] → 조건 아래에 지도 (안내 글 같이)');
    ok(await p.$eval('#pstPv img', (i) => { const l = i.closest('a'); return !!l && l.getAttribute('href') === i.getAttribute('src') && l.target === '_blank'; }), T + '4-2 지도는 누르면 원본 그림으로 (확대)');
    // 지역 추가 · 복사 · 위로 · 삭제
    await p.click('#pstForm [data-pa="radd"]'); await p.fill('#pstForm [data-pr="1"] [data-pk="name"]', '신정동'); await p.fill('#pstForm [data-pr="1"] [data-pf="0"] [data-pk="v"]', '강서2캠프'); await p.fill('#pstForm [data-pr="0"] [data-pk="name"]', '목동5단지');
    await p.waitForTimeout(300); const pv2 = await PV();
    await p.click('#pstForm [data-pr="1"] [data-pa="rcp"]'); await p.waitForTimeout(200);
    const three = await p.$$eval('#pstForm [data-pr] > .pst-l [data-pk="name"]', (L) => L.map((x) => x.value));
    await p.click('#pstForm [data-pr="2"] [data-pa="rup"]'); await p.click('#pstForm [data-pr="2"] [data-pa="rdel"]'); await p.waitForTimeout(200);
    const two = await p.$$eval('#pstForm [data-pr] > .pst-l [data-pk="name"]', (L) => L.map((x) => x.value));
    ok(/📌 목동5단지[\s\S]*📌 신정동[\s\S]*강서2캠프/.test(pv2) && three.join() === '목동5단지,신정동,신정동' && two.join() === '목동5단지,신정동', T + '5 [+ 지역 추가] → 지역마다 📌 제목 · [복사] · [위로] · [삭제]');
    await p.click('#pstForm [data-pr="1"] [data-pa="fadd"]'); const f5 = await p.$$eval('#pstForm [data-pr="1"] [data-pf]', (L) => L.length); await p.click('#pstForm [data-pr="1"] [data-pf="4"] [data-pa="fdel"]');
    ok(f5 === 5 && await p.$$eval('#pstForm [data-pr="1"] [data-pf]', (L) => L.length) === 4, T + '6 [+ 조건] · 조건 ✕');
    ok(await wide(), T + '7 편집 중 화면이 옆으로 넘치지 않음');
    // 저장
    await p.click('#ncESave'); await p.waitForFunction(() => document.querySelectorAll('#ncAdList .nc-ad').length === 2, null, { timeout: 30000 });
    let L = await ev(p, 'JSON.stringify(ncAds_())'), a = L[1]; const mapUrl = 'https://sbfake.test/storage/v1/object/public/cafeimg/' + u1[u1.length - 1].path;
    ok((await ups(p)).length === u1.length, T + '8 [저장] → 그림을 새로 만들어 올리지 않음 (지도만)');
    const c = a.content, imgs = c.match(/<img /g) || [];
    ok(imgs.length === 1 && c.indexOf("<a href='" + mapUrl + "' target='_blank'><img src='" + mapUrl + "'") > 0 && /^<p style='text-align:center'><span style='color:#E8590C;font-weight:bold;font-size:15px'>🚚 배송기사 모집<\/span><\/p>/.test(c), T + '9 본문 = 글 + 지도 1장 (원본 링크) · 시안 2 꾸밈이 서버 정리 뒤에도 남음');
    const txt = c.replace(/<[^>]+>/g, ' ');
    ok(['목동5단지아파트', '배송 기사님을 모십니다', '강서1캠프 · 퀵플렉스', '2인 1조 근무', '서울 양천구 목동', '360개', '배송 구역이 좁아요.', '010-8841-9895', '010-9599-0808', '신정동', '강서2캠프'].every((w) => txt.indexOf(w) >= 0) && c.indexOf('<table') < 0, T + '10 검색에 걸릴 내용이 모두 글로 들어감 (표 안 씀)');
    ok(/color:#E8590C;font-weight:bold'>2인 1조 근무/.test(c) && /font-size:24px;font-weight:bold;color:#E8590C'>010-8841-9895/.test(c) && /color:#d6dbe3'>━━━━/.test(c) && c.indexOf('background-color') < 0, T + '10-2 주황 조건 값 · 큰 주황 전화번호 · ━━ 구분선 · 가운데 정렬 (바탕색 안 씀)');
    ok(a.rich === true && a.pst.regions.length === 2 && a.pst.regions[0].map === mapUrl && a.pst.regions[1].map === '' && a.pst.tels === '010-8841-9895\n010-9599-0808' && JSON.stringify(L[0]) === JSON.stringify(OLD), T + '11 포스터 입력값(지역 2 · 지도 주소)을 광고에 보관 · 다른 광고는 그대로');
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="ed"]'); await p.waitForSelector('#pstPv .pst-txt');
    ok(await p.$eval('#pstForm [data-pk="title"]', (x) => x.value) === '목동5단지아파트\n배송 기사님을 모십니다' && await p.$eval('#pstForm [data-pr="1"] [data-pk="name"]', (x) => x.value) === '신정동' && /📌 신정동/.test(await PV()), T + '12 [수정] → 입력값 · 미리보기 그대로');
    await p.fill('#pstForm [data-pk="tels"]', '010-1111-2222'); await p.click('#ncESave'); await p.waitForTimeout(1500);
    L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(L[1].content.indexOf('010-1111-2222') > 0 && L[1].content.indexOf('010-8841-9895') < 0 && L[1].pst.tels === '010-1111-2222' && (await ups(p)).length === u1.length, T + '13 고쳐 저장 → 본문 글도 바뀜 · 그림 안 올림');
    // 시안 바꾸기: 2 그림 옐로 → PNG 2장 · 4 그림 네이비 → 다시 PNG 2장 · 그대로 저장은 안 올림 · 8 글
    const sty = async (v) => { await p.click('#pstForm [data-pa="sty"][data-v="' + v + '"]'); await p.waitForTimeout(400); };
    const saveWait = async (n) => { await p.click('#ncESave'); await p.waitForFunction((k) => fetch('/__up').then((r) => r.json()).then((x) => x.length === k), n, { timeout: 25000 }).catch(() => {}); await p.waitForTimeout(1200); };
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="ed"]'); await p.waitForSelector('#pstPv .pst-txt');
    await sty('y');
    ok(await p.$$eval('#pstPv > *', (L) => L.map((x) => x.tagName).join()) === 'CANVAS,A,CANVAS' && /검색에는 걸리지 않습니다/.test(await p.$eval('#pstForm .pst-sty-n', (x) => x.textContent)) && await p.$eval('#pstPv canvas', (c) => c.width === 1080), T + '14 [그림 옐로] → 미리보기 그림 · 지도 · 그림 · 검색 안 됨 안내');
    const u3 = (await ups(p)).length; await saveWait(u3 + 2);
    L = await ev(p, 'JSON.stringify(ncAds_())'); let u4 = await ups(p), c2 = L[1].content;
    ok(u4.length === u3 + 2 && u4.slice(u3).every((x) => x.type === 'image/png') && (c2.match(/<img /g) || []).length === 3 && c2.indexOf(mapUrl) > 0 && c2.indexOf('010-1111-2222') < 0 && L[1].pst.style === 'y', T + '15 그림 옐로로 저장 → PNG 2장 · 본문 그림 · 지도 · 그림');
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="ed"]'); await p.waitForSelector('#pstPv canvas');
    ok(await p.$eval('#pstForm [data-pa="sty"][data-v="y"]', (b) => b.getAttribute('aria-pressed') === 'true'), T + '16 [수정] → 고른 시안(2) 그대로');
    await p.fill('#ncESubj', '🚚 제목만 고침'); await saveWait(u4.length);
    L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(L[1].content === c2 && (await ups(p)).length === u4.length, T + '17 그림 시안을 안 고치고 저장 → 그림 다시 안 올림');
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="ed"]'); await p.waitForSelector('#pstPv canvas'); await sty('n');
    const navyPx = await p.$eval('#pstPv canvas', (c) => Array.from(c.getContext('2d').getImageData(500, 5, 1, 1).data).slice(0, 3).join());
    await saveWait(u4.length + 2); L = await ev(p, 'JSON.stringify(ncAds_())'); u4 = await ups(p);
    ok(navyPx === '11,26,51' && L[1].pst.style === 'n' && L[1].content !== c2 && (L[1].content.match(/<img /g) || []).length === 3, T + '18 [그림 네이비] → 남색 그림으로 새로 만들어 올림');
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="ed"]'); await p.waitForSelector('#pstPv canvas'); await sty('h');
    ok(/【 배송기사 모집 】/.test(await PV()) && /내용 전체가 네이버 검색에 걸립니다/.test(await p.$eval('#pstForm .pst-sty-n', (x) => x.textContent)), T + '19 [글 형광펜·체크] → 미리보기 글 · 검색 안내');
    await saveWait(u4.length); L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(/^<p><span style='color:#03A678;font-weight:bold;font-size:15px'>【 배송기사 모집 】/.test(L[1].content) && (L[1].content.match(/<img /g) || []).length === 1 && /background-color:#D9F7EC/.test(L[1].content) && (await ups(p)).length === u4.length, T + '20 글 형광펜으로 저장 → 본문 글 (지도만 그림) · 그림 안 올림');
    // 시안 고르기 전 광고: S753 그림 → 2 · S754 글 → 8
    const pOld = Object.assign({}, L[1].pst); delete pOld.style;
    const ad753 = Object.assign({}, L[1], { id: 'ad753png', name: '그림 포스터', pst: pOld, content: "<p><img src='https://x/a.png' style='width:100%'></p>" }), ad754 = Object.assign({}, L[1], { id: 'ad754txt', name: '글 포스터', pst: pOld });
    await ev(p, 'ncSetProps_({ NC_ADS: ' + JSON.stringify(JSON.stringify([L[0], L[1], ad753, ad754])) + ' }); JSON.stringify(1)');
    await p.evaluate(() => document.querySelector('.nav a[data-view]:not([data-view="cafead"])').click()); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.nav a[data-view="cafead"]').click());
    await p.waitForFunction(() => document.querySelectorAll('#ncAdList .nc-ad').length === 4, null, { timeout: 15000 });
    await p.click('#ncAdList .nc-ad:nth-child(3) [data-nca="ed"]'); await p.waitForSelector('#pstForm'); const s3 = await p.$eval('#pstForm [aria-pressed="true"]', (b) => b.dataset.v); await p.click('#ncECancel');
    await p.click('#ncAdList .nc-ad:nth-child(4) [data-nca="ed"]'); await p.waitForSelector('#pstForm'); const s4 = await p.$eval('#pstForm [aria-pressed="true"]', (b) => b.dataset.v);
    await p.click('#ncECancel'); L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(s3 === 'y' && s4 === 'h' && L[2].content === ad753.content, T + '21 예전 광고: 그림(S753)은 2 · 글(S754)은 8 로 열림 · 열기만 하면 그대로');
    // 복사 → 포스터 값도 같이
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="cp"]'); await p.waitForSelector('#pstPv .pst-txt');
    ok(await p.$eval('#pstForm [data-pk="tels"]', (x) => x.value) === '010-1111-2222' && await p.$$eval('#pstForm [data-pr]', (R) => R.length) === 2, T + '21-2 [복사] → 포스터 입력값도 같이');
    await p.click('#ncECancel');
    // 예전 편집창으로 쓴 광고
    await p.click('#ncAdList .nc-ad:nth-child(1) [data-nca="ed"]'); await p.waitForSelector('#pstOld');
    ok(await p.evaluate(() => !document.querySelector('#pstForm') && !!document.querySelector('#pstOld img') && !!document.querySelector('#pstOld table') && document.querySelector('#pstOld').getAttribute('contenteditable') == null && !!document.querySelector('[data-pa="start"]')), T + '22 예전 편집창으로 쓴 광고: 예전 내용(사진 · 표) 보기만 + [포스터로 새로 만들기]');
    await p.fill('#ncEName', '강서1캠프 527B 야간'); await p.click('#ncESave'); await p.waitForFunction(() => /527B 야간/.test(document.querySelector('#ncAdList .nc-ad b').textContent), null, { timeout: 15000 });
    L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(L[0].content === OLD.content && L[0].rich === true && L[0].pst === null && L[0].fmt === 'b' && L[0].name === '강서1캠프 527B 야간' && (await ups(p)).length === n0 + 5, T + '23 예전 광고는 이름 · 시간만 고쳐 저장해도 내용 · 올리기 방식 그대로');
    await p.click('#ncAdList .nc-ad:nth-child(1) [data-nca="ed"]'); await p.waitForSelector('#pstOld'); await p.click('[data-pa="start"]'); await p.waitForSelector('#pstForm');
    const blank = await p.$eval('#pstForm [data-pk="title"]', (x) => x.value === ''); await p.click('#ncECancel');
    ok(blank && (await ev(p, 'JSON.stringify(ncAds_())'))[0].content === OLD.content, T + '24 [포스터로 새로 만들기] → 빈 포스터 편집 · [취소] 하면 예전 내용 그대로');
    ok(await wide(), T + '25 화면이 옆으로 넘치지 않음');
    ok(!errs.length, T + '26 화면 오류 없음 ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 1500)); process.exitCode = 1; });
