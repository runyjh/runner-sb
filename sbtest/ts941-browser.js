// (S941) 걸러서 빈 목록이 되면 표 막대의 「N줄」도 0줄 (예전: 앞 목록의 「37줄」이 남음) · 정렬해 둔 표에서 줄을 누른 바로 뒤 필터를 바꿔도 다시 정렬 · 종사자 줄은 기사 바로 아래
//  사용: SEED=./seed-big.js 시험 서버 → node sbtest/ts941-browser.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const A = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src/Admin.html'), 'utf8');
const i = A.indexOf('  const TSORT = {};'), j = A.indexOf("  ['stTable', 'payTable', 'sdTable'].forEach(tsBind);", i);
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent('<button id="all">전체</button><table id="t"></table>');
  await p.addScriptTag({ content: `const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], STX = {};\n${A.slice(i, j)}\ntsBind('t');
    window.draw = (L) => { $('#t').innerHTML = '<thead><tr><th>이름</th><th>금액</th></tr></thead><tbody>' + L.map((x) => '<tr class="' + (x[2] || '') + '" data-prow="' + x[0] + '"><td>' + x[0] + '</td><td>' + x[1] + '</td></tr>').join('') + '</tbody>'; tsNow('#t tbody'); };
    window.order = () => $$('#t tbody tr').map((r) => r.dataset.prow).join('');
    $('#all').onclick = () => draw([['가', 100], ['나', 200], ['다', 50]]); draw([['가', 100], ['나', 200]]);` });
  await p.click('#t th:nth-child(2)'); await p.click('#t tbody td'); await p.click('#all');
  ok(await p.evaluate('order()') === '다가나', '1 줄을 누른 바로 뒤 「전체」 → 다시 정렬 ' + await p.evaluate('order()'));
  await p.evaluate(() => draw([['가', 300], ['ㄱ', 900, 'irkid'], ['나', 100], ['다', 200], ['ㄷ', 1, 'irkid']]));
  ok(await p.evaluate('order()') === '나다ㄷ가ㄱ', '2 종사자 줄은 기사 바로 아래 ' + await p.evaluate('order()'));
  const q = await b.newPage({ viewport: { width: 1400, height: 900 } });
  await q.goto('http://127.0.0.1:8765/runner-sb/admin/'); await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForSelector('#app:not(.hidden)', { timeout: 30000 });
  await q.evaluate(() => document.querySelector('.nav a[data-view="notice"]').click());
  await q.waitForFunction(() => /^[1-9]\d*줄/.test((document.querySelector('#view-notice .tk-n') || {}).textContent || ''), null, { timeout: 20000 });
  await q.evaluate(() => [...document.querySelectorAll('#view-notice button')].find((x) => /^종료/.test(x.textContent.trim())).click()); await q.waitForTimeout(500);
  const n = await q.evaluate(() => [document.querySelector('#view-notice .tk-n').textContent, document.querySelectorAll('#view-notice table.tk tbody tr').length]);
  ok(n[0] === n[1] + '줄', '3 빈 목록의 줄 수 표시 = ' + n.join(' · '));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('FAIL ' + e); process.exit(1); });
