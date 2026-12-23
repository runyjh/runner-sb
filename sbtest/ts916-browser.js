// (S916) 오늘 현황 「사무실」: 직원 9 · 보고 대기실 · 눌러서 목록 · 메뉴로 이동 · 목록 전환 기억
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄움 · 사용: node sbtest/ts916-browser.js [캡처 폴더]
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir() + '/ts916'; fs.mkdirSync(OUT, { recursive: true });
let BAD = 0; const ok = (c, m) => { if (!c) BAD++; console.log((c ? 'OK ' : 'FAIL ') + m); };
const t = (k, lv, n, label, go) => ({ k, lv, n, label, sub: '기사A · 기사B', go });
const TODO = [t('mi', 'r', 1, '오늘 미입차 · 노쇼', 'issue'), t('pmApply', 'r', 2, '품앗이 새 지원', 'pumasi'), t('issNow', 'r', 1, '오늘 이슈', 'issue'), t('pending', 'b', 2, '가입 승인 대기', 'drivers'), t('doc', 'b', 12, '서류 미제출 기사 (자격증 · 면허증)', 'drivers'), t('clsNew', 'b', 2, '본사 메일 새로 옴', 'clsmail'), t('bib', 'b', 1, '배번호 신청 처리 중 (허가 전)', 'bib')];
(async () => {
  const b = await chromium.launch();
  for (const [name, W, H, mob] of [['pc', 1360, 900, false], ['phone', 360, 780, true], ['phone412', 412, 860, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: mob ? 2 : 1, isMobile: mob, hasTouch: mob, locale: 'ko-KR' });
    const q = await ctx.newPage(); const errs = []; q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss().catch(() => {}));
    if (process.env.JUA) await q.route('https://cdn.jsdelivr.net/**/jua-*', (r) => r.fulfill({ path: process.env.JUA, contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } }));
    await q.route('http://127.0.0.1:8765/**', async (route) => { const rq = route.request(); if (rq.method() !== 'POST') return route.continue(); let j = null; try { j = JSON.parse(rq.postData() || ''); } catch (e) { j = null; }
      if (!j || !/adm_home/.test(rq.postData())) return route.continue(); // adm_home 은 묶음 호출로도 옴 → 답 안에서 tiles 가 있는 것을 찾아 바꿈
      const rs = await route.fetch(); const o = await rs.json();
      const walk = (x) => { if (!x || typeof x !== 'object') return; if (x.tiles && x.todo) x.todo = TODO; else if (x.todo && !x.tiles) x.todo = []; Object.values(x).forEach(walk); }; walk(o);
      return route.fulfill({ response: rs, json: o }); }); // (정산 쪽 「확인할 것」은 비움)

    await q.goto('http://127.0.0.1:8765/runner-sb/admin/');
    await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
    await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
    await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(5000);
    await q.evaluate(() => { const x = document.querySelector('#aInstMx'); x && x.click(); });
    if (mob) { await q.click('#mTab [data-mt="chk"]'); await q.waitForTimeout(2500); }
    ok(await q.isVisible('#ofcStage svg'), name + ' 사무실 그림');
    ok(!(await q.isVisible('#view-dash .ds-wrap')), name + ' 목록은 숨김');
    ok(await q.locator('#ofcStage [data-ofw]').count() === 3, name + ' 보고 대기실 3명 (급한 것)');
    ok(await q.locator('#ofcStage [data-of]').count() === 13, name + ' 직원 9 + 사장 + 대기 3');
    const w = await q.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]); ok(w[0] <= w[1] + 1, name + ' 화면 안 밀림 ' + w.join('/'));
    const over = await q.evaluate(() => { const s = document.querySelector('#ofcStage svg').getBoundingClientRect(); return [...document.querySelectorAll('#ofcStage text')].filter((x) => x.getClientRects().length).map((x) => [x.textContent, x.getBoundingClientRect()]).filter(([, r]) => r.left < s.left - 1 || r.right > s.right + 1).map((x) => x[0]); });
    ok(!over.length, name + ' 글자가 그림 밖으로 안 나감 ' + over.join(','));
    await q.screenshot({ path: OUT + '/' + name + '.png', fullPage: true });
    await q.waitForTimeout(3000); await q.screenshot({ path: OUT + '/' + name + '_2.png', fullPage: true });
    await q.locator('#ofcStage [data-of="driver"]').first().click({ force: true }); await q.waitForTimeout(400);
    ok(await q.isVisible('#ofcModal'), name + ' 직원을 누르면 창'); ok((await q.textContent('#ofcB')).includes('서류 미제출'), name + ' 창에 목록');
    await q.screenshot({ path: OUT + '/' + name + '_sheet.png' });
    await q.click('#ofcX'); ok(!(await q.isVisible('#ofcModal')), name + ' 닫기');
    await q.locator('#ofcStage [data-of="pumasi"]').first().click({ force: true }); await q.click('#ofcB li[data-ofgo="pumasi"]'); await q.waitForTimeout(1200);
    ok(await q.isVisible('#view-pumasi') && !(await q.isVisible('#ofcModal')), name + ' 보기 → 품앗이 메뉴');
    await q.evaluate(() => { const a = document.querySelector('.nav a[data-view="dash"]'); a.click(); }); await q.waitForTimeout(1000);
    await q.click('#ofcSeg [data-ofm="list"]'); await q.waitForTimeout(500);
    ok(await q.isVisible('#view-dash .ds-wrap') && !(await q.isVisible('#ofcStage svg')), name + ' 목록으로 전환');
    ok(await q.evaluate(() => localStorage.getItem('runner.dashMode')) === 'list', name + ' 고른 쪽 기억');
    ok(!errs.length, name + ' 오류 없음 ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(BAD ? 'FAIL ' + BAD : 'ALL OK'); process.exit(BAD ? 1 : 0);
})();
