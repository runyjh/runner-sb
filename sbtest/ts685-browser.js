// S685 팝업 통일 (PC): 모든 창 오른쪽 위 ✕ = 그 창의 닫기·취소 · 처음부터 있던 사용법 문장 숨김 · 휴대폰은 그대로
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
async function open(b, opt) {
  const p = await (await b.newContext(opt)).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4500); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  return { p, errs };
}
(async () => {
  const b = await chromium.launch();
  const { p, errs } = await open(b, { viewport: { width: 1440, height: 900 } });
  const n = await p.evaluate(() => [document.querySelectorAll('.modal[id]').length, document.querySelectorAll('.modal[id] > .m-box > .m-x').length]);
  ok(n[1] >= n[0] - 3 && n[1] > 30, '1 거의 모든 창에 ✕ (정산서 · 찾기 창 빼고) ' + JSON.stringify(n));
  for (const id of ['acCatModal', 'campModal', 'cpsModal', 'tpModal', 'rzModal', 'pwModal']) {
    await p.evaluate((id) => document.getElementById(id).classList.remove('hidden'), id); await p.waitForTimeout(150);
    const vis = await p.$eval('#' + id + ' .m-x', (x) => { const r = x.getBoundingClientRect(), bx = x.parentElement.getBoundingClientRect(); return getComputedStyle(x).display !== 'none' && r.right <= bx.right && r.top >= bx.top; });
    await p.click('#' + id + ' .m-x'); await p.waitForTimeout(250);
    ok(vis && await p.$eval('#' + id, (m) => m.classList.contains('hidden')), '2 ' + id + ': ✕ 누르면 닫힘');
  }
  const h = await p.evaluate(() => [...document.querySelectorAll('.rn-help, #tpNote')].map((e) => getComputedStyle(e).display));
  ok(h.length >= 8 && h.every((d) => d === 'none'), '3 사용법 문장 숨김 ' + h.length + '개');
  const keep = await p.evaluate(() => ['#pwModal .m-box > p', '#apModal .m-box > p'].map((q) => { const e = document.querySelector(q); return e && !e.classList.contains('rn-help'); }));
  ok(keep.every(Boolean), '4 결과를 알려 주는 주의 문장(비밀번호)은 그대로');
  // 입력 창 (askModal): ✕ = [취소] 와 같은 처리
  const r = await p.evaluate(async () => { window.__c = 0; document.getElementById('askCancel').onclick = () => { window.__c++; document.getElementById('askModal').classList.add('hidden'); }; document.getElementById('askModal').classList.remove('hidden'); await new Promise((r) => setTimeout(r, 100)); document.querySelector('#askModal .m-x').click(); return window.__c; });
  ok(r === 1, '5 입력 창 ✕ = 취소 단추 처리 ' + r);
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' | '));
  const m = await open(b, devices['iPhone 13']);
  await m.p.evaluate(() => document.getElementById('campModal').classList.remove('hidden'));
  const mx = await m.p.evaluate(() => [getComputedStyle(document.querySelector('#campModal .m-x')).display, getComputedStyle(document.querySelector('#campModal .rn-help')).display]);
  ok(mx[0] === 'none' && mx[1] !== 'none', '7 휴대폰: ✕ 없음 · 문장 그대로 (예전과 같음) ' + JSON.stringify(mx));
  ok(!m.errs.length, '8 휴대폰 오류 없음 ' + m.errs.join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
