// S845 캠프 회전 바뀌는 날 (관리자 화면): 노선관리 캠프 정보 「…부터」 · 캠프 정보 수정 창에서 넣기 · 저장 · 스케줄 화면 오류 없음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄운 뒤 실행 (자료는 이 시험이 직접 넣음) · SHOT=/경로/앞글자 면 화면을 찍음
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const prep = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var e = readAll_(SH.CAMPS).filter(function (c) { return c.name === '서초9캠프'; })[0];
  out.cid = e ? e.id : adm_campSave('t', { name: '서초9캠프', address: '', memo: '', rot: 'D1,D2' }).camp.id;
  adm_campSave('t', { id: out.cid, name: '서초9캠프', address: '', memo: '', rot: 'D1,D2', rotPlan: '' });
} catch (er) { out.err = String(er && er.stack || er); }
requireAdmin_ = oa; JSON.stringify(out);`);
  ok(!prep.err && prep.cid, '0 자료 준비 ' + (prep.err || JSON.stringify(prep)));
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1500, height: 950 }, deviceScaleFactor: +process.env.DSF || 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="route"]', (a) => a.click()); await p.waitForSelector('#campList .camp-item', { timeout: 20000 }); await p.waitForTimeout(800);
  await p.$eval('[data-camp="' + prep.cid + '"]', (x) => x.click()); await p.waitForTimeout(800);
  const openEdit = async () => {
    for (let i = 0; i < 3; i++) { await p.click('[data-ract="camp-edit"]:visible', { timeout: 8000 }).catch(() => {}); if (await p.$('#campModal:not(.hidden)')) break; await p.waitForTimeout(1000); }
    await p.waitForSelector('#campModal:not(.hidden)', { timeout: 8000 }).catch(() => {});
  };
  await openEdit();
  const empty = await p.evaluate(() => ({ d: document.querySelector('#cmRpDate').value, r: [...document.querySelectorAll('[data-cmrp]')].filter((x) => x.checked).length }));
  ok(empty.d === '' && empty.r === 0, '1 예약 없는 캠프: 회전 바뀌는 날 빈칸 ' + JSON.stringify(empty));
  // 날짜만 넣고 회전 없이 저장 → 막음
  await p.fill('#cmRpDate', '2027-01-01'); await p.click('#cmSave'); await p.waitForTimeout(600);
  ok(!!(await p.$('#campModal:not(.hidden)')), '2 날짜만 있고 회전이 없으면 저장 안 됨 (창 그대로)');
  for (const r of ['D1', 'D2', 'F3']) await p.check('[data-cmrp="' + r + '"]');
  if (process.env.SHOT) await p.$eval('#cmRpDate', (e) => e.scrollIntoView({ block: 'center' }));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '_modal.png' }).catch(() => {});
  await p.click('#cmSave'); await p.waitForTimeout(2500);
  const saved = await ev(`JSON.stringify(master_().camps.filter(function (c) { return c.id === '${prep.cid}'; })[0])`);
  ok(saved.rotPlan === '2027-01-01 D1,D2,F3' && saved.rot === 'D1,D2', '3 저장됨: 기본 D1,D2 · 2027-01-01 D1,D2,F3 ' + JSON.stringify([saved.rot, saved.rotPlan]));
  await p.waitForTimeout(800);
  const info = await p.$eval('#campMain', (e) => e.innerText).catch(() => '');
  ok(/2027-01-01부터 D1 · D2 · F3/.test(info), '4 노선관리 캠프 정보에 「2027-01-01부터 D1 · D2 · F3」 ' + (info.match(/기본 회전[^\n]*/) || [''])[0]);
  const badge = await p.$eval('#campMain h3', (e) => e.innerText).catch(() => '');
  ok(/2회전 D1·D2/.test(badge) && /01\/01부터 D1·D2·F3/.test(badge), '5 캠프 제목 옆에 「2회전 D1·D2」 「01/01부터 D1·D2·F3」 ' + JSON.stringify(badge));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '_info.png' }).catch(() => {});
  await openEdit();
  const again = await p.evaluate(() => ({ d: document.querySelector('#cmRpDate').value, r: [...document.querySelectorAll('[data-cmrp]')].filter((x) => x.checked).map((x) => x.dataset.cmrp).join() }));
  ok(again.d === '2027-01-01' && again.r === 'D1,D2,F3', '6 다시 열면 그대로 보임 ' + JSON.stringify(again));
  // 지우기 → 저장하면 예약 없어짐
  await p.click('#cmRpClr'); await p.click('#cmSave'); await p.waitForTimeout(2500);
  const cleared = await ev(`JSON.stringify(master_().camps.filter(function (c) { return c.id === '${prep.cid}'; })[0])`);
  ok(cleared.rotPlan === '', '7 [지우기] 후 저장하면 예약 없어짐 ' + JSON.stringify(cleared.rotPlan));
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click()); await p.waitForTimeout(5000);
  ok(!errs.length, '8 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
