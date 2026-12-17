// (S787) 스케줄 2주 보기: 머리줄 「예상 스케줄」 칸이 사라져 날짜 머리 · 출근일수 등 열이 몸통과 어긋나던 문제 + 칸 아래 구석 표시(연속 N일 · 주7일)가 노선·서브 아이디 글자와 겹치던 문제
//  SEED=./seed-big.js 로 _uisrv.js 를 띄우고 실행 (seed-big 에 연속 근무 · 품앗이 칸이 있음)
const { chromium } = require('playwright');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 2000, height: 1000 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss().catch(() => {}));
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click());
  await p.waitForSelector('#sGrid td.c', { timeout: 30000 }); await p.waitForTimeout(6000);
  const check = () => p.evaluate(() => {
    const g = document.querySelector('#sGrid'), L = (e) => Math.round(e.getBoundingClientRect().left);
    const tr = g.querySelector('tbody tr.drv');
    const dc = [...g.querySelectorAll('thead th.dc')].map(L), td = [...tr.querySelectorAll('td.c')].map(L);
    const ex = [...g.querySelectorAll('thead th.ex')].map(L), exb = [...tr.querySelectorAll('td.ex')].map(L);
    let wk = 0, hit = 0;
    g.querySelectorAll('td.c').forEach((c) => {
      const cv = c.querySelector('.cv'); if (!cv) return;
      c.querySelectorAll(':scope > .wk-b, :scope > .rk-b:not(.bk)').forEach((bd) => {
        wk++; const y = bd.getBoundingClientRect();
        if ([...cv.childNodes].some((nd) => { const r = document.createRange(); r.selectNodeContents(nd); const a = r.getBoundingClientRect(); return a.width && a.left < y.right && y.left < a.right && a.top < y.bottom && y.top < a.bottom; })) hit++;
      });
    });
    return { wkb: !!g.querySelector('thead th.wk-b'), dcOk: dc.length === td.length && dc.every((x, i) => x === td[i]), exOk: ex.length === exb.length && ex.every((x, i) => x === exb[i]), wk, hit, n: dc.length };
  });
  let s = await check();
  console.log(JSON.stringify(s));
  ok(s.wkb, '머리줄 「예상 스케줄 · 변동 있음」 칸이 남아 있음');
  ok(s.n === 14 && s.dcOk, '날짜 머리 14칸이 몸통 칸과 같은 자리');
  ok(s.exOk, '출근일수 · 연락처 · 이슈 머리가 몸통 값과 같은 자리');
  ok(s.wk > 0 && s.hit === 0, '구석 표시(연속 N일 · 주7일) ' + s.wk + '개가 칸 글자와 안 겹침 (겹침 ' + s.hit + ')');
  // 다시 그려도(검색 · 다음 주) 그대로
  await p.evaluate(() => { const q = document.querySelector('#sQ'); if (q) { q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); } });
  await p.evaluate(() => { const nb = document.querySelector('#sNext'); if (nb) nb.click(); }); await p.waitForTimeout(5000);
  await p.evaluate(() => { const nb = document.querySelector('#sPrev'); if (nb) nb.click(); }); await p.waitForTimeout(5000);
  s = await check();
  ok(s.wkb && s.dcOk && s.exOk, '다음 주 → 이전 주로 다시 그려도 열 맞음 ' + JSON.stringify(s));
  // 품앗이 2건 이상 칸: 작은 글자 · 칸 밖으로 안 넘침
  const pm = await p.evaluate(() => {
    const td = document.querySelector('#sGrid tr.drv td.c.pmk') || document.querySelector('#sGrid tr.drv td.c');
    td.classList.add('pmk', 'pmonly', 'pmlg'); td.setAttribute('data-pm', '이용(김대현) 529A\n품앗이 맡김\n유정훈 529B\n품앗이 맡김');
    const fs = getComputedStyle(td, '::after').fontSize; return { fs, sh: td.scrollHeight, ch: td.clientHeight };
  });
  ok(pm.fs === '10px' && pm.sh <= pm.ch + 1, '품앗이 2건 칸: 10px 글자 · 넘침 없음 ' + JSON.stringify(pm));
  const lg = await p.evaluate(() => [...document.querySelectorAll('#sGrid td.c.pmlg')].every((td) => (td.dataset.pm.match(/\n/g) || []).length >= 3));
  ok(lg, 'pmlg 는 품앗이 2건 이상 칸에만');
  ok(errs.length === 0, '화면 오류 없음 ' + errs.join(' | '));
  await b.close();
  console.log(bad ? 'FAIL ' + bad + ' / ' + n : 'ALL OK ' + n); process.exit(bad ? 1 : 0);
})();
