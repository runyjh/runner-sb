// (S792) 품앗이 시점별 단가: 기사앱 단가 안내(품앗이 맨 위 · 일감 주기 위) · 일감 주기 띠에 단계 이름 · 올리면 단계 저장 · 설정 › 품앗이 「💰 시점별 단가」 표 저장
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행 (ts792-setup.txt 를 /__eval 로 한 번) · SHOTS=폴더 면 화면 저장
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const won = (n) => Number(n).toLocaleString('ko-KR');
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts792-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  console.log('  d1', S.d1, JSON.stringify(S.g1), '· d4', S.d4, JSON.stringify(S.g4));
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e2 = [], dlg = []; q.on('pageerror', (e) => e2.push(e.message)); q.on('dialog', (d) => { dlg.push(d.message()); d.dismiss(); });
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await q.evaluate(() => document.getElementById('mPm').click());
  await q.waitForFunction(() => { const e = document.querySelector('#v-pumasi [data-pmtier]'); return e && !e.classList.contains('hidden'); }, null, { timeout: 15000 }).catch(() => {});
  const t0 = await q.evaluate(() => { const e = document.querySelector('#v-pumasi [data-pmtier]'); return e ? { hid: e.classList.contains('hidden'), t: e.innerText.replace(/\s+/g, ' ') } : null; });
  ok(t0 && !t0.hid && /품앗이 단가/.test(t0.t) && /다음 주 1,100원/.test(t0.t) && /이번 주 1,200원/.test(t0.t) && /2일 전 1,300원/.test(t0.t) && /당일 1,500원/.test(t0.t) && /미수행\(물량조율, 프레시백 회수율\) 완벽히 수행하지 못할 시 품앗이 단가 일부 차감됩니다/.test(t0.t), '1 품앗이 맨 위 단가 안내 4단계 + 미수행 안내 (' + (t0 && t0.t) + ')');
  if (shots) await q.screenshot({ path: shots + '/S792_1_품앗이_단가안내.png' });
  // (S792-7) 미수행 안내 = 빨간 굵은 상자 (단가표 · 지원 확인창)
  const rd = await q.evaluate(() => { const n = document.querySelector('#v-pumasi [data-pmtier] .nn'), c = n && getComputedStyle(n); return c ? c.color + ' ' + c.fontWeight : ''; });
  const ask = await q.evaluate(() => { const D = document.getElementById('pmDet'); if (!D) return null; const x = document.createElement('button'); x.dataset.act = 'apply'; D.appendChild(x); x.click(); x.remove(); const w = document.getElementById('pmAskW'), c = getComputedStyle(w); return { vis: !w.classList.contains('hidden'), t: w.textContent, b: document.getElementById('pmAskB').textContent, c: c.color + ' ' + c.fontWeight }; });
  if (shots && ask) await q.screenshot({ path: shots + '/S792_7_지원확인창_미수행_빨강.png' });
  if (ask) await q.evaluate(() => document.getElementById('pmAskNo').click());
  ok(/rgb\(220, 38, 38\) 800/.test(rd) && ask && ask.vis && /^⚠\uFE0E? 미수행\(물량조율/.test(ask.t) && !/미수행/.test(ask.b) && /rgb\(220, 38, 38\) 800/.test(ask.c), '1b 미수행 안내 빨간 굵은 상자 (단가표 ' + rd + ' · 확인창 ' + JSON.stringify(ask) + ')');
  await q.evaluate(() => document.getElementById('pmNew').click()); await q.waitForFunction(() => document.querySelectorAll('#pfDaySel option').length > 1, null, { timeout: 15000 });
  const pick = async (d) => { await q.selectOption('#pfDaySel', d); await q.waitForTimeout(400); };
  await pick(S.d1);
  const band = (await q.textContent('#pfUrg')).replace(/\s+/g, ' '), now1 = await q.evaluate(() => { const n = document.querySelector('#pfForm [data-pmtier] .now span'); return n ? n.textContent : ''; });
  const st1 = S.g1 ? S.g1.st : '다음 주';
  ok(S.g1 ? (new RegExp(st1 + ' 일감').test(band) && band.indexOf('건당 ' + won(1100 + S.g1.add)) >= 0) : await q.evaluate(() => document.getElementById('pfUrg').classList.contains('hidden')), '2 내일 일감 띠 = 서버 판정 「' + st1 + '」 (' + band + ')');
  ok(now1 === st1, '3 위 안내표에서 지금 단계 표시 (' + now1 + ')');
  if (shots) { await q.screenshot({ path: shots + '/S792_2_일감주기.png' }); }
  await pick(S.d4); const now4 = await q.evaluate(() => { const n = document.querySelector('#pfForm [data-pmtier] .now span'); return n ? n.textContent : ''; });
  ok(now4 === (S.g4 ? S.g4.st : '다음 주'), '4 4일 뒤 날짜 단계 (' + now4 + ')');
  await pick(S.d1);
  await q.click('#pfBtn');
  if (S.g1) { await q.waitForSelector('#pmUrgDlg', { timeout: 15000 }); const d1 = (await q.textContent('#pmUrgDlg')).replace(/\s+/g, ' '); ok(d1.indexOf(st1 + ' 일감') >= 0 && d1.indexOf('건당 ' + won(1100 + S.g1.add)) >= 0, '5 확인창 (' + d1 + ')'); if (shots) await q.screenshot({ path: shots + '/S792_3_확인창.png' }); await q.click('#pmUrgDlg .ok'); }
  await q.waitForTimeout(2500);
  const js = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function (j) { return j.posterId === '" + S.u.id + "'; }).map(function (j) { return { urg: j.urg, urgSt: j.urgSt, price: j.price, date: j.date }; }))");
  ok(js.length === 1 && String(js[0].urgSt || '') === (S.g1 ? st1 : '') && +(js[0].urg || 0) === (S.g1 ? S.g1.add : 0), '6 올라간 일감에 단계 저장 ' + JSON.stringify(js));
  // 기사 단가 올리기 막기 → 단가 칸 잠금
  await evq("appSetPut_('pmPriceUp', 'OFF', ''); _props = null; 1");
  const q2 = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); q2.on('pageerror', (e) => e2.push(e.message)); q2.on('dialog', (d) => { dlg.push(d.message()); d.dismiss(); });
  await q2.goto('http://127.0.0.1:8765/runner-sb/'); await q2.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q2.fill('#lgId', S.u.loginId); await q2.fill('#lgPw', 'Test12345'); await q2.click('#lgBtn');
  await q2.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q2.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await q2.evaluate(() => document.getElementById('pmNew').click()); await q2.waitForFunction(() => document.querySelectorAll('#pfDaySel option').length > 1, null, { timeout: 15000 }); await q2.waitForTimeout(800);
  const lk = await q2.evaluate(() => ({ ro: document.getElementById('pfPrice').readOnly, v: document.getElementById('pfPrice').value, h: document.getElementById('pfPriceHint').textContent }));
  ok(lk.ro && lk.v === '1100' && /기본 단가로 정해져/.test(lk.h), '7 단가 올리기 막으면 칸 잠금 1,100 ' + JSON.stringify(lk));
  await evq("appSetPut_('pmPriceUp', 'ON', ''); _props = null; 1");
  ok(!dlg.length, '8 브라우저 기본 확인창 없음 ' + dlg.join(' | '));
  ok(!e2.length, '9 기사앱 오류 없음 ' + e2.slice(0, 2).join(' | '));
  // 관리자 설정 › 품앗이
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage(); const e3 = []; p.on('pageerror', (e) => e3.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="uiset"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); }); await p.waitForTimeout(2500);
  await p.click('#cfgTabs [data-cfgt="pm"]'); await p.waitForTimeout(2500);
  const v = await p.evaluate(() => { const g = (k) => (document.querySelector('#cfgPm [data-cpm="' + k + '"]') || {}).value; return { price: g('price'), wk: g('wkP'), d2: g('d2P'), d2n: g('tier2Days'), day: g('dayP'), add: [...document.querySelectorAll('#cfgPm [data-cpa]')].map((x) => x.textContent).join(','), days: document.querySelectorAll('#cfgPm .cpt-days span').length }; });
  ok(v.price === '1100' && v.wk === '1200' && v.d2 === '1300' && v.d2n === '2' && v.day === '1500' && v.add === '—,+100,+200,+400' && v.days === 8, '10 설정 표: 1,100 · 1,200 · 1,300 · 1,500 · 기본보다 +100/+200/+400 · 날짜 미리 보기 8칸 ' + JSON.stringify(v));
  if (shots) { await p.evaluate(() => document.querySelector('#cfgPm .cfg-box').scrollIntoView()); await p.screenshot({ path: shots + '/S792_4_설정.png' }); }
  await p.fill('#cfgPm [data-cpm="wkP"]', '1250'); await p.fill('#cfgPm [data-cpm="d2P"]', ''); await p.evaluate(() => document.querySelector('#cfgPm [data-cpmsw="pup"]').click());
  await p.click('#cpmSave'); await p.waitForTimeout(2500);
  const sv = await evq("JSON.stringify({ c: pmCfg_(), t: pmTierTable_() })");
  ok(sv.c.tierWk === 50 + 100 && sv.c.tier2 === 0 && sv.c.urgAdd === 400 && sv.c.urgOn && sv.c.priceUp === false && sv.t.rows.map((x) => x.n).join(',') === '다음 주,이번 주,당일', '11 저장: 이번 주 +150 · 2일 전 끔 · 당일 +400 그대로 · 기사 올리기 막음 ' + JSON.stringify({ wk: sv.c.tierWk, t2: sv.c.tier2, up: sv.c.priceUp }));
  await p.fill('#cfgPm [data-cpm="wkP"]', '1000'); await p.click('#cpmSave'); await p.waitForTimeout(800);
  ok((await evq("JSON.stringify(pmCfg_().tierWk)")) === 150, '12 기본 단가보다 낮으면 저장 안 함');
  ok(!e3.length, '13 관리자 오류 없음 ' + e3.slice(0, 2).join(' | '));
  await evq("appSetPut_('pmTierWk', '100', ''); appSetPut_('pmTier2', '200', ''); appSetPut_('pmPriceUp', 'ON', ''); _props = null; 1");
  await b.close();
})();
