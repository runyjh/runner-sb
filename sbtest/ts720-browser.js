// (S720) 게시판관리 › 본사 메일: 메뉴 숫자 · 목록(분류 · 우리 전용 · 기한) · 탭 · 열기 창(확인 · 기한 · 메모 · 처리 끝) · 기사 공지로 옮기기
//  사용: SB_OUT=<SB_URL 로 만든 폴더> node sbtest/_uisrv.js 를 켠 뒤 node sbtest/ts720-browser.js
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = (p, src) => p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src);
(async () => {
  const b = await chromium.launch(), shots = process.env.SHOTS;
  const p = await (await b.newContext({ viewport: { width: 1500, height: 950 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept());
  await p.route('https://cdn.jsdelivr.net/**', (r) => r.abort()); await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  const setup = await ev(p, `var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; }; var out = {};
    try { if (!adminByLogin_('boss')) appendObj_(SH.ADMINS, { id: 'A9', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() });
      var key = adm_mailKeyNew('x').key, t = todayText_(), d2 = ymd_(addDays_(parseYmd_(t), 1)), md = +d2.slice(5, 7) + '/' + +d2.slice(8, 10);
      var send = function (id, from, subj, text, files) { return api_mailNote(key, { msgId: id, from: from, subject: subj, date: t + ' 09:0' + id.slice(-1), text: text, files: files || [], link: 'https://mail.google.com/mail/u/0/#inbox/' + id }); };
      send('c1', 'GRP_Quickflex_CX <Quickflex_CX@coupangls.com>', '[CLS] 업무 중 불법 행위 재발 방지 협조 요청', '안녕하세요\\n쿠팡 로지스틱스 서비스입니다.\\n\\n최근 4주간 노상방뇨 민원이 4건 이상 발생했습니다.\\n\\n사례1) 벽\\n사례2) 화단\\n\\n감사합니다.\\nGRP_Quickflex_CX\\nQuickflex_CX@coupangls.com');
      send('c2', 'grp_CLSContract@coupangls.com', '[CLS] 26년 11월 배넘버 관리비 명단 1차 회신 요청(~' + md + '(화)) 입니다_러너', '명단을 회신해 주세요.', ['명단.xlsx']);
      send('c3', 'grp_cls_quick_pay@coupangls.com', '26.12 2차 분실파손 차감 예정 리스트 안내의 건_러너', '차감 예정 리스트입니다.', ['a.xlsx', 'b.xlsx']);
      send('c4', 'GRP_Quickflex <grp_quickflex@coupangls.com>', '[CLS]12월 3주차_수행률 안내_러너', '수행률 안내', ['wk.xlsx']);
      PropertiesService.getScriptProperties().setProperty('MAIL_PING', nowText_()); _props = null;
      out = { md: md }; } catch (e) { out.err = String(e.stack || e).slice(0, 300); } finally { requireAdmin_ = oa; } JSON.stringify(out);`);
  let S = JSON.parse(setup); if (typeof S === 'string') S = JSON.parse(S); if (S.err) console.log('setup', S.err);
  await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const badge = () => p.$eval('#navClsB', (x) => (x.classList.contains('hidden') ? '' : x.textContent));
  ok(await badge() === '4', '1 메뉴 옆 숫자 = 새 메일 4 (' + await badge() + ')');
  await p.evaluate(() => { const g = document.querySelector('.nav a[data-view="clsmail"]').closest('.ng'); if (g) g.classList.add('open'); document.querySelector('.nav a[data-view="clsmail"]').click(); });
  await p.waitForTimeout(2500);
  const rows = await p.$$eval('#hqRows tr', (L) => L.map((r) => r.innerText.replace(/\s+/g, ' ')));
  ok(rows.length === 4, '2 목록 4줄');
  const r2 = rows.find((r) => /배넘버/.test(r)) || '';
  ok(/계약·차량/.test(r2) && /우리 전용/.test(r2) && /D-1/.test(r2) && !/\[CLS\]/.test(r2) && !/_러너/.test(r2), '3 분류 · 우리 전용 · 기한 D-1 · 제목 다듬기 (' + r2 + ')');
  const soon = await p.$eval('#hqRows tr:nth-child(1)', () => !!document.querySelector('#hqRows .hq-due.soon'));
  ok(soon, '4 기한 임박 빨강');
  const bar = await p.$eval('#hqBar', (x) => x.innerText.replace(/\s+/g, ' '));
  ok(/정상/.test(bar) && /마지막 확인/.test(bar), '5 수집 상태 줄 (' + bar + ')');
  const tabs = await p.$eval('#hqTabs', (x) => x.innerText.replace(/\s+/g, ' '));
  ok(/주의·협조\s*1/.test(tabs) && /우리 전용\s*3/.test(tabs) && /기한 임박\s*1/.test(tabs), '6 탭 개수 (' + tabs + ')');
  if (shots) await p.screenshot({ path: shots + '/S720_1_목록.png' });
  await p.click('#hqTabs [data-hqt="m"]'); await p.waitForTimeout(200);
  ok((await p.$$('#hqRows tr')).length === 1, '7 정산·차감 탭 1줄');
  await p.click('#hqTabs [data-hqt="all"]'); await p.waitForTimeout(200);
  // 열기 → 확인 (누가) · 본문 · Gmail 링크 · 공지 단추
  await p.click('#hqRows tr[data-hq="c1"]'); await p.waitForTimeout(2000);
  const m = await p.evaluate(() => ({ vis: !document.querySelector('#hqModal').classList.contains('hidden'), body: document.querySelector('#hqBody').textContent, st: (document.querySelector('#hqSt .on') || {}).textContent, who: document.querySelector('#hqWho').textContent, link: (document.querySelector('#hqAtt a') || {}).href, nt: !document.querySelector('#hqToNt').classList.contains('hidden') }));
  ok(m.vis && /노상방뇨/.test(m.body) && m.st === '확인' && /대표/.test(m.who) && /mail\.google\.com/.test(m.link) && m.nt, '8 열기 창: 본문 · 확인(대표) · Gmail 원본 · 공지 단추 ' + JSON.stringify(m).slice(0, 160));
  ok(await badge() === '3', '9 열면 메뉴 숫자 3');
  await p.fill('#hqMemo', '아침 조회 때 전달'); await p.press('#hqMemo', 'Tab'); await p.waitForTimeout(1200);
  if (shots) await p.screenshot({ path: shots + '/S720_2_메일열기.png' });
  // 기사 공지로 옮기기
  await p.click('#hqToNt'); await p.waitForTimeout(2500);
  const n = await p.evaluate(() => ({ vis: !document.querySelector('#ntModal').classList.contains('hidden'), cm: document.querySelector('#hqModal').classList.contains('hidden'), t: document.querySelector('#ntTitle').value, b: document.querySelector('#ntBody').value, h: document.querySelector('#ntTitleH').textContent }));
  ok(n.vis && n.cm && /불법 행위.*본사 안내/.test(n.t) && /노상방뇨/.test(n.b) && !/@/.test(n.b) && !/GRP_/.test(n.b) && /본사 메일/.test(n.h), '10 공지 쓰기 창: 제목 · 본문 채움 (메일 주소 · 담당 서명 뺌) ' + JSON.stringify(n).slice(0, 200));
  if (shots) await p.screenshot({ path: shots + '/S720_3_공지로옮기기.png' });
  await p.fill('#ntBody', '기사님들, 배송 중 노상방뇨는 절대 안 됩니다. 꼭 화장실을 이용해 주세요.');
  await p.click('#ntSave'); await p.waitForTimeout(3000);
  await p.evaluate(() => document.querySelector('.nav a[data-view="clsmail"]').click()); await p.waitForTimeout(2500);
  const r1 = await p.$eval('#hqRows tr[data-hq="c1"]', (x) => x.innerText.replace(/\s+/g, ' '));
  ok(/공지로 올림/.test(r1), '11 목록에 「공지로 올림」 (' + r1 + ')');
  // 정산 메일엔 공지 단추 없음 · 처리 끝
  await p.click('#hqRows tr[data-hq="c3"]'); await p.waitForTimeout(2000);
  ok(await p.$eval('#hqToNt', (x) => x.classList.contains('hidden')), '12 정산·차감 메일은 공지 단추 없음');
  await p.click('#hqDone'); await p.waitForTimeout(2000);
  const r3 = await p.$eval('#hqRows tr[data-hq="c3"]', (x) => ({ t: x.innerText.replace(/\s+/g, ' '), done: x.classList.contains('hq-done') }));
  ok(await p.$eval('#hqModal', (x) => x.classList.contains('hidden')) && r3.done && /처리 끝/.test(r3.t) && /대표/.test(r3.t), '13 처리 끝 → 창 닫힘 · 흐린 줄 · 처리한 사람 (' + r3.t + ')');
  // 기한 바꾸기
  await p.click('#hqRows tr[data-hq="c4"]'); await p.waitForTimeout(2000);
  await p.click('#hqNoDue'); await p.waitForTimeout(1500);
  ok(/기한 없음/.test(await p.$eval('#hqDueHint', (x) => x.textContent)), '14 기한 없음 저장');
  // (S720-5) 메모 초안: 다른 저장(묶음)을 해도 적던 글은 그대로 · 저장 안 하고 닫았다 다시 열면 서버 메모
  await p.evaluate(() => { const x = document.querySelector('#hqMemo'); x.value = '적는 중'; x.dispatchEvent(new Event('input')); }); await p.evaluate(() => document.querySelector('#hqGrp [data-hqg="w"]').click()); /* 칸을 떠나면 저장(change)되므로 글만 넣음 */ await p.waitForTimeout(1500);
  const d1 = await p.$eval('#hqMemo', (x) => x.value);
  await p.evaluate(() => { document.querySelector('#hqClose').click(); }); await p.waitForTimeout(300);
  await p.click('#hqRows tr[data-hq="c4"]'); await p.waitForTimeout(2000);
  const d2 = await p.$eval('#hqMemo', (x) => x.value);
  ok(d1 === '적는 중' && d2 === '', '17 메모 초안: 다른 저장 뒤에도 그대로 · 버리고 다시 열면 서버 값 (' + JSON.stringify([d1, d2]) + ')');
  await p.click('#hqClose');
  // 휴대폰 더 보기
  ok(await p.$('#mMore [data-mmv="clsmail"]') !== null, '15 휴대폰 더 보기에도 본사 메일');
  ok(!errs.length, '16 화면 오류 없음 ' + errs.join(' | '));
  await b.close();
})().catch((e) => { console.log('FAIL', e.message); process.exitCode = 1; });
