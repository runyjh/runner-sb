// (S719) 기사앱 품앗이 당일 할증 안내: 일감 주기 화면 주황 띠(단가 바꾸면 금액도) · [맡기기] → 확인창 → 확인하면 할증 붙어 올라감 · 취소하면 안 올라감 · 할증 밖 날짜는 띠 없음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행 (ts719-setup.txt 를 /__eval 로 한 번)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts719-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e2 = [], dlg = []; q.on('pageerror', (e) => e2.push(e.message)); q.on('dialog', (d) => { dlg.push(d.message()); d.dismiss(); });
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  // 품앗이 › 일감 주기 (내부용: 내 근무일 고르기)
  await q.evaluate(() => document.getElementById('pmNew').click()); await q.waitForFunction(() => document.querySelectorAll('#pfDaySel option').length > 1, null, { timeout: 15000 });
  const pick = async (d) => { await q.selectOption('#pfDaySel', d); await q.waitForTimeout(400); };
  await pick(S.d4);
  ok(await q.evaluate(() => document.getElementById('pfUrg').classList.contains('hidden')), '1 할증 구간 밖(4일 뒤) 날짜는 띠 없음');
  await pick(S.d1);
  const t1 = (await q.textContent('#pfUrg')).replace(/\s+/g, ' ');
  ok(await q.evaluate(() => !document.getElementById('pfUrg').classList.contains('hidden')) && /⚡ 내일 일감/.test(t1) && /할증 \+400원 → 건당 1,500원/.test(t1) && /맡긴 분 부담/.test(t1), '2 내일 일감: 주황 띠 「할증 +400원 → 건당 1,500원」 (' + t1 + ')');
  if (shots) { await q.evaluate(() => document.getElementById('pfUrg').scrollIntoView({ block: 'center' })); await q.screenshot({ path: shots + '/S719_1_일감주기_띠.png' }); }
  await q.fill('#pfPrice', '1300'); const t2 = (await q.textContent('#pfUrg')).replace(/\s+/g, ' ');
  ok(/건당 1,700원/.test(t2), '3 단가 1,300원으로 바꾸면 띠도 1,700원 (' + t2 + ')');
  if (shots) await q.screenshot({ path: shots + '/S719_3_단가1300.png' });
  await q.fill('#pfPrice', '1100');
  await q.click('#pfBtn'); await q.waitForSelector('#pmUrgDlg', { timeout: 15000 });
  const d1 = (await q.textContent('#pmUrgDlg')).replace(/\s+/g, ' ');
  ok(/⚡ 내일 일감입니다/.test(d1) && /배차가 어려울 수 있어요/.test(d1) && /1,100원 \+ 400원 =/.test(d1) && /건당 1,500원/.test(d1) && /1,500원으로 맡기기/.test(d1), '4 [맡기기] → 확인창 (' + d1 + ')');
  if (shots) await q.screenshot({ path: shots + '/S719_2_확인창.png' });
  const fc = await q.evaluate(() => ({ no: document.activeElement && document.activeElement.classList.contains('no'), bg: getComputedStyle(document.querySelector('#pmUrgDlg .ok')).backgroundColor, lb: document.getElementById('pmUrgDlg').getAttribute('aria-labelledby') }));
  await q.keyboard.press('Tab'); await q.keyboard.press('Tab');
  const fc2 = await q.evaluate(() => !!document.activeElement.closest('#pmUrgDlg'));
  ok(fc.no && /194, 65, 12/.test(fc.bg) && fc.lb === 'pmUrgH' && fc2, '4b 처음 초점은 취소 · 진한 주황(대비) · 제목 연결 · Tab 은 창 안에서만 ' + JSON.stringify(fc));
  await q.click('#pmUrgDlg .no'); await q.waitForTimeout(800);
  const n0 = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function (j) { return j.posterId === '" + S.u.id + "'; }).length)");
  ok(n0 === 0 && !(await q.$('#pmUrgDlg')) && await q.evaluate(() => document.getElementById('v-pmform') ? document.getElementById('v-pmform').classList.contains('on') : true), '5 취소하면 안 올라가고 화면 그대로 (' + n0 + '건)');
  ok(!(await q.$eval('#pfBtn', (x) => x.disabled)), '6 취소 뒤 버튼 다시 누를 수 있음');
  await q.click('#pfBtn'); await q.waitForSelector('#pmUrgDlg'); await q.keyboard.press('Escape'); await q.waitForTimeout(300);
  ok(!(await q.$('#pmUrgDlg')), '7 Esc 로 닫힘');
  await q.click('#pfBtn'); await q.waitForSelector('#pmUrgDlg'); await q.click('#pmUrgDlg .ok'); await q.waitForTimeout(2500);
  const js = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function (j) { return j.posterId === '" + S.u.id + "'; }).map(function (j) { return { urg: j.urg, price: j.price, date: j.date }; }))");
  ok(js.length === 1 && +js[0].urg === 400 && +js[0].price === 1100 && js[0].date === S.d1, '8 확인하면 올라감: 단가 1,100 + 할증 400 저장 ' + JSON.stringify(js));
  ok(!dlg.length, '9 브라우저 기본 확인창(confirm)은 안 뜸 ' + dlg.join(' | '));
  ok(!e2.length, '10 기사앱 오류 없음 ' + e2.slice(0, 2).join(' | '));
  await b.close();
})();
