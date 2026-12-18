// (S808) 관리자 마감보고: 마감(20:00) 전인 오늘도 지금까지 안 낸 기사를 미제출로 표시 · 앞날(예정)은 미제출로 세지 않음
//  사용: SB_OUT=<SB_URL 로 만든 폴더> node sbtest/_uisrv.js 를 켠 뒤 node sbtest/ts808-admin-browser.js
//  (한국 시각 20:00~21:00 사이에는 오늘이 이미 마감이라 1~3 이 다르게 나옴 → 그 시간엔 건너뜀)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = (p, src) => p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src);
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  const setup = await ev(p, `var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; }; var out = {};
    try { if (!adminByLogin_('boss')) appendObj_(SH.ADMINS, { id: 'A9', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() });
      adm_appCfgSet('x', { menu: { eod: true } });
      var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; }).slice(0, 2), t = todayText_(), y = addDaysText_(t, -1), tm = addDaysText_(t, 1), cells = [];
      [y, t, tm].forEach(function (d) { cells.push({ row: D[0].id, date: d, value: '200AB', old: '' }); cells.push({ row: D[1].id, date: d, value: '201AB', old: '' }); });
      adm_schSave('x', cells);
      [y, t].forEach(function (d, i) { appendObj_(SH.EOD, { id: 'ES' + i, date: d, driverId: D[0].id, name: D[0].name, login: D[0].loginId, campId: '', camp: '', routes: '200AB', qty: '200', memo: '', routeDiff: '', at: d + ' 07:10:00', upAt: '', edits: '0' }); });
      var e = eodNow_();
      out = { a: D[0].name, b: D[1].name, t: t, y: y, tm: tm, now: e.date, closed: eodClosed_(t) }; } catch (e) { out.err = String(e.stack || e).slice(0, 300); } finally { requireAdmin_ = oa; } JSON.stringify(out);`);
  console.log('setup:', String(setup).slice(0, 300)); let S = JSON.parse(setup); if (typeof S === 'string') S = JSON.parse(S); if (S.err) console.log('setup', S.err);
  await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => document.querySelector('.nav a[data-view="eod"]').click()); await p.waitForTimeout(2500);
  const pick = async (d) => { await p.evaluate((d) => { const i = document.querySelector('#eoDate'); i.value = d; i.dispatchEvent(new Event('change')); }, d); await p.waitForTimeout(2500); };
  const sum = () => p.$eval('#eoSum', (x) => x.innerText.replace(/\s+/g, ' '));
  if (!S.closed && S.now === S.t) {
    // 하루 보기: 오늘 (마감 전) — A 제출 · B 아직
    await pick(S.t);
    let s = await sum();
    ok(/지금까지 미제출\s*1명/.test(s) && /제출\s*1명/.test(s), '1 오늘(마감 전): 「지금까지 미제출 1명」 (' + s + ')');
    const rows = await p.$$eval('#eoRows tr', (L) => L.map((x) => ({ t: x.innerText.replace(/\s+/g, ' '), miss: x.classList.contains('miss'), wait: x.classList.contains('wait') })));
    const rb = rows.find((x) => x.t.includes(S.b));
    ok(rb && /미제출/.test(rb.t) && /\(마감 전\)/.test(rb.t) && rb.wait && !rb.miss, '2 B 줄: 미제출 (마감 전) · 주황 줄 (마감 지난 빨강과 구분) ' + JSON.stringify(rb));
    await p.click('#eoSum button[data-eoc="miss"]'); await p.waitForTimeout(300);
    const names = await p.$$eval('#eoRows tr td:nth-child(2) b', (L) => L.map((x) => x.textContent).join(','));
    ok(names === S.b, '3 「미제출」 칸 → 아직 안 낸 기사만 ' + names);
    await p.click('#eoSum button[data-eoc="miss"]'); await p.waitForTimeout(300);
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/S808_오늘.png' });
  } else console.log('SKIP 1~3 (지금은 오늘이 이미 마감 · 20:00~21:00)');
  // 어제 (마감 지남): 미제출 그대로
  await pick(S.y);
  let s = await sum();
  const ry = await p.$$eval('#eoRows tr.miss', (L) => L.length);
  ok(/미제출\s*1명/.test(s) && !/지금까지/.test(s) && ry === 1, '4 어제(마감 지남): 「미제출 1명」 (' + s + ')');
  // 내일 (앞날): 미제출 아님
  await pick(S.tm);
  s = await sum();
  ok(/미제출\s*0명/.test(s) && !/지금까지/.test(s), '5 내일(앞날): 미제출 0명 (' + s + ')');
  const fut = await p.$$eval('#eoRows tr td.num', (L) => L.map((x) => x.innerText.trim()));
  ok(fut.length === 2 && fut.every((x) => x === '예정'), '6 내일 줄은 「예정」 ' + JSON.stringify(fut));
  // 2주 보기 (오늘까지): B = 어제 미제출 + 오늘 마감 전
  await pick(S.t);
  await p.click('#eoMode button[data-m="2w"]'); await p.waitForTimeout(3000);
  const g = await p.$$eval('#eoRows tr.eo-grp', (L) => L.map((x) => ({ t: x.innerText.replace(/\s+/g, ' '), miss: x.classList.contains('miss'), wait: x.classList.contains('wait') })));
  const gb = g.find((x) => x.t.includes(S.b)), ga = g.find((x) => x.t.includes(S.a));
  if (!S.closed && S.now === S.t) {
    ok(gb && /2일 · 0 · 2/.test(gb.t) && /마감 전 1 포함/.test(gb.t) && gb.miss, '7 2주 B: 근무 2 · 제출 0 · 미제출 2 (마감 전 1 포함) ' + JSON.stringify(gb));
    s = await sum();
    ok(/미제출\s*1명\s*\(2건 · 마감 전 1\)/.test(s), '8 2주 칸: 미제출 1명 (2건 · 마감 전 1) (' + s + ')');
  }
  ok(ga && /2일 · 2 · 0/.test(ga.t) && !ga.miss, '9 2주 A: 다 냄 → 미제출 0 ' + JSON.stringify(ga));
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/S808_2주.png' });
  // 한 달 보기: 내일(앞날)은 예정 · 미제출로 세지 않음
  await p.click('#eoMode button[data-m="month"]'); await p.waitForTimeout(3000);
  const m = await p.$$eval('#eoRows tr.eo-grp', (L) => L.map((x) => x.innerText.replace(/\s+/g, ' ')));
  const ma = m.find((x) => x.includes(S.a));
  if (S.tm.slice(0, 7) === S.t.slice(0, 7)) ok(ma && /예정 1/.test(ma) && /· 2 · 0/.test(ma), '10 한 달 A: 내일은 (예정 1) · 미제출 0 ' + ma);
  ok(!errs.length, '11 화면 오류 없음 ' + errs.join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
