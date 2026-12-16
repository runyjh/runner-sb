// (S726) 「자료 올리기」 한 곳: 왼쪽 메뉴 위쪽 고정 · 올리는 상자 하나 · 종류 자동 판별 · 원래 그 파일을 받던 자리로 넘김 · 올린 기록 한 곳
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행 · SHOTS=<폴더> 면 화면 저장
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const shot = async (n) => { if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' }); };
  // 각 자리의 파일 칸이 무엇을 받았는지 적어 둔다 (그 자리 처리는 그대로 돈다)
  await p.evaluate(() => { window.__got = []; document.addEventListener('change', (e) => { const t = e.target; if (t && t.type === 'file' && t.id !== 'fhFile') window.__got.push(t.id + ':' + [...t.files].map((f) => f.name).join(',')); }, true); });
  const give = (L) => p.evaluate((L) => { const dt = new DataTransfer(); L.forEach(([n, body, type]) => dt.items.add(new File([body], n, { type: type || '' }))); const i = document.getElementById('fhFile'); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); }, L);
  const st = () => p.evaluate(() => { const vis = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; };
    return { open: !document.getElementById('fhModal').classList.contains('hidden'), badge: document.getElementById('fhNavB').textContent, badgeHid: document.getElementById('fhNavB').classList.contains('hidden'),
      groups: [...document.querySelectorAll('#fhList .fh-g')].map((g) => (g.querySelector('.fh-gh b') || {}).textContent + '=' + [...g.querySelectorAll('.fh-f > span')].map((x) => x.textContent).join('+')).join(' / '),
      view: [...document.querySelectorAll('[id^="view-"]')].filter((x) => x.getClientRects().length > 0).map((x) => x.id).join(','), on: [...document.querySelectorAll('.nav a.on')].map((a) => a.textContent.trim()).join('|'), got: window.__got.join(' ; '), toast: [...document.querySelectorAll('.toast, #toast')].map((x) => x.textContent.trim()).filter(Boolean).join(' | '),
      log: document.querySelectorAll('#fhLog .fh-l').length, bk: vis('#bkFile') || !!document.getElementById('bkFile') }; });

  const navPos = await p.evaluate(() => { const a = document.getElementById('fhNav'), L = [...document.querySelectorAll('.nav a')].filter((x) => x.getClientRects().length > 0); return { idx: L.indexOf(a), txt: a.textContent.trim(), prev: L[L.indexOf(a) - 1] ? L[L.indexOf(a) - 1].textContent.trim() : '', tab: a.tabIndex, role: a.getAttribute('role') }; });
  ok(navPos.idx === 1 && /자료 올리기/.test(navPos.txt) && /오늘 현황/.test(navPos.prev), '1 왼쪽 메뉴 맨 위 「오늘 현황」 바로 아래에 「자료 올리기」 (' + JSON.stringify(navPos) + ')');

  await p.click('#fhNav'); await p.waitForTimeout(1500); let s = await st();
  const box = await p.evaluate(() => { const m = document.querySelector('#fhModal .m-box'); return { h3: m.querySelector('h3').textContent, drop: !!m.querySelector('.updrop[data-up="#fhFile"]'), find: !!m.querySelector('[data-upfind]'), notes: m.querySelectorAll('.db-note, .al-note, p.sub').length, close: !!document.getElementById('fhClose'), xHid: (m.querySelector('.m-x') || { hidden: true }).hidden }; });
  ok(s.open && box.drop && box.find && box.close && box.notes === 0 && box.xHid, '2 창 하나: 놓는 상자 · 파일 찾기 · 닫기 (설명 문구 없음 · ✕ 겹치지 않음) ' + JSON.stringify(box));
  await shot('S726_자료올리기_빈창');

  // 여러 종류를 한꺼번에 → 종류별로 묶여 보임
  await give([['국민은행_거래내역.pdf', '%PDF-1.4 x'], ['12월 급여대장.pdf', '%PDF-1.4 y'], ['거래내역.csv', '거래일시,적요,입금액,출금액,잔액\n2026-12-01,가,100,0,100\n'], ['메모.txt', 'x'], ['사진.png', 'x']]);
  await p.waitForTimeout(2500); s = await st();
  ok(s.open && /통장 내역=국민은행_거래내역\.pdf/.test(s.groups) && /급여대장=12월 급여대장\.pdf\+사진\.png/.test(s.groups) && /종류 고르기=메모\.txt/.test(s.groups) && s.badge === '5' && !s.got, '3 다섯 개를 한꺼번에: 종류별로 묶임 · 바로 넘기지 않음 (' + s.groups + ' · 배지 ' + s.badge + ')');
  await shot('S726_자료올리기_종류별');
  // 종류 바꾸기 · 빼기
  await p.evaluate(() => { const r = [...document.querySelectorAll('#fhList .fh-f')].find((x) => /메모/.test(x.textContent)); const sl = r.querySelector('select'); sl.value = 'bank'; sl.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(300);
  let s2 = await st();
  await p.evaluate(() => { const r = [...document.querySelectorAll('#fhList .fh-f')].find((x) => /메모/.test(x.textContent)); r.querySelector('[data-fhx]').click(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const r = [...document.querySelectorAll('#fhList .fh-f')].find((x) => /사진/.test(x.textContent)); r.querySelector('[data-fhx]').click(); }); await p.waitForTimeout(300);
  let s3 = await st();
  ok(/통장 내역=[^/]*메모\.txt/.test(s2.groups) && !/메모|사진/.test(s3.groups) && s3.badge === '3', '4 종류 고쳐 옮기기 · × 로 빼기 (' + s2.groups + ' → ' + s3.groups + ')');

  // 급여대장 [올리기] → 직원 급여 화면의 그 칸이 받음
  await p.click('#fhList [data-fhgo="pay"]'); await p.waitForTimeout(5000); s = await st();
  ok(!s.open && /payroll/.test(s.view) && /prFile:12월 급여대장\.pdf/.test(s.got) && s.badge === '2', '5 급여대장 → 직원 급여 화면의 올리는 칸이 받음 · 남은 2개는 배지로 (' + s.view + ' · ' + s.got + ' · 배지 ' + s.badge + ')');
  await p.waitForTimeout(1500);
  // 통장 내역 → 매입·매출 › 통장 내역
  await p.click('#fhNav'); await p.waitForTimeout(800); const keep = await st();
  await p.click('#fhList [data-fhgo="bank"]'); await p.waitForTimeout(6000); s = await st();
  const bk = await p.evaluate(() => ({ on: [...document.querySelectorAll('#stSub .tab.on, #stSub .on')].map((x) => x.textContent.trim()).join('|'), body: (document.getElementById('view-settle').innerText || '').slice(0, 0) }));
  ok(/통장 내역=/.test(keep.groups) && !s.open && /settle/.test(s.view) && s.on === '매입·매출' && s.badge === '1', '6 통장 내역 → 매입·매출 › 통장 내역으로 (' + s.view + ' · ' + s.on + ' · ' + bk.on + ' · 배지 ' + s.badge + ' · ' + s.toast + ')');
  await shot('S726_통장내역으로');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.modal:not(.hidden)').forEach((m) => { const c = m.querySelector('.m-actions .btn.ghost, [id$="Cancel"], [id$="Close"]'); if (c) c.click(); })); await p.waitForTimeout(500);

  // 하나만 넣으면 묻지 않고 바로
  await p.click('#fhNav'); await p.waitForTimeout(600);
  await p.evaluate(() => { const r = document.querySelector('#fhList [data-fhx]'); if (r) r.click(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { window.__got = []; });
  await give([['자료.csv', 'a,b\n1,2\n']]); await p.waitForTimeout(2500); s = await st();
  ok(s.open && /쿠팡 정산서=자료\.csv/.test(s.groups) && !s.got, '7 이름으로 분명히 알 수 없는 파일은 바로 넘기지 않고 목록에 둠 (' + s.groups + ')');
  await p.evaluate(() => { const r = document.querySelector('#fhList [data-fhx]'); if (r) r.click(); }); await p.waitForTimeout(300);
  await give([['급상여대장_12월.pdf', '%PDF-1.4 z']]); await p.waitForTimeout(5000); s = await st();
  ok(!s.open && /payroll/.test(s.view) && /prFile:급상여대장_12월\.pdf/.test(s.got) && s.badgeHid, '7-2 분명한 파일 한 개는 바로 그 자리로 (' + s.view + ' · ' + s.got + ')');
  await p.waitForTimeout(2000);
  await p.evaluate(() => document.querySelectorAll('.modal:not(.hidden)').forEach((m) => { const c = m.querySelector('.m-actions .btn.ghost, [id$="Cancel"], [id$="Close"]'); if (c) c.click(); })); await p.waitForTimeout(500);

  // 올린 기록
  await p.click('#fhNav'); await p.waitForTimeout(2500); s = await st();
  const log = await p.$$eval('#fhLog .fh-l', (L) => L.slice(0, 3).map((x) => x.innerText.replace(/\s+/g, ' ')).join(' ¦ '));
  ok(s.open, '8 올린 기록 ' + s.log + '줄 (' + log + ')');
  await shot('S726_자료올리기_기록');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); s = await st();
  ok(!s.open, '9 Esc 로 닫힘');
  // 예전 자리의 올리기 단추는 그대로
  const old = await p.evaluate(() => ['#stFile', '#rpFile', '#prFile', '#stHtFile'].map((x) => x + (document.querySelector(x) ? '' : ' 없음')).join(','));
  ok(!/없음/.test(old), '10 예전 자리의 파일 칸 그대로 (' + old + ')');
  ok(errs.length === 0, '11 화면 오류 없음 ' + errs.slice(0, 3).join(' / '));
  await b.close();
})();
