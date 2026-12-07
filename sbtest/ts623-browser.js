// S623 카페 모집광고: 원본 글 가져오기 (제목 · 표 · 지도 그림) · 지울 이전 글 (반자동) (로컬 시험 서버 server3.js NC_KEYS=1 · 가짜 네이버)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (p, src) => JSON.parse(JSON.parse(await p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src)));
const nv = (p, o) => p.evaluate(async (o) => fetch('/__nv', { method: 'POST', body: JSON.stringify(o) }), o);
const got = async (p) => (await p.evaluate(async () => (await fetch('/__nvgot')).json())).got;
const SRC = 'https://m.cafe.naver.com/ca-fe/web/cafes/31828942/articles/3?fromList=true&menuId=2';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: +process.env.VW || 1400, height: 1200 } });
  await ctx.route('https://nid.naver.com/**', (r) => { const u = new URL(r.request().url()); return r.fulfill({ status: 302, headers: { location: u.searchParams.get('redirect_uri') + '?code=good&state=' + u.searchParams.get('state') } }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(2500);
  await p.evaluate(async () => fetch('/__eval', { method: 'POST', body: 'const P = PropertiesService.getScriptProperties(); ["NC_RT","NC_INFO","NC_LOG","NC_ADS","NC_DONE","NC_POSTS"].forEach(function (k) { P.deleteProperty(k); }); "clean"' }));
  await nv(p, { cafe: 'ok' });
  await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => document.querySelector('.nav a[data-view="cafead"]').click());
  await p.waitForSelector('#ncGo', { timeout: 20000 }); await p.click('#ncGo');
  await p.waitForSelector('#ncAdBox:not(.hidden)', { timeout: 30000 });
  await p.waitForSelector('#ncOld p', { timeout: 15000 });
  ok(/지울 글이 없습니다/.test(await p.textContent('#ncOld')) && !(await p.$eval('#ncOldBox', (x) => x.classList.contains('hidden'))), '1 ③ 지울 이전 글 칸 (처음엔 없음)');
  // 원본 글로 광고 만들기
  await p.click('#ncAdNew');
  await p.fill('#ncEName', '삼성1캠프 (원본)');
  await p.fill('#ncESrc', SRC);
  ok(await p.textContent('#ncEBodyL') === '추가 내용', '2 원본 주소를 넣으면 「내용」 → 「추가 내용」');
  await p.click('#ncEPeek');
  await p.waitForFunction(() => /✅|❌/.test(document.querySelector('#ncEPeekR').textContent), null, { timeout: 20000 });
  const pk = await p.textContent('#ncEPeekR');
  ok(/퀵플렉스 F_삼성1캠프 기사님 모집/.test(pk) && /그림 1장/.test(pk) && /표 있음/.test(pk) && /근무 주 5일/.test(pk), '3 [불러와 보기]: 원본 제목 · 그림 1장 · 표 · 글 미리보기');
  await p.fill('#ncEBoards .nc-b [data-k="url"]', 'https://cafe.naver.com/f-e/cafes/19801646/menus/1257?viewType=L'); await p.fill('#ncEBoards .nc-b [data-k="label"]', '택배종사자모임');
  await p.click('[data-nca2="b"]'); await p.fill('#ncEBoards .nc-b:nth-child(2) [data-k="url"]', 'https://cafe.naver.com/f-e/cafes/30238047/menus/847');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT.replace('.png', '-ed.png'), fullPage: true });
  await p.click('#ncESave');
  await p.waitForSelector('#ncAdList .nc-ad', { timeout: 20000 });
  const a0 = (await ev(p, 'JSON.stringify(ncAds_())'))[0] || {};
  ok(a0.src === SRC && a0.subject === '' && a0.content === '' && /원본 글/.test(await p.textContent('#ncAdList')), '4 제목 · 내용 없이 저장 (원본 글) · 목록에 「원본 글」');
  // 지금 올리기 → 원본 내용으로
  let n0 = (await got(p)).length;
  await p.click('#ncAdList [data-nca="now"]');
  await p.waitForFunction(() => /✅ 2\/2/.test(document.querySelector('#ncAdList').textContent), null, { timeout: 30000 }).catch(() => {});
  let g = (await got(p)).slice(n0);
  const q = new URLSearchParams(g[0] ? g[0].body : '');
  const subj = decodeURIComponent(q.get('subject') || ''), body = decodeURIComponent(q.get('content') || '');
  ok(g.length === 2 && subj === '🚚퀵플렉스 F_삼성1캠프 기사님 모집', '5 원본 제목으로 2곳에 올림');
  ok(/<table><tr><td>근무<\/td><td>주 5일<\/td><\/tr><\/table>/.test(body) && /<img src='https:\/\/cafeptthumb-phinf\.pstatic\.net\/map\/서초1\.png\?type=w1600'>/.test(body) && !/<script|<!--|text\/data|"/.test(body), '6 본문: 표 · 지도 그림 그대로 · 스크립트 · 주석 · 큰따옴표는 뺌 (S624 단순화)');
  ok(/문의 010-0000-0000/.test(body) && !/&lt;/.test(body) && !/<div|<span|class=/.test(body), '7 원본 HTML 은 글자로 바꾸지 않음 · div · span · class 는 뺌');
  // 두 번째 올리기 → 첫 글 2건이 지울 이전 글
  await p.click('#ncAdList [data-nca="now"]');
  await p.waitForFunction(() => /2건/.test(document.querySelector('#ncOldN').textContent), null, { timeout: 30000 }).catch(() => {});
  const posts = await ev(p, 'JSON.stringify(ncPosts_())');
  ok(posts.length === 4 && /2건/.test(await p.textContent('#ncOldN')) && (await p.$$('#ncOld tr')).length === 2, '8 같은 게시판에 새 글 → 이전 글 2건이 「지울 이전 글」');
  const hrefs = await p.$$eval('#ncOld a', (L) => L.map((a) => a.href));
  const first = [posts[0].art, posts[1].art];
  ok(hrefs.length === 2 && hrefs.every((h) => first.some((a) => h.endsWith('/' + a))), '9 지울 글은 처음 올린 글 2건 (최신 글은 아님) ' + hrefs.join(' '));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT, fullPage: true });
  // [지웠는지 확인]: 카페에서 하나 지움 (가짜 네이버 gone)
  await nv(p, { cafe: 'ok', gone: [+posts[0].art] });
  await p.click('#ncOldChk');
  await p.waitForFunction(() => /1건/.test(document.querySelector('#ncOldN').textContent), null, { timeout: 30000 }).catch(() => {});
  ok(/1건/.test(await p.textContent('#ncOldN')) && (await p.$eval('#ncOld a', (a) => a.href)).endsWith('/' + posts[1].art), '10 [지웠는지 확인]: 카페에서 지워진 글(4003)은 목록에서 빠짐');
  await p.click('#ncOld [data-nco="done"]');
  await p.waitForFunction(() => /지울 글이 없습니다/.test(document.querySelector('#ncOld').textContent), null, { timeout: 20000 }).catch(() => {});
  ok(/지울 글이 없습니다/.test(await p.textContent('#ncOld')), '11 [지웠음] 누르면 빠짐');
  // 원본을 못 읽으면 올리지 않음
  await ev(p, 'const L = ncAds_(); L[0].src = "https://cafe.naver.com/runquick/999"; ncSetProps_({ NC_ADS: JSON.stringify(L) }); JSON.stringify(1)');
  n0 = (await got(p)).length;
  const r = await ev(p, 'JSON.stringify(ncAdPost_(ncAds_()[0], "시험", "지금"))');
  ok((await got(p)).length === n0 && r.length === 2 && r.every((x) => !x.ok && /원본 글을 읽지 못했습니다/.test(x.msg)), '12 원본 글을 못 읽으면(지워짐 · 멤버 공개) 올리지 않고 실패로 기록');
  // 카페 이름 주소 (cafe.naver.com/runquick/3)
  await ev(p, 'const L = ncAds_(); L[0].src = "https://cafe.naver.com/runquick/3"; ncSetProps_({ NC_ADS: JSON.stringify(L) }); JSON.stringify(1)');
  const r2 = await ev(p, 'JSON.stringify(ncAdPost_(ncAds_()[0], "시험", "지금"))');
  ok(r2.every((x) => x.ok), '13 카페 이름 주소(cafe.naver.com/runquick/3)도 읽음');
  // 원본 없이 쓰는 광고는 예전 그대로 (제목 · 내용 필수)
  await p.click('#ncAdNew'); await p.fill('#ncEName', '글만'); await p.fill('#ncEBoards .nc-b [data-k="url"]', '19801646/1257');
  await p.click('#ncESave'); await p.waitForTimeout(2000);
  ok((await ev(p, 'JSON.stringify(ncAds_().length)')) === 1 && !(await p.$eval('#ncEd', (x) => x.classList.contains('hidden'))), '14 원본 없으면 제목 · 내용이 있어야 저장');
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 1500)); process.exitCode = 1; });
