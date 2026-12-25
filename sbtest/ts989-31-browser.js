// [S989-31] 5차 검토: 프레시백 차감을 저장하는 사이 치던 칸 · 급여를 저장하는 사이 더 친 금액 · 다른 달로 옮김
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-31-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(); let yes = false, slow = ''; const asks = [];
  q.on('dialog', (d) => { asks.push(d.message()); (yes ? d.accept() : d.dismiss()).catch(() => {}); });
  // 시험 자료에는 정산 · 급여 줄이 없어 이 표들의 답만 가짜로
  const cut = {}, rows = () => ['A', 'B', 'C'].map((k, i) => ({ id: 'D' + k, name: '시험' + k, cids: ['cp' + k.toLowerCase() + '@x'], vendor: '', raw: 100000 * (i + 1), cutTxt: cut['D' + k] || '', memo: '', cut: 0, keep: 0, pay: 100000 * (i + 1), runner: 0, rate: 0 })), pay = { name: '시험직원', status: '작성', kind: '근로소득', base: 3000000, free: 0, pension: 0, health: 0, care: 0, employ: 0, incTax: 0, locTax: 0, other: 0, ded: 0, net: 3000000, warn: [] };
  await q.route(/functions\/v1\/api/, async (r) => {
    const d = r.request().postData() || '{}', fn = JSON.parse(d).fn || '', out = (o) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ out: o }) }).catch(() => {});
    if (slow && fn === slow) await new Promise((k) => setTimeout(k, 1200));
    if (fn === 'adm_stlFbView') return out({ ok: true, month: '2026-11', closed: false, moved: 0, rows: rows() });
    if (fn === 'adm_stlFbSave') { JSON.parse(d).args.slice(-1)[0].forEach((x) => { cut[x.id] = x.cut; }); return out({ ok: true }); }
    if (fn === 'adm_paySave') { Object.assign(pay, JSON.parse(d).args.find((x) => Array.isArray(x))[0]); return out({ ok: true }); }
    if (fn === 'adm_payList') return out({ ok: true, saved: true, stamp: '1', rows: [pay], files: [] });
    return r.continue().catch(() => {});
  });
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 });
  await q.evaluate(() => [...document.querySelectorAll('.nav a[data-view="settle"]')].find((a) => (a.dataset.stGo || '') === 'cfg').click()); await q.waitForSelector('#stSubWrap [data-stg="drv"]'); await q.waitForTimeout(800); await q.click('#stSubWrap [data-stg="drv"]'); await q.waitForTimeout(300);
  if (!(await q.locator('[data-fbin]').count())) await q.click('#stSubWrap [data-go="cfg:fbcut"]'); await q.waitForSelector('[data-fbin]', { timeout: 30000 });
  const F = (n) => q.locator('[data-fbin="D' + n + '"]');
  await F('A').fill('30000'); await F('A').press('Enter'); await q.waitForTimeout(200); slow = 'adm_stlFbSave'; await q.click('#fbSave'); await q.waitForTimeout(150); await F('B').click(); await q.keyboard.type('13000'); await q.waitForTimeout(2200); slow = '';
  t('차감을 저장하는 사이 치던 칸이 남음', await F('A').inputValue() === '30000' && await F('B').inputValue() === '13000' && await q.isEnabled('#fbSave'), [await F('A').inputValue(), await F('B').inputValue()]);
  const P = '[data-prk="base"]', H = '[data-prk="free"]', val = async (s) => (await q.inputValue(s)).replace(/,/g, '');
  yes = true; await q.evaluate(() => document.querySelector('.nav a[data-view="payroll"]').click()); await q.waitForSelector(P); asks.length = 0;
  await q.fill(P, '3350000'); slow = 'adm_paySave'; await q.click('#prSave'); await q.waitForTimeout(200); await q.fill(H, '50000'); await q.waitForTimeout(2200);
  t('급여를 저장하는 사이 더 친 금액이 남음', await val(P) === '3350000' && await val(H) === '50000', [await val(P), await val(H)]);
  await q.click('#prSave'); await q.waitForTimeout(200); await q.evaluate(() => { const e = document.querySelector('#prMonth'); e.value = '2025-01'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await q.waitForTimeout(500); await q.fill(P, '777'); await q.waitForTimeout(1800); slow = '';
  t('저장하는 사이 다른 달로 가서 친 금액이 남음', await q.inputValue('#prMonth') === '2025-01' && await val(P) === '777', [await q.inputValue('#prMonth'), await val(P)]);
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
