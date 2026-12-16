// S730 달력 날짜 숫자가 「2 / 4」로 꺾이지 않는지 (기사앱 한 달 달력 .mc · 관리자 모바일 달력 .smb-c)
// 사용: node sbtest/ts730-browser.js <빌드 폴더(SB_OUT)> [그림 저장 폴더]
// 만든 index.html · admin/index.html 의 <style> 만 가져와, 실제 달력과 같은 모양의 칸(아이콘 0~4개 · 한/두 자리 · PDD · 선택)을 그려 폭마다 잰다.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || '/tmp/out', SHOT = process.argv[3] || '';
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const styles = (f) => (fs.readFileSync(f, 'utf8').match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).join('\n');
const PMI = '🤝';
// 기사앱 칸 (renderMonth 와 같은 구조)
const mc = (day, o) => '<button type="button" class="mc' + (o.sun ? ' sun' : '') + (o.pdd ? ' pdd' : '') + (o.sel ? ' sel' : '') + '">' +
  '<span class="n"><span>' + day + '</span>' + (o.peak ? '<span title="피크데이">🔥</span>' : '') + (o.icons ? '<span class="instdot">' + o.icons + '</span>' : '') + '</span>' +
  (o.pdd ? '<em class="pddt">PDD</em>' : '') + '<span class="v k-work long"><i class="cp">안양1</i>203C 209D</span></button>';
const smb = (day, o) => '<button type="button" class="smb-c' + (o.sun ? ' sun' : '') + (o.pdd ? ' pdd' : '') + (o.sel ? ' sel' : '') + '"><span class="n">' + day + (o.peak ? '<span title="피크데이" style="font-size:10px">🔥</span>' : '') + '</span><span class="v">723ABC</span></button>';
const CASES = [
  { day: 24, peak: 1, icons: '<span>🆔</span>', sel: 1 }, { day: 25, peak: 1, icons: '<span>🆔</span>', sun: 1 }, { day: 31, peak: 1, icons: '<span>📌</span><span>🆔</span><span>' + PMI + '</span>' },
  { day: 17, pdd: 1, sel: 1, peak: 1, icons: '<span>📌</span><span>🆔</span><span>✅</span>' }, { day: 3, peak: 1, icons: '<span>🆔</span>' }, { day: 28, peak: 1 }, { day: 30 }, { day: 9, peak: 1, icons: '<span>📌</span><span>🆔</span><span>✅</span><span>' + PMI + '</span><span>📌</span>' },
];
(async () => {
  const b = await chromium.launch();
  const drv = styles(path.join(OUT, 'index.html')), adm = styles(path.join(OUT, 'admin', 'index.html'));
  for (const [w, zoom] of [[320, 1], [360, 1], [390, 1], [430, 1], [360, 1.3], [360, 1.5], [320, 1.5]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: SHOT ? 2 : 1 })).newPage();
    await p.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + drv + '</head><body style="' + (zoom !== 1 ? 'zoom:' + zoom : '') + '"><div class="wrap" style="padding:0 16px"><div class="mcal"><div class="mgrid">' + CASES.map((c) => mc(c.day, c)).join('') + '</div></div></div></body></html>');
    await p.evaluate(() => document.fonts.ready);
    const r = await p.$$eval('.mc', (L) => L.map((c) => { const n = c.querySelector('.n > span'), rg = document.createRange(); rg.selectNodeContents(n); const ln = new Set([...rg.getClientRects()].map((x) => Math.round(x.top))).size; const cr = c.getBoundingClientRect(), outR = Math.max(...[...c.querySelectorAll('.n > span')].map((s) => s.getBoundingClientRect().right)); const fi = c.querySelector('.n > span[title="피크데이"]'), dt = c.querySelector('.instdot'), nr = n.getBoundingClientRect(); return { t: n.textContent, ln, over: Math.round(outR - cr.right), fire: fi ? Math.round(fi.getBoundingClientRect().top - nr.top) < 4 || Math.round(fi.getBoundingClientRect().left - nr.right) < 4 : true, dot: dt ? Math.round(cr.right - dt.getBoundingClientRect().right) < 10 : true }; }));
    ok(r.every((x) => x.fire && x.dot), w + 'px 기사앱: 🔥는 숫자 옆(또는 아래 줄) · 아이콘 묶음은 오른쪽 ' + JSON.stringify(r.filter((x) => !x.fire || !x.dot)));
    ok(r.every((x) => x.ln === 1), w + 'px' + (zoom !== 1 ? ' 글자 ' + zoom + '배' : '') + ' 기사앱: 날짜 숫자 한 줄 ' + r.filter((x) => x.ln !== 1).map((x) => x.t).join(','));
    ok(r.every((x) => x.over <= 1), w + 'px 기사앱: 아이콘이 칸 밖으로 안 나감 ' + JSON.stringify(r.filter((x) => x.over > 1)));
    if (SHOT && zoom === 1) await (await p.$('.mgrid')).screenshot({ path: path.join(SHOT, 'S730_기사앱_' + w + '.png') });
    await p.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + adm + '</head><body class="m" style="' + (zoom !== 1 ? 'zoom:' + zoom : '') + '"><div style="padding:0 12px"><div class="smb-cal"><div class="smb-grid">' + CASES.map((c) => smb(c.day, c)).join('') + '</div></div></div></body></html>');
    const a = await p.$$eval('.smb-c', (L) => L.map((c) => { const n = c.querySelector('.n'), rg = document.createRange(); rg.selectNodeContents(n.firstChild); return { t: n.textContent, ln: new Set([...rg.getClientRects()].map((x) => Math.round(x.top))).size, h: Math.round(n.getBoundingClientRect().height) }; }));
    ok(a.every((x) => x.ln === 1), w + 'px 관리자 모바일: 날짜 숫자 한 줄 ' + JSON.stringify(a.filter((x) => x.ln !== 1 || x.h >= 26)));
    await p.close();
  }
  await b.close();
})();
