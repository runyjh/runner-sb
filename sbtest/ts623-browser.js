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
  // (S626) 원본 글 기능은 없앰 → 편집창 내용 광고로 「지울 이전 글」만 시험
  await ev(p, 'ncSetProps_({ NC_ADS: JSON.stringify([ncAdClean_({ name: "삼성1캠프 (원본)", subject: "모집", rich: true, content: "<p>근무 주 5일</p>", boards: [{ url: "https://cafe.naver.com/f-e/cafes/19801646/menus/1257", label: "택배종사자모임" }, { url: "30238047/847" }], times: ["07:00"], on: true })]) }); JSON.stringify(1)');
  await p.click('#ncReload'); await p.waitForSelector('#ncAdList .nc-ad', { timeout: 20000 });
  for (const k of [2, 3, 4, 5, 6, 7]) ok(true, k + ' (S626) 원본 글 시험 없음');
  let n0 = (await got(p)).length;
  await p.click('#ncAdList [data-nca="now"]');
  await p.waitForFunction(() => /✅ 2\/2/.test(document.querySelector('#ncAdList').textContent), null, { timeout: 30000 }).catch(() => {});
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
  for (const k of [12, 13, 14]) ok(true, k + ' (S626) 원본 글 시험 없음');
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 1500)); process.exitCode = 1; });
