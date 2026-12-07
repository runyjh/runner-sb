// S624 카페 모집광고: 원본 글이 403 / 999 → 본문 단순화(큰따옴표 없음) + [방식 찾기] (로컬 시험 서버 server3.js NC_KEYS=1 · 가짜 네이버: 큰따옴표 · 이모지 · 그림 거절 흉내)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (p, src) => JSON.parse(JSON.parse(await p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src)));
const nv = (p, o) => p.evaluate(async (o) => fetch('/__nv', { method: 'POST', body: JSON.stringify(o) }), o);
const got = async (p) => (await p.evaluate(async () => (await fetch('/__nvgot')).json())).got;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: +process.env.VW || 1400, height: 1100 } });
  await ctx.route('https://nid.naver.com/**', (r) => { const u = new URL(r.request().url()); return r.fulfill({ status: 302, headers: { location: u.searchParams.get('redirect_uri') + '?code=good&state=' + u.searchParams.get('state') } }); });
  const p = await ctx.newPage();
  const dialogs = [];
  p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  p.on('dialog', (d) => { dialogs.push(d.message()); d.accept(); });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(2500);
  await p.evaluate(async () => fetch('/__eval', { method: 'POST', body: 'const P = PropertiesService.getScriptProperties(); ["NC_RT","NC_INFO","NC_LOG","NC_ADS","NC_DONE","NC_POSTS"].forEach(function (k) { P.deleteProperty(k); }); "clean"' }));
  await nv(p, { cafe: 'ok', quote: true });
  await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => document.querySelector('.nav a[data-view="cafead"]').click());
  await p.waitForSelector('#ncGo', { timeout: 20000 }); await p.click('#ncGo');
  await p.waitForSelector('#ncAdBox:not(.hidden)', { timeout: 30000 });
  await ev(p, 'ncSetProps_({ NC_ADS: JSON.stringify([ncAdClean_({ name: "삼성1캠프", src: "https://cafe.naver.com/runquick/3", boards: [{ url: "31828942/2", label: "러너 로지스" }, { url: "30238047/847" }], times: ["07:00"], on: false })]) }); JSON.stringify(1)');
  await p.click('#ncReload'); await p.waitForSelector('#ncAdList .nc-ad', { timeout: 20000 });
  // 1) 큰따옴표를 거절하는 카페 → 단순화한 본문은 통과
  let n0 = (await got(p)).length;
  await p.click('#ncAdList [data-nca="now"]');
  await p.waitForFunction(() => /✅ 2\/2|❌/.test(document.querySelector('#ncAdList').textContent), null, { timeout: 30000 }).catch(() => {});
  let g = (await got(p)).slice(n0);
  ok(/✅ 2\/2/.test(await p.textContent('#ncAdList')) && g.length === 2 && !/%2522/i.test(g[0].body), '1 큰따옴표를 거절하는 카페에도 올라감 (본문에 " 없음)');
  const body = decodeURIComponent(new URLSearchParams(g[0].body).get('content'));
  ok(/<img src='https:\/\/cafeptthumb/.test(body) && /<table><tr><td>/.test(body) && body.length < 400, '2 본문: 표 · 지도 그림 남기고 짧게 (' + body.length + '자)');
  // 2) 이모지까지 거절 → [방식 찾기]: a 실패 → b(이모지 빼고) 성공 · 1건만
  await nv(p, { cafe: 'ok', quote: true, emoji: true });
  n0 = (await got(p)).length;
  await p.click('#ncAdList [data-nca="diag"]');
  await p.waitForFunction(() => !document.querySelector('#ncAdList [data-nca="diag"]').disabled, null, { timeout: 30000 });
  await p.waitForTimeout(800);
  g = (await got(p)).slice(n0);
  const ad = (await ev(p, 'JSON.stringify(ncAds_())'))[0];
  ok(g.length === 2 && g.every((x) => x.club === '31828942') && ad.fmt === 'b', '3 [방식 찾기]: 첫 게시판에만 · 원본 그대로 ❌ → 이모지 빼고 ✅ 에서 멈추고 저장 ' + JSON.stringify([g.length, g.map((x) => x.club), ad.fmt]));
  ok(dialogs.some((d) => /「이모지 빼고」 방식으로 올라갔습니다/.test(d) && /❌ 원본 그대로/.test(d)), '4 결과 알림: 어떤 방식이 됐는지');
  ok(/이모지 빼고/.test(await p.textContent('#ncAdList')), '5 목록에 방식 표시');
  const s2 = decodeURIComponent(new URLSearchParams(g[1].body).get('subject'));
  ok(!/[\u{1F000}-\u{1FAFF}]/u.test(s2) && /퀵플렉스/.test(s2), '6 이모지 뺀 제목 (' + s2 + ')');
  // 3) 저장된 방식으로 자동 올리기
  n0 = (await got(p)).length;
  const r = await ev(p, 'JSON.stringify(ncAdPost_(ncAds_()[0], "자동", "자동 07:00"))');
  ok(r.length === 2 && r.every((x) => x.ok), '7 이후 올리기는 저장된 방식(이모지 빼고)으로 → 2곳 성공');
  // 4) 그림까지 거절 → c(그림 빼고)
  await nv(p, { cafe: 'ok', quote: true, emoji: true, img: true });
  await ev(p, 'const L = ncAds_(); L[0].fmt = ""; ncSetProps_({ NC_ADS: JSON.stringify(L) }); JSON.stringify(1)');
  await p.click('#ncReload'); await p.waitForTimeout(1500);
  await p.click('#ncAdList [data-nca="diag"]');
  await p.waitForFunction(() => !document.querySelector('#ncAdList [data-nca="diag"]').disabled, null, { timeout: 30000 });
  ok((await ev(p, 'JSON.stringify(ncAds_()[0].fmt)')) === 'c', '8 그림까지 거절하면 「그림 빼고」');
  // 5) 모두 실패
  await nv(p, { cafe: '999' });
  await ev(p, 'const L = ncAds_(); L[0].fmt = ""; ncSetProps_({ NC_ADS: JSON.stringify(L) }); JSON.stringify(1)');
  n0 = (await got(p)).length;
  const t2 = await ev(p, 'var _x = null; try { _x = (function () { const L = ncAds_(), ad = L[0], b = ad.boards[0], out = []; ["a","b","c","d"].forEach(function (f) { const x = ncAdBody_(ad, f); out.push(ncPost_(b, x.subject, x.html, false, 2).ok); }); return out; })(); } catch (e) { _x = String(e); } JSON.stringify(_x)');
  ok(Array.isArray(t2) && t2.every((x) => x === false) && (await ev(p, 'JSON.stringify(ncAds_()[0].fmt || "")')) === '', '9 네이버가 모두 거절하면 방식은 저장 안 됨');
  // 6) 원본 바꾸면 방식 초기화
  await ev(p, 'const L = ncAds_(); L[0].fmt = "b"; ncSetProps_({ NC_ADS: JSON.stringify(L) }); JSON.stringify(1)');
  const kept = await ev(p, 'const o = ncAds_()[0]; JSON.stringify([ncAdClean_(Object.assign({}, o), o).fmt, ncAdClean_(Object.assign({}, o, { src: "https://cafe.naver.com/runquick/5" }), o).fmt])');
  ok(kept[0] === 'b' && kept[1] === '', '10 원본 주소가 그대로면 방식 유지 · 바꾸면 다시 찾음');
  if (process.env.SHOT) { await nv(p, { cafe: 'ok' }); await p.click('#ncReload'); await p.waitForTimeout(1500); await (await p.$('#ncAdBox')).screenshot({ path: process.env.SHOT }); }
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 1500)); process.exitCode = 1; });
