// [S989-34] 게시판 글 관리 창이 열림 (배번호 메일 창과 이름이 같아 그 창이 대신 열리던 것) · 배번호 메일 창도 그대로
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-34-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(), asks = [];
  q.on('dialog', (d) => d.accept().catch(() => {}));
  const P = { id: 'B1', cat: '자유', title: '시험 글', body: '글 내용', author: '시험기사', authorId: 'D1', status: '공개', createdAt: '2026-12-24 10:00', updatedAt: '', likes: 2, reports: 0, comments: 1, views: 0 };
  await q.route(/functions\/v1\/api/, async (r) => {
    const d = JSON.parse(r.request().postData() || '{}'), fn = d.fn || '', out = (o) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ out: o }) }).catch(() => {});
    if (fn === 'adm_bdPost') return out({ ok: true, post: P, comments: [{ id: 'C1', parentId: '', author: '다른기사', body: '댓글 내용', status: '공개', reports: 0, at: '2026-12-24 11:00' }], reports: [] });
    if (fn === 'adm_bdAction') { asks.push(d.args); return out({ ok: true }); }
    return r.continue().catch(() => {});
  });
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 });
  await q.evaluate(() => document.querySelector('.nav a[data-view="boardadm"], .nav a[data-view="board"]').click()); await q.waitForTimeout(1500);
  await q.evaluate(() => { document.querySelector('#bmRows').innerHTML = '<tr data-bm="B1"><td>시험 글</td></tr>'; document.querySelector('#bmRows tr').click(); }); await q.waitForTimeout(700);
  const seen = await q.evaluate(() => [...document.querySelectorAll('.modal:not(.hidden)')].map((m) => m.innerText).join('|'));
  t('글을 누르면 그 글 창이 열림', /시험 글/.test(seen) && /글 내용/.test(seen) && /댓글 내용/.test(seen) && !/쿠팡에 메일/.test(seen), seen.slice(0, 200));
  const hide = q.locator('.modal:not(.hidden) [data-bma="hide"][data-k="글"]'); if (await hide.count()) await hide.first().click(); await q.waitForTimeout(500);
  t('그 창의 [숨김] 이 눌림', asks.length === 1 && asks[0].includes('B1'), asks);
  await q.click('#bmClose', { timeout: 3000 }).catch(() => {}); t('[닫기] 로 닫힘', !(await q.locator('.modal:not(.hidden)').count()));
  t('같은 이름의 칸이 없음', !(await q.evaluate(() => { const c = {}; document.querySelectorAll('[id]').forEach((e) => { c[e.id] = (c[e.id] || 0) + 1; }); return Object.keys(c).filter((k) => c[k] > 1); })).length);
  await b.close(); console.log(ok + ' OK · ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
})();
