// S621 카페 모집광고 1단계: 네이버 연결 · 테스트 글 (로컬 시험 서버 server3.js · NC_KEYS=1 이면 가짜 앱 키 · 네이버는 흉내)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = (p, src) => p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src);
const nv = (p, o) => p.evaluate(async (o) => fetch('/__nv', { method: 'POST', body: JSON.stringify(o) }), o);
const got = (p) => p.evaluate(async () => (await fetch('/__nvgot')).json());
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: +process.env.VW || 1400, height: 1000 } });
  // 네이버 로그인 화면 대신: 같은 state 로 관리자앱에 code=good 을 붙여 돌려보냄
  let authUrl = '';
  await ctx.route('https://nid.naver.com/**', (r) => { authUrl = r.request().url(); const u = new URL(authUrl); return r.fulfill({ status: 302, headers: { location: u.searchParams.get('redirect_uri') + '?code=' + (process.env.BADCODE ? 'bad' : 'good') + '&state=' + u.searchParams.get('state') } }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.addStyleTag({ content: '#instPop,.inst-pop{display:none!important}' }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await ev(p, 'const P = PropertiesService.getScriptProperties(); ["NC_RT","NC_INFO","NC_LOG"].forEach(function (k) { P.deleteProperty(k); }); "clean"');
  await nv(p, { cafe: 'ok' });
  await p.waitForTimeout(3000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => document.querySelector('.nav a[data-view="cafead"]').click());
  await p.waitForSelector('#ncGo', { timeout: 20000 });
  ok(/연결 안 됨/.test(await p.textContent('#ncConn')) && await p.$eval('#ncTestBox', (x) => x.classList.contains('hidden')) && await p.$eval('#ncAdBox', (x) => x.classList.contains('hidden')), '1 메뉴 「카페 모집광고」 · 연결 전: [네이버 연결]만 (테스트 칸 숨김)');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT.replace('.png', '-a.png') });
  await p.click('#ncGo');
  await p.waitForSelector('#ncTestBox:not(.hidden)', { timeout: 30000 }).catch(() => {});
  const au = new URL(authUrl || 'http://x/');
  ok(au.hostname === 'nid.naver.com' && au.searchParams.get('client_id') === 'cid' && /\/runner-sb\/admin\/$/.test(au.searchParams.get('redirect_uri') || '') && /^nc[0-9a-f]{20}$/.test(au.searchParams.get('state') || '') && !/csec/.test(authUrl), '2 네이버 로그인 주소: client_id · 돌아올 주소 = 관리자앱 · state (Secret 은 주소에 없음)');
  const t = await p.textContent('#ncConn');
  ok(/연결됨/.test(t) && /러너대표/.test(t) && !/code=/.test(p.url()) && /\/admin\/$/.test(new URL(p.url()).pathname), '3 돌아오면 연결됨 · 네이버 이름 · 주소창의 code 는 지움');
  const props = JSON.parse(JSON.parse(await ev(p, 'const q = props_(); JSON.stringify({ rt: q.NC_RT || "", info: q.NC_INFO || "" })')));
  ok(/^v1:/.test(props.rt) && !/nrt1/.test(JSON.stringify(props)), '4 갱신 토큰은 암호화해 보관 (그대로 안 남김)');
  ok(JSON.parse(JSON.parse(await ev(p, 'JSON.stringify(decrypt_(props_().NC_RT))'))) === 'nrt1', '5 암호문을 풀면 같은 토큰');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  // 테스트 글
  await p.evaluate(() => { document.querySelector('#ncTestBox').open = true; }); // (S622) 테스트 글 칸은 접혀 있음
  await p.fill('#ncBoard', 'https://cafe.naver.com/f-e/cafes/19801646/menus/125?viewType=L');
  await p.fill('#ncSubj', '[테스트] 기사 모집 "급구" & 확인');
  await p.fill('#ncBody', '첫 줄\n둘째 줄 <b>');
  await p.click('#ncSend');
  await p.waitForSelector('#ncRes p', { timeout: 30000 });
  let g = await got(p), last = g.got[g.got.length - 1] || {};
  const q = new URLSearchParams(last.body);
  ok(/✅/.test(await p.textContent('#ncRes')) && (await p.$eval('#ncRes a', (a) => a.href)).startsWith('https://cafe.naver.com/runnercafe/'), '6 테스트 글 올림 → 올라간 글 링크');
  ok(last.club === '19801646' && last.menu === '125' && /^Bearer nat/.test(last.auth) && /x-www-form-urlencoded/.test(last.ct), '7 새 카페 주소에서 카페 19801646 · 게시판 125 · 토큰 · 폼 형식');
  ok(decodeURIComponent(q.get('subject')) === '[테스트] 기사 모집 "급구" & 확인' && decodeURIComponent(q.get('content')) === '첫 줄<br>둘째 줄 &lt;b&gt;' && /%25/.test(last.body) && !q.has('openyn'), '8 제목·내용 두 번 인코딩 · 줄바꿈 <br> · 태그는 글자로 · 전체 공개 안 하면 openyn 없음');
  await p.waitForFunction(() => /테스트/.test(document.querySelector('#ncLog').textContent), null, { timeout: 15000 }).catch(() => {});
  ok(/✅/.test(await p.textContent('#ncLog')) && /글 보기/.test(await p.textContent('#ncLog')), '9 최근 기록에 남음');
  // 방식 B · 전체 공개 · 옛 주소 · 접근 토큰 만료(401 한 번)
  await nv(p, { cafe: '401once' });
  await ev(p, 'cache_().put("nc:at", "natOld", 3000); "x"');
  await p.fill('#ncBoard', 'https://cafe.naver.com/ArticleList.nhn?search.clubid=30238047&search.menuid=47&search.boardtype=L');
  await p.check('#ncHow1'); await p.check('#ncOpen');
  await p.click('#ncSend'); await p.waitForFunction(() => !document.querySelector('#ncSend').disabled, null, { timeout: 30000 });
  g = await got(p); const l2 = g.got[g.got.length - 1], q2 = new URLSearchParams(l2.body);
  ok(/✅/.test(await p.textContent('#ncRes')) && g.got.length >= 3 && g.got[g.got.length - 2].auth === 'Bearer natOld' && l2.auth === 'Bearer nat2' && g.tok.some((x) => /^refresh_token:cid:sec$/.test(x)), '10 접근 토큰이 만료(401)면 갱신해서 한 번 더 → 성공');
  ok(l2.club === '30238047' && l2.menu === '47' && q2.get('openyn') === 'true' && q2.get('subject') === '[테스트] 기사 모집 "급구" & 확인' && !/%25/.test(l2.body), '11 옛 카페 주소 · 전체 공개 · 글자 방식 B(한 번 인코딩)');
  // 네이버 999 오류
  await nv(p, { cafe: '999' });
  await p.click('#ncSend'); await p.waitForFunction(() => !document.querySelector('#ncSend').disabled, null, { timeout: 30000 });
  ok(/❌ 네이버 오류 403 \/ 999/.test(await p.textContent('#ncRes')), '12 네이버 999 오류는 그대로 보여 줌');
  // 알아볼 수 없는 주소
  await p.fill('#ncBoard', 'https://cafe.naver.com/runnercafe'); g = await got(p); const n0 = g.got.length;
  await p.click('#ncSend'); await p.waitForTimeout(2500);
  g = await got(p);
  ok(g.got.length === n0, '13 게시판 번호가 없는 주소는 안 보냄');
  // 갱신 실패 → 다시 연결 안내
  await nv(p, { cafe: 'ok', refresh: 'fail' });
  await ev(p, 'cache_().remove("nc:at"); "x"');
  await p.fill('#ncBoard', '19801646/125');
  await p.click('#ncSend'); await p.waitForFunction(() => !document.querySelector('#ncSend').disabled, null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  ok(/다시 연결/.test(await p.textContent('#ncRes')) && /토큰 갱신 실패/.test(await p.textContent('#ncConn')), '14 갱신이 막히면 「다시 연결」 안내');
  // 연결 끊기
  await nv(p, { cafe: 'ok' });
  await p.click('#ncOff'); await p.waitForSelector('#ncGo:not([disabled])', { timeout: 20000 }); await p.waitForTimeout(800);
  const pr2 = JSON.parse(JSON.parse(await ev(p, 'JSON.stringify({ rt: props_().NC_RT || "", log: (props_().NC_LOG || "").length })')));
  ok(/연결 안 됨/.test(await p.textContent('#ncConn')) && !pr2.rt && pr2.log > 0 && g.tok.concat((await got(p)).tok).some((x) => /^delete:/.test(x)), '15 연결 끊기 → 토큰 지움 (기록은 남김)');
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 1500)); process.exitCode = 1; });
