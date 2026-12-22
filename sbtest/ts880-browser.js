// (S880) 휴대폰 관리자 화면 점검기 3: 전 메뉴에서 ① 화면이 옆으로 밀리는 곳 ② 「…」/숨김으로 글이 잘린 칸 찾기
//  본사 메일 · 계산서는 시험 자료가 비어 있어 긴 제목 · 큰 금액 가짜 자료를 끼워 넣음 (자료가 있어야 깨지는 화면)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움 · 사용: node sbtest/ts880-browser.js [캡처 폴더] · ONLY=정규식 으로 메뉴 고르기
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir() + '/ts880'; let BAD = 0; fs.mkdirSync(OUT, { recursive: true });
const mk = (i, st, g, title, snip, sender, files, due) => ({ id: 'm' + i, status: st, grp: g, title, snip, sender, from: sender + ' <cls-notice-partner@coupangls.example.com>', mailAt: '2026-12-2' + (i % 3) + ' 14:3' + i, due: due || '', dueAuto: due || '', files: files || [], mine: i % 2 === 0, noticeId: i === 2 ? 'n1' : '', doneBy: '유정훈', doneAt: '2026-12-21 18:20:11', seenBy: '유정훈', seenAt: '2026-12-21 10:00:00', memo: '' });
const FAKE = { ok: true, hasKey: true, on: true, now: '2026-12-22 11:30:00', ping: '2026-12-22 11:20:00', last: '2026-12-22 09:10:00', soon: 2, fresh: 2, rows: [
  mk(1, '새 메일', 'w', '[쿠팡로지스틱스서비스] 12월 4주차 프레시백 비정상 회수 건 소명 요청 드립니다 (회신 필수)', '안녕하세요. 쿠팡로지스틱스서비스 운영팀입니다. 아래 건에 대하여 12/24(목) 18시까지 소명 자료를 회신하여 주시기 바랍니다.', '쿠팡로지스틱스서비스 운영지원팀 영업점 담당자', ['12월4주차_프레시백_비정상회수_러너.pdf', '소명양식.xlsx'], '2026-12-24'),
  mk(2, '확인', 'o', '[공지] 연말 피크 기간(12/23~12/31) 물량 운영 계획 및 입차 시간 변경 안내', '피크 기간 동안 1회전 입차 시간이 30분 앞당겨집니다. 각 영업점은 소속 기사님께 전달 부탁드립니다.', 'CLS 수도권 캠프 운영 담당', [], ''),
  mk(3, '처리 끝', 'm', '11월 정산 차감 내역 확정 안내 (이의신청 기한 경과)', '11월 정산 차감 내역이 확정되었습니다.', '쿠팡로지스틱스서비스 정산팀', ['11월_차감내역.xlsx'], '2026-12-20'),
  mk(4, '새 메일', 'c', '위탁 계약 갱신 서류 제출 요청', '갱신 서류를 제출해 주세요', 'CLS 계약 담당', [], '2026-12-23')] };
const TI = { ok: true, suppliers: [], buyer: {}, list: [1,2,3].map((i) => ({ id: 'TI-2026-11-000' + i, date: '2026-11-30', sup: { name: ['주식회사 러너로지스틱스파트너스 강서지점', '김철수운송', '(유)대한퀵플렉스물류서비스'][i-1], ceo: '홍길동', no: '123-45-6789' + i }, hasDrv: true, appOn: i !== 2, loginIds: ['runner.gangseo' + i, 'sub.id.long' + i], items: [{ name: '11월 배송 위탁 수수료 (강서1캠프 201A 외 3개 노선)' }, { name: 'x' }], supply: 123456789 * i, tax: 12345678 * i, total: 135802467 * i, kind: '세금계산서', nts: i === 1 ? '등록' : '미등록', pub: i !== 3 })) };
const scan = () => { const out = []; const seen = new Set();
  document.querySelectorAll('main [id^="view-"]:not(.hidden) *, .modal:not(.hidden) *').forEach((e) => {
    if (!e.getClientRects().length) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden') return;
    const tx = (e.textContent || '').trim().replace(/\s+/g, ' '); if (tx.length < 2) return;
    const clipX = cs.overflowX === 'hidden' || cs.overflowX === 'clip', clipY = cs.overflowY === 'hidden' || cs.overflowY === 'clip';
    let why = '';
    if (clipX && e.scrollWidth > e.clientWidth + 1) why = cs.textOverflow === 'ellipsis' ? '…' : '가로숨김';
    else if (clipY && e.scrollHeight > e.clientHeight + 2 && (cs.webkitLineClamp !== 'none' || e.children.length === 0)) why = '줄수숨김';
    if (!why) return; if ([...e.querySelectorAll('*')].some((c) => seen.has(c))) return; seen.add(e);
    const nm = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''); let p = e.parentElement; while (p && !p.id) p = p.parentElement;
    out.push([why, (p ? '#' + p.id + ' ' : '') + nm, tx.slice(0, 30)]); });
  const m = {}; out.forEach((x) => { const k = x[0] + ' ' + x[1]; m[k] = m[k] || [0, x[2]]; m[k][0]++; }); return Object.entries(m).map(([k, v]) => k + ' ×' + v[0] + ' 「' + v[1] + '」'); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ko-KR' });
  const q = await ctx.newPage(); q.on('dialog', (d) => d.dismiss().catch(() => {}));
  await q.route('**/*', async (route) => { const rq = route.request(); if (rq.method() !== 'POST') return route.continue(); let j = null; try { j = JSON.parse(rq.postData() || ''); } catch (e) { j = null; }
    if (j && j.fn === 'adm_tiList') { const rs = await route.fetch(); let o = {}; try { o = await rs.json(); } catch (e) { o = {}; } o.out = TI; return route.fulfill({ response: rs, json: o }); }
    if (j && j.fn === 'adm_clsList') { const rs = await route.fetch(); let o = {}; try { o = await rs.json(); } catch (e) { o = {}; } o.out = FAKE; return route.fulfill({ response: rs, json: o }); } return route.continue(); });
  await q.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(6000);
  await q.evaluate(() => { const x = document.querySelector('#aInstMx'); x && x.click(); });
  const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
  for (const t of ['dash', 'mng', 'drivers', 'chk']) { if (only) break; await q.evaluate((t) => document.querySelector('#mTab [data-mt="' + t + '"]').click(), t); await q.waitForTimeout(2200); const r = await q.evaluate(scan); if (r.length) { console.log('■ 탭 ' + t); r.forEach((l) => console.log('   ' + l)); await q.screenshot({ path: OUT + '/tab_' + t + '.png' }); } }
  await q.evaluate(() => document.querySelector('#mTab [data-mt="more"]').click()); await q.waitForTimeout(500);
  const L = await q.$$eval('#mmGroups button', (B) => B.map((x, i) => [i, x.textContent.trim()]));
  for (const [i, name] of L) {
    if (only && !only.test(name)) continue;
    await q.evaluate(() => document.querySelectorAll('.modal:not(.hidden)').forEach((m) => m.classList.add('hidden')));
    await q.evaluate(() => { const m = document.querySelector('#mMore'); if (m.classList.contains('hidden')) document.querySelector('#mTab [data-mt="more"]').click(); });
    await q.waitForTimeout(300);
    await q.evaluate((i) => document.querySelectorAll('#mmGroups button')[i].click(), i); await q.waitForTimeout(2500);
    console.log('   넓은 칸 ' + JSON.stringify(await q.evaluate(() => { const iw = document.documentElement.clientWidth; return [...document.querySelectorAll('body *')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > iw + 1 && ![...e.children].some((c) => c.getClientRects().length && c.getBoundingClientRect().right > iw + 1)).slice(0, 8).map((e) => e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30) + ' ' + Math.round(e.getBoundingClientRect().right) + ' ' + (e.textContent || '').trim().slice(0, 14)); }))); const r = await q.evaluate(scan); { const w = await q.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]); if (w[0] > w[1] + 1) { BAD++; console.log('   FAIL 화면이 옆으로 밀림 ' + w[0] + '/' + w[1]); } } BAD += r.length; const fn = OUT + '/' + name.replace(/[^\w가-힣]+/g, '_');
    console.log('■ ' + name + ' (' + r.length + ')'); r.forEach((l) => console.log('   ' + l));
    if (r.length || only) await q.screenshot({ path: fn + '.png' });
    if (/본사 메일/.test(name)) { await q.evaluate(() => { const tr = document.querySelector('#hqRows tr'); tr && tr.click(); }); await q.waitForTimeout(1500); const r2 = await q.evaluate(scan); console.log('  ▷ 메일 창 (' + r2.length + ')'); r2.forEach((l) => console.log('   ' + l)); await q.screenshot({ path: fn + '_창.png' }); }
    if (/계산서/.test(name)) { await q.evaluate(() => { const tr = document.querySelector('#tiRows tr td:nth-child(4)'); tr && tr.click(); }); await q.waitForTimeout(1500); await q.screenshot({ path: fn + '_창.png' }); console.log('  ▷ 계산서 창 ' + (await q.evaluate(scan)).join(' / ')); }
  }
  await b.close();
  console.log((BAD ? 'FAIL' : 'OK  ') + ' 밀림 · 잘림 ' + BAD + '곳'); if (BAD) process.exitCode = 1;
})();
