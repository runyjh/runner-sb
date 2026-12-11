// (S663) 기사앱 업무 마감 보고: 홈 배너(날짜 · 미제출) → 입력 → 제출 → 배너 「제출함」 · 아이디 주인 확인 카드
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 로 만든 사본을 _uisrv.js 로 띄움 (서버를 새로 띄운 뒤 한 번만)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts663-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch();
  const shots = process.env.SHOTS || '';
  const login = async (tok, u) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 });
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.dismiss());
    await p.goto('http://127.0.0.1:8765/runner-sb/');
    await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
    await p.fill('#lgId', u.loginId); await p.fill('#lgPw', 'Test12345'); await p.click('#lgBtn');
    await p.waitForSelector('#mSched', { state: 'visible', timeout: 30000 });
    await p.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop{display:none!important}' });
    return p;
  };
  const p = await login(S.tok, S.u);
  await p.waitForSelector('#eodBan:not(.hidden)', { timeout: 15000 });
  const ban = await p.textContent('#eodBan');
  ok(/12\/11\(금\)/.test(ban) && /업무 마감 보고/.test(ban) && /미제출/.test(ban) && /오늘 20:00까지/.test(ban), '1 홈 배너: 날짜 · 미제출 · 오늘 20:00까지 「' + ban + '」');
  if (shots) await p.screenshot({ path: shots + '/1_home.png' });
  await p.click('#eodBan'); await p.waitForSelector('#eoQty', { timeout: 10000 });
  ok(/12\/11\(금\) 업무 마감 보고/.test(await p.textContent('#eoTitle')) && /200AB/.test(await p.textContent('.eo-hrt')), '2 입력 화면: 제목 날짜 · 내 노선');
  await p.fill('#eoQty', '230');
  await p.click('#eoAddCo');
  const opts = await p.$$eval('#eoItems [data-f="login"] option', (L) => L.map((o) => o.value));
  ok(opts.includes(S.ids[1]) && !opts.includes(S.ids[0]) && opts.includes('__m'), '3 아이디 목록: 다른 근무자 · 내 아이디 없음 · 직접 입력 ' + JSON.stringify(opts));
  await p.selectOption('#eoItems [data-f="login"]', S.ids[1]);
  const ro = await p.$$eval('#eoItems [data-f="route"] option', (L) => L.map((o) => o.value).filter(Boolean));
  ok(JSON.stringify(ro) === JSON.stringify(['201A', '201B', '__m']), '3-2 고른 기사의 그날 스케줄 노선만 + 직접 입력 ' + JSON.stringify(ro));
  await p.selectOption('#eoItems [data-f="route"]', '201A');
  await p.fill('#eoItems [data-f="qty"]', '15');
  await p.click('#eoAddAdj');
  const adj = await p.$$eval('#eoItems .eo-it', (L) => L.length);
  ok(adj === 2 && await p.$eval('#eoQty', (x) => x.value) === '230' && await p.$eval('#eoItems [data-f="qty"]', (x) => x.value) === '15', '4 줄을 더해도 적은 값 그대로');
  const adjOpts = await p.$$eval('#eoItems .eo-it:nth-child(2) select option', (L) => L.map((o) => o.value).filter(Boolean));
  ok(JSON.stringify(adjOpts) === JSON.stringify(['200A', '200B']), '5 물량조율은 내 노선 코드만 ' + JSON.stringify(adjOpts));
  await p.selectOption('#eoItems .eo-it:nth-child(2) select', '200B');
  await p.click('#eoAddCo');
  await p.selectOption('#eoItems .eo-it:nth-child(3) [data-f="login"]', '__m');
  await p.waitForSelector('#eoItems .eo-it:nth-child(3) .eo-man');
  await p.fill('#eoItems .eo-it:nth-child(3) .eo-man', 'temp55');
  await p.selectOption('#eoItems .eo-it:nth-child(3) [data-f="route"]', '__m');
  await p.waitForSelector('#eoItems .eo-it:nth-child(3) [data-f="mroute"]');
  await p.fill('#eoItems .eo-it:nth-child(3) [data-f="mroute"]', '202a');
  await p.fill('#eoItems .eo-it:nth-child(3) [data-f="qty"]', '4');
  await p.fill('#eoMemo', '비 와서 늦음');
  if (shots) await p.screenshot({ path: shots + '/2_form.png', fullPage: true });
  await p.click('#eoSave'); await p.waitForTimeout(2500);
  const R = await evq("JSON.stringify({ r: readAll_(SH.EOD).map(function (x) { return [x.qty, x.memo]; }), i: readAll_(SH.EODI).map(function (x) { return [x.kind, x.login, x.route, x.qty, x.manual]; }) })");
  ok(JSON.stringify(R.r) === JSON.stringify([['230', '비 와서 늦음']]) && R.i.length === 3 && R.i.some((x) => x[1] === 'temp55' && x[4] === 'Y') && R.i.some((x) => x[0] === '물량조율' && x[2] === '200B' && x[3] === ''), '6 제출 → 서버에 저장 ' + JSON.stringify(R));
  ok(/수정 저장/.test(await p.$eval('#eoSave', (x) => x.textContent)), '7 다시 그려지고 「수정 저장」');
  await p.click('#eoBack'); await p.waitForTimeout(2000);
  const ban2 = await p.textContent('#eodBan');
  ok(/제출함 ✓ 230건/.test(ban2) && await p.$eval('#eodBan', (x) => x.classList.contains('done')), '8 홈 배너 「제출함 ✓ 230건」 ' + ban2);
  if (shots) await p.screenshot({ path: shots + '/3_home_done.png' });
  // 아이디 주인 (기사1)
  const q = await login(S.tok1, { id: '', name: '기사1', loginId: S.ids[1] });
  await q.waitForSelector('#eodBan:not(.hidden)', { timeout: 15000 });
  ok(/확인 요청 1건/.test(await q.textContent('#eodBan')), '9 주인 홈 배너에 확인 요청 1건');
  await q.click('#eodBan'); await q.waitForSelector('[data-eoack]', { timeout: 10000 });
  ok(/기사0님이 내 아이디로 201A 15건/.test(await q.textContent('.eo-ask2')), '10 확인 카드 문구');
  if (shots) await q.screenshot({ path: shots + '/4_owner.png', fullPage: true });
  await q.click('[data-eoack][data-a="맞아요"]'); await q.waitForTimeout(2000);
  const ak = await evq("JSON.stringify(readAll_(SH.EODI).filter(function (x) { return x.route === '201A'; }).map(function (x) { return x.ack; }))");
  ok(JSON.stringify(ak) === '["맞아요"]', '11 「맞아요」 저장');
  // 메뉴 끄면 배너 사라짐
  await evq("var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; }; try { adm_appCfgSet('x', { menu: { eod: false } }); } finally { requireAdmin_ = oa; } 1");
  await p.reload(); await p.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await p.waitForTimeout(5000);
  ok(await p.$eval('#eodBan', (x) => x.classList.contains('hidden')), '12 메뉴를 끄면 홈 배너 없음');
  ok(!p.errs.length && !q.errs.length, '13 화면 오류 없음 ' + p.errs.concat(q.errs).join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
