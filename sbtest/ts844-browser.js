// S844 SLA 점수 탭 연도 보기: 연도 칸 (최신 해 기본) → 지난 해를 고르면 그 해 1~12월 열 · 그 해 마지막 기간 기준 총점 · 요약
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄움 (이 시험이 SLA 자료 2년치를 직접 넣음)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +process.env.DSF || 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  // 2025-05 ~ 2026-03 (25년 8개 · 26년 3개). 2025-12 총점 = 80 + 12 = 92 · 2026-03 = 70 + 3 = 73
  const seed = await p.evaluate(() => fetch('/__eval', { method: 'POST', body: "(function(){var oa=requireAdmin_;requireAdmin_=function(){return {id:'boss',name:'boss'}};try{var o=[];" +
    "['2025-05','2025-06','2025-07','2025-08','2025-09','2025-10','2025-11','2025-12','2026-01','2026-02','2026-03'].forEach(function(m){var y=+m.slice(0,4),n=+m.slice(5),t=(y===2025?80:70)+n;" +
    "var r=adm_slaSave('t',{from:y===2025?'2025-01-01':'2025-12-26',to:m+'-25',file:'t.xlsx',vendor:{total:t,miss:14,ret:14,cs:40,cx:19},rows:[{cpCamp:'AYG_1',camp:'안양1',route:'101A',total:t,miss:14,ret:14,cs:40,cx:19}].concat(y===2026?[{cpCamp:'AYG_1',camp:'안양1',route:'909Z',total:95,miss:15,ret:15,cs:45,cx:20}]:[])});o.push(r.ok)});return o}finally{requireAdmin_=oa}})()" }).then((r) => r.json()));
  ok(Array.isArray(seed) && seed.every(Boolean), '0 SLA 자료 넣기 ' + JSON.stringify(seed));
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="route"]', (a) => a.click()); await p.waitForTimeout(1500); await p.$eval('[data-rtv="perf"]', (a) => a.click());
  await p.waitForTimeout(1000); await p.$eval('[data-rptab="sla"]', (a) => a.click());
  await p.waitForSelector('#slYear', { timeout: 20000 }); await p.waitForTimeout(300);
  const st = () => p.evaluate(() => {
    const ths = [...document.querySelectorAll('.sla-table thead th')].map((t) => t.textContent.trim());
    const tr = [...document.querySelectorAll('#slRows tr')].find((r) => /101A/.test(r.textContent));
    return { n9: [...document.querySelectorAll('#slRows tr')].filter((r) => /909Z/.test(r.textContent)).length, yr: document.querySelector('#slYear').value, opts: [...document.querySelector('#slYear').options].map((o) => o.textContent), ths, row: tr ? [...tr.cells].map((c) => c.textContent.trim()) : null,
      sum: document.querySelector('.rp-sum') ? document.querySelector('.rp-sum').textContent : '' };
  });
  let s = await st();
  ok(s.yr === '' && s.opts.join() === '2026년 (최신),2025년', '1 연도 칸: 최신 해 기본 ' + JSON.stringify(s.opts));
  const cols = s.ths.filter((t) => /~\d/.test(t) && !/총점/.test(t));
  ok(cols.length === 6 && cols[0] === '~3/25' && cols[5] === '25.~10/25', '2 최신 해: 자료 6개 안 되면 앞 해로 채움 (25. 표시) ' + JSON.stringify(cols));
  ok(s.row && s.row[2] === '73', '3 최신 해 총점 = 3월 73 ' + JSON.stringify(s.row));
  await p.selectOption('#slYear', '2025'); await p.waitForTimeout(500);
  s = await st();
  const cols2 = s.ths.filter((t) => /~\d/.test(t) && !/총점/.test(t));
  ok(s.yr === '2025' && cols2.length === 8 && cols2[0] === '~12/25' && cols2[7] === '~5/25', '4 2025년: 그 해 열만 (12월 → 5월) ' + JSON.stringify(cols2));
  ok(s.ths.some((t) => /총점 \(2025년 마지막 ~12\/25\)/.test(t)), '5 총점 머리 = 2025년 마지막 기간 ' + JSON.stringify(s.ths.slice(0, 4)));
  ok(s.row && s.row[2] === '92' && /1/.test(s.row[6]) && /▲/.test(s.row[6]), '6 2025년 총점 92 · 전 기간(11월 91) 대비 ▲1 ' + JSON.stringify(s.row));
  ok(s.n9 === 0, '7b (S844-3) 2026년에 생긴 라우트 909Z 는 2025년 화면에 안 나옴');
  ok(/12\/25/.test(s.sum) && /92/.test(s.sum), '7 위 요약도 2025년 마지막 기간 ' + s.sum);
  await p.selectOption('#slYear', ''); await p.waitForTimeout(500);
  s = await st();
  ok(s.n9 === 1 && s.row && s.row[2] === '73' && s.ths.some((t) => t === '총점 (최신)') && s.yr === '', '8 다시 최신 해 (빈 값으로 기억 · 새해 자료가 오면 새해로)');
  if (process.env.SHOT) { await p.selectOption('#slYear', '2025'); await p.waitForTimeout(400); await (await p.$('.rp-box')).screenshot({ path: process.env.SHOT }); }
  ok(!errs.length, '9 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
