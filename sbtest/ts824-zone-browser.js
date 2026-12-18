// S824 관리자 「배송순서」 구역으로 짜기 (로컬 시험 서버 _uisrv.js · 네이버 지도 · 골목 목록 · 길찾기는 가짜로 끼움)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = (p, src) => p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src);
// 가짜 동네: 가로 5줄 · 세로 5줄 골목 (60m 간격) · 세로 3번째 줄은 북쪽으로만 가는 일방통행
const LAT0 = 37.478, LNG0 = 127.05, DY = 60 / 110540, DX = 60 / (111320 * Math.cos(LAT0 * Math.PI / 180));
const ways = [];
for (let i = 0; i < 5; i++) { const g = []; for (let j = 0; j < 5; j++) g.push([LAT0 + i * DY, LNG0 + j * DX]); ways.push({ o: 0, g }); } // 실제 자료처럼 갈림길마다 점을 같이 씀
for (let j = 0; j < 5; j++) { const g = []; for (let i = 0; i < 5; i++) g.push([LAT0 + i * DY, LNG0 + j * DX]); ways.push({ o: j === 2 ? 1 : 0, g }); }
const R6 = (x) => Math.round(x * 1e6) / 1e6; ways.forEach((w) => { w.g = w.g.map((p) => [R6(p[0]), R6(p[1])]); });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept(d.type() === 'prompt' ? '시험구역' : undefined));
  await p.addInitScript(() => {
    // 가짜 네이버 지도: 만든 것들을 window.__nv 에 모아 둠
    const all = []; window.__nv = all;
    class LL { constructor(a, b) { this._a = a; this._b = b; } lat() { return this._a; } lng() { return this._b; } }
    class Ov { constructor(o) { this.o = o; this.on = !!o.map; this.kind = this.constructor.name; all.push(this); } setOptions(x) { Object.assign(this.o, x); } setMap(m) { this.on = !!m; } getPosition() { return this.o.position; } }
    class Map2 { constructor(el, o) { this.o = o; el.innerHTML = '<div id="fakeMap" style="height:100%;background:#dde3ea"></div>'; window.__map = this; } fitBounds(bd) { this.fit = bd; } setCenter(c) { this.center = c; } setZoom(z) { this.zoom = z; } panTo() {} autoResize() { this.rs = (this.rs || 0) + 1; } }
    window.naver = { maps: { Map: Map2, LatLng: LL, Point: class { constructor(x, y) { this.x = x; this.y = y; } }, LatLngBounds: class { constructor() { this.n = 0; } extend() { this.n++; } },
      Polyline: class Polyline extends Ov {}, Polygon: class Polygon extends Ov {}, Marker: class Marker extends Ov {},
      Event: { addListener(obj, name, fn) { const L = (obj.__ls = obj.__ls || {}); (L[name] = L[name] || []).push(fn); (obj.__l = obj.__l || {})[name] = (e) => L[name].forEach((f) => f(e)); } } } }; // 진짜 지도처럼 같은 일에 여러 개를 걸 수 있음
    window.__click = (lat, lng) => window.__map.__l.click({ coord: new LL(lat, lng) });
  });
  const seen = { roads: 0, drive: [], save: null, geo: 0 }; let driveMode = 'ok', zones = [];
  await ctx.route('**/sbfake/functions/v1/api*', async (r) => {
    const body = JSON.parse(r.request().postData() || '{}'), out = (o) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ out: o, T: {} }) });
    if (body.fn === 'adm_rtConfig') return out({ ok: true, mapId: '', geo: true });
    if (body.fn === 'adm_rtZones') return out({ ok: true, zones });
    if (body.fn === 'adm_rtZoneSave') { seen.save = body.args; zones = [{ name: body.args[1], poly: body.args[2], start: body.args[3] }]; return out({ ok: true, zones }); }
    if (body.fn === 'adm_rtZoneDel') { zones = []; return out({ ok: true, zones }); }
    if (body.fn === 'adm_rtRoads') { seen.roads++; return out({ ok: true, ways }); }
    if (body.fn === 'adm_rtGeocode') { seen.geo++; return out({ ok: true, rows: body.args[1].map((q) => /개포로24길/.test(q) ? { q, ok: true, lat: 37.4790, lng: 127.0500 } : { q, ok: true, lat: 37.4790 - 398 * 0.7582 / 110540, lng: 127.0500 - 153 * 0.7582 / (111320 * Math.cos(37.479 * Math.PI / 180)) }) }); }
    if (body.fn === 'adm_rtDrive') {
      const pts = body.args[1]; seen.drive.push(pts.length);
      if (driveMode === '403') return out({ ok: false, msg: '네이버 지도 열쇠가 맞지 않거나 Directions 15 를 켜지 않았습니다 (403)' });
      if (driveMode === 'none' && seen.drive.length === 1) return out({ ok: true, none: true, why: '경로 없음' });
      return out({ ok: true, path: pts, dist: 500, dur: 120 });
    }
    return r.fallback();
  });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await ev(p, "if (!adminByLogin_('boss')) appendObj_(SH.ADMINS, { id: 'A9', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); 'ok'");
  await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => document.querySelector('.nav a[data-view="rtplan"]').click());
  await p.waitForSelector('#view-rtplan:not(.hidden)', { timeout: 10000 }); await p.waitForTimeout(800);
  await p.click('#gdTabs [data-gt="auto"]'); await p.waitForTimeout(300); // (S830) 예전 기능은 「구역 노선 자동」 탭에
  ok(await p.$('#fakeMap') !== null && (await p.$$eval('#rzSel option', (o) => o.map((x) => x.textContent))).some((t) => /개포4동 519AB/.test(t)), '1 메뉴를 열면 네이버 지도 · 구역 고르기에 「(그림) 개포4동 519AB」');
  // (S827) 지도 크기: 창 아래 끝까지 · 창 크기가 바뀌면 따라감
  const box = async () => p.evaluate(() => { const r = document.querySelector('#rpMap').getBoundingClientRect(); return { h: Math.round(r.height), bottom: Math.round(r.bottom + window.scrollY), vh: window.innerHeight, rs: window.__map.rs || 0 }; });
  const b1 = await box();
  ok(b1.h >= 320 && b1.bottom <= b1.vh && b1.bottom >= b1.vh - 60, '1-1 지도가 창 아래 끝까지 (높이 ' + b1.h + ' · 창 ' + b1.vh + ')');
  await p.setViewportSize({ width: 1900, height: 1300 }); await p.waitForTimeout(500); const b2 = await box();
  ok(b2.h > b1.h + 200 && b2.bottom <= b2.vh && b2.bottom >= b2.vh - 60 && b2.rs > b1.rs, '1-2 창이 커지면 지도도 커짐 (' + b1.h + ' → ' + b2.h + ') · 네이버 지도에 크기 알림');
  await p.setViewportSize({ width: 1100, height: 600 }); await p.waitForTimeout(500); const b3 = await box();
  ok(b3.h >= 320 && b3.h < b1.h, '1-3 창이 작아지면 지도도 작아짐 (최소 320 · ' + b3.h + ')');
  await p.setViewportSize({ width: 800, height: 1000 }); await p.waitForTimeout(500); const b4 = await box();
  ok(Math.abs(b4.h - 620) <= 2, '1-4 좁은 화면(한 줄 배치)은 창 높이의 62% (' + b4.h + ')');
  await p.setViewportSize({ width: 1400, height: 1000 }); await p.waitForTimeout(500);
  // 계산만: 일방통행 · 구역 밖은 정차 없음
  const calc = await p.evaluate((ways) => {
    const m = (i, j) => ({ lat: ways[i].g[0][0] + 0, lng: ways[5 + j].g[0][1] });
    const poly = [{ lat: ways[1].g[0][0] - 0.0002, lng: ways[6].g[0][1] - 0.0002 }, { lat: ways[3].g[0][0] + 0.0002, lng: ways[6].g[0][1] - 0.0002 }, { lat: ways[3].g[0][0] + 0.0002, lng: ways[8].g[0][1] + 0.0002 }, { lat: ways[1].g[0][0] - 0.0002, lng: ways[8].g[0][1] + 0.0002 }];
    const G = RZ.graph(ways, poly, 10, 12), st = RZ.stops(G, 30), s = RZ.nearest(G, m(0, 0)), od = RZ.order(G, s, st);
    const outside = st.filter((i) => !RZ.inPoly(G.N[i], poly) && RZ.edgeDist(G.N[i], poly) > 6).length;
    // 구역 선을 따라 난 길(선에서 8m 밖 · 나란함)은 넣고 · 그 선을 가로질러 나가는 길목은 넣지 않음
    const x1 = ways[6].g[0][1] + 8 / 88300, polyB = [{ lat: poly[0].lat, lng: x1 }, { lat: poly[1].lat, lng: x1 }, poly[2], poly[3]], GB = RZ.graph(ways, polyB, 10, 12), stB = RZ.stops(GB, 30);
    const onCol = stB.filter((i) => Math.abs(GB.N[i].lng - ways[6].g[0][1]) < 1e-6).length, west = stB.filter((i) => GB.N[i].lng < ways[6].g[0][1] - 1e-6).length;
    // 일방통행 줄(세로 3번째): 남 → 북 은 가깝고 북 → 남 은 돌아가야 함
    const a = RZ.nearest(G, m(1, 2)), bN = RZ.nearest(G, m(2, 2));
    return { n: st.length, ord: od.order.length, drop: od.drop, outside, up: RZ.dij(G, a)[bN], down: RZ.dij(G, bN)[a], m: od.m, uniq: new Set(od.order).size, onCol, west, dup: RZ.overlap([{ lat: 1, lng: 1 }, { lat: 1.001, lng: 1 }, { lat: 1, lng: 1 }, { lat: 1, lng: 1.001 }]) };
  }, ways);
  ok(calc.n > 15 && calc.ord === calc.n && calc.uniq === calc.n && calc.drop === 0 && calc.outside === 0, '2 구역 안 길에만 정차 자리 · 모두 한 번씩 (' + calc.n + '곳 · 길 따라 ' + Math.round(calc.m) + 'm)');
  ok(Math.abs(calc.up - 60) < 2 && calc.down > 170, '3 일방통행은 한쪽으로만 (정방향 ' + Math.round(calc.up) + 'm · 반대는 돌아서 ' + Math.round(calc.down) + 'm)');
  ok(calc.m < 1000, '4 같은 길을 되도록 다시 지나지 않음 (구역 안 골목 720m · 격자라 240m 는 어쩔 수 없이 겹침 → 길 따라 ' + Math.round(calc.m) + 'm · 고치기 전 1283m)');
  ok(calc.onCol >= 3 && calc.west === 0, '4-1 구역 선을 따라 난 길은 넣고(' + calc.onCol + '곳) · 선을 가로질러 나가는 길목은 안 넣음');
  ok(Math.abs(calc.dup - 110.54) < 1, '4-3 겹치는 거리 계산: 갔다가 되돌아온 길만 셈 (' + Math.round(calc.dup) + 'm)');
  // 큰 구역 (가로세로 1km · 골목 21 × 21줄): 정차 자리는 240곳 안으로 줄이고 · 계산이 오래 걸리지 않음
  const big = await p.evaluate(() => {
    const L0 = 37.47, G0 = 127.04, dy = 50 / 110540, dx = 50 / 88300, W = [];
    for (let i = 0; i <= 20; i++) { const a = [], b2 = []; for (let j = 0; j <= 20; j++) { a.push([+(L0 + i * dy).toFixed(6), +(G0 + j * dx).toFixed(6)]); b2.push([+(L0 + j * dy).toFixed(6), +(G0 + i * dx).toFixed(6)]); } W.push({ o: 0, g: a }); W.push({ o: i % 4 === 1 ? 1 : 0, g: b2 }); }
    const poly = [{ lat: L0 + 2 * dy, lng: G0 + 2 * dx }, { lat: L0 + 18 * dy, lng: G0 + 2 * dx }, { lat: L0 + 18 * dy, lng: G0 + 18 * dx }, { lat: L0 + 2 * dy, lng: G0 + 18 * dx }];
    const t0 = performance.now(), G = RZ.graph(W, poly, 10, 12); let gap = 30, st = RZ.stops(G, gap); while (st.length > 240) { gap = Math.round(gap * 1.25); st = RZ.stops(G, gap); }
    const od = RZ.order(G, RZ.nearest(G, poly[0]), st);
    return { ms: Math.round(performance.now() - t0), nodes: G.N.length, n: st.length, gap, ord: od.order.length, drop: od.drop, km: (od.m / 1000).toFixed(1) };
  });
  ok(big.n <= 240 && big.ord + big.drop === big.n - (big.ord + big.drop === big.n ? 0 : 1) && big.ms < 20000, '4-2 큰 구역: 점 ' + big.nodes + '개 · 정차 ' + big.n + '곳(간격 ' + big.gap + 'm) · ' + big.km + 'km · 계산 ' + big.ms + 'ms');
  // 구역 그리기 → 출발지 → 노선
  await p.click('#rzGo'); ok(/먼저 구역/.test(await p.textContent('#rzHint')), '5 구역 없이 누르면 안내');
  await p.click('#rzDraw');
  const C = [[LAT0 + DY - 0.0002, LNG0 + DX - 0.0002], [LAT0 + 3 * DY + 0.0002, LNG0 + DX - 0.0002], [LAT0 + 3 * DY + 0.0002, LNG0 + 3 * DX + 0.0002], [LAT0 + DY - 0.0002, LNG0 + 3 * DX + 0.0002], [LAT0, LNG0]];
  for (const c of C) await p.evaluate(([a, b2]) => window.__click(a, b2), c);
  ok(await p.evaluate(() => window.__nv.filter((o) => o.on && o.kind === 'Marker').length) === 5, '6 누른 자리마다 모서리 점');
  await p.evaluate(() => { const mk = window.__nv.filter((o) => o.on && o.kind === 'Marker'); mk[4].__l.click(); });
  ok(await p.evaluate(() => window.__nv.filter((o) => o.on && o.kind === 'Marker').length === 4 && window.__nv.filter((o) => o.on && o.kind === 'Polygon').length === 1), '7 찍은 점을 누르면 지워짐 · 구역 선은 하나');
  await p.click('#rzDraw'); await p.click('#rzStart'); await p.evaluate(([a, b2]) => window.__click(a, b2), [LAT0, LNG0]);
  ok(await p.getAttribute('#rzStart', 'aria-pressed') === 'false' && await p.evaluate(() => window.__nv.some((o) => o.on && o.o.title === '출발')), '8 출발지 찍기');
  await p.click('#rzGo'); await p.waitForSelector('#rpOut .rp-hd', { timeout: 15000 });
  const sum = await p.textContent('#rpOut .rp-hd'), nMk = await p.evaluate(() => window.__nv.filter((o) => o.on && o.kind === 'Marker' && /번$/.test(o.o.title)).length);
  ok(nMk === calc.n && new RegExp('정차 ' + calc.n + '곳').test(sum) && /운전 약 \d+분/.test(sum), '9 노선: 번호 ' + nMk + '개 · ' + sum.replace('구역 노선', ''));
  const exp = Math.ceil(calc.n / 16);
  ok(seen.roads === 1 && seen.drive.length === exp && seen.drive.every((n) => n >= 2 && n <= 17) && seen.drive.reduce((t, n) => t + n - 1, 0) === calc.n, '10 네이버 길찾기는 17곳씩 끊어 ' + exp + '번 (' + seen.drive.join(', ') + ')');
  const ln = await p.evaluate(() => { const pl = window.__nv.filter((o) => o.on && o.kind === 'Polyline'), mk = window.__nv.filter((o) => o.on && o.kind === 'Marker' && /번$/.test(o.o.title));
    const end = (o) => { const q = o.o.path[o.o.path.length - 1]; return q.lat().toFixed(6) + ',' + q.lng().toFixed(6); }, pos = (o) => o.o.position.lat().toFixed(6) + ',' + o.o.position.lng().toFixed(6);
    let joined = true; for (let i = 1; i < pl.length; i++) { const a = pl[i - 1].o.path, b = pl[i].o.path; if (a[a.length - 1].lat() !== b[0].lat() || a[a.length - 1].lng() !== b[0].lng()) joined = false; }
    return { n: pl.length, mk: mk.length, joined, same: pl.every((o, i) => o.o.strokeColor === rzCol(i + 1) && end(o) === pos(mk[i])), c1: pl[0].o.strokeColor, c15: pl[14].o.strokeColor }; });
  ok(ln.n === ln.mk && ln.joined && ln.same && ln.c1 !== ln.c15, '11 노선 선: 정차 자리마다 끊어 그 번호 색으로 (' + ln.n + '토막 · 끊긴 곳 없이 이어짐 · 1번 ' + ln.c1 + ' · 15번 ' + ln.c15 + ')');
  const col = await p.evaluate(() => { const d = (a, b) => { const h = (x) => [1, 3, 5].map((k) => parseInt(x.slice(k, k + 2), 16)), A = h(a), B = h(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
    const mk = window.__nv.filter((o) => o.on && o.kind === 'Marker' && /번$/.test(o.o.title)).map((o) => (o.o.icon.content.match(/background:(#[0-9a-f]{6})/) || [])[1]);
    let maxStep = 0; for (let n = 1; n < 80; n++) maxStep = Math.max(maxStep, d(rzCol(n), rzCol(n + 1)));
    return { c5: rzCol(5), c15: rzCol(15.5), c25: rzCol(25.5), c85: rzCol(85.5), far: d(rzCol(5), rzCol(15)), maxStep, mk5: mk[4], mk15: mk[14], lg: document.querySelectorAll('#rzLegend span').length, n: mk.length }; });
  ok(col.c5 === '#1b64da' && col.c15 === '#0f9d58' && col.c25 === '#e37400' && col.c85 === '#1b64da' && col.far > 100, '11-0 번호 색: 10곳마다 다른 색 (5번 ' + col.c5 + ' · 15번쯤 ' + col.c15 + ' · 25번쯤 ' + col.c25 + ' · 8묶음 뒤 처음 색으로)');
  ok(col.maxStep < 40 && col.mk5 === col.c5 && col.mk15 !== col.mk5 && col.lg === Math.ceil(col.n / 10), '11-00 옆 번호끼리는 색이 조금씩만 달라짐(부드럽게 · 가장 큰 차이 ' + Math.round(col.maxStep) + ' / 441) · 지도 번호에 적용 · 색 안내 ' + col.lg + '칸');
  ok(/같은 길을 다시 지나는 거리 약/.test(await p.textContent('#rpOut')), '11-1 겹치는 거리를 알려 줌');
  await p.evaluate(() => { const el = document.querySelector('#rzW'); el.value = 9; el.dispatchEvent(new Event('input', { bubbles: true })); });
  ok(await p.evaluate(() => window.__nv.filter((o) => o.on && o.kind === 'Polyline').every((o) => o.o.strokeWeight === 9) && document.querySelector('#rzWv').textContent === '9' && localStorage.getItem('runner.rzW') === '9'), '11-2 선 두께를 바꾸면 그려진 노선에 바로 적용 · 기억');
  if (process.env.SHOT) await (await p.$('#view-rtplan')).screenshot({ path: process.env.SHOT });
  // 저장 · 다시 고르기 · 지우기
  await p.click('#rzSave'); await p.waitForTimeout(600);
  ok(seen.save && seen.save[1] === '시험구역' && seen.save[2].length === 4 && seen.save[3] && await p.inputValue('#rzSel') === 'z:시험구역', '12 구역 저장 (이름 · 모서리 4개 · 출발지) → 목록에 나옴');
  await p.click('#rzClear');
  ok(await p.evaluate(() => window.__nv.filter((o) => o.on).length) === 0, '13 지우기: 지도 위 선 · 점 모두 없어짐');
  await p.selectOption('#rzSel', 'z:시험구역'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.__nv.filter((o) => o.on && o.kind === 'Polygon').length === 1 && window.__nv.filter((o) => o.on && o.kind === 'Marker').length === 5 && !!window.__map.fit), '14 저장한 구역을 고르면 구역 · 출발지가 다시 그려짐');
  // 길찾기 실패
  seen.drive = []; driveMode = 'none'; await p.click('#rzGo'); await p.waitForFunction(() => /직선으로/.test(document.querySelector('#rzHint').textContent), null, { timeout: 15000 });
  ok(/안 된 구간 1곳/.test(await p.textContent('#rzHint')) && seen.roads === 1, '15 길찾기가 안 된 구간은 직선으로 잇고 알려 줌 · 골목 목록은 다시 안 받음');
  seen.drive = []; driveMode = '403'; await p.click('#rzGo'); await p.waitForFunction(() => /Directions 15/.test(document.querySelector('#rzHint').textContent), null, { timeout: 15000 });
  ok(seen.drive.length === 1, '16 열쇠 오류면 한 번만 묻고 멈춤 (순서만 표시)');
  // 그림 구역
  driveMode = 'ok'; await p.selectOption('#rzSel', 'i:0'); await p.waitForFunction(() => /그림에서 읽은/.test(document.querySelector('#rzHint').textContent), null, { timeout: 10000 });
  const fit = await p.evaluate(() => { const pg = window.__nv.filter((o) => o.on && o.kind === 'Polygon')[0].o.paths[0]; return { n: pg.length, lat: pg[0].lat(), lng: pg[0].lng() }; });
  const eLat = 37.4790 - (175 - 348) * 0.7582 / 110540, eLng = 127.05 + (225 - 852) * 0.7582 / (111320 * Math.cos(37.479 * Math.PI / 180));
  ok(fit.n === 9 && Math.abs(fit.lat - eLat) * 110540 < 3 && Math.abs(fit.lng - eLng) * 88000 < 3 && seen.geo === 1, '17 그림 구역: 그림 속 건물 2곳 주소로 맞춰 모서리 9개를 지도에 올림 (오차 3m 안)');
  await p.click('#rzDel'); ok(/저장해 둔 구역/.test(await p.textContent('#rzHint')), '18 그림 구역은 [삭제] 대상이 아님');
  ok(!errs.length, '19 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
