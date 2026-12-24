// [S989-18] 기사별 프레시백 차감 표: ① 고친 채 다른 탭 · 메뉴 · 달로 가면 물어봄 ② 칸을 고치고 바로 [저장]을 눌러도 한 번에 저장 ③ 아이디로 찾은 줄도 「모두 체크」
// 준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js SB_OUT=<사본> node sbtest/_uisrv.js · node sbtest/ts989-18-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(), asks = [], saves = [];
  let yes = false; q.on('dialog', (d) => { asks.push(d.message()); (yes ? d.accept() : d.dismiss()).catch(() => {}); });
  // 시험 자료에는 정산 줄이 없어 표가 비므로 이 표의 답만 가짜로
  const cut = {}, rows = () => ['A', 'B', 'C'].map((k, i) => ({ id: 'D' + k, name: '시험' + k, cids: ['cp' + k.toLowerCase() + '@x'], vendor: '', raw: 100000 * (i + 1), cutTxt: cut['D' + k] || '', memo: '', cut: 0, keep: 0, pay: 100000 * (i + 1), runner: 0, rate: 0 }));
  await q.route(/functions\/v1\/api/, async (r) => {
    const d = r.request().postData() || '', fn = (JSON.parse(d || '{}').fn) || '', out = (o) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ out: o }) });
    if (fn === 'adm_stlFbView') return out({ ok: true, month: '2026-11', closed: false, moved: 0, rows: rows() });
    if (fn === 'adm_stlFbSave') { saves.push(d); JSON.parse(d).args.slice(-1)[0].forEach((x) => { cut[x.id] = x.cut; }); return out({ ok: true }); }
    return r.continue();
  });
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 });
  const nav = (go) => q.evaluate((g) => [...document.querySelectorAll('.nav a[data-view="settle"]')].find((a) => (a.dataset.stGo || '') === g).click(), go);
  const open = async () => { await nav('cfg'); await q.waitForSelector('#stSubWrap [data-stg="drv"]'); await q.waitForTimeout(800); await q.click('#stSubWrap [data-stg="drv"]'); await q.waitForTimeout(300); if (!(await q.locator('[data-fbin]').count())) await q.click('#stSubWrap [data-go="cfg:fbcut"]'); await q.waitForSelector('[data-fbin]', { timeout: 30000 }); };
  await open();
  const inp = q.locator('[data-fbin]').first(), id = await inp.getAttribute('data-fbin'), at = () => q.locator('[data-fbin="' + id + '"]');
  const old = await at().inputValue(), v1 = old === '13%' ? '14%' : '13%', v2 = old === '15%' ? '16%' : '15%';
  await at().fill(v1); await at().press('Tab'); await q.waitForTimeout(100);
  asks.length = 0; await q.click('#stSubWrap [data-go="cfg:regular"]'); await q.waitForTimeout(600);
  t('같은 묶음 다른 탭: 물어보고 「취소」면 그대로', asks.length === 1 && await at().count() && await at().inputValue() === v1, asks);
  asks.length = 0; await q.evaluate(() => document.querySelector('.nav a[data-view="route"]').click()); await q.waitForTimeout(600);
  t('다른 메뉴: 물어보고 「취소」면 그대로', asks.length === 1 && await at().isVisible(), asks);
  // 이미 한 줄 고친 상태에서 다른 줄을 적고 바로 [저장]
  const id2 = await q.locator('[data-fbin]').nth(1).getAttribute('data-fbin'); await q.locator('[data-fbin="' + id2 + '"]').fill(v2);
  await q.click('#fbSave'); await q.waitForTimeout(1500);
  t('적고 바로 [저장] 한 번에', saves.length === 1 && saves[0].includes(id2) && saves[0].includes(id), saves);
  await q.waitForTimeout(1500);
  asks.length = 0; await q.click('#stSubWrap [data-go="cfg:regular"]'); await q.waitForTimeout(600);
  t('저장한 뒤에는 안 물어봄', asks.length === 0 && !(await q.locator('[data-fbin]').count()), asks);
  await q.click('#stSubWrap [data-go="cfg:fbcut"]'); await q.waitForSelector('[data-fbin]');
  t('저장된 값이 보임', await at().inputValue() === v1, await at().inputValue());
  const cid = (await q.locator('.fbt tbody tr small.sub').first().innerText()).split(',')[0].trim();
  await q.fill('#fbQ', cid); await q.waitForTimeout(200); const n = await q.locator('[data-fbck]').count(); await q.click('#fbAll'); await q.waitForTimeout(200);
  t('아이디로 찾은 줄 모두 체크', n > 0 && await q.locator('[data-fbck]:checked').count() === n, n);
  await q.fill('#fbQ', ''); await at().fill(v2); await at().press('Tab'); yes = true; asks.length = 0; await q.click('#stSubWrap [data-go="cfg:regular"]'); await q.waitForTimeout(800);
  t('「확인」이면 버리고 감', asks.length === 1 && !(await q.locator('[data-fbin]').count()), asks);
  asks.length = 0; await q.click('#stSubWrap [data-go="cfg:leave"]'); await q.waitForTimeout(600); t('버린 뒤 다시 안 물어봄', asks.length === 0, asks);
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
