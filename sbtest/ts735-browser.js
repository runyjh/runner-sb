// (S746) 내용 칸이 포스터 편집으로 바뀜 → 예전 편집창으로 쓴 광고는 예전 내용 보기 칸(#pstOld)
// (S735) 카페 모집광고 — 광고 [복사]: 같은 내용을 새 광고 편집창으로 (저장해야 만들어짐 · 자동 올리기는 끔 · 올린 기록 · 올리기 방식은 안 가져감) · 화면만
//  사용: SB_URL=http://127.0.0.1:8765/sbfake 로 만든 사본을 SB_OUT=<그 폴더> node sbtest/_uisrv.js 로 띄운 뒤 node sbtest/ts735-browser.js
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (p, src) => JSON.parse(JSON.parse(await p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src)));
const AD = { id: 'adorig00001', name: 'F_삼성1캠프_204ABC', src: '', subject: '🚚퀵플렉스🚩F_삼성1캠프 ⭐야간⭐ 고정 기사님 모집‼️', content: "<p><img src='https://x.supabase.co/storage/v1/object/public/cafeimg/cafe/a.jpg'><b>모집지역</b> : 서초1캠프</p><table border='1' cellpadding='6' cellspacing='0' style='border-collapse:collapse'><tbody><tr><td>근무</td><td>주 5일</td></tr></tbody></table>", rich: true, open: true,
  boards: [{ club: '31828942', menu: '2', url: 'https://cafe.naver.com/f-e/cafes/31828942/menus/2', label: '러너 모집 게시판' }, { club: '31828942', menu: '3', url: 'https://cafe.naver.com/f-e/cafes/31828942/menus/3', label: '' }],
  times: ['07:00', '19:30'], days: [1, 2, 3, 4, 5], on: true, at: '2026-12-16 12:14:45', last: { at: '2026-12-16 12:20:00', ok: 1, n: 1 }, fmt: 'b' };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const vw of [1400, 390]) {
    const p = await (await b.newContext({ viewport: { width: vw, height: 1100 } })).newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept());
    await p.route('https://cdn.jsdelivr.net/**', (r) => r.abort()); await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
    await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
    await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
    await p.waitForTimeout(2500);
    await ev(p, 'const P = PropertiesService.getScriptProperties(); ["NC_LOG","NC_DONE","NC_POSTS"].forEach(function (k) { P.deleteProperty(k); }); ncSetProps_({ NC_RT: "x", NC_ADS: ' + JSON.stringify(JSON.stringify([AD])) + ' }); JSON.stringify(1)');
    await p.addStyleTag({ content: '#instPop{display:none!important}' });
    await p.evaluate(() => document.querySelector('.nav a[data-view="cafead"]').click());
    await p.waitForSelector('#ncAdList .nc-ad', { timeout: 30000 });
    const T = vw + 'px ';
    const btns = await p.$$eval('#ncAdList .nc-ad button', (L) => L.map((x) => x.textContent));
    ok(btns.join() === '방식 찾기,지금 올리기,수정,복사,삭제', T + '1 광고 줄 단추: 방식 찾기 · 지금 올리기 · 수정 · 복사 · 삭제');
    ok(await p.$eval('#ncAdList', (x) => x.scrollWidth <= x.clientWidth + 1) && await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), T + '2 단추가 화면 밖으로 넘치지 않음');
    // 복사 → 취소: 아무것도 안 만들어짐
    await p.click('#ncAdList [data-nca="cp"]'); await p.waitForSelector('#pstOld', { timeout: 10000 });
    const f = await p.evaluate(() => ({ h: document.querySelector('#ncEd h4').textContent, name: document.querySelector('#ncEName').value, subj: document.querySelector('#ncESubj').value, img: !!document.querySelector('#pstOld img'), tbl: !!document.querySelector('#pstOld table'),
      urls: [...document.querySelectorAll('#ncEBoards [data-k="url"]')].map((x) => x.value), labels: [...document.querySelectorAll('#ncEBoards [data-k="label"]')].map((x) => x.value), times: [...document.querySelectorAll('#ncETimes input[type="time"]')].map((x) => x.value),
      days: [...document.querySelectorAll('#ncEDays input:checked')].map((x) => +x.value), open: document.querySelector('#ncEOpen').checked, on: document.querySelector('#ncEOn').checked }));
    ok(/광고 복사/.test(f.h) && f.name === 'F_삼성1캠프_204ABC 복사' && f.subj === AD.subject && f.img && f.tbl, T + '3 [복사] → 편집창: 이름 「… 복사」 · 제목 · 내용(사진 · 표) 그대로');
    ok(f.urls.join() === AD.boards.map((x) => x.url).join() && f.labels.join() === '러너 모집 게시판,' && f.times.join() === '07:00,19:30' && f.days.join() === '1,2,3,4,5' && f.open === true, T + '4 게시판 2곳 · 시간 2개 · 요일 · 전체 공개 그대로');
    ok(f.on === false, T + '5 자동 올리기는 꺼진 채로 (같은 게시판에 두 번 올라가지 않게)');
    await p.click('#ncECancel');
    ok((await ev(p, 'JSON.stringify(ncAds_())')).length === 1, T + '6 [취소] 하면 광고는 그대로 1개');
    // 복사 → 제목 고쳐 저장: 새 광고
    await p.click('#ncAdList [data-nca="cp"]'); await p.waitForSelector('#pstOld');
    await p.fill('#ncESubj', '🚚강서1캠프 기사님 모집'); await p.click('#ncESave');
    await p.waitForFunction(() => document.querySelectorAll('#ncAdList .nc-ad').length === 2, null, { timeout: 15000 });
    const L = await ev(p, 'JSON.stringify(ncAds_())'), o = L[0], c = L[1];
    ok(L.length === 2 && JSON.stringify(o) === JSON.stringify(AD), T + '7 저장 → 광고 2개 · 원래 광고는 한 글자도 안 바뀜');
    ok(c.id !== AD.id && /^ad[0-9a-f]{10}$/.test(c.id) && c.name === 'F_삼성1캠프_204ABC 복사' && c.subject === '🚚강서1캠프 기사님 모집' && c.content === AD.content && c.rich === true && c.open === true, T + '8 새 광고: 새 번호 · 고친 제목 · 내용 그대로');
    ok(JSON.stringify(c.boards) === JSON.stringify(AD.boards) && c.times.join() === '07:00,19:30' && c.days.join() === '1,2,3,4,5', T + '9 새 광고: 게시판 · 시간 · 요일 그대로');
    ok(c.on === false && c.last === null && c.fmt === '' && !c.src, T + '10 새 광고: 꺼짐 · 올린 기록 없음 · 올리기 방식 처음부터');
    ok(await p.$$eval('#ncAdList .nc-ad', (R) => R[1].querySelector('b').textContent === 'F_삼성1캠프_204ABC 복사' && !R[1].classList.contains('on') && !/마지막/.test(R[1].textContent)), T + '11 목록: 복사본 줄이 꺼진 채로 · 「마지막」 기록 없음');
    // 긴 이름 (40자 제한)
    await ev(p, 'const L = ncAds_(); L[0].name = "가".repeat(40); ncSetProps_({ NC_ADS: JSON.stringify([L[0]]) }); JSON.stringify(1)');
    await p.click('#ncReload'); await p.waitForFunction(() => document.querySelectorAll('#ncAdList .nc-ad').length === 1 && document.querySelector('#ncAdList .nc-ad b').textContent.length === 40, null, { timeout: 15000 });
    await p.click('#ncAdList [data-nca="cp"]'); await p.waitForSelector('#pstOld');
    const nm = await p.$eval('#ncEName', (x) => x.value);
    ok(nm.length === 40 && nm === '가'.repeat(37) + ' 복사', T + '12 이름이 40자면 37자 + 「 복사」');
    await p.click('#ncECancel');
    ok(!errs.length, T + '13 화면 오류 없음 ' + errs.join(' | '));
    await p.context().close();
  }
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 1500)); process.exitCode = 1; });
