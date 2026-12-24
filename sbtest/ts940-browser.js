// (S940) 표를 「입금」 칸으로 정렬해 둔 채 체크를 두 번 빠르게 누르면 두 번째 누름이 다른 기사에게 들어가던 것 → 표 안을 눌러 다시 그릴 때는 줄 순서 그대로
//  사용: node sbtest/ts940-browser.js [runner-allinone 폴더]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const A = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src/Admin.html'), 'utf8');
const i = A.indexOf('  const TSORT = {};'), j = A.indexOf("  ['stTable', 'payTable', 'sdTable'].forEach(tsBind);", i);
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent('<table id="payTable"></table><button id="reload">새로</button>');
  await p.addScriptTag({ content: `const $ = (s) => document.querySelector(s), STX = {};\n${A.slice(i, j)}\ntsBind('payTable');
    const L = ['가', '나', '다', '라', '마'].map((n) => ({ id: n, checked: n === '라' }));
    function render() { $('#payTable').innerHTML = '<thead><tr><th>입금</th><th>이름</th></tr></thead><tbody>' + L.map((x) => '<tr data-prow="' + x.id + '"><td><input type="checkbox" data-pay="' + x.id + '"' + (x.checked ? ' checked' : '') + '></td><td>' + x.id + '</td></tr>').join('') + '</tbody>'; tsApply($('#payTable')); }
    $('#payTable').addEventListener('change', (e) => { const x = L.find((y) => y.id === e.target.dataset.pay); x.checked = e.target.checked; render(); });
    $('#reload').onclick = render; render();
    window.order = () => [...document.querySelectorAll('#payTable tbody tr')].map((r) => r.dataset.prow).join(''); window.on = () => L.filter((x) => x.checked).map((x) => x.id).join('');` });
  await p.click('#payTable th:first-child'); // 미입금 먼저
  ok(await p.evaluate('order()') === '가나다마라', '1 「입금」 정렬 ' + await p.evaluate('order()'));
  const q = await (await p.$('#payTable tbody tr:nth-child(2) input')).boundingBox();
  await p.mouse.click(q.x + 5, q.y + 5); await p.waitForTimeout(80); await p.mouse.click(q.x + 5, q.y + 5);
  ok(await p.evaluate('on()') === '라', '2 같은 자리를 두 번 눌러도 다른 기사가 체크되지 않음 (체크된 사람 ' + await p.evaluate('on()') + ')');
  await p.mouse.click(q.x + 5, q.y + 5);
  ok(await p.evaluate('order()') === '가나다마라' && await p.evaluate('on()') === '나라', '3 체크해도 줄 순서 그대로 ' + await p.evaluate('order()'));
  await p.waitForTimeout(1600); await p.click('#reload');
  ok(await p.evaluate('order()') === '가다마나라', '4 새로 받으면 다시 정렬 ' + await p.evaluate('order()'));
  await p.click('#payTable th:first-child');
  ok(await p.evaluate('order()') === '나라가다마', '5 제목을 누르면 바로 정렬 ' + await p.evaluate('order()'));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('FAIL ' + e); process.exit(1); });
