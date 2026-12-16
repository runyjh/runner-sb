// (S746) 네이버식 편집창(글자 꾸미기 · 표 · 사진 · 붙여넣기)을 없애고 모집 포스터 편집으로 바꿈 → 이 시험은 해당 없음. 포스터 편집은 ts746-browser.js · 서버 정리(ncRich_)는 ts746-server.js
if (!process.env.OLD_EDITOR) { console.log('OK   해당 없음 — S746 으로 편집창이 포스터 편집으로 바뀜 (ts746-browser.js 가 대신)'); process.exit(0); }
// S626 카페 모집광고: 원본 글 가져오기 삭제 · 네이버식 편집창 (로컬 시험 서버 server3.js NC_KEYS=1 · 가짜 네이버 · 큰따옴표 거절 흉내)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (p, src) => JSON.parse(JSON.parse(await p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src)));
const nv = (p, o) => p.evaluate(async (o) => fetch('/__nv', { method: 'POST', body: JSON.stringify(o) }), o);
const got = async (p) => (await p.evaluate(async () => (await fetch('/__nvgot')).json())).got;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: +process.env.VW || 1400, height: 1300 } });
  await ctx.route('https://nid.naver.com/**', (r) => { const u = new URL(r.request().url()); return r.fulfill({ status: 302, headers: { location: u.searchParams.get('redirect_uri') + '?code=good&state=' + u.searchParams.get('state') } }); });
  const p = await ctx.newPage();
  const dialogs = [];
  p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  p.on('dialog', (d) => { dialogs.push(d.message()); const m = d.message(); d.accept(/표 크기/.test(m) ? '2x2' : /링크 주소/.test(m) ? 'https://open.kakao.com/o/runner' : /사진 주소/.test(m) ? 'https://cafeptthumb-phinf.pstatic.net/map/a.png' : undefined); });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(2500);
  await p.evaluate(async () => fetch('/__eval', { method: 'POST', body: 'const P = PropertiesService.getScriptProperties(); ["NC_RT","NC_INFO","NC_LOG","NC_ADS","NC_DONE","NC_POSTS"].forEach(function (k) { P.deleteProperty(k); }); "clean"' }));
  await nv(p, { cafe: 'ok', quote: true });
  // 예전 「원본 글」 광고 하나 (화면을 열면 원본을 읽어 내용으로 옮김)
  await ev(p, 'ncSetProps_({ NC_ADS: JSON.stringify([{ id: "adold", name: "예전 원본", src: "https://cafe.naver.com/runquick/3", subject: "", content: "", open: false, boards: [{ club: "31828942", menu: "2", url: "31828942/2", label: "" }], times: ["07:00"], days: [1,2,3,4,5,6,7], on: true }]) }); JSON.stringify(1)');
  await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => document.querySelector('.nav a[data-view="cafead"]').click());
  await p.waitForSelector('#ncGo', { timeout: 20000 }); await p.click('#ncGo');
  await p.waitForSelector('#ncAdList .nc-ad', { timeout: 30000 });
  await p.waitForTimeout(1500);
  const old = (await ev(p, 'JSON.stringify(ncAds_())'))[0];
  ok(!old.src && old.rich === true && old.subject === '🚚퀵플렉스 F_삼성1캠프 기사님 모집' && /<table>/.test(old.content) && /<img src='https:\/\/cafeptthumb/.test(old.content), '1 예전 원본 글 광고 → 원본을 한 번 읽어 제목 · 내용(표 · 지도 그림)으로 옮김 · 원본 주소는 지움');
  // 편집: 원본 글 칸 없음 · 편집창에 옮긴 내용
  await p.click('#ncAdList [data-nca="ed"]');
  await p.waitForSelector('#reEd', { timeout: 10000 });
  ok(!(await p.$('#ncESrc')) && !(await p.$('#ncEPeek')) && await p.$$eval('#reBar [data-re]', (L) => L.length) >= 20, '2 「원본 글」 칸 · [불러와 보기] 없음 · 편집 도구 20개 넘게');
  ok(await p.$eval('#reEd', (x) => !!x.querySelector('table') && !!x.querySelector('img')), '3 편집창에 옮긴 표 · 지도 그림이 보임');
  await p.click('#ncECancel');
  // 새 광고: 편집창으로 꾸미기
  await p.click('#ncAdNew'); await p.waitForSelector('#reEd');
  await p.fill('#ncEName', '편집창 광고'); await p.fill('#ncESubj', '[구인] "야간" 기사 모집');
  await p.click('#reEd'); await p.keyboard.type('삼성1캠프 기사 모집');
  await p.keyboard.press('Shift+Home'); await p.click('#reBar [data-re="bold"]');
  await p.selectOption('#reBar select[data-re="size"]', '24px');
  await p.$eval('#reBar input[data-re="fore"]', (x) => { x.value = '#e03131'; x.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.click('#reBar [data-re="justifyCenter"]');
  await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.click('#reBar [data-re="justifyLeft"]'); await p.keyboard.type('근무 "주 5일"');
  await p.keyboard.press('Enter'); await p.click('#reBar [data-re="table"]'); await p.waitForTimeout(300);
  await p.click('#reEd td'); await p.keyboard.type('근무지'); await p.click('#reBar [data-re="row"]'); await p.click('#reBar [data-re="col"]');
  await p.$eval('#reBar input[data-re="cell"]', (x) => { x.value = '#e7f5ff'; x.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.evaluate(() => { const ed = document.querySelector('#reEd'), t = ed.querySelector('table'); let n = t.nextElementSibling; if (!n) { n = document.createElement('p'); n.innerHTML = '<br>'; t.after(n); } const r = document.createRange(); r.setStart(n, 0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ed.focus(); ed.dispatchEvent(new Event('keyup')); });
  await p.click('#reBar [data-re="hr"]');
  await p.click('#reBar [data-re="imgurl"]'); await p.waitForTimeout(300);
  await p.click('#reBar [data-re="link"]'); await p.waitForTimeout(300);
  // 사진 올리기 (공개 저장소)
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#reBar [data-re="img"]')]);
  await fc.setFiles({ name: 'map.png', mimeType: 'image/png', buffer: PNG });
  await p.waitForFunction(() => /사진 1장을 넣었습니다/.test(document.querySelector('#reMsg').textContent), null, { timeout: 20000 }).catch(() => {});
  const st = await p.evaluate(async () => (await fetch('/__store')).json());
  ok(/사진 1장을 넣었습니다/.test(await p.textContent('#reMsg')) && st.keys.some((k) => /^cafe\/[A-Za-z0-9_-]+\.jpg$/.test(k[0])) && await p.$eval('#reEd', (x) => [...x.querySelectorAll('img')].some((i) => /__store\/get\/cafe\//.test(i.src))), '4 [사진]: 줄여서 공개 저장소(cafe/…)에 올리고 편집창에 그림');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT, fullPage: true });
  const edHtml = await p.$eval('#reEd', (x) => x.innerHTML);
  console.log(edHtml.slice(0, 1500));
  ok(/<b>|font-weight/.test(edHtml) && /font-size: 24px/.test(edHtml) && /<table/.test(edHtml) && (edHtml.match(/<tr/g) || []).length === 3 && (edHtml.match(/<td/g) || []).length === 9 && /<hr>/.test(edHtml) && !/<td>[^<]*<hr/.test(edHtml) && /open\.kakao\.com/.test(edHtml), '5 편집창: 굵게 · 크기 · 표 2x2 → 줄 · 칸 추가(3x3) · 구분선 · 링크');
  await p.click('#ncEBoards .nc-b [data-k="url"]'); await p.fill('#ncEBoards .nc-b [data-k="url"]', '31828942/2');
  await p.click('#ncESave'); await p.waitForTimeout(2500);
  const ad = (await ev(p, 'JSON.stringify(ncAds_())')).find((x) => x.name === '편집창 광고') || {};
  console.log(String(ad.content).slice(0, 1500));
  ok(ad.rich === true && !/"/.test(ad.content) && /<table border='1'/.test(ad.content) && /background-color:/.test(ad.content) && /<a href='https:\/\/open\.kakao\.com\/o\/runner' target='_blank'>/.test(ad.content) && /<img src='https:\/\/cafeptthumb/.test(ad.content), '6 저장: 허용한 태그만 · 큰따옴표 없음 · 표 칸 색 · 링크 · 사진 주소');
  // 올리기 (큰따옴표 거절 카페)
  const n0 = (await got(p)).length;
  await p.evaluate((id) => document.querySelector('.nc-ad[data-id="' + id + '"] [data-nca="now"]').click(), ad.id);
  await p.waitForTimeout(3500);
  const g = (await got(p)).slice(n0), body = g[0] ? decodeURIComponent(new URLSearchParams(g[0].body).get('content') || '') : '';
  ok(g.length === 1 && !/%2522/i.test(g[0].body) && /<table border='1'/.test(body) && /<hr>/.test(body), '7 [지금 올리기]: 큰따옴표 없이 올라감 · 표 · 구분선 그대로');
  ok(decodeURIComponent(new URLSearchParams(g[0].body).get('subject')) === "[구인] '야간' 기사 모집", '8 제목의 큰따옴표도 작은따옴표로');
  // 서버 정리 (공격 · 붙여 넣기)
  const cl = await ev(p, 'JSON.stringify(ncRich_(' + JSON.stringify('<p onclick="x()">a<script>alert(1)</script></p><img src="javascript:x"><img src="https://x.supabase.co/storage/v1/object/public/cafeimg/cafe/a.jpg" onerror="y()"><a href="javascript:z">b</a><iframe src="https://evil"></iframe><div class="se-module" data-linkdata=\'{"id":"1"}\'>c</div>') + '))');
  console.log(cl);
  ok(!/script|onclick|onerror|javascript|iframe|data-linkdata|class=/i.test(cl) && /<img src='https:\/\/x\.supabase\.co\/storage\/v1\/object\/public\/cafeimg\/cafe\/a\.jpg'>/.test(cl) && /<a>b<\/a>/.test(cl), '9 서버 정리: 스크립트 · on… · javascript: · iframe · 속성 JSON 은 뺌');
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 1500)); process.exitCode = 1; });
