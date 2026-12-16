// S731 화면: 신규입차 Commit 창 서브 줄 (기사ID = 서브) · 입차 없는 ID 탭 (안 쓰는 서브 접힘) · 업로드 표 「7일 연속」 탭
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄우고 /__eval 로 시험 기사 3명(DT731A~C)과 칸을 넣은 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +process.env.DSF || 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click()); await p.waitForTimeout(4000);
  await p.$eval('#cmOpen', (x) => x.click());
  await p.waitForSelector('#cmBody .cm-r', { timeout: 20000 }); await p.waitForTimeout(500);
  const rows = await p.$$eval('#cmBody .cm-r', (L) => L.map((r) => r.textContent));
  const s1 = rows.find((t) => /tsub1/.test(t));
  ok(s1 && /서브가서브/.test(s1) && /2주 미입차 후 복귀/.test(s1), '1 공유할 것: 서브가 · 서브 표 · tsub1 · 복귀 ' + s1);
  if (process.env.SHOT) await p.$eval('#cmModal .m-box', (e) => e.scrollIntoView()), await (await p.$('#cmModal .m-box')).screenshot({ path: process.env.SHOT + '_1_공유할것.png' });
  const txt = await p.evaluate(() => { let got = ''; const w = navigator.clipboard; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { got = t; return Promise.resolve(); } }, configurable: true }); } catch (e) { /* 무시 */ } const btn = [...document.querySelectorAll('#cmBody [data-cmcp]')].find((x) => /~tsub1\|/.test(x.dataset.cmcp)); if (btn) btn.click(); return new Promise((res) => setTimeout(() => res({ got, key: btn && btn.dataset.cmcp }), 800)); });
  ok(/기사ID: tsub1/.test(txt.got) && /^DT731A~tsub1\|/.test(txt.key || ''), '2 복사 글 기사ID = 서브 · 보냄 열쇠 아이디별 ' + JSON.stringify(txt));
  await p.waitForTimeout(800);
  await p.click('#cmTabs [data-cmt="sent"]'); await p.waitForTimeout(300);
  ok((await p.$$eval('#cmBody .cm-r', (L) => L.map((r) => r.textContent))).some((t) => /tsub1/.test(t)), '3 보낸 것으로 옮겨짐');
  await p.click('#cmTabs [data-cmt="idle"]'); await p.waitForTimeout(300);
  const un = await p.$eval('#cmBody details.cm-un', (d) => ({ open: d.open, sum: d.querySelector('summary').textContent, t: d.textContent })).catch(() => null);
  ok(un && !un.open && /안 쓰는 서브/.test(un.sum) && /tsub2/.test(un.t), '4 입차 없는 ID: 안 쓰는 서브 접힘 ' + JSON.stringify(un && un.sum));
  if (process.env.SHOT) { await p.$eval('#cmBody details.cm-un', (d) => { d.open = true; }); await (await p.$('#cmModal .m-box')).screenshot({ path: process.env.SHOT + '_2_입차없는ID.png' }); }
  await p.$eval('#cmClose', (x) => x.click());
  await p.$eval('#sUpload', (x) => x.click());
  await p.waitForSelector('#upTabs [data-up="c7"]', { timeout: 30000 });
  await p.click('#upTabs [data-up="c7"]'); await p.waitForTimeout(400);
  const c7 = await p.$$eval('#upWrap tbody tr', (L) => L.map((r) => r.textContent));
  ok(c7.some((t) => /tmain3/.test(t) && /7일 연속/.test(t)), '5 업로드 표 「7일 연속」 탭에 tmain3 ' + (c7[0] || '').slice(0, 120));
  if (process.env.SHOT) await (await p.$('#upModal .m-box')).screenshot({ path: process.env.SHOT + '_3_업로드7일연속.png' });
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
