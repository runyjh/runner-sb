// S830 배송 가이드 — 관리자 편집(지도에 선 · 핀) → 저장 → 기사앱에서 보기 (로컬 시험 서버 _uisrv.js · 네이버 지도는 가짜로 끼움 · 서버는 진짜 코드)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); try { d = JSON.parse(d); if (typeof d === 'string') d = JSON.parse(d); } catch (e) { /* 글자 그대로 */ } return d; };
const STUB = () => {
  const all = []; window.__nv = all;
  class LL { constructor(a, b) { this._a = a; this._b = b; } lat() { return this._a; } lng() { return this._b; } }
  class Ov { setPath(x) { this.o.path = x; } constructor(o) { this.o = o; this.on = !!o.map; this.kind = this.constructor.name; all.push(this); } setOptions(x) { Object.assign(this.o, x); } setMap(m) { this.on = !!m; } getPosition() { return this.o.position; } }
  class Map2 { constructor(el, o) { if (o.gl && window.__noGl) throw new Error('no webgl'); el.style.position = 'relative'; el.style.overflow = 'hidden'; /* 진짜 네이버 지도처럼 */ this.el = el; this.sz = { width: 0, height: 0 }; /* 진짜 지도처럼 처음 크기를 잘못 알 수 있음 */ this.o = o; this.zoom = o.zoom; el.innerHTML = '<div id="fakeMap" style="height:100%;background:#dde3ea"></div>'; window.__map = this; } getSize() { return this.sz; } autoResize() { this.sz = { width: this.el.clientWidth, height: this.el.clientHeight }; } setOptions(k, v) { this.opt = this.opt || {}; this.opt[k] = v; } fitBounds(b) { this.fit = b; } setCenter(c) { this.center = c; } setZoom(z) { this.zoom = z; if (this.__l && this.__l.zoom_changed) this.__l.zoom_changed(z); } getZoom() { return this.zoom; } panTo(c) { this.pan = c; } }
  window.naver = { maps: { Map: Map2, LatLng: LL, Point: class { constructor(x, y) { this.x = x; this.y = y; } }, LatLngBounds: class { extend() {} }, Polyline: class Polyline extends Ov {}, Polygon: class Polygon extends Ov {}, Circle: class Circle extends Ov {}, Marker: class Marker extends Ov {},
    Event: { addListener(obj, name, fn) { const L = (obj.__ls = obj.__ls || {}); (L[name] = L[name] || []).push(fn); (obj.__l = obj.__l || {})[name] = (e) => L[name].forEach((f) => f(e)); } } } };
  window.__click = (lat, lng) => { if (window.GD) GD.ovT = 0; window.__map.__l.click({ coord: new LL(lat, lng) }); }; // 사람이 따로 누르는 톡은 0.4초 넘게 떨어져 있음 (S856 겹침 막기는 16-18 에서 따로 봄)
  window.__on = (kind) => all.filter((o) => o.on && o.kind === kind);
};
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts790-setup.txt', 'utf8'));
  await evq("PropertiesService.getScriptProperties().deleteProperty && PropertiesService.getScriptProperties().deleteProperty('GD_LIST'); _props = null; 'ok'");
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 } });
  const p = await ctx.newPage(); await p.addInitScript(STUB);
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await evq("if (!adminByLogin_('boss')) appendObj_(SH.ADMINS, { id: 'A9', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); 'ok'");
  await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  ok(await p.textContent('.nav a[data-view="rtplan"]') === '배송가이드', '1 메뉴 이름 「배송가이드」');
  await p.evaluate(() => document.querySelector('.nav a[data-view="rtplan"]').click());
  await p.waitForSelector('#view-rtplan:not(.hidden)', { timeout: 10000 }); await p.waitForTimeout(900);
  ok(await p.isVisible('#gdTools') && await p.$('#fakeMap') !== null && await p.$('#gdTabs') === null && await p.$('#rzGo') === null && await p.$('#rpIn') === null && !/구역 노선|주소 찾고 순서/.test(await p.textContent('#view-rtplan')), '2 지도 · 편집 도구만 (S831: 「구역 노선 자동」 · 주소 순서는 없앰)');
  const css = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'rp-grid'; document.body.appendChild(d); const g = getComputedStyle(d).gridTemplateColumns; d.remove(); const st = document.querySelector('#view-rtplan style').textContent; return { loose: /(^|[\s}])\.rp-(grid|bar|n|hd|list)\b[^{]*\{/.test(st.replace(/#view-rtplan [^{]*\{[^}]*\}/g, '')), g }; });
  ok(!css.loose, '3 이 화면의 꾸밈이 다른 화면(정산 리포트의 .rp-grid · .rp-bar)에 새지 않음');
  const A = [37.4790, 127.0500];
  const mk = (re) => p.evaluate((re) => window.__on('Marker').filter((m) => new RegExp(re).test(m.o.icon.content)).length, re);
  const fire = (kind, idx, ev) => p.evaluate(([kind, idx, ev]) => window.__on(kind)[idx].__l[ev](), [kind, idx, ev]);
  // (S836) 확대 막대 없음 · 벡터 지도(gl) · 지도 종류 표시
  ok(await p.evaluate(() => window.__map.o.gl === true && window.__map.o.zoomControl === false) && await p.$('#gdZoom') === null && await p.$('#gdZ') === null, '3-1 지도는 벡터 지도(gl)로 · 확대 막대 · 네이버 확대 단추 없음 (두 손가락 · 휠로 조절)');
  await p.waitForFunction(() => /그림 지도|벡터 지도/.test(document.querySelector('#rpKey').textContent), null, { timeout: 9000 }).catch(() => {});
  const k1 = await p.textContent('#rpKey');
  await p.evaluate(() => { document.querySelector('#rpMap').appendChild(document.createElement('canvas')); }); await p.waitForTimeout(5000);
  ok(/그림 지도 \(이 기기는 그래픽 가속이 꺼져/.test(k1) && /벡터 지도$/.test(await p.textContent('#rpKey')), '3-2 지금 뜬 지도가 벡터인지 그림인지 오른쪽 위에 알려 줌 (그림 지도면 까닭도)');
  // 7 새 가이드: 노선관리의 노선에서 고름
  await p.waitForFunction(() => document.querySelectorAll('#gdRoute option').length > 1, null, { timeout: 15000 }).catch(() => {});
  const ro = (await p.$$eval('#gdRoute option', (o) => o.map((x) => [x.value, x.textContent]))).filter((x) => x[0].indexOf('C:') !== 0); // (S882) 「캠프 공통」 칸은 빼고 노선만
  ok(ro.length > 1 && ro[0][0] === '' && /\S+ \S+/.test(ro[1][1]), '4 [노선에서 고르기]에 노선관리의 노선이 나옴 (' + (ro.length - 1) + '개 · 예: ' + (ro[1] || [])[1] + ')');
  await p.selectOption('#gdRoute', ro[1][0]);
  ok(await p.inputValue('#gdName') === ro[1][1] && await p.evaluate(() => GD.cur.rk) === ro[1][0], '5 노선을 고르면 가이드 이름이 그 노선 이름으로');
  const NAME = ro[1][1];
  // 번호 핀 · 번호 직접 넣기
  await p.click('#gdTools [data-tool="num"]');
  await p.evaluate(([a, c]) => { window.__click(a, c); window.__click(a + 0.001, c + 0.001); }, A);
  ok(await mk('gd-pin') === 2 && await p.evaluate(() => [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join()) === '1,2' && /번호 핀 2번/.test(await p.textContent('#gdPT')), '6 번호 핀: 지도를 누를 때마다 1 · 2 … · 방금 놓은 핀이 오른쪽에 열림');
  await p.fill('#gdNum', '7'); await p.dispatchEvent('#gdNum', 'change');
  ok(await p.evaluate(() => [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join()) === '1,7' && await mk('gd-pin on[^>]*>7<') === 1 && /자동 \(2\)/.test(await p.getAttribute('#gdNum', 'placeholder')), '7 번호를 직접 넣으면 지도 · 목록의 숫자가 바뀜 (비우면 자동 2)');
  await p.fill('#gdNum', ''); await p.dispatchEvent('#gdNum', 'change');
  await p.fill('#gdTitle', '영동빌라 앞 골목'); await p.dispatchEvent('#gdTitle', 'change'); await p.fill('#gdTip', '공터에 세우고 3동까지 걸어서 배송.\n안쪽 골목은 차가 못 돌아 나옵니다.'); await p.dispatchEvent('#gdTip', 'change');
  await p.click('#gdTools [data-tool="warn"]'); await p.evaluate(([a, c]) => window.__click(a + 0.002, c), A);
  await p.selectOption('#gdK', 'park');
  ok(await p.evaluate(() => [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join()) === '1,2,P' && await p.isHidden('#gdNumF'), '8 주의 핀을 놓고 종류를 주차로 바꾸면 P (번호 칸은 번호 핀에만)');
  // 선: 그리기 · 고르기 · 두께 · 색 · 점 옮기기 · 이어서 그리기
  await p.click('#gdTools [data-tool="line"]');
  await p.evaluate(([a, c]) => { window.__click(a, c); window.__click(a + 0.0005, c + 0.0005); window.__click(a + 0.001, c + 0.001); }, A);
  await p.click('#gdTools [data-tool="line"]');
  ok(await p.evaluate(() => window.__on('Polyline').length === 1 && window.__on('Polyline')[0].o.path.length === 3) && await p.isVisible('#gdLn') && /선 1 \(점 3개\)/.test(await p.textContent('#gdLT')), '9 선 그리기: 누른 자리를 잇는 선 · 그린 선이 오른쪽에 열림');
  await p.evaluate(() => { const el = document.querySelector('#gdLW'); el.value = 11; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.click('#gdLC [data-c="#d93025"]');
  ok(await p.evaluate(() => GD.cur.lines[0].w === 11 && GD.cur.lines[0].c === '#d93025' && window.__on('Polyline')[0].o.strokeColor === '#d93025' && window.__on('Polyline')[0].o.strokeWeight === 13 && document.querySelector('#gdLC [data-c="#d93025"]').getAttribute('aria-pressed') === 'true'), '10 선 두께 · 색을 바꾸면 지도에 바로 (고른 선은 조금 굵게 보임)');
  ok(await mk('rp-dot') === 3, '11 고른 선에는 점마다 손잡이');
  await p.evaluate(([a, c]) => { const d = window.__on('Marker').filter((m) => /rp-dot/.test(m.o.icon.content))[1]; d.o.position = new naver.maps.LatLng(a + 0.0009, c + 0.0001); d.__l.dragend(); }, A);
  ok(await p.evaluate(([a, c]) => Math.abs(GD.cur.lines[0].pts[1].lat - (a + 0.0009)) < 1e-9 && Math.abs(window.__on('Polyline')[0].o.path[1].lng() - (c + 0.0001)) < 1e-9, A), '12 점을 끌면 선 모양이 바뀜');
  await p.click('#gdLnMore'); await p.evaluate(([a, c]) => window.__click(a + 0.0015, c + 0.0015), A);
  ok(await p.evaluate(() => GD.cur.lines.length === 1 && GD.cur.lines[0].pts.length === 4 && GD.tool === 'line'), '13 [이어서 그리기]: 고른 선의 끝에 점이 붙음 (새 선이 안 생김)');
  await p.click('#gdTools [data-tool="line"]');
  await p.evaluate(([a, c]) => window.__click(a - 0.01, c - 0.01), A);
  ok(await p.isHidden('#gdLn') && await mk('rp-dot') === 0, '13-1 지도 빈 곳을 누르면 고르기가 풀림');
  await p.click('#gdTools [data-tool="line"]'); await p.evaluate(([a, c]) => { window.__click(a - 0.001, c); window.__click(a - 0.002, c); }, A); await p.click('#gdTools [data-tool="line"]');
  ok(await p.evaluate(() => GD.cur.lines.length === 2 && GD.cur.lines[1].w === 11 && GD.cur.lines[1].c === '#d93025'), '13-2 고른 선이 없으면 새 선 (두께 · 색은 바로 앞 선을 이어받음)');
  // 뒤로 · 앞으로
  await p.click('#gdUndo');
  ok(await p.evaluate(() => GD.cur.lines.length === 2 && GD.cur.lines[1].pts.length === 1 || GD.cur.lines.length === 1), '14 [↶ 뒤로]: 마지막에 찍은 점이 없어짐');
  await p.click('#gdUndo'); const u2 = await p.evaluate(() => GD.cur.lines.length);
  await p.click('#gdRedo'); await p.click('#gdRedo');
  ok(u2 === 1 && await p.evaluate(() => GD.cur.lines.length === 2 && GD.cur.lines[1].pts.length === 2 && document.querySelector('#gdRedo').disabled && !document.querySelector('#gdUndo').disabled), '15 [앞으로 ↷]: 되돌린 것을 다시 살림 (끝까지 가면 단추가 꺼짐)');
  await p.evaluate(() => { document.activeElement && document.activeElement.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })); });
  ok(await p.evaluate(() => GD.cur.lines.length === 2 && GD.cur.lines[1].pts.length === 1 || GD.cur.lines.length === 1), '15-1 Ctrl+Z 도 뒤로');
  await p.click('#gdRedo');
  // 지우기 도구로 선의 점 하나만
  await p.evaluate(() => window.__on('Polyline')[0].__l.click());
  await p.click('#gdTools [data-tool="erase"]');
  await p.evaluate(() => window.__on('Marker').filter((m) => /rp-dot/.test(m.o.icon.content))[3].__l.click());
  ok(await p.evaluate(() => GD.cur.lines[0].pts.length === 3 && GD.cur.lines.length === 2), '16 [지우기]를 켜고 선의 점을 누르면 그 점만 지워짐');
  await p.click('#gdTools [data-tool="erase"]');
  // (S837) 선의 끝점 잇기
  const jn = await p.evaluate(([a, c]) => {
    const snap = JSON.stringify({ lines: GD.cur.lines, pins: GD.cur.pins }), R = {};
    GD.cur.lines = [{ pts: [{ lat: a, lng: c }, { lat: a, lng: c + 0.001 }], w: 8, c: '#0b7a45' }, { pts: [{ lat: a + 0.002, lng: c + 0.001 }, { lat: a + 0.002, lng: c + 0.002 }], w: 4, c: '#1b64da' }];
    GD.ovT = 0; GD.sel = -1; GD.lsel = 0; if (GD.tool !== 'line') document.querySelector('#gdTools [data-tool="line"]').click(); window.__on('Marker').filter((m) => m.o.map && m.o.title === '선 1 점 2 — 눌러서 이어 그리기')[0].__l.tap(); GD.ovT = 0;   // 선 1 의 끝점을 눌러 이어 그리기 (S859)
    window.__click(a + 0.001, c + 0.001); window.__click(a + 0.00203, c + 0.00101);                                    // 선 2 의 첫 점에서 3m 쯤 떨어진 곳을 누름
    R.merged = GD.cur.lines.length === 1 && GD.cur.lines[0].pts.length === 5 && GD.cur.lines[0].pts[3].lat === a + 0.002 && GD.cur.lines[0].pts[4].lng === c + 0.002 && GD.cur.lines[0].w === 8 && GD.drawing === -1;
    R.hint = document.querySelector('#rzHint').textContent;
    window.__on('Marker').filter((m) => m.o.map && m.o.title === '선 1 점 5 — 눌러서 이어 그리기')[0].__l.tap();   // (S859) 이은 뒤 이어 그리려면 끝점을 누름
    window.__click(a + 0.004, c + 0.004); R.far = GD.cur.lines[0].pts.length === 6;                                     // 멀리 누르면 그냥 점이 붙음
    window.__click(a + 0.00002, c - 0.00002); R.loop = GD.cur.lines[0].pts.length === 7 && GD.cur.lines[0].pts[6].lat === a && GD.cur.lines[0].pts[6].lng === c && GD.drawing === -1; // 제 선의 첫 점 근처 → 닫힌 선
    document.querySelector('#gdTools [data-tool="line"]').click();
    // 끝점을 끌어 다른 선의 끝점에 놓기 (선 2 의 끝 → 선 1 의 첫 점 · 방향이 반대여도 이어짐)
    GD.cur.lines = [{ pts: [{ lat: a, lng: c }, { lat: a, lng: c + 0.001 }], w: 8, c: '#0b7a45' }, { pts: [{ lat: a + 0.002, lng: c }, { lat: a + 0.001, lng: c }], w: 4, c: '#1b64da' }];
    GD.lsel = 1; GD.cur.pins = []; GD.sel = -1; document.querySelector('#gdUndo'); window.GD.drawing = -1;
    const repaint = () => { document.querySelector('#gdPub').dispatchEvent(new Event('change', { bubbles: true })); }; repaint();
    const paintNow = () => window.__on('Marker').filter((m) => /rp-dot/.test(m.o.icon.content));
    return { R, snap };
  }, A);
  await p.evaluate(() => { document.querySelector('#gdTools [data-tool="erase"]').click(); document.querySelector('#gdTools [data-tool="erase"]').click(); }); // 다시 그림
  const jn2 = await p.evaluate(([a, c]) => {
    const d = window.__on('Marker').filter((m) => /rp-dot/.test(m.o.icon.content)); const end = d[d.length - 1];
    end.o.position = new naver.maps.LatLng(a + 0.00003, c + 0.00002); end.__l.dragend();
    const L = GD.cur.lines; return { n: L.length, pts: L[0] ? L[0].pts.map((q) => [Math.round((q.lat - a) * 1e5), Math.round((q.lng - c) * 1e5)].join(':')).join(' ') : '', w: L[0] && L[0].w, hint: document.querySelector('#rzHint').textContent };
  }, A);
  ok(jn.R.merged && /두 선을 이었/.test(jn.R.hint), '16-1 그리던 선의 끝을 다른 선의 끝점 가까이에 찍으면 딱 붙어 한 선이 됨 (두께 · 색은 그리던 선 것)');
  ok(jn.R.far && jn.R.loop, '16-2 먼 곳은 그냥 점 · 제 선의 첫 점 가까이에 찍으면 처음과 끝이 이어짐');
  ok(jn2.n === 1 && jn2.pts === '200:0 0:0 0:100' && jn2.w === 4 && /두 선을 이었/.test(jn2.hint), '16-3 끝점을 끌어 다른 선의 끝점에 놓아도 이어짐 (방향이 달라도 · ' + jn2.pts + ')');
  await p.evaluate((snap) => { const o = JSON.parse(snap); GD.cur.lines = o.lines; GD.cur.pins = o.pins; GD.lsel = -1; GD.sel = -1; document.querySelector('#gdPub').dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('#gdTools [data-tool="erase"]').click(); document.querySelector('#gdTools [data-tool="erase"]').click(); }, jn.snap);
  // (S838) 일러스트레이터 펜 도구에서 가져온 것
  const pen = await p.evaluate(([a, c]) => {
    const snap = JSON.stringify({ lines: GD.cur.lines, pins: GD.cur.pins }), R = {}, T = (t) => document.querySelector('#gdTools [data-tool="' + t + '"]').click(), LLc = (x, y) => ({ coord: new naver.maps.LatLng(x, y) });
    const solid = () => window.__on('Polyline').filter((x) => x.o.clickable !== false);
    GD.cur.lines = []; GD.cur.pins = []; GD.sel = -1; GD.lsel = -1; if (GD.tool) T(GD.tool);
    // 미리보기 선 · 더블클릭 / Esc / Enter 로 끝내기
    T('line'); R.noZoom = window.__map.opt && window.__map.opt.disableDoubleClickZoom === true;
    window.__click(a, c); window.__map.__l.mousemove(LLc(a + 0.0004, c + 0.0004));
    const pv = window.__on('Polyline').filter((x) => x.o.clickable === false);
    R.preview = pv.length === 1 && pv[0].o.strokeStyle === 'shortdash' && pv[0].o.path.length === 2 && Math.abs(pv[0].o.path[1].lat() - (a + 0.0004)) < 1e-9;
    window.__click(a, c + 0.001); window.__click(a + 0.001, c + 0.001); window.__click(a + 0.001, c + 0.001); window.__map.__l.dblclick(LLc(a + 0.001, c + 0.001));
    R.dbl = GD.cur.lines.length === 1 && GD.cur.lines[0].pts.length === 3 && GD.drawing === -1 && GD.tool === 'line' && window.__on('Polyline').filter((x) => x.o.clickable === false).length === 0;
    window.__click(a + 0.003, c); window.__click(a + 0.003, c + 0.001);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    R.esc = GD.cur.lines.length === 2 && GD.cur.lines[1].pts.length === 2 && GD.drawing === -1;
    window.__click(a + 0.005, c); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    R.enterOne = GD.cur.lines.length === 2; // 점 하나만 찍고 끝내면 선이 안 남음
    T('line'); R.zoomBack = window.__map.opt.disableDoubleClickZoom === false;
    // 선 중간에 점 추가: 고른 선 위를 누름
    solid()[0].__l.click(LLc(a, c + 0.0005)); R.sel = GD.lsel === 0 && GD.cur.lines[0].pts.length === 3;
    solid()[0].__l.click(LLc(a + 0.00001, c + 0.0005));
    R.add = GD.cur.lines[0].pts.length === 4 && Math.abs(GD.cur.lines[0].pts[1].lng - (c + 0.0005)) < 1e-9 && window.__on('Marker').filter((m) => /rp-dot/.test(m.o.icon.content)).length === 4;
    // 모양: 곡선 · 점선 · 화살표 · 진하기
    document.querySelector('#gdLS [data-sm="1"]').click(); document.querySelector('#gdLD [data-ds="1"]').click(); document.querySelector('#gdLA [data-ar="2"]').click();
    const o = document.querySelector('#gdLO'); o.value = 40; o.dispatchEvent(new Event('input', { bubbles: true })); o.dispatchEvent(new Event('change', { bubbles: true }));
    const po = solid()[0].o, L = GD.cur.lines[0];
    R.style = L.sm === 1 && L.ds === 1 && L.ar === 2 && L.op === 0.4 && po.strokeStyle === 'shortdash' && po.strokeOpacity === 0.4 && po.endIcon === 2 && po.startIcon === 2 && po.path.length === 3 * 8 + 1 && document.querySelector('#gdLS [data-sm="1"]').classList.contains('on') && document.querySelector('#gdLOv').textContent === '40%';
    // 곡선은 찍은 점을 모두 지남
    R.through = L.pts.every((q) => po.path.some((z) => Math.abs(z.lat() - q.lat) < 1e-9 && Math.abs(z.lng() - q.lng) < 1e-9));
    document.querySelector('#gdLS [data-sm="0"]').click(); R.straight = solid()[0].o.path.length === 4;
    // 자르기: 선 위를 누르면 그 자리에서 둘로 · 가운데 점을 눌러도 · 끝점은 안 됨
    T('cut'); solid()[1].__l.click(LLc(a + 0.003, c + 0.0005));
    R.cut = GD.cur.lines.length === 3 && GD.cur.lines[1].pts.length === 2 && GD.cur.lines[2].pts.length === 2 && Math.abs(GD.cur.lines[1].pts[1].lng - (c + 0.0005)) < 1e-9 && GD.cur.lines[2].pts[0].lng === GD.cur.lines[1].pts[1].lng;
    T('cut'); solid()[0].__l.click(); T('cut');
    const dots = () => window.__on('Marker').filter((m) => /rp-dot/.test(m.o.icon.content));
    dots()[0].__l.click(); R.cutEnd = GD.cur.lines.length === 3 && /끝점에서는/.test(document.querySelector('#rzHint').textContent);
    dots()[2].__l.click(); R.cutMid = GD.cur.lines.length === 4 && GD.cur.lines[0].pts.length === 3 && GD.cur.lines[1].pts.length === 2 && GD.cur.lines[1].ds === 1;
    T('cut');
    // 핀 도구로 선 위를 눌러도 핀이 놓임
    T('park'); solid()[0].__l.click(LLc(a, c + 0.0002)); R.pinOnLine = GD.cur.pins.length === 1 && GD.cur.pins[0].k === 'park'; T('park');
    return { R, snap };
  }, A);
  // (S855) 누름 경로 점검에서 찾은 것 · 휴대폰 끝내기
  const fx = await p.evaluate(([a, c]) => {
    const R = {}, T = (t) => document.querySelector('#gdTools [data-tool="' + t + '"]').click(), pv = () => window.__on('Polyline').filter((x) => x.o.clickable === false).length, LLc = (x, y) => ({ coord: new naver.maps.LatLng(x, y) });
    const snap = JSON.stringify({ lines: GD.cur.lines, pins: GD.cur.pins });
    GD.cur.lines = []; GD.cur.pins = [{ k: 'park', lat: a + 0.0007, lng: c + 0.0007, title: '', tip: '', img: '', n: '' }]; GD.sel = -1; GD.lsel = -1; if (GD.tool) T(GD.tool);
    T('line'); R.finHidden = document.querySelector('#gdFin').hidden;
    window.__click(a, c); R.finShown = !document.querySelector('#gdFin').hidden;
    window.__map.__l.mousemove(LLc(a + 0.0003, c)); R.pv1 = pv() === 1;
    document.querySelector('#gdUndo').click(); R.pvGoneUndo = pv() === 0 && document.querySelector('#gdFin').hidden;   // 2: 뒤로 가기 뒤 미리보기 선이 남지 않음
    document.querySelector('#gdRedo').click();
    // 4: 그리는 중 핀을 누르면 그 자리에 점
    window.__click(a, c); window.__click(a, c + 0.0005);
    window.__on('Marker').filter((m) => /gd-pin/.test(m.o.icon.content))[0].__l.click();
    const L = GD.cur.lines[GD.cur.lines.length - 1];
    R.pinPt = L.pts.length === 3 && L.pts[2].lat === a + 0.0007 && GD.sel === -1 && !document.querySelector('#gdLn').classList.contains('hidden');
    // 휴대폰: [선 끝내기] 단추
    document.querySelector('#gdFin').click(); R.finBtn = GD.drawing === -1 && document.querySelector('#gdFin').hidden && GD.lsel === -1;
    // 두 번 톡(0.4초 안 · 같은 자리) = 끝내기 (더블클릭이 안 오는 휴대폰)
    window.__click(a + 0.002, c); window.__click(a + 0.002, c + 0.0005); window.__click(a + 0.002, c + 0.0005);
    const L2 = GD.cur.lines[GD.cur.lines.length - 1]; R.dblTap = GD.drawing === -1 && L2.pts.length === 2;
    // 3: 선을 닫은 뒤 다음 누름은 새 선 (예전에는 닫힌 선 끝에 또 붙음)
    window.__click(a + 0.004, c); window.__click(a + 0.004, c + 0.0006); window.__click(a + 0.0046, c + 0.0003); window.__click(a + 0.00401, c);
    const n0 = GD.cur.lines.length, loop = GD.cur.lines[n0 - 1];
    R.loopEnd = GD.drawing === -1 && loop.pts.length === 4 && loop.pts[3].lat === loop.pts[0].lat;
    window.__click(a + 0.006, c); R.newAfterLoop = GD.cur.lines.length === n0 + 1 && loop.pts.length === 4;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); T('line');
    // 6: 첫 동작이 더블클릭이면 길이 0 선이 남지 않음
    T('line'); const n1 = GD.cur.lines.length; window.__click(a + 0.008, c); window.__map.__l.dblclick(LLc(a + 0.008, c)); R.noZero = GD.cur.lines.length === n1; T('line');
    // 5: 뒤로 가기에 노선 고르기 칸도 따라감
    const ro = document.querySelector('#gdRoute'), v0 = ro.value, v1 = [...ro.options].map((o) => o.value).find((v) => v && v !== v0);
    if (v1) { ro.value = v1; ro.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('#gdUndo').click(); R.route = ro.value === v0 && GD.cur.rk === v0; } else R.route = true;
    const o = JSON.parse(snap); GD.cur.lines = o.lines; GD.cur.pins = o.pins; GD.lsel = -1; GD.sel = -1;
    return R;
  }, A);
  ok(fx.finHidden && fx.finShown && fx.finBtn, '16-10 (S855) 선을 그리는 동안만 지도 아래에 [선 끝내기] — 누르면 끝남 (휴대폰용)');
  ok(fx.dblTap && fx.noZero, '16-11 (S855) 마지막 점을 두 번 톡(0.4초 안)해도 끝남 · 첫 동작이 더블클릭이어도 길이 0 선이 안 남음');
  ok(fx.pv1 && fx.pvGoneUndo, '16-12 (S855) 뒤로 가기 하면 미리보기 선이 지도에 남지 않음');
  ok(fx.loopEnd && fx.newAfterLoop, '16-13 (S855) 선을 닫으면 그리기가 끝나 다음 누름은 새 선 (닫힌 선에 안 붙음)');
  ok(fx.pinPt, '16-14 (S855) 그리는 중에 핀을 누르면 그 자리에 점이 찍힘 (핀이 골라져 선 설정이 사라지지 않음)');
  ok(fx.route, '16-15 (S855) 뒤로 가기에 [노선에서 고르기] 칸도 따라감');
  await p.evaluate(() => { document.querySelector('#gdPub').dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('#gdTools [data-tool="erase"]').click(); document.querySelector('#gdTools [data-tool="erase"]').click(); });
  // (S856) 휴대폰: 네이버 지도는 톡을 'tap' 으로만 보냄 · 선 · 핀을 톡하면 지도 톡도 따라옴
  const tp = await p.evaluate(([a, c]) => {
    const R = {}, T = (t) => document.querySelector('#gdTools [data-tool="' + t + '"]').click(), LLc = (x, y) => ({ coord: new naver.maps.LatLng(x, y) }), M = window.__map.__l;
    const snap = JSON.stringify({ lines: GD.cur.lines, pins: GD.cur.pins });
    GD.cur.lines = []; GD.cur.pins = []; GD.sel = -1; GD.lsel = -1; if (GD.tool) T(GD.tool);
    T('line'); R.dtz = window.__map.opt.disableDoubleTapZoom === true;
    M.tap(LLc(a, c)); M.tap(LLc(a, c + 0.0005)); R.tapPts = GD.cur.lines.length === 1 && GD.cur.lines[0].pts.length === 2 && !document.querySelector('#gdFin').hidden;
    M.click(LLc(a, c + 0.0005)); R.noDup = GD.cur.lines[0].pts.length === 2;                       // 톡 뒤에 따라오는 click 은 한 번만
    M.tap(LLc(a + 0.0005, c + 0.0005)); GD.tapT -= 300; /* 두 번째 톡은 0.3초쯤 뒤 */ M.doubletap(LLc(a + 0.0005, c + 0.0005)); R.dtap = GD.drawing === -1 && GD.cur.lines[0].pts.length >= 3;
    T('line'); R.dtzOff = window.__map.opt.disableDoubleTapZoom === false;
    const solid = () => window.__on('Polyline').filter((x) => x.o.clickable !== false);
    solid()[0].__l.tap(LLc(a, c + 0.0002)); M.tap(LLc(a, c + 0.0002)); R.lineSel = GD.lsel === 0 && !document.querySelector('#gdLn').classList.contains('hidden');  // 선 톡 → 바로 뒤 지도 톡에 안 풀림
    T('park'); M.tap(LLc(a + 0.001, c)); T('park');
    const pin = () => window.__on('Marker').filter((m) => /gd-pin/.test(m.o.icon.content))[0];
    pin().__l.tap(); M.tap(LLc(a + 0.001, c)); R.pinSel = GD.sel === 0 && !document.querySelector('#gdEd').classList.contains('hidden');
    // (S857) 다음 선: 선 하나를 끝낸 뒤 옛 선 위(끝 쪽)에서 새 선을 시작해도 새 선이 그려짐
    GD.cur.lines = []; GD.cur.pins = []; GD.lsel = -1; GD.sel = -1; if (GD.tool) T(GD.tool); T('line');
    M.tap(LLc(a, c)); M.tap(LLc(a, c + 0.001)); document.querySelector('#gdFin').click();
    const pl0 = window.__on('Polyline').filter((x) => x.o.clickable !== false).slice(-1)[0];
    pl0.__l.tap(LLc(a, c + 0.0009)); M.tap(LLc(a, c + 0.0009));   // (S859) 선 도구로 옛 선을 누르면 그 선이 골라짐 (고치기) · 점은 안 찍힘
    R.selOld = GD.lsel === 0 && GD.drawing === -1 && GD.cur.lines.length === 1 && !document.querySelector('#gdLn').classList.contains('hidden');
    GD.ovT = 0; M.tap(LLc(a + 0.0005, c + 0.0009)); M.tap(LLc(a + 0.001, c + 0.0009));             // 빈 곳을 누르면 옛 선에 붙지 않고 새 선
    R.next = R.selOld && GD.cur.lines.length === 2 && GD.cur.lines[0].pts.length === 2 && GD.cur.lines[1].pts.length === 2 && GD.drawing === 1;
    document.querySelector('#gdFin').click();
    T('park'); M.tap(LLc(a + 0.002, c)); T('park'); T('line');
    const pk = window.__on('Marker').filter((m) => /gd-pin/.test(m.o.icon.content)).slice(-1)[0];
    pk.__l.tap(); M.tap(LLc(a + 0.002, c)); M.tap(LLc(a + 0.002, c + 0.001));
    R.fromPin = GD.cur.lines.length === 3 && GD.cur.lines[2].pts.length === 2 && GD.sel === -1;
    document.querySelector('#gdFin').click(); T('line');
    // (S859) 끝점에서 이어 그리기: 선 도구일 때 모든 선의 두 끝에 큰 점 · 누르면 그 끝에서 이어 그림 (첫 점 쪽이면 앞에 붙음)
    GD.ovT = 0; document.querySelector('#gdFin').click(); if (GD.tool) T(GD.tool);
    GD.cur.lines = [{ pts: [{ lat: a, lng: c }, { lat: a, lng: c + 0.001 }], w: 6, c: '#1b64da', ar: 1 }]; GD.lsel = -1; GD.sel = -1; T('line');
    const ends = () => window.__on('Marker').filter((m) => m.o.map && /rp-dot end/.test(m.o.icon.content));
    R.endDots = ends().length === 2;
    ends()[1].__l.tap(); GD.ovT = 0; M.tap(LLc(a + 0.0005, c + 0.0015)); M.tap(LLc(a + 0.001, c + 0.0015));
    const L0 = GD.cur.lines[0];
    R.contLast = GD.cur.lines.length === 1 && L0.pts.length === 4 && L0.pts[3].lat === a + 0.001 && GD.drawing === 0;
    document.querySelector('#gdFin').click();
    ends()[0].__l.tap(); GD.ovT = 0; M.tap(LLc(a - 0.0005, c - 0.0005));
    R.contFirst = GD.cur.lines.length === 1 && L0 === GD.cur.lines[0] && GD.cur.lines[0].pts.length === 5 && GD.cur.lines[0].pts[0].lat === a - 0.0005 && GD.cur.lines[0].pts[1].lat === a && GD.cur.lines[0].ar === 1;
    document.querySelector('#gdFin').click(); T('line');
    // 도구 없이 선을 고르면 끝점이 큰 점 → 누르면 선 도구가 켜지고 이어 그림
    window.__on('Polyline').filter((x) => x.o.clickable !== false && x.o.map).slice(-1)[0].__l.tap(LLc(a, c + 0.0005)); GD.ovT = 0;
    R.noToolSel = GD.lsel === 0 && !document.querySelector('#gdLn').classList.contains('hidden') && ends().length === 2;
    ends()[1].__l.tap(); R.noToolCont = GD.tool === 'line' && GD.drawing === 0;
    document.querySelector('#gdFin').click(); T('line');
    GD.cur.lines = [];
    // (S870) 실제로 막혔던 가이드 모양: 선 10개(점 2 · 11 · 2 · 2 · 3 · 2 · 5 · 5 · 4 · 3) → 선 그리기를 켜고 누르면 새 선이 그려져야 함 (예전에는 「선은 10개까지」만 뜨고 안 그려짐)
    { GD.ovT = 0; if (GD.tool) T(GD.tool);
      GD.cur.lines = [2, 11, 2, 2, 3, 2, 5, 5, 4, 3].map((n, i) => ({ pts: Array.from({ length: n }, (_, k) => ({ lat: a + 0.01 + i * 0.001, lng: c + k * 0.0003 })), w: 4, c: '#d93025', op: 0.85 }));
      GD.lsel = -1; GD.sel = -1; T('line');
      M.tap(LLc(a - 0.002, c)); M.tap(LLc(a - 0.002, c + 0.0008)); M.tap(LLc(a - 0.0025, c + 0.0008));
      R.eleven = GD.cur.lines.length === 11 && GD.cur.lines[10].pts.length === 3 && GD.drawing === 10;
      document.querySelector('#gdFin').click();
      const e3 = window.__on('Marker').filter((m) => m.on && m.o.title === '선 3 끝 — 눌러서 이어 그리기')[0]; e3.__l.tap(); GD.ovT = 0;
      M.tap(LLc(a + 0.012, c + 0.002)); R.cont10 = GD.drawing === 2 && GD.cur.lines[2].pts.length === 3; document.querySelector('#gdFin').click();
      while (GD.cur.lines.length < 60) GD.cur.lines.push({ pts: [{ lat: a, lng: c }, { lat: a, lng: c + 0.0001 }], w: 4, c: '#d93025', op: 0.85 });
      T('line'); T('line'); M.tap(LLc(a - 0.004, c)); M.tap(LLc(a - 0.004, c + 0.0008)); R.fullHint = GD.cur.lines.length === 61 && GD.cur.lines[60].pts.length === 2;
      T('line'); GD.cur.lines = []; GD.lsel = -1; }
    // (S858) 다른 자리를 짧게 연달아 누름: 네이버가 doubletap · dblclick 을 같이 보내도 선이 끊기지 않음
    GD.cur.lines = []; GD.ovT = 0; T('line');
    M.tap(LLc(a, c)); M.tap(LLc(a, c + 0.0006)); M.doubletap(LLc(a, c + 0.0006)); M.tap(LLc(a + 0.0006, c + 0.0006)); M.doubletap(LLc(a + 0.0006, c + 0.0006)); M.dblclick(LLc(a + 0.0006, c + 0.0006));
    R.quick = GD.cur.lines.length === 1 && GD.cur.lines[0].pts.length === 3 && GD.drawing === 0;
    GD.tapT = 0; M.doubletap(LLc(a + 0.0006, c + 0.0006 + 0.000005)); R.sameEnd = GD.drawing === -1 && GD.cur.lines[0].pts.length === 3;   // 마지막 점 그 자리 두 번 톡 = 끝
    T('line');
    return Object.assign(R, { snap });
  }, A);
  ok(tp.eleven && tp.cont10 && tp.fullHint, '16-24 (S870) 선이 10개 있어도 새 선이 그려짐 · 끝점 이어 그리기 · 60개가 넘어도 계속 그려짐 (선 개수 한도 없음)');
  ok(tp.quick && tp.sameEnd, '16-21 (S858) 다른 자리를 짧게 연달아 눌러도 선이 끊기지 않음 · 마지막 점 그 자리를 두 번 톡해야 끝남');
  ok(tp.endDots && tp.contLast && tp.contFirst, '16-22 (S859) 선 도구일 때 선의 두 끝에 큰 점 · 누르면 그 끝에서 이어 그림 (첫 점 쪽은 앞에 붙고 화살표 방향은 그대로)');
  ok(tp.noToolSel && tp.noToolCont, '16-23 (S859) 선을 고르면 고치기 칸이 열리고, 끝점을 누르면 선 도구가 켜져 이어 그림');
  ok(tp.next, '16-19 (S857 · S859) 선 도구로 옛 선을 누르면 그 선이 골라져 고칠 수 있고, 빈 곳을 누르면 옛 선에 붙지 않고 새 선');
  ok(tp.fromPin, '16-20 (S857) 선 도구로 핀 위에서 시작해도 새 선이 그려짐 (핀이 골라지지 않음)');
  ok(tp.tapPts && tp.noDup, '16-16 (S856) 휴대폰 톡으로 점이 찍힘 (네이버가 click 대신 tap 을 보냄) · 톡 뒤 따라오는 click 으로 두 번 찍히지 않음');
  ok(tp.dtap && tp.dtz && tp.dtzOff, '16-17 (S856) 휴대폰 두 번 톡(doubletap) = 선 끝내기 · 그리는 동안은 두 번 톡 확대를 끔');
  ok(tp.lineSel && tp.pinSel, '16-18 (S856) 선 · 핀을 톡하면 골라지고, 바로 뒤에 오는 지도 톡에 풀리지 않음');
  await p.evaluate((snap) => { const o = JSON.parse(snap); GD.cur.lines = o.lines; GD.cur.pins = o.pins; GD.lsel = -1; GD.sel = -1; document.querySelector('#gdPub').dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('#gdTools [data-tool="erase"]').click(); document.querySelector('#gdTools [data-tool="erase"]').click(); }, tp.snap);
  const R = pen.R;
  ok(R.preview && R.noZoom && R.zoomBack, '16-4 선을 그리는 동안 마지막 점에서 마우스까지 미리보기 점선 (그리는 중에는 더블클릭 확대를 끔)');
  ok(R.dbl && R.esc && R.enterOne, '16-5 더블클릭 · Esc · Enter 로 선 그리기를 끝냄 (도구는 그대로 → 바로 새 선 · 점 하나짜리는 안 남음)');
  ok(R.sel && R.add, '16-6 고른 선 위를 누르면 그 자리에 점이 생김 (선 중간에 점 추가)');
  ok(R.style && R.through && R.straight, '16-7 선 모양: 곡선(찍은 점을 모두 지남) · 점선 · 화살표 양쪽 · 진하기 40% · 꺾은선으로 되돌리기');
  ok(R.cut && R.cutEnd && R.cutMid, '16-8 자르기: 선 위나 가운데 점을 누르면 둘로 (모양 그대로) · 끝점에서는 안내만');
  ok(R.pinOnLine, '16-9 핀 도구로 선 위를 눌러도 핀이 놓임');
  await p.evaluate((snap) => { const o = JSON.parse(snap); GD.cur.lines = o.lines; GD.cur.pins = o.pins; GD.lsel = -1; GD.sel = -1; document.querySelector('#gdPub').dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('#gdTools [data-tool="erase"]').click(); document.querySelector('#gdTools [data-tool="erase"]').click(); }, pen.snap);
  // 핀 목록: ▲ · 끌어서 옮기기
  await p.evaluate(() => document.querySelector('#gdPins [data-up="2"]').click());
  ok(await p.evaluate(() => [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join()) === '1,P,2', '17 ▲ 로 순서 바꾸기 (번호는 다시 매김)');
  await p.evaluate(() => { const R = () => document.querySelectorAll('#gdPins .gd-row'), dt = new DataTransfer(); R()[0].dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt })); R()[2].dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt })); R()[2].dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); });
  ok(await p.evaluate(() => GD.cur.pins.map((x) => x.k + (x.title ? '*' : '')).join()) === 'park,num*,num' && await p.evaluate(() => document.querySelector('#gdPins .gd-row').getAttribute('draggable')) === 'true', '18 핀 목록에서 줄을 끌어다 놓으면 그 자리로 옮겨짐');
  await p.evaluate(() => { const R = () => document.querySelectorAll('#gdPins .gd-row'), dt = new DataTransfer(); R()[2].dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt })); R()[0].dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt })); R()[0].dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); R()[0].dispatchEvent(new DragEvent('dragend', { bubbles: true })); });
  await p.evaluate(() => document.querySelector('#gdPins [data-up="2"]').click());
  ok(/저장 \*/.test(await p.textContent('#gdSave')) && await p.evaluate(() => [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join()) === '1,2,P', '19 안 저장한 변경은 「저장 *」');
  await p.evaluate(() => document.querySelector('#gdPins [data-up="2"]').click());
  // (S868) 도형: 동그라미 · 사각형 · 다각형
  const sh = await p.evaluate(([a, c]) => {
    const R = {}, T = (t) => document.querySelector('#gdTools [data-tool="' + t + '"]').click(), M = window.__map.__l, LLc = (x, y) => ({ coord: new naver.maps.LatLng(x, y) }), live = (k) => window.__on(k).filter((x) => x.on && x.o.clickable !== false);
    GD.ovT = 0; if (GD.tool) T(GD.tool); const n0 = (GD.cur.shapes || []).length;
    T('circ'); M.tap(LLc(a + 0.003, c)); R.circHalf = GD.cur.shapes.length === n0; M.tap(LLc(a + 0.004, c));
    const C = GD.cur.shapes[n0]; R.circ = C && C.t === 'circ' && Math.abs(C.r - 111) <= 1 && live('Circle').length === 1 && live('Circle')[0].o.radius === C.r;
    T('rect'); M.tap(LLc(a + 0.003, c + 0.003)); M.tap(LLc(a + 0.004, c + 0.004));
    const Q = GD.cur.shapes[n0 + 1]; R.rect = Q && Q.t === 'rect' && Q.pts.length === 2 && live('Polygon').some((x) => x.o.paths[0].length === 4);
    T('poly'); M.tap(LLc(a + 0.005, c)); M.tap(LLc(a + 0.006, c)); R.finShown = !document.querySelector('#gdFin').hidden && /도형 끝내기/.test(document.querySelector('#gdFin').textContent);
    M.tap(LLc(a + 0.006, c + 0.001)); M.tap(LLc(a + 0.005, c + 0.000002));
    const PG = GD.cur.shapes[n0 + 2]; R.poly = PG && PG.t === 'poly' && PG.pts.length === 3 && !GD.sdraw && document.querySelector('#gdFin').hidden;
    M.tap(LLc(a + 0.007, c)); M.tap(LLc(a + 0.008, c)); document.querySelector('#gdFin').click(); R.polyShort = GD.cur.shapes.length === n0 + 3 && !GD.sdraw;   // 꼭짓점 2개로 끝내면 안 남음
    T('poly');
    // 도구 없이 도형을 누르면 골라져 색 · 진하기를 바꿈
    live('Circle')[0].__l.tap(LLc(a + 0.003, c)); GD.ovT = 0;
    R.sel = GD.ssel === n0 && !document.querySelector('#gdSh').classList.contains('hidden') && document.querySelector('#gdST').textContent === '동그라미' && window.__on('Marker').filter((m) => m.on && /동그라미 점/.test(m.o.title)).length === 2;
    document.querySelector('#gdSC [data-c="#d93025"]').click(); const so = document.querySelector('#gdSO'); so.value = 50; so.dispatchEvent(new Event('input')); so.dispatchEvent(new Event('change'));
    R.style = C.c === '#d93025' && C.op === 0.5 && live('Circle')[0].o.fillColor === '#d93025' && live('Circle')[0].o.fillOpacity === 0.5;
    // 손잡이를 끌면 크기가 바뀜
    const eh = window.__on('Marker').filter((m) => m.on && m.o.title === '동그라미 점 2')[0]; eh.o.position = new naver.maps.LatLng(a + 0.003, c + 0.00226); eh.__l.dragend();
    R.resize = Math.abs(GD.cur.shapes[n0].r - 200) <= 2;
    // 선 도구로 도형 안을 누르면 선이 그려짐 (도형이 골라지지 않음)
    // 지우기 · 뒤로
    T('erase'); live('Polygon')[0].__l.tap(); GD.ovT = 0; R.erase = GD.cur.shapes.length === n0 + 2; T('erase');
    document.querySelector('#gdUndo').click(); R.undo = GD.cur.shapes.length === n0 + 3;
    R.cnt = /도형 3개/.test(document.querySelector('#gdCnt').textContent);
    const nl = GD.cur.lines.length;
    T('line'); live('Polygon')[0].__l.tap(LLc(a + 0.0035, c + 0.0035)); GD.ovT = 0; M.tap(LLc(a + 0.0036, c + 0.0036)); R.lineIn = GD.drawing === nl && GD.cur.lines[nl].pts.length === 2; document.querySelector('#gdFin').click(); T('line');
    T('erase'); window.__on('Polyline').filter((x) => x.on && x.o.clickable !== false).slice(-1)[0].__l.tap(); GD.ovT = 0; T('erase'); R.lineGone = GD.cur.lines.length === nl;
    return R;
  }, A);
  ok(sh.circHalf && sh.circ, '30 (S868) 동그라미: 가운데 → 테두리를 누르면 그 거리를 반지름으로 그림');
  ok(sh.rect && sh.poly && sh.finShown && sh.polyShort, '31 (S868) 사각형(맞은편 두 꼭짓점) · 다각형(첫 점을 다시 누르면 닫힘 · [도형 끝내기] · 꼭짓점 2개면 안 남음)');
  ok(sh.sel && sh.style && sh.resize, '32 (S868) 도형을 누르면 골라져 색 · 채우기 진하기를 바꾸고 손잡이를 끌면 크기가 바뀜');
  ok(sh.lineIn && sh.lineGone && sh.erase && sh.undo && sh.cnt, '33 (S868) 선 도구로 도형 안에도 선을 그림 · [지우기] · 뒤로 가기 · 개수 표시 ' + JSON.stringify(sh));
  await p.check('#gdPub'); await p.click('#gdSave'); await p.waitForFunction(() => document.querySelector('#gdSave').textContent === '저장', null, { timeout: 10000 });
  let sv = await evq("JSON.stringify(gdAll_())"); if (typeof sv === 'string') sv = JSON.parse(sv);
  ok(sv.length === 1 && sv[0].name === NAME && sv[0].rk === ro[1][0] && sv[0].pub === true && sv[0].pins.map((x) => x.k).join() === 'num,park,num' && sv[0].pins[2].title === '영동빌라 앞 골목' && /\n/.test(sv[0].pins[2].tip) && sv[0].lines.length === 2 && sv[0].lines[0].length === 3 && sv[0].lstyle[0].w === 11 && sv[0].lstyle[0].c === '#d93025', '20 저장: 서버에 이름 · 노선 · 보이기 · 핀 3개(순서 · 제목 · 팁) · 선 2개(두께 · 색)');
  ok(await p.inputValue('#gdSel') === sv[0].id && /기사앱에 보임/.test(await p.textContent('#gdSel')) && /가이드 있음/.test(await p.textContent('#gdRoute')), '21 저장한 가이드가 목록에 · 노선 목록에 「가이드 있음」');
  await p.click('#gdTools [data-tool="erase"]');
  await p.evaluate(() => window.__on('Marker').filter((m) => /gd-pin/.test(m.o.icon.content))[0].__l.click());
  await p.evaluate(() => window.__on('Polyline')[0].__l.click());
  ok(await mk('gd-pin') === 2 && await p.evaluate(() => window.__on('Polyline').length === 1), '22 지우기 도구: 핀 · 선을 누르면 지워짐 (저장 전)');
  await p.click('#gdTools [data-tool="erase"]');
  await p.selectOption('#gdSel', sv[0].id); await p.waitForTimeout(300);
  ok(await mk('gd-pin') === 3 && await p.evaluate((n) => window.__on('Polyline').length === 2 && window.__on('Polyline')[0].o.strokeWeight === 11 && document.querySelector('#gdName').value === n && document.querySelector('#gdPub').checked && document.querySelector('#gdUndo').disabled, NAME), '23 저장된 가이드를 다시 고르면 저장된 내용으로 (두께 · 색 그대로 · 뒤로 가기 기록은 새로)');
  // (S871) 가이드 복사: 화면의 선 · 도형 · 핀을 그대로 새 가이드로 (노선 · 기사앱에 보이기는 비움 · 원래 가이드는 그대로)
  await p.click('#gdCopy');
  const cp1 = await p.evaluate((n) => ({ id: GD.cur.id, name: document.querySelector('#gdName').value, sel: document.querySelector('#gdSel').value, pub: document.querySelector('#gdPub').checked, rk: document.querySelector('#gdRoute').value, dirty: /저장 \*/.test(document.querySelector('#gdSave').textContent), lines: GD.cur.lines.length, pins: GD.cur.pins.length, shapes: (GD.cur.shapes || []).length, undo: document.querySelector('#gdUndo').disabled, n }), NAME);
  ok(cp1.id === '' && cp1.name === NAME + ' 복사' && cp1.sel === '' && !cp1.pub && cp1.rk === '' && cp1.dirty && cp1.lines === 2 && cp1.pins === 3 && cp1.shapes === sv[0].shapes.length && cp1.undo, '35 (S871) [복사]: 선 · 도형 · 핀 그대로, 이름 「… 복사」, 노선 · 기사앱에 보이기는 비움, 아직 저장 전 ' + JSON.stringify(cp1));
  await p.click('#gdSave'); await p.waitForFunction(() => document.querySelector('#gdSave').textContent === '저장', null, { timeout: 10000 });
  let sv2 = await evq("JSON.stringify(gdAll_())"); if (typeof sv2 === 'string') sv2 = JSON.parse(sv2);
  const orig = sv2.find((g) => g.id === sv[0].id), cpy = sv2.find((g) => g.id !== sv[0].id);
  ok(sv2.length === 2 && orig && orig.name === NAME && orig.pub === true && cpy && cpy.name === NAME + ' 복사' && cpy.pub === false && cpy.rk === '' && JSON.stringify(cpy.lines) === JSON.stringify(orig.lines) && JSON.stringify(cpy.pins) === JSON.stringify(orig.pins) && JSON.stringify(cpy.shapes) === JSON.stringify(orig.shapes), '36 (S871) 복사본을 저장하면 새 가이드가 생기고 원래 가이드는 그대로');
  await p.evaluate(() => { GD.cur.lines = []; GD.cur.pins = []; GD.cur.shapes = []; document.querySelector('#gdCopy').click(); });
  ok(/복사할 선/.test(await p.textContent('#rzHint')) && await p.inputValue('#gdName') === NAME + ' 복사', '37 (S871) 빈 가이드는 복사하지 않고 알려 줌');
  await p.evaluate(() => { GD.dirty = false; }); await p.selectOption('#gdSel', sv[0].id); await p.waitForTimeout(300);   // 원래 가이드로 돌아감 (뒤 시험용)
  // (S871) 다음 핀
  const nx = await p.evaluate(() => {
    const r = [], pan = []; const M = window.__map, o = M.panTo; M.panTo = (x) => { pan.push(x.lat()); if (o) o.call(M, x); };
    document.querySelectorAll('#gdPins .gd-row')[0].click(); pan.length = 0; const btn = document.querySelector('#gdPinNext');
    btn.click(); r.push(GD.sel, document.querySelector('#gdPT').textContent); btn.click(); r.push(GD.sel); btn.click(); r.push(GD.sel);
    M.panTo = o; return { r, pan: pan.length === 3 && pan[2] === GD.cur.pins[0].lat, on: document.querySelector('#gdPins .gd-row.on') === document.querySelectorAll('#gdPins .gd-row')[0] };
  });
  ok(nx.r[0] === 1 && /핀/.test(nx.r[1]) && nx.r[2] === 2 && nx.r[3] === 0 && nx.pan && nx.on, '38 (S871) [다음 핀]: 목록 순서대로 다음 핀을 고르고 지도가 그 핀으로 · 마지막 다음은 첫 핀 ' + JSON.stringify(nx));
  // (S875) 이 핀을 1번으로: 번호 핀 순서는 그대로 돌리고 다른 핀 자리는 그대로
  const fr = await p.evaluate(() => {
    const P = GD.cur.pins, keep = JSON.stringify(P);
    GD.cur.pins = [{ k: 'memo', lat: 37.48, lng: 127.04, title: 'M', tip: '', img: '', n: '' }].concat([1, 2, 3, 4, 5].map((n) => ({ k: 'num', lat: 37.48 + n * 0.001, lng: 127.04, title: n + '동', tip: '', img: '', n: '' })));
    GD.cur.pins.splice(3, 0, { k: 'park', lat: 37.479, lng: 127.04, title: 'P', tip: '', img: '', n: '' });
    document.querySelector('#gdPub').dispatchEvent(new Event('change', { bubbles: true }));   // 뒤로 가기 기록에 남김
    const E = document.querySelector('#gdTools [data-tool="erase"]'); E.click(); E.click();
    document.querySelectorAll('#gdPins .gd-row')[5].click(); const vis = !document.querySelector('#gdFirst').classList.contains('hidden');
    document.querySelector('#gdFirst').click();
    const order = GD.cur.pins.map((x) => x.title).join(), labels = [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join(), sel = GD.cur.pins[GD.sel].title, hid = document.querySelector('#gdFirst').classList.contains('hidden');
    document.querySelector('#gdUndo').click(); const back = GD.cur.pins.map((x) => x.title).join();
    GD.cur.pins = JSON.parse(keep); GD.sel = -1; E.click(); E.click();
    return { vis, order, labels, sel, hid, back };
  });
  ok(fr.vis && fr.order === 'M,4동,5동,P,1동,2동,3동' && fr.labels === 'M,1,2,P,3,4,5' && fr.sel === '4동' && fr.hid && fr.back === 'M,1동,2동,P,3동,4동,5동', '38-1 (S875) [이 핀을 1번으로]: 고른 번호 핀이 1번, 뒤는 도는 순서 그대로 (예전 앞 번호는 맨 뒤) · 주차 · 메모 핀 자리는 그대로 · 뒤로 가기 ' + JSON.stringify(fr));
  // (S876) 고치기 칸 접기
  const fd = await p.evaluate(() => {
    document.querySelectorAll('#gdPins .gd-row')[0].click(); const ed = document.querySelector('#gdEd'), b = ed.querySelector('.gd-fold'), vis = (el) => !!el && el.getClientRects().length > 0;
    const h0 = ed.offsetHeight; b.click(); const r = { folded: ed.classList.contains('gd-folded'), small: ed.offsetHeight < h0 / 2, title: vis(document.querySelector('#gdPT')), next: vis(document.querySelector('#gdPinNext')), field: vis(document.querySelector('#gdTitle')), txt: b.textContent, mem: localStorage.getItem('gdFold') };
    document.querySelector('#gdPinNext').click(); r.stay = document.querySelector('#gdEd').classList.contains('gd-folded');
    r.line = document.querySelector('#gdLn').classList.contains('gd-folded');
    ed.querySelector('.gd-fold').click(); r.open = !ed.classList.contains('gd-folded') && vis(document.querySelector('#gdTitle')) && ed.querySelector('.gd-fold').textContent === '접기';
    r.img = document.querySelector('#gdImgBox').getBoundingClientRect().height <= 241; return r;
  });
  ok(fd.folded && fd.small && fd.title && fd.next && !fd.field && fd.txt === '펼치기' && fd.mem === '1' && fd.stay && fd.line && fd.open && fd.img, '38-2 (S876) [접기]: 고치기 칸이 제목 줄(이전 · 다음 · 지우기)만 남고 접힘 · 다음 핀으로 가도 접힌 채 · 선 · 도형 칸도 같이 · [펼치기] · 사진 칸은 240px 까지 ' + JSON.stringify(fd));
  // (S877) 편집 잠금
  const lk = await p.evaluate(() => {
    const L = document.querySelector('#gdLock'), r = {}, n0 = GD.cur.pins.length, l0 = JSON.stringify(GD.cur.lines);
    document.querySelector('#gdTools [data-tool="park"]').click(); L.click();
    r.toolOff = GD.tool === null && document.querySelector('#gdTools [data-tool="line"]').disabled && L.getAttribute('aria-pressed') === 'true' && /잠김/.test(L.textContent);
    window.__click(37.4801, 127.0451); r.noPin = GD.cur.pins.length === n0;
    document.querySelectorAll('#gdPins .gd-row')[1].click(); r.sel = GD.sel === 1 && document.querySelector('#gdTitle').disabled && !document.querySelector('#gdPinNext').disabled && !document.querySelector('#gdEd .gd-fold').disabled;
    document.querySelector('#gdPinNext').click(); r.next = GD.sel === 2;
    r.drag = window.__on('Marker').filter((m) => m.on && /gd-pin/.test(m.o.icon.content)).every((m) => m.o.draggable === false);
    r.top = document.querySelector('#gdName').disabled && document.querySelector('#gdDel').disabled && !document.querySelector('#gdSave').disabled && document.querySelector('#gdUndo').disabled;
    r.list = document.querySelector('#gdPins [data-ti]').disabled && document.querySelector('#gdPins .gd-row').getAttribute('draggable') === 'false';
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })); r.noUndo = JSON.stringify(GD.cur.lines) === l0 && GD.cur.pins.length === n0;
    r.mem = localStorage.getItem('gdLock') === '1';
    L.click(); r.off = !document.querySelector('#gdTools [data-tool="line"]').disabled && !document.querySelector('#gdTitle').disabled && localStorage.getItem('gdLock') === '0';
    GD.sel = -1; return r;
  });
  ok(Object.values(lk).every(Boolean), '38-3 (S877) [잠금]: 도구가 꺼지고 막힘 · 지도를 눌러도 안 바뀜 · 핀 고르기 · 다음 핀 · 접기는 됨 · 핀 끌기 · 이름 · 삭제 · 뒤로 막힘 · 저장은 됨 · 이 컴퓨터에 기억 · 다시 누르면 풀림 ' + JSON.stringify(lk));
  // (S882) 노선 · 구역 · 회전 · 캠프 공통 (가이드 편집) — 끝나면 원래대로
  const lk2 = await p.evaluate(() => {
    const R = {}, sel = (id, v) => { const e = document.querySelector(id); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, keep = { rk: GD.cur.rk, camp: GD.cur.camp, zone: GD.cur.zone, rot: GD.cur.rot, name: GD.cur.name };
    const opts = [...document.querySelectorAll('#gdRoute option')], cOpt = opts.find((o) => o.value.indexOf('C:') === 0); R.campOpt = !!cOpt && /캠프 공통/.test(cOpt.textContent) && !!cOpt.closest('optgroup');
    sel('#gdRoute', cOpt.value); R.camp = GD.cur.rk === '' && GD.cur.camp === cOpt.value.slice(2) && document.querySelector('#gdZone').disabled && /캠프 공통$/.test(document.querySelector('#gdName').value);
    sel('#gdRoute', keep.rk); sel('#gdZone', 'A'); sel('#gdRot', '2'); R.auto = GD.cur.zone === 'A' && GD.cur.rot === 2 && / A구역 2회전$/.test(document.querySelector('#gdName').value) && !document.querySelector('#gdZone').disabled;
    document.querySelector('#gdName').value = '내가 지은 이름'; document.querySelector('#gdName').dispatchEvent(new Event('input', { bubbles: true })); sel('#gdRot', '3'); R.keepName = document.querySelector('#gdName').value === '내가 지은 이름' && GD.cur.rot === 3;
    sel('#gdZone', keep.zone || ''); sel('#gdRot', String(keep.rot || 0)); GD.cur.name = keep.name; document.querySelector('#gdName').value = keep.name; document.querySelector('#gdName').dispatchEvent(new Event('change', { bubbles: true })); GD.autoNm = '';
    return R;
  });
  ok(lk2.campOpt && lk2.camp && lk2.auto && lk2.keepName, '38-4 (S882) [노선에서 고르기]에 캠프마다 「캠프 공통」 · 노선을 고르면 구역 · 회전을 고를 수 있고 이름이 「… A구역 2회전」으로 · 직접 지은 이름은 그대로 ' + JSON.stringify(lk2));
  // (S872) 이전 핀
  const pv = await p.evaluate(() => { const b = document.querySelector('#gdPinPrev'), r = []; document.querySelectorAll('#gdPins .gd-row')[1].click(); b.click(); r.push(GD.sel); b.click(); r.push(GD.sel); b.click(); r.push(GD.sel); return r; });
  ok(pv.join() === '0,2,1', '39 (S872) [‹ 이전 핀]: 목록 순서대로 이전 핀 · 첫 핀 앞은 마지막 핀 ' + pv.join());
  // (S872) 핀 목록에서 제목 바로 고치기
  await p.click('#gdPins [data-ti="2"]');
  const t1 = await p.evaluate(() => ({ sel: GD.sel, focus: document.activeElement === document.querySelector('#gdPins [data-ti="2"]') }));
  await p.fill('#gdPins [data-ti="2"]', '510동 앞');
  const t2 = await p.evaluate(() => ({ t: GD.cur.pins[2].title, panel: document.querySelector('#gdTitle').value, still: document.activeElement === document.querySelector('#gdPins [data-ti="2"]'), dirty: /저장 \*/.test(document.querySelector('#gdSave').textContent) }));
  await p.press('#gdPins [data-ti="2"]', 'Enter'); await p.waitForTimeout(50);
  const t3 = await p.evaluate(() => ({ v: document.querySelector('#gdPins [data-ti="2"]').value, mk: window.__on('Marker').some((m) => m.on && /gd-pin/.test(m.o.icon.content) && m.o.title === '510동 앞'), out: !document.querySelector('#gdPins').contains(document.activeElement) }));
  await p.fill('#gdTitle', '510동 정문'); const t4 = await p.inputValue('#gdPins [data-ti="2"]');
  ok(t1.sel === 2 && t1.focus && t2.t === '510동 앞' && t2.panel === '510동 앞' && t2.still && t2.dirty && t3.v === '510동 앞' && t3.mk && t3.out && t4 === '510동 정문', '40 (S872) 핀 목록에서 제목을 바로 고침: 누르면 그 핀이 골라지고 치는 동안 칸이 안 사라짐 · 고치기 칸 · 지도와 같이 바뀜 · Enter 로 끝 ' + JSON.stringify([t1, t2, t3, t4]));
  await p.evaluate(() => { document.querySelector('#gdUndo').click(); document.querySelector('#gdUndo').click(); });
  // (S882) 노선 관리 → 캠프 화면의 「배송가이드」 카드 · 누르면 편집으로 · [+ 가이드]는 그 캠프가 들어간 새 가이드
  if (/저장 \*/.test(await p.textContent('#gdSave'))) { await p.click('#gdSave'); await p.waitForFunction(() => document.querySelector('#gdSave').textContent === '저장', null, { timeout: 10000 }); }
  const gid = await p.evaluate(() => GD.cur.id), rcamp = await p.evaluate(() => { const o = document.querySelector('#gdRoute').selectedOptions[0], c = o && o.closest('optgroup') && o.closest('optgroup').querySelector('option[value^="C:"]'); return c && c.value.slice(2); });
  await p.click('.nav a[data-view="route"]'); await p.waitForTimeout(400);
  await p.evaluate((cid) => { const b = document.querySelector('[data-camp="' + cid + '"]'); if (b) b.click(); }, rcamp); await p.waitForTimeout(800);
  const rp = await p.evaluate((gid) => { const sec = document.querySelector('#rtGdSec'); const card = sec && sec.querySelector('[data-gdopen="' + gid + '"]'); return { sec: !!sec, card: !!card, txt: card ? card.innerText : (sec ? sec.innerText.slice(0, 80) : ''), svg: card ? card.querySelectorAll('svg polyline').length : 0, chips: sec ? sec.querySelectorAll('[data-gdf]').length : 0 }; }, gid);
  ok(rp.sec && rp.card && /기사앱에 보임/.test(rp.txt) && rp.svg >= 1 && rp.chips >= 3, '41 (S882) 노선 관리 → 캠프 화면에 「배송가이드」 카드 (작은 그림 · 노선 · 기사앱에 보임) · 전체 / 캠프 공통 / 노선별 ' + JSON.stringify(rp));
  if (process.env.SHOT) await (await p.$('#rtGdSec')).screenshot({ path: process.env.SHOT + '-route.png' });
  await p.click('#rtGdSec [data-gdopen="' + gid + '"]'); await p.waitForTimeout(500);
  ok(await p.evaluate((gid) => !document.querySelector('#view-rtplan').classList.contains('hidden') && GD.cur.id === gid && document.querySelector('#gdSel').value === gid, gid), '42 (S882) 카드를 누르면 배송가이드 편집에서 그 가이드가 열림');
  await p.click('.nav a[data-view="route"]'); await p.waitForTimeout(400);
  await p.evaluate(() => { const b = [...document.querySelectorAll('#rtGdSec [data-gdf]')].find((x) => x.dataset.gdf === '*'); b.click(); }); await p.click('#rtGdSec [data-gdnew]'); await p.waitForTimeout(500);
  ok(await p.evaluate((cid) => GD.cur.id === '' && GD.cur.camp === cid && GD.cur.rk === '' && /캠프 공통/.test(document.querySelector('#gdName').value) && document.querySelector('#gdRoute').value === 'C:' + cid, rcamp), '43 (S882) [+ 가이드]: 그 캠프 「캠프 공통」이 들어간 새 가이드가 열림');
  await p.evaluate((gid) => { GD.dirty = false; window.gdWant({ id: gid }); }, gid); await p.waitForTimeout(300);
  if (process.env.SHOT) await (await p.$('#view-rtplan')).screenshot({ path: process.env.SHOT + '-admin.png' });
  // ── 기사앱
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await q.addInitScript(STUB);
  const e2 = []; q.on('pageerror', (e) => e2.push(e.message.slice(0, 200))); q.on('dialog', (d) => d.dismiss());
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await q.waitForTimeout(2500);
  ok(await q.isHidden('#mGuide'), '24 (S884) 기사앱 첫 화면에는 「배송 가이드」 카드가 없음 (내 스케줄 → 노선 정보로 옮김)');
  await q.evaluate(() => { document.body.style.minHeight = '2400px'; window.scrollTo(0, 260); return window.scrollY; });   // (S879) 첫 화면을 내린 채로 엶
  await q.evaluate(() => window.dgOpen());
  await q.waitForFunction(() => document.querySelectorAll('#dgList .dg-row').length === 3 && window.__on('Marker').length === 3, null, { timeout: 15000 }).catch(() => {});
  const d1 = await q.evaluate(() => ({ view: document.getElementById('v-guide').classList.contains('on'), rows: [...document.querySelectorAll('#dgList .dg-n')].map((x) => x.textContent).join(), mk: window.__on('Marker').length, pl: window.__on('Polyline').map((x) => x.o.strokeWeight + x.o.strokeColor).join(), map: !document.getElementById('dgMap').classList.contains('hidden') }));
  const d1s = await q.evaluate(() => ({ c: window.__on('Circle').filter((x) => x.on).length, g: window.__on('Polygon').filter((x) => x.on).length }));
  ok(d1s.c === 1 && d1s.g === 2, '34 (S868) 기사앱 지도에도 도형(동그라미 1 · 사각형 · 다각형) ' + JSON.stringify(d1s));
  ok(d1.view && d1.rows === '1,P,2' && d1.mk === 3 && d1.pl === '11#d93025,11#d93025' && d1.map, '25 가이드 화면: 지도에 선 2개(관리자가 정한 두께 · 색) · 핀 3개 · 아래 목록 1 · P · 2 ' + JSON.stringify(d1).slice(0, 160));
  // (S874) 시안 A: 지도가 화면 가득 · ← · 가이드 이름이 지도 위에 떠 있음 · 아래 핀 목록은 끌어 올리는 시트
  const pz = await q.evaluate(() => { const d = document.createElement('div'); d.className = 'dg-pin'; d.textContent = '14'; document.body.appendChild(d); const cs = getComputedStyle(d), r = { h: cs.height, mw: cs.minWidth, fs: cs.fontSize }; d.remove(); return r; });
  ok(pz.h === '25.5px' && pz.mw === '25.5px' && pz.fs === '12px', '26-5 (S886) 기사앱 핀 15% 줄임 (25.5px · 숫자 12px) ' + JSON.stringify(pz));
  const st = await q.evaluate(() => { const v = document.getElementById('v-guide'), m = document.getElementById('dgMap').getBoundingClientRect(), sh = document.getElementById('dgSheet').getBoundingClientRect(), b = document.getElementById('dgBack').getBoundingClientRect(); return { fixed: getComputedStyle(v).position === 'fixed', full: m.top === 0 && m.left === 0 && Math.round(m.width) === innerWidth && Math.round(m.height) === innerHeight, back: b.top > 0 && b.top < 40, sheetLow: Math.round(sh.bottom) === innerHeight && sh.height > 150 && sh.height <= 240, snap: GDV.snap, listIn: document.getElementById('dgSheet').contains(document.getElementById('dgList')) }; });
  const rd = await q.evaluate(async () => { await new Promise((x) => setTimeout(x, 1000)); return { n: GDV.redraw, mk: window.__on('Marker').filter((m) => m.on).length }; });
  ok(rd.n === 1 && rd.mk === 3, '26-4 (S881) 처음 열 때 지도가 준비된 뒤 핀 · 선을 한 번 더 그림 (처음 열 때만 핀이 밀려 보였음) ' + JSON.stringify(rd));
  const sc = await q.evaluate(async () => { const r = [window.scrollY]; window.scrollTo(0, 300); await new Promise((x) => setTimeout(x, 150)); r.push(window.scrollY); return r; });
  ok(sc[0] === 0 && sc[1] === 0, '26-3 (S879) 지도 화면을 열면 페이지가 맨 위 · 연 동안은 내려가지 않음 (내린 채면 핀만 밀려 그려졌음) ' + sc.join());
  ok(await q.evaluate(() => { const b = document.getElementById('dgMap'), z = window.__map.getSize(); return z.width === b.clientWidth && z.height === b.clientHeight && z.height > 600; }), '26-2 (S876) 지도가 아는 크기 = 지도 칸 크기 (안 맞으면 핀만 반 화면쯤 밀려 보였음)');
  ok(st.fixed && st.full && st.back && st.sheetLow && st.snap === 'low' && st.listIn, '26 (S874) 지도가 화면 가득 · ← 가 지도 위에 떠 있음 · 핀 목록은 아래 시트(낮게) ' + JSON.stringify(st));
  const sn = await q.evaluate(async () => {
    const g = document.getElementById('dgGrab'), sh = document.getElementById('dgSheet'), H = () => Math.round(sh.getBoundingClientRect().height), wait = () => new Promise((r) => setTimeout(r, 320)), tap = () => { g.dispatchEvent(new PointerEvent('pointerdown', { clientY: 500, bubbles: true, pointerId: 1 })); g.dispatchEvent(new PointerEvent('pointerup', { clientY: 500, bubbles: true, pointerId: 1 })); };
    const r = [H()]; tap(); await wait(); r.push(GDV.snap, H()); tap(); await wait(); r.push(GDV.snap, H()); tap(); await wait(); r.push(GDV.snap, H());
    g.dispatchEvent(new PointerEvent('pointerdown', { clientY: 700, bubbles: true, pointerId: 1 })); g.dispatchEvent(new PointerEvent('pointermove', { clientY: 380, bubbles: true, pointerId: 1 })); const mid = H(); g.dispatchEvent(new PointerEvent('pointerup', { clientY: 380, bubbles: true, pointerId: 1 })); await wait(); r.push(mid, GDV.snap);
    g.dispatchEvent(new PointerEvent('pointerdown', { clientY: 300, bubbles: true, pointerId: 1 })); g.dispatchEvent(new PointerEvent('pointermove', { clientY: 360, bubbles: true, pointerId: 1 })); g.dispatchEvent(new PointerEvent('pointerup', { clientY: 360, bubbles: true, pointerId: 1 })); await wait(); r.push(GDV.snap);
    return r;
  });
  ok(sn[1] === 'half' && sn[2] > sn[0] && sn[3] === 'full' && sn[4] > sn[2] && sn[5] === 'low' && Math.abs(sn[6] - sn[0]) < 15 && sn[7] > sn[0] + 200 && sn[8] === 'half' && sn[9] === 'low', '26-0 (S874) 손잡이를 누르면 낮게 → 반 → 가득 → 낮게 · 끌어 올리면 따라 커지고 놓으면 가까운 높이로 · 짧게 내려도 한 칸 ' + JSON.stringify(sn));
  ok(await q.evaluate(() => window.__map.o.gl === true && GDV.gl === true), '26-1 (S836) 기사앱 지도도 벡터 지도(gl) — 두 손가락으로 조절한 크기가 그대로 남음');
  await q.evaluate(() => document.querySelectorAll('#dgList .dg-row')[2].click()); await q.waitForTimeout(200);
  const d2 = await q.evaluate(() => { const r = document.querySelector('#dgList .dg-row.on'); return { t: r.innerText, n: r.querySelector('.dg-n').textContent, pan: !!window.__map.pan, open: document.querySelectorAll('#dgList .dg-more').length, y0: document.getElementById('dgMap').getBoundingClientRect().top }; });
  ok(/영동빌라 앞 골목/.test(d2.t) && /공터에 세우고 3동까지 걸어서 배송\.\n안쪽 골목/.test(d2.t) && d2.n === '2' && d2.pan && d2.open === 1, '27 목록에서 핀을 누르면 그 자리에서 펼쳐짐(제목 · 팁 줄바꿈 그대로) · 지도가 그 핀으로');
  ok(await q.evaluate(async () => { await new Promise((r) => setTimeout(r, 500)); const b = document.getElementById('dgBody').getBoundingClientRect(), r = document.querySelector('#dgList .dg-row.on').getBoundingClientRect(); return r.top >= b.top - 2 && r.top < b.top + 40; }), '27-0 (S874) 시트가 낮을 때 고른 핀이 시트 맨 위에 옴');
  await q.evaluate(() => window.scrollTo(0, 600)); await q.waitForTimeout(200);
  ok(await q.evaluate(() => { const r = document.getElementById('dgMap').getBoundingClientRect(); return r.top >= 0 && r.top < 140; }), '28 아래로 넘겨도 지도는 화면 위에 그대로');
  await q.evaluate(() => window.__on('Marker')[0].__l.click()); await q.waitForTimeout(200);
  ok(await q.evaluate(() => document.querySelector('#dgList .dg-row.on .dg-n').textContent === '1'), '29 지도에서 핀을 누르면 목록이 그 핀으로');
  await q.evaluate(() => window.__on('Marker')[2].__l.tap()); await q.waitForTimeout(200);
  ok(await q.evaluate(() => document.querySelector('#dgList .dg-row.on .dg-n').textContent === '2'), '29-0 (S856) 기사앱 휴대폰: 지도에서 핀을 톡해도 목록이 그 핀으로');
  if (process.env.SHOT) await q.screenshot({ path: process.env.SHOT + '-driver.png' });
  // (S855) 배송 가이드를 보던 중 새로 고침 → 첫 화면이 가이드 목록을 받는 동안 가이드 화면이 열려도 목록이 나옴 (예전에는 「불러오는 중…」에 멈춤)
  await q.evaluate(() => sessionStorage.setItem('runner.view', 'guide'));
  await q.route('**/sbfake/functions/v1/api*', async (r) => { const b = r.request().postData() || ''; if (/api_gdList/.test(b)) await new Promise((ok) => setTimeout(ok, 1500)); return r.fallback(); });
  await q.reload(); await q.waitForFunction(() => document.getElementById('v-guide').classList.contains('on'), null, { timeout: 20000 }).catch(() => {});
  await q.waitForTimeout(4500);
  const rl = await q.evaluate(() => ({ on: document.getElementById('v-guide').classList.contains('on'), rows: document.querySelectorAll('#dgList .dg-row').length, card: document.getElementById('dgCard').innerText }));
  ok(rl.on && rl.rows === 3 && !/불러오는 중/.test(rl.card), '29-1 (S855) 가이드 화면에서 새로 고침해도 목록이 나옴 (' + JSON.stringify(rl).slice(0, 90) + ')');
  await q.unroute('**/sbfake/functions/v1/api*');
  const back = await q.evaluate(() => { document.getElementById('dgBack').click(); return [...document.querySelectorAll('.view.on')].map((v) => v.id).join(); }); await q.waitForTimeout(500);
  ok(back === 'v-home', '30 ← 로 첫 화면 (' + back + ')');
  // (S884) 내 스케줄 → 노선 정보 안의 배송가이드 줄 → 누르면 그 가이드 지도 · ← 는 내 스케줄로
  const rm = await q.evaluate(async () => {
    const id = GDV.list[0].id, R = window.__ri.RI, sec = document.getElementById('scBody') || document.getElementById('v-sched'); let box = document.getElementById('riBox'); if (!box) { box = document.createElement('div'); box.id = 'riBox'; sec.appendChild(box); }
    R.campId = 'CX'; R.camp = '강서1'; R.mine = ['527B']; R.fold = false; R.f = '';
    R.cache.CX = { at: Date.now(), camp: '강서1', address: '', routes: ['527B', '529A'], images: [], notes: [], guides: [], maps: [{ id, name: '527B 1회전', code: '527B', units: ['527B'], zone: '', rot: 1 }, { id: 'GX', name: '캠프 입구', code: '', units: [], zone: '', rot: 0 }] };
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-sched')); window.__ri.paint();
    const rows = [...document.querySelectorAll('#riBox [data-rimap]')], t = rows.map((x) => x.innerText.replace(/\s+/g, ' ')).join(' | ');
    R.f = '529A'; window.__ri.paint(); const f529 = [...document.querySelectorAll('#riBox [data-rimap]')].map((x) => x.dataset.rimap).join();
    R.f = ''; window.__ri.paint();
    return { n: rows.length, t, f529, id };
  });
  ok(rm.n === 2 && /527B 1회전/.test(rm.t) && /1회전/.test(rm.t) && /캠프 공통/.test(rm.t) && rm.f529 === 'GX', '30-2 (S884) 노선 정보에 배송가이드 줄 (노선 · 회전 · 캠프 공통) · 노선 칩을 고르면 그 노선 것 + 캠프 공통만 ' + JSON.stringify(rm));
  if (process.env.SHOT) await (await q.$('#riBox')).screenshot({ path: process.env.SHOT + '-ri.png' });
  await q.evaluate(() => { window.__curFake = 1; }); await q.evaluate((id) => document.querySelector('#riBox [data-rimap="' + id + '"]').click(), rm.id); await q.waitForTimeout(600);
  const rm2 = await q.evaluate(() => ({ on: document.getElementById('v-guide').classList.contains('on'), g: GDV.list[GDV.gi].id }));
  const rm3 = await q.evaluate(() => { document.getElementById('dgBack').click(); return [...document.querySelectorAll('.view.on')].map((v) => v.id).join(); });
  ok(rm2.on && rm2.g === rm.id && rm3 === 'v-sched', '30-3 (S884) 줄을 누르면 그 가이드 지도가 열리고 ← 는 내 스케줄로 ' + JSON.stringify([rm2, rm3]));
  // 보이기를 끄면 기사앱에서 사라짐
  await p.uncheck('#gdPub'); await p.click('#gdSave'); await p.waitForFunction(() => document.querySelector('#gdSave').textContent === '저장', null, { timeout: 10000 });
  await q.reload(); await q.waitForSelector('#v-home.on #mSched', { state: 'visible', timeout: 20000 }).catch(() => {}); await q.waitForTimeout(3000);
  ok(await q.isHidden('#mGuide'), '31 「기사앱에 보이기」를 끄고 저장해도 첫 화면에 카드 없음');
  ok(!errs.length && !e2.length, '32 화면 오류 없음 ' + errs.concat(e2).join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
