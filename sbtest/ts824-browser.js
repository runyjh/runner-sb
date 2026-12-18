// S824 관리자 「배송순서」 화면 (로컬 시험 서버 _uisrv.js · 네이버 좌표는 가짜로 끼움 · 지도 스크립트 없이 간단한 그림)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = (p, src) => p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src);
// 목동7단지 근처 (대략) — 이름 → 좌표
const PT = { 출발: [37.5265, 126.8650], 701: [37.5305, 126.8745], 702: [37.5296, 126.8743], 703: [37.5288, 126.8741], 712: [37.5306, 126.8715], 713: [37.5304, 126.8700], 715: [37.5300, 126.8670], 721: [37.5282, 126.8661], 723: [37.5268, 126.8657], 730: [37.5262, 126.8700] };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept());
  let geoCalls = 0;
  await ctx.route('**/sbfake/functions/v1/api*', async (r) => {
    const body = JSON.parse(r.request().postData() || '{}');
    if (body.fn === 'adm_rtConfig') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ out: { ok: true, mapId: '', geo: true }, T: {} }) });
    if (body.fn === 'adm_rtGeocode') {
      geoCalls++;
      const rows = body.args[1].map((q) => { const k = (q.match(/(출발|\d{3})/) || [])[1]; const c = PT[k]; return c && !/없는/.test(q) ? { q, ok: true, lat: c[0], lng: c[1] } : { q, ok: false, err: '주소를 찾지 못했습니다' }; });
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ out: { ok: true, rows }, T: {} }) });
    }
    return r.fallback();
  });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await ev(p, "if (!adminByLogin_('boss')) appendObj_(SH.ADMINS, { id: 'A9', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); 'ok'");
  await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  ok(await p.$('.nav a[data-view="rtplan"]') !== null, '1 운영 메뉴에 「배송순서」');
  await p.evaluate(() => document.querySelector('.nav a[data-view="rtplan"]').click());
  await p.waitForSelector('#view-rtplan:not(.hidden)', { timeout: 10000 }); await p.waitForTimeout(800);
  await p.click('#gdTabs [data-gt="auto"]'); await p.waitForTimeout(300); // (S830) 예전 기능은 「구역 노선 자동」 탭에
  ok(/연결됨/.test(await p.textContent('#rpKey')), '2 「네이버 지도 연결됨」 표시');
  const lines = ['서울 양천구 목동동로 출발 주차장'].concat(['701', '702', '703', '712', '713', '715', '721', '723', '730'].map((n) => n + '동 | 서울 양천구 목동서로 ' + n)).concat(['999동 | 없는 주소']);
  await p.fill('#rpIn', lines.join('\n'));
  await p.click('#rpGo'); await p.waitForSelector('#rpOut li', { timeout: 10000 });
  const items = await p.$$eval('#rpOut li', (ls) => ls.map((l) => l.innerText.split('\n')[1]));
  ok(items.length === 9 && /이동 [\d.]+(k?m)/.test(await p.textContent('#rpSum')), '3 찾은 9곳 순서 · 이동 거리 (' + await p.textContent('#rpSum') + ')');
  ok(/못 찾은 주소 1곳: 999동/.test(await p.textContent('#rpErr')), '4 못 찾은 주소는 따로 알려 줌');
  ok(items[0] === '723동' && items.indexOf('701동') > items.indexOf('715동'), '5 출발(남서쪽 입구)에서 가까운 723동부터 · 멀리 있는 701동은 뒤 (' + items.join(' → ') + ')');
  ok((await p.$$('#rpMap svg circle')).length === 10, '6 지도 스크립트가 없으면 간단한 그림 (출발 + 9곳)');
  if (process.env.SHOT) await (await p.$('#view-rtplan')).screenshot({ path: process.env.SHOT });
  await p.selectOption('#rpWho', '2'); await p.waitForTimeout(1500);
  const hd = await p.$$eval('#rpOut .rp-hd', (h) => h.map((x) => x.innerText));
  ok(hd.length === 2 && /기사 1/.test(hd[0]) && /기사 2/.test(hd[1]) && (await p.$$('#rpOut li')).length === 9, '7 2명이면 둘로 나눠 각자 순서 (' + hd.map((x) => x.replace(/\s+/g, ' ')).join(' / ') + ')');
  await p.fill('#rpIn', '출발만 한 줄'); await p.click('#rpGo'); await p.waitForTimeout(300);
  ok(/첫 줄에 출발 주소/.test(await p.textContent('#rpErr')), '8 한 줄만 넣으면 안내');
  ok(geoCalls === 2, '9 주소 찾기는 「주소 찾고 순서 짜기」·「기사 수 바꾸기」 때만 (' + geoCalls + ')');
  ok(!errs.length, '10 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
