// (S753) 모집 포스터가 그림(PNG) 3분할로 바뀜 → 이 시험(S746~S750 HTML 포스터)은 해당 없음 · ts754-browser.js 가 대신
if (!process.env.OLD_HTML_POSTER) { console.log('OK   해당 없음 — S754 부터 ts754-browser.js'); process.exit(0); }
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
    const T = vw + 'px ', H = () => p.$eval('#pstPv', (c) => Math.round(c.getBoundingClientRect().height)), PV = () => p.$eval('#pstPv', (c) => c.innerText), n0 = (await ups(p)).length;
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    // 새 광고 → 포스터 편집
    await p.click('#ncAdNew'); await p.waitForSelector('#pstForm');
    ok(await p.evaluate(() => !document.querySelector('#reEd') && !document.querySelector('#reBar') && !!document.querySelector('#pstPv') && !document.querySelector('#ncEd canvas') && document.querySelectorAll('#pstForm [data-pr]').length === 1 && document.querySelectorAll('#pstForm [data-pr="0"] [data-pf]').length === 4), T + '1 새 광고: 내용 칸 = 포스터 편집 (지역 1 · 조건 4줄 · 미리보기) · 예전 편집창 없음');
    const R0 = '#pstForm [data-pr="0"] ';
    await p.fill('#ncEName', '강서1 목동5단지'); await p.fill('#ncESubj', '🚚강서1캠프 목동5단지 기사님 모집'); await p.fill('#ncEBoards [data-k="url"]', 'https://cafe.naver.com/f-e/cafes/31828942/menus/5');
    await p.click('#ncESave'); await p.waitForTimeout(700);
    ok(/큰 제목/.test(await toastTxt(p)) && (await ev(p, 'JSON.stringify(ncAds_())')).length === 1 && (await ups(p)).length === n0, T + '2 큰 제목 없이 [저장] → 안내만 · 광고 · 그림 안 만들어짐');
    const h0 = await H();
    await p.fill('#pstForm [data-pk="camp"]', '강서1캠프 · 퀵플렉스'); await p.fill('#pstForm [data-pk="title"]', '목동5단지아파트\n배송 기사님을 모십니다');
    const vals = [['강서1캠프', ''], ['2인 1조 근무', ''], ['목동5단지아파트', '서울 양천구 목동'], ['360개', '']];
    for (let j = 0; j < 4; j++) { await p.fill(R0 + '[data-pf="' + j + '"] [data-pk="v"]', vals[j][0]); if (vals[j][1]) await p.fill(R0 + '[data-pf="' + j + '"] [data-pk="s"]', vals[j][1]); }
    await p.fill(R0 + '[data-pk="adv"]', '배송 구역이 좁아요.\n초보자 분들도 환영합니다.'); await p.fill('#pstForm [data-pk="tels"]', '010-8841-9895\n010-9599-0808');
    await p.waitForTimeout(300); const h1 = await H(), pv = await PV();
    ok(h1 > h0 + 200 && /목동5단지아파트\n배송 기사님을 모십니다/.test(pv) && /모집지역\s*강서1캠프/.test(pv) && /서울 양천구 목동/.test(pv) && /초보자 분들도 환영합니다\./.test(pv) && /문의전화\s*010-8841-9895 \/ 010-9599-0808/.test(pv), T + '3 입력하면 미리보기(올라갈 본문 그대로)가 바로 바뀜 (높이 ' + h0 + ' → ' + h1 + ')');
    // 지도
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(R0 + '[data-pa="map"]')]); await fc.setFiles(MAP);
    await p.waitForFunction(() => /지도를 넣었습니다|못했습니다/.test(document.querySelector('#pstMsg').textContent), null, { timeout: 20000 });
    await p.waitForFunction(() => { const i = document.querySelector('#pstPv img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {}); const h2 = await H(), u1 = await ups(p);
    ok(/넣었습니다/.test(await p.$eval('#pstMsg', (x) => x.textContent)) && u1.length === n0 + 1 && h2 > h1 + 100 && await p.$eval('#pstPv img', (i) => i.naturalWidth === 600) && await p.$eval(R0 + '[data-pa="map"]', (x) => x.textContent === '지도 바꾸기') && !!(await p.$(R0 + '[data-pa="mapx"]')), T + '4 [지도 넣기] → 공개 저장소에 올리고 미리보기에 지도 (높이 ' + h1 + ' → ' + h2 + ') · [지도 바꾸기] · [지도 빼기]');
    // 지역 추가 · 복사 · 위로 · 삭제
    await p.click('#pstForm [data-pa="radd"]'); await p.fill('#pstForm [data-pr="1"] [data-pk="name"]', '신정동'); await p.fill('#pstForm [data-pr="1"] [data-pf="0"] [data-pk="v"]', '강서2캠프'); await p.fill('#pstForm [data-pr="0"] [data-pk="name"]', '목동5단지');
    await p.waitForTimeout(300); const h3 = await H();
    await p.click('#pstForm [data-pr="1"] [data-pa="rcp"]'); await p.waitForTimeout(200);
    const three = await p.$$eval('#pstForm [data-pr] > .pst-l [data-pk="name"]', (L) => L.map((x) => x.value));
    await p.click('#pstForm [data-pr="2"] [data-pa="rup"]'); await p.click('#pstForm [data-pr="2"] [data-pa="rdel"]'); await p.waitForTimeout(200);
    const two = await p.$$eval('#pstForm [data-pr] > .pst-l [data-pk="name"]', (L) => L.map((x) => x.value));
    ok(h3 > h2 + 40 && /지역 1\s*목동5단지/.test(await PV()) && /지역 2\s*신정동/.test(await PV()) && three.join() === '목동5단지,신정동,신정동' && two.join() === '목동5단지,신정동' && await p.$eval('#pstForm [data-pr="0"]', (x) => !x.querySelector('[data-pa="rup"]') && !!x.querySelector('[data-pa="rdel"]')), T + '5 [+ 지역 추가] → 지역 2 (지역마다 구분 칸) · [복사] · [위로] · [삭제]');
    await p.click('#pstForm [data-pr="1"] [data-pa="fadd"]'); const f5 = await p.$$eval('#pstForm [data-pr="1"] [data-pf]', (L) => L.length); await p.click('#pstForm [data-pr="1"] [data-pf="4"] [data-pa="fdel"]');
    ok(f5 === 5 && await p.$$eval('#pstForm [data-pr="1"] [data-pf]', (L) => L.length) === 4, T + '6 [+ 조건] · 조건 ✕');
    ok(await wide(), T + '7 편집 중 화면이 옆으로 넘치지 않음');
    ok(await p.$eval('#pstPv img', (i) => { const l = i.closest('a'); return !!l && l.getAttribute('href') === i.getAttribute('src') && l.target === '_blank'; }), T + '7-4 미리보기 지도도 누르면 원본 그림으로 (S747)');
    ok((a0 => a0)(await p.evaluate(() => { const H = [...document.querySelectorAll('#pstPv p > span')].filter((x) => /배송 구역 지도|장점/.test(x.textContent)); return H.length >= 2 && H.every((x) => getComputedStyle(x).paddingTop === '20px'); })), T + '7-3 「배송 구역 지도」 · 장점 소제목 위 20px 띄움');
    ok(await p.$$eval('#pstPv span[style*="inline-block"]', (L) => L.filter((x) => /^010-/.test(x.textContent)).every((x) => x.getClientRects().length === 1)), T + '7-2 전화번호는 번호 가운데서 줄이 안 끊김');
    // 저장
    await p.waitForTimeout(300); const pvHtml = await p.$eval('#pstPv', (c) => c.innerHTML);
    await p.click('#ncESave'); await p.waitForFunction(() => document.querySelectorAll('#ncAdList .nc-ad').length === 2, null, { timeout: 20000 });
    let L = await ev(p, 'JSON.stringify(ncAds_())'), a = L[1]; const mapUrl = 'https://sbfake.test/storage/v1/object/public/cafeimg/' + u1[u1.length - 1].path;
    ok((await ups(p)).length === n0 + 1 && a.content.indexOf('<canvas') < 0 && (a.content.match(/<img /g) || []).length === 1 && a.content.indexOf("<a href='" + mapUrl + "' target='_blank'><img src='" + mapUrl + "' style='width:100%;border-radius:12px;border:2px solid #0F2747'></a>") > 0 && /지도를 누르면 크게 볼 수 있습니다/.test(a.content), T + '8 [저장] → 포스터 그림은 안 만듦 · 본문의 그림은 지도 1장뿐 · 지도를 누르면 원본 그림이 새 창으로 (S747)');
    const ac = a.content.replace(/;letter-spacing:-?[\d.]+px/g, ''); // (S748) 자간은 아래 따로 확인
    ok((a.content.match(/style='[^']*font-size:[^']*'/g) || []).every((st) => { const f = +/font-size:([\d.]+)px/.exec(st)[1], l = /letter-spacing:(-?[\d.]+)px/.exec(st); return l && Math.abs(+l[1] - (/font-size:32px/.test(st) ? -0.5 : 0) + Math.round(f * 0.05 * 10) / 10) < 0.01; }), T + '8-2 (S748) 글씨마다 자간을 글씨 크기의 5% 만큼 좁힘 (서버 정리 뒤에도 남음)');
    ok(ac.indexOf("<table border='0' cellpadding='0' cellspacing='0' style='width:100%;border-collapse:collapse'><tbody><tr><td style='background-color:#0F2747;padding:30px 18px;text-align:center;border-radius:14px;line-height:1.6'><span style='display:inline-block;background-color:#FFB400;color:#0F2747;font-size:14px;font-weight:bold;padding:4px 14px;border-radius:20px'>배송기사 모집</span> <span style='color:#C9D3E3;font-size:15px'>강서1캠프 · 퀵플렉스</span><br><span style='display:inline-block;padding:20px 0px 0px 0px;color:#FFFFFF;font-size:32px;font-weight:bold;line-height:1.4'>목동5단지아파트<br>배송 기사님을 모십니다</span>") === 0 && !/"/.test(ac) && !/border='1'/.test(ac), T + '9 본문 = HTML 포스터: 맨 위 둥근 남색 칸에 노란 알약 표시 · 흰 큰 제목 (실제 글자 · 표 테두리 없음)');
    ok(/border-radius:20px'>지역 1<\/span> <span style='color:#FFFFFF;font-size:20px;font-weight:bold'>목동5단지<\/span>/.test(ac) && /border-radius:8px'>배송지역<\/span><\/td><td style='padding:8px 14px;border-bottom:1px solid #E1E6EE;text-align:left;line-height:1.4'><span style='color:#0F2747;font-size:19px;font-weight:bold'>목동5단지아파트<\/span><br><span style='color:#55627A;font-size:14px'>서울 양천구 목동<\/span>/.test(ac) && /지역 2<\/span> <span[^>]*>신정동<\/span>/.test(ac) && />강서2캠프</.test(ac) && /border-radius:50%'>2<\/span><\/td><td[^>]*><span style='color:#0F2747;font-size:17px;font-weight:bold'>초보자 분들도 환영합니다\.<\/span>/.test(ac) && /font-size:10.5px;font-weight:bold;padding:3px 10px;border-radius:20px'>문의전화<\/span> <span style='display:inline-block;color:#FFFFFF;font-size:21px;font-weight:bold'>010-8841-9895<\/span><span style='color:#C9D3E3;font-size:21px'> \/ <\/span><span style='display:inline-block;color:#FFFFFF;font-size:21px;font-weight:bold'>010-9599-0808<\/span>/.test(ac), T + '10 지역별 구분 칸 · 조건(알약 항목) · 동그라미 번호 장점 · 「문의전화」와 전화번호가 한 줄가 모두 글자로');
    ok(a.rich === true && a.pst.regions.length === 2 && a.pst.regions[0].map === mapUrl && a.pst.regions[1].map === '' && a.pst.tels === '010-8841-9895\n010-9599-0808' && !('img' in a.pst) && JSON.stringify(L[0]) === JSON.stringify(OLD), T + '11 포스터 입력값(지역 2 · 지도 주소)을 광고에 보관 · 다른 광고는 그대로');
    // 다시 열기 → 그대로 · 그대로 저장하면 본문도 그대로
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="ed"]'); await p.waitForSelector('#pstPv');
    ok(await p.$eval('#pstPv', (c) => c.innerHTML) === pvHtml && await p.$eval('#pstForm [data-pk="title"]', (x) => x.value) === '목동5단지아파트\n배송 기사님을 모십니다' && await p.$eval('#pstForm [data-pr="1"] [data-pk="name"]', (x) => x.value) === '신정동', T + '12 [수정] → 입력값 · 미리보기가 저장 전과 같음');
    await p.fill('#ncESubj', '🚚강서1캠프 기사님 모집 (수정)'); await p.click('#ncESave'); await p.waitForFunction(() => /수정\)/.test(document.querySelectorAll('#ncAdList .nc-ad')[1].textContent), null, { timeout: 15000 });
    L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(L[1].content === a.content && JSON.stringify(L[1].pst) === JSON.stringify(a.pst) && L[1].subject === '🚚강서1캠프 기사님 모집 (수정)', T + '13 포스터를 안 고치고 저장 → 본문 한 글자도 안 바뀜');
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="ed"]'); await p.waitForSelector('#pstPv'); await p.fill('#pstForm [data-pk="tels"]', '010-1111-2222'); await p.$eval('#pstForm [data-pk="main"]', (x) => { x.value = '#123456'; x.dispatchEvent(new Event('input', { bubbles: true })); });
    await p.click('#ncESave'); await p.waitForFunction(() => fetch('/__eval', { method: 'POST', body: 'JSON.stringify(ncAds_()[1].pst.tels)' }).then((r) => r.text()).then((t) => /1111/.test(t)), null, { timeout: 15000 });
    L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(/>010-1111-2222</.test(L[1].content) && !/8841/.test(L[1].content) && /background-color:#123456/.test(L[1].content) && !/#0F2747/.test(L[1].content) && L[1].pst.main === '#123456', T + '14 전화번호 · 바탕색을 고치면 본문도 같이 바뀜');
    // 복사 → 포스터 값도 같이
    await p.click('#ncAdList .nc-ad:nth-child(2) [data-nca="cp"]'); await p.waitForSelector('#pstPv');
    ok(await p.$eval('#pstForm [data-pk="tels"]', (x) => x.value) === '010-1111-2222' && await p.$$eval('#pstForm [data-pr]', (R) => R.length) === 2, T + '15 [복사] → 포스터 입력값도 같이');
    await p.click('#ncECancel');
    // 예전 편집창으로 쓴 광고
    await p.click('#ncAdList .nc-ad:nth-child(1) [data-nca="ed"]'); await p.waitForSelector('#pstOld');
    ok(await p.evaluate(() => !document.querySelector('#pstForm') && !!document.querySelector('#pstOld img') && !!document.querySelector('#pstOld table') && document.querySelector('#pstOld').getAttribute('contenteditable') == null && !!document.querySelector('[data-pa="start"]')), T + '16 예전 편집창으로 쓴 광고: 예전 내용(사진 · 표) 보기만 + [포스터로 새로 만들기]');
    await p.fill('#ncEName', '강서1캠프 527B 야간'); await p.click('#ncESave'); await p.waitForFunction(() => /527B 야간/.test(document.querySelector('#ncAdList .nc-ad b').textContent), null, { timeout: 15000 });
    L = await ev(p, 'JSON.stringify(ncAds_())');
    ok(L[0].content === OLD.content && L[0].rich === true && L[0].pst === null && L[0].fmt === 'b' && L[0].name === '강서1캠프 527B 야간' && (await ups(p)).length === n0 + 1, T + '17 예전 광고는 이름 · 시간만 고쳐 저장해도 내용 · 올리기 방식 그대로');
    await p.click('#ncAdList .nc-ad:nth-child(1) [data-nca="ed"]'); await p.waitForSelector('#pstOld'); await p.click('[data-pa="start"]'); await p.waitForSelector('#pstForm');
    const blank = await p.$eval('#pstForm [data-pk="title"]', (x) => x.value === ''); await p.click('#ncECancel');
    ok(blank && (await ev(p, 'JSON.stringify(ncAds_())'))[0].content === OLD.content, T + '18 [포스터로 새로 만들기] → 빈 포스터 편집 · [취소] 하면 예전 내용 그대로');
    ok(await wide(), T + '19 화면이 옆으로 넘치지 않음');
    ok(!errs.length, T + '20 화면 오류 없음 ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 1500)); process.exitCode = 1; });
