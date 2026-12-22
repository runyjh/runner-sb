// (S880) 기사앱 품앗이: 내 근무 가능일(테두리 · N일 가능 · 날짜 선택하기) → 단가 안내(파란 머리띠 · 네 칸 · 추가물량 문의 · 일부 차감) · 일감 카드 테두리 · 쉬는 날 올린 기사 골라 바로 확정
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행 · SHOTS=폴더 면 화면 저장
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts880-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '', errs = [], dlg = [];
  const login = async (u, w) => { const q = await (await b.newContext({ viewport: { width: w || 360, height: 780 }, deviceScaleFactor: shots ? 2 : 1 })).newPage(); q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => { dlg.push(d.message()); d.dismiss(); });
    await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
    await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' }); return q; };
  // ── 받는 기사(X): 품앗이 화면
  let x = await login(S.x);
  await x.evaluate(() => document.getElementById('mPm').click()); await x.waitForTimeout(1500); await x.evaluate(() => document.querySelector('#v-pumasi [data-pmt="take"]').click());
  await x.waitForFunction(() => { const e = document.querySelector('#v-pumasi [data-pmtier]'); return e && !e.classList.contains('hidden') && document.querySelector('#pmMeAvail .pmmeav'); }, null, { timeout: 15000 }).catch(() => {});
  const v = await x.evaluate(() => { const m = document.querySelector('#pmMeAvail .pmmeav'), t = document.querySelector('#v-pumasi [data-pmtier]'), cs = (e) => getComputedStyle(e), g = t.querySelector('.g');
    return { order: !!(m.compareDocumentPosition(t) & 4), mt: m.innerText.replace(/\s+/g, ' '), mb: cs(m).borderTopWidth + ' ' + cs(m).borderTopColor, btn: document.getElementById('pmMeAvBtn').textContent,
      tt: t.querySelector('h4').innerText.replace(/\s+/g, ' '), tb: cs(t).borderTopWidth + ' ' + cs(t).borderTopColor, hb: cs(t.querySelector('h4')).backgroundColor, cells: g.children.length, oneRow: new Set([...g.children].map((c) => Math.round(c.getBoundingClientRect().top))).size,
      how: t.querySelector('.how').innerText, ad: (t.querySelector('.ad') || {}).innerText || '', nn: t.querySelector('.nn').innerText.replace(/\s+/g, ' ') }; });
  ok(v.order, '1 내 근무 가능일이 단가 안내 위');
  ok(/내 근무 가능일 2일 가능/.test(v.mt) && !/\d+\/\d+/.test(v.mt) && v.btn === '날짜 선택하기' && /^2px rgb\(27, 100, 218\)/.test(v.mb), '2 「2일 가능」만 · 날짜 없음 · 단추 「날짜 선택하기」 · 파란 테두리 (' + v.mt + ' | ' + v.mb + ')');
  ok(/품앗이 단가 안내/.test(v.tt) && /건당 · VAT포함/.test(v.tt) && v.hb === 'rgb(27, 100, 218)' && /^2px rgb\(27, 100, 218\)/.test(v.tb), '3 제목 「품앗이 단가 안내」 · 파란 머리띠 · 테두리 (' + v.tt + ')');
  ok(v.cells === 4 && v.oneRow === 1, '4 단가 네 칸이 한 줄 (' + v.cells + '칸 ' + v.oneRow + '줄)');
  ok(/처음 올린 날 기준 · 임박할수록 올라갑니다/.test(v.how) && /품앗이 같은 캠프 추가물량 지원은 권역 선택 여부 사무실로 문의/.test(v.ad), '5 한 줄 설명 + 추가물량 문의 (' + v.ad + ')');
  ok(/미수행\(물량조율, 프레시백 회수율\) 완벽히 수행하지 못할 시 품앗이 단가 일부 차감됩니다\./.test(v.nn), '6 미수행 문구 「일부 차감됩니다」 (' + v.nn + ')');
  if (shots) await x.screenshot({ path: shots + '/S880_1_품앗이_일감받기.png', fullPage: true });
  // ── 맡기는 기사(U): 일감 주기 → 쉬는 날 올린 기사 고르기
  const q = await login(S.u);
  await q.evaluate(() => document.getElementById('pmNew').click()); await q.waitForFunction(() => document.querySelectorAll('#pfDaySel option').length > 1, null, { timeout: 15000 });
  await q.selectOption('#pfDaySel', S.d5); await q.waitForSelector('#pfAvTop [data-pfdir]', { timeout: 15000 });
  const l0 = await q.evaluate(() => ({ rows: [...document.querySelectorAll('#pfAvTop [data-pfdir]')].map((r) => r.innerText.replace(/\s+/g, ' ').trim() + '|' + r.getAttribute('aria-checked')), btn: document.getElementById('pfBtn').textContent, hw: (document.querySelector('#pfAvTop .hw') || {}).textContent }));
  ok(l0.rows.length === 3 && l0.rows[2] === '고르지 않고 모든 기사에게 올리기|true' && l0.btn === '맡기기' && /수락을 기다리지 않고 바로 확정/.test(l0.hw), '7 쉬는 날 올린 기사 2명 + 「고르지 않고」 (처음엔 안 고름 · 단추 맡기기) ' + JSON.stringify(l0.rows));
  await q.click('#pfAvTop [data-pfdir="' + S.x.id + '"]');
  const l1 = await q.evaluate(() => ({ on: (document.querySelector('#pfAvTop .r.on') || {}).innerText.replace(/\s+/g, ' '), btn: document.getElementById('pfBtn').textContent, pick: getComputedStyle(document.getElementById('pfPickF')).display }));
  ok(new RegExp(S.x.name).test(l1.on) && /바로 확정/.test(l1.on) && l1.btn === S.x.name + ' 기사님으로 바로 확정' && l1.pick === 'none', '8 고르면 줄 강조 · 단추 글 · 확정 방법 칸 숨김 ' + JSON.stringify(l1));
  if (shots) await q.screenshot({ path: shots + '/S880_2_일감주기_기사고르기.png', fullPage: true });
  await q.selectOption('#pfDaySel', S.d6); await q.waitForTimeout(1500);
  const l2 = await q.evaluate(() => ({ n: document.querySelectorAll('#pfAvTop [data-pfdir]').length, btn: document.getElementById('pfBtn').textContent, pick: getComputedStyle(document.getElementById('pfPickF')).display }));
  ok(l2.n === 2 && l2.btn === '맡기기' && l2.pick !== 'none', '9 날짜를 바꾸면 고른 기사 풀림 ' + JSON.stringify(l2));
  await q.selectOption('#pfDaySel', S.d5); await q.waitForSelector('#pfAvTop [data-pfdir]', { timeout: 15000 }); await q.waitForTimeout(600);
  await q.click('#pfAvTop [data-pfdir="' + S.x.id + '"]'); await q.click('#pfBtn');
  await q.waitForFunction(() => !document.getElementById('pmAsk').classList.contains('hidden'), null, { timeout: 8000 });
  const a = await q.evaluate(() => ({ t: document.getElementById('pmAskT').textContent, b: document.getElementById('pmAskB').textContent, o: document.getElementById('pmAskOk').textContent }));
  ok(a.t === S.x.name + ' 기사님으로 바로 확정할까요?' && /수락을 기다리지 않고 바로 배차 확정/.test(a.b) && a.o === '바로 확정', '10 확인창 ' + JSON.stringify(a));
  if (shots) await q.screenshot({ path: shots + '/S880_3_바로확정_확인창.png' });
  await q.click('#pmAskNo'); await q.waitForTimeout(500);
  const n0 = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function (j) { return j.posterId === '" + S.u.id + "'; }).length)");
  ok(n0 === 0, '11 닫기 = 아무것도 안 올림 (' + n0 + ')');
  await q.click('#pfBtn'); await q.waitForFunction(() => !document.getElementById('pmAsk').classList.contains('hidden'), null, { timeout: 8000 }); await q.click('#pmAskOk');
  await q.waitForTimeout(800); { const d = await q.$('#pmUrgDlg .ok'); if (d) await d.click(); }
  await q.waitForTimeout(3000);
  const js = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function (j) { return j.posterId === '" + S.u.id + "'; }).map(function (j) { return { st: j.status, acc: j.acceptedId, date: j.date }; }))");
  ok(js.length === 1 && js[0].st === '배차 확정' && js[0].acc === S.x.id && js[0].date === S.d5, '12 올리자마자 배차 확정 ' + JSON.stringify(js));
  const al = await evq("JSON.stringify(readAll_(SH.PALERT).filter(function (a) { return a.driverId === '" + S.x.id + "' && a.kind === 'accept'; }).map(function (a) { return a.text; }))");
  ok(al.length === 1 && /바로 배차 확정/.test(al[0]) && /일부 차감됩니다/.test(al[0]), '13 받은 기사 알림 (' + al[0] + ')');
  if (shots) await q.screenshot({ path: shots + '/S880_4_확정뒤.png' });
  // 받는 기사: 그날은 가능일에서 빠져 1일 가능
  await x.close(); x = await login(S.x);
  await x.evaluate(() => document.getElementById('mPm').click()); await x.waitForTimeout(1500); await x.evaluate(() => document.querySelector('#v-pumasi [data-pmt="take"]').click()); await x.waitForTimeout(2500);
  const m2 = await x.evaluate(() => document.querySelector('#pmMeAvail .pmmeav').innerText.replace(/\s+/g, ' '));
  ok(/1일 가능/.test(m2), '14 확정된 날은 빠져 「1일 가능」 (' + m2 + ')');
  ok(!dlg.length, '15 브라우저 기본 확인창 없음 ' + dlg.join(' | '));
  ok(!errs.length, '16 기사앱 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
})();
