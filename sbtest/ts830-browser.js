// S830 배송 가이드 — 관리자 편집(지도에 선 · 핀) → 저장 → 기사앱에서 보기 (로컬 시험 서버 _uisrv.js · 네이버 지도는 가짜로 끼움 · 서버는 진짜 코드)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); try { d = JSON.parse(d); if (typeof d === 'string') d = JSON.parse(d); } catch (e) { /* 글자 그대로 */ } return d; };
const STUB = () => {
  const all = []; window.__nv = all;
  class LL { constructor(a, b) { this._a = a; this._b = b; } lat() { return this._a; } lng() { return this._b; } }
  class Ov { constructor(o) { this.o = o; this.on = !!o.map; this.kind = this.constructor.name; all.push(this); } setOptions(x) { Object.assign(this.o, x); } setMap(m) { this.on = !!m; } getPosition() { return this.o.position; } }
  class Map2 { constructor(el, o) { if (o.gl && window.__noGl) throw new Error('no webgl'); this.o = o; this.zoom = o.zoom; el.innerHTML = '<div id="fakeMap" style="height:100%;background:#dde3ea"></div>'; window.__map = this; } fitBounds(b) { this.fit = b; } setCenter(c) { this.center = c; } setZoom(z) { this.zoom = z; if (this.__l && this.__l.zoom_changed) this.__l.zoom_changed(z); } getZoom() { return this.zoom; } panTo(c) { this.pan = c; } autoResize() {} }
  window.naver = { maps: { Map: Map2, LatLng: LL, Point: class { constructor(x, y) { this.x = x; this.y = y; } }, LatLngBounds: class { extend() {} }, Polyline: class Polyline extends Ov {}, Polygon: class Polygon extends Ov {}, Marker: class Marker extends Ov {},
    Event: { addListener(obj, name, fn) { const L = (obj.__ls = obj.__ls || {}); (L[name] = L[name] || []).push(fn); (obj.__l = obj.__l || {})[name] = (e) => L[name].forEach((f) => f(e)); } } } };
  window.__click = (lat, lng) => window.__map.__l.click({ coord: new LL(lat, lng) });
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
  // 지도 확대 · 축소: 0.1 단계
  ok(await p.evaluate(() => window.__map.o.gl === true && window.__map.o.zoomControl === false) && await p.isVisible('#gdZoom') && await p.textContent('#gdZv') === '12.0', '3-1 지도는 소수점 확대가 되는 벡터 지도(gl)로 · 네이버 기본 확대 단추 대신 우리 막대');
  await p.evaluate(() => { const el = document.querySelector('#gdZ'); el.value = 16.4; el.dispatchEvent(new Event('input', { bubbles: true })); });
  const z1 = await p.evaluate(() => [window.__map.zoom, document.querySelector('#gdZv').textContent]);
  await p.click('#gdZIn'); await p.click('#gdZIn'); await p.click('#gdZOut');
  const z2 = await p.evaluate(() => [window.__map.zoom, document.querySelector('#gdZv').textContent, document.querySelector('#gdZ').value]);
  ok(z1[0] === 16.4 && z1[1] === '16.4' && Math.abs(z2[0] - 16.6) < 1e-9 && z2[1] === '16.6' && z2[2] === '16.6', '3-2 막대로 16.4 · ＋ ＋ － 로 0.2 씩 → 16.6 (' + z1[0] + ' → ' + z2[0] + ')');
  await p.evaluate(() => window.__map.setZoom(14.3));
  ok(await p.textContent('#gdZv') === '14.3' && await p.inputValue('#gdZ') === '14.3', '3-3 마우스 휠 등으로 지도가 바뀌면 막대 · 숫자도 따라감');
  // 7 새 가이드: 노선관리의 노선에서 고름
  await p.waitForFunction(() => document.querySelectorAll('#gdRoute option').length > 1, null, { timeout: 15000 }).catch(() => {});
  const ro = await p.$$eval('#gdRoute option', (o) => o.map((x) => [x.value, x.textContent]));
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
  // 핀 목록: ▲ · 끌어서 옮기기
  await p.evaluate(() => document.querySelector('#gdPins [data-up="2"]').click());
  ok(await p.evaluate(() => [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join()) === '1,P,2', '17 ▲ 로 순서 바꾸기 (번호는 다시 매김)');
  await p.evaluate(() => { const R = () => document.querySelectorAll('#gdPins .gd-row'), dt = new DataTransfer(); R()[0].dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt })); R()[2].dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt })); R()[2].dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); });
  ok(await p.evaluate(() => GD.cur.pins.map((x) => x.k + (x.title ? '*' : '')).join()) === 'park,num*,num' && await p.evaluate(() => document.querySelector('#gdPins .gd-row').getAttribute('draggable')) === 'true', '18 핀 목록에서 줄을 끌어다 놓으면 그 자리로 옮겨짐');
  await p.evaluate(() => { const R = () => document.querySelectorAll('#gdPins .gd-row'), dt = new DataTransfer(); R()[2].dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt })); R()[0].dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt })); R()[0].dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); R()[0].dispatchEvent(new DragEvent('dragend', { bubbles: true })); });
  await p.evaluate(() => document.querySelector('#gdPins [data-up="2"]').click());
  ok(/저장 \*/.test(await p.textContent('#gdSave')) && await p.evaluate(() => [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join()) === '1,2,P', '19 안 저장한 변경은 「저장 *」');
  await p.evaluate(() => document.querySelector('#gdPins [data-up="2"]').click());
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
  if (process.env.SHOT) await (await p.$('#view-rtplan')).screenshot({ path: process.env.SHOT + '-admin.png' });
  // ── 기사앱
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await q.addInitScript(STUB);
  const e2 = []; q.on('pageerror', (e) => e2.push(e.message.slice(0, 200))); q.on('dialog', (d) => d.dismiss());
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await q.waitForFunction(() => !document.getElementById('mGuide').classList.contains('hidden'), null, { timeout: 15000 }).catch(() => {});
  ok(await q.isVisible('#mGuide') && /배송 가이드/.test(await q.textContent('#mGuide')), '24 기사앱 첫 화면에 「배송 가이드」 (보이게 한 가이드가 있을 때)');
  await q.evaluate(() => document.getElementById('mGuide').click());
  await q.waitForFunction(() => document.querySelectorAll('#dgList .dg-row').length === 3 && window.__on('Marker').length === 3, null, { timeout: 15000 }).catch(() => {});
  const d1 = await q.evaluate(() => ({ view: document.getElementById('v-guide').classList.contains('on'), rows: [...document.querySelectorAll('#dgList .dg-n')].map((x) => x.textContent).join(), mk: window.__on('Marker').length, pl: window.__on('Polyline').map((x) => x.o.strokeWeight + x.o.strokeColor).join(), map: !document.getElementById('dgMap').classList.contains('hidden') }));
  ok(d1.view && d1.rows === '1,P,2' && d1.mk === 3 && d1.pl === '11#d93025,11#d93025' && d1.map, '25 가이드 화면: 지도에 선 2개(관리자가 정한 두께 · 색) · 핀 3개 · 아래 목록 1 · P · 2 ' + JSON.stringify(d1).slice(0, 160));
  const st = await q.evaluate(() => { const t = document.querySelector('#v-guide .dg-top'), cs = getComputedStyle(t); return { pos: cs.position, top: cs.top, inTop: t.contains(document.getElementById('dgMap')) && !t.contains(document.getElementById('dgList')) }; });
  ok(st.pos === 'sticky' && st.top === '0px' && st.inTop, '26 지도는 위에 붙박이 · 아래 핀 목록만 넘어감');
  await q.evaluate(() => document.querySelectorAll('#dgList .dg-row')[2].click()); await q.waitForTimeout(200);
  const d2 = await q.evaluate(() => { const r = document.querySelector('#dgList .dg-row.on'); return { t: r.innerText, n: r.querySelector('.dg-n').textContent, pan: !!window.__map.pan, open: document.querySelectorAll('#dgList .dg-more').length, y0: document.getElementById('dgMap').getBoundingClientRect().top }; });
  ok(/영동빌라 앞 골목/.test(d2.t) && /공터에 세우고 3동까지 걸어서 배송\.\n안쪽 골목/.test(d2.t) && d2.n === '2' && d2.pan && d2.open === 1, '27 목록에서 핀을 누르면 그 자리에서 펼쳐짐(제목 · 팁 줄바꿈 그대로) · 지도가 그 핀으로');
  await q.evaluate(() => window.scrollTo(0, 600)); await q.waitForTimeout(200);
  ok(await q.evaluate(() => { const r = document.getElementById('dgMap').getBoundingClientRect(); return r.top >= 0 && r.top < 140; }), '28 아래로 넘겨도 지도는 화면 위에 그대로');
  await q.evaluate(() => window.__on('Marker')[0].__l.click()); await q.waitForTimeout(200);
  ok(await q.evaluate(() => document.querySelector('#dgList .dg-row.on .dg-n').textContent === '1'), '29 지도에서 핀을 누르면 목록이 그 핀으로');
  if (process.env.SHOT) await q.screenshot({ path: process.env.SHOT + '-driver.png' });
  const back = await q.evaluate(() => { document.getElementById('dgBack').click(); return [...document.querySelectorAll('.view.on')].map((v) => v.id).join(); }); await q.waitForTimeout(500);
  ok(back === 'v-home', '30 ← 로 첫 화면 (' + back + ')');
  // 보이기를 끄면 기사앱에서 사라짐
  await p.uncheck('#gdPub'); await p.click('#gdSave'); await p.waitForFunction(() => document.querySelector('#gdSave').textContent === '저장', null, { timeout: 10000 });
  await q.reload(); await q.waitForSelector('#v-home.on #mSched', { state: 'visible', timeout: 20000 }).catch(() => {}); await q.waitForTimeout(3000);
  ok(await q.isHidden('#mGuide'), '31 「기사앱에 보이기」를 끄고 저장하면 기사앱 첫 화면에서 사라짐');
  ok(!errs.length && !e2.length, '32 화면 오류 없음 ' + errs.concat(e2).join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
