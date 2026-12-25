// [S989-27] 4차 검토: 프레시백 차감 Enter · 저장 중 탭 이동 · 급여 받는 중 달 바꾸기 · 계산서 금액 칸 옮겨 가기 · 오타 · 두 금액 붙여 넣기
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-27-browser.js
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
    if (fn === 'adm_payList') return out({ ok: true, saved: true, stamp: '1', rows: [pay], files: [] });
    return r.continue().catch(() => {});
  });
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 });
  await q.evaluate(() => [...document.querySelectorAll('.nav a[data-view="settle"]')].find((a) => (a.dataset.stGo || '') === 'cfg').click()); await q.waitForSelector('#stSubWrap [data-stg="drv"]'); await q.waitForTimeout(800); await q.click('#stSubWrap [data-stg="drv"]'); await q.waitForTimeout(300);
  if (!(await q.locator('[data-fbin]').count())) await q.click('#stSubWrap [data-go="cfg:fbcut"]'); await q.waitForSelector('[data-fbin]', { timeout: 30000 });
  const id = await q.locator('[data-fbin]').first().getAttribute('data-fbin'), at = q.locator('[data-fbin="' + id + '"]'), old = await at.inputValue(), v = old === '17%' ? '18%' : '17%';
  await at.fill(v); await at.press('Enter'); await q.waitForTimeout(200); t('차감 칸에서 Enter: 표를 다시 계산하고 칸을 잡고 있음', await at.evaluate((e) => e.defaultValue === e.value && document.activeElement === e), await at.evaluate((e) => [e.defaultValue, e.value]));
  slow = 'adm_stlFbSave'; asks.length = 0; await q.click('#fbSave'); await q.waitForTimeout(150); await q.click('#stSubWrap [data-go="cfg:regular"]'); await q.waitForTimeout(1900); await q.click('#stSubWrap [data-go="cfg:leave"]'); await q.waitForTimeout(500);
  t('저장하는 사이 다른 탭으로 가도 「저장 안 한 변경」이라고 안 물어봄', !asks.length, asks); slow = '';
  const P = '[data-prk="base"]', go = async (x, w) => { await q.evaluate((y) => document.querySelector('.nav a[data-view="' + y + '"]').click(), x); await q.waitForTimeout(w || 900); };
  await go('payroll'); await q.waitForSelector(P); const m = await q.inputValue('#prMonth'); await q.fill(P, '3350000'); await go('route'); slow = 'adm_payList'; await go('payroll', 200); asks.length = 0;
  await q.evaluate(() => { const e = document.querySelector('#prMonth'); e.value = '2025-01'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await q.waitForTimeout(1600); slow = '';
  t('급여를 받는 중에 달을 바꾸면 물어보고 「취소」면 금액 그대로', asks.length === 1 && await q.inputValue('#prMonth') === m && (await q.inputValue(P)).replace(/,/g, '') === '3350000', [asks, await q.inputValue('#prMonth')]);
  await q.evaluate(() => document.querySelector('#tiNew').click()); await q.waitForSelector('#tiEd [data-it="0.price"]', { state: 'attached' }); await q.evaluate(() => { for (let e = document.querySelector('#tiEd'); e; e = e.parentElement) e.classList.remove('hidden'); });
  const F = (k) => q.locator('#tiEd [data-it="' + k + '"]'), num = async (k) => (await F(k).inputValue()).replace(/,/g, '');
  await F('0.price').fill('100000'); await q.waitForTimeout(500); await F('0.price').fill('200000'); await F('0.total').focus(); await q.waitForTimeout(600); t('단가를 고치고 바로 합계 칸으로: 합계가 새 단가대로', await num('0.total') === '200000' || await num('0.total') === '220000', await num('0.total'));
  await F('1.total').fill('110000'); await F('1.price').focus(); await q.waitForTimeout(600); t('합계를 넣고 바로 단가 칸으로: 단가가 채워짐', await num('1.price') === '110000', await num('1.price'));
  await F('1.total').focus(); await q.keyboard.press('End'); await q.keyboard.type('a'); await q.waitForTimeout(600); t('금액 뒤에 오타: 금액 그대로', await num('1.total') === '110000', await num('1.total'));
  await F('1.total').fill('30,000원 40,000원'); await q.waitForTimeout(600); t('금액 두 개를 붙여 넣으면 받지 않음', await num('1.total') === '110000', await num('1.total'));
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
