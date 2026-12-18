// S830 배송 가이드 — 관리자 편집(지도에 선 · 핀) → 저장 → 기사앱에서 보기 (로컬 시험 서버 _uisrv.js · 네이버 지도는 가짜로 끼움 · 서버는 진짜 코드)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); try { d = JSON.parse(d); if (typeof d === 'string') d = JSON.parse(d); } catch (e) { /* 글자 그대로 */ } return d; };
const STUB = () => {
  const all = []; window.__nv = all;
  class LL { constructor(a, b) { this._a = a; this._b = b; } lat() { return this._a; } lng() { return this._b; } }
  class Ov { constructor(o) { this.o = o; this.on = !!o.map; this.kind = this.constructor.name; all.push(this); } setOptions(x) { Object.assign(this.o, x); } setMap(m) { this.on = !!m; } getPosition() { return this.o.position; } }
  class Map2 { constructor(el, o) { this.o = o; el.innerHTML = '<div id="fakeMap" style="height:100%;background:#dde3ea"></div>'; window.__map = this; } fitBounds(b) { this.fit = b; } setCenter(c) { this.center = c; } setZoom(z) { this.zoom = z; } panTo(c) { this.pan = c; } autoResize() {} }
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
  ok(await p.isVisible('#gdTools') && await p.isHidden('#rzGo') && await p.isHidden('#rpIn') && await p.getAttribute('#gdTabs [data-gt="guide"]', 'aria-pressed') === 'true' && await p.$('#fakeMap') !== null, '2 처음엔 「가이드 편집」 탭 · 지도 · 편집 도구 (예전 자동 노선은 다른 탭)');
  const css = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'rp-grid'; document.body.appendChild(d); const g = getComputedStyle(d).gridTemplateColumns; d.remove(); const st = document.querySelector('#view-rtplan style').textContent; return { loose: /(^|[\s}])\.rp-(grid|bar|n|hd|list)\b[^{]*\{/.test(st.replace(/#view-rtplan [^{]*\{[^}]*\}/g, '')), g }; });
  ok(!css.loose, '3 이 화면의 꾸밈이 다른 화면(정산 리포트의 .rp-grid · .rp-bar)에 새지 않음');
  const A = [37.4790, 127.0500];
  await p.fill('#gdName', '519AB 개포4동');
  await p.click('#gdTools [data-tool="num"]');
  await p.evaluate(([a, c]) => { window.__click(a, c); window.__click(a + 0.001, c + 0.001); }, A);
  ok(await p.evaluate(() => window.__on('Marker').length === 2 && document.querySelectorAll('#gdPins .gd-row').length === 2 && [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join() === '1,2'), '4 번호 핀: 지도를 누를 때마다 1 · 2 …');
  ok(await p.isVisible('#gdEd') && /번호 핀 2번/.test(await p.textContent('#gdPT')), '5 방금 놓은 핀이 오른쪽에 열림');
  await p.fill('#gdTitle', '영동빌라 앞 골목'); await p.fill('#gdTip', '공터에 세우고 3동까지 걸어서 배송.\n안쪽 골목은 차가 못 돌아 나옵니다.'); await p.dispatchEvent('#gdTip', 'change');
  await p.click('#gdTools [data-tool="warn"]'); await p.evaluate(([a, c]) => window.__click(a + 0.002, c), A);
  await p.selectOption('#gdK', 'park');
  ok(await p.evaluate(() => [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join() === '1,2,P' && window.__on('Marker').some((m) => /gd-pin on/.test(m.o.icon.content) && />P</.test(m.o.icon.content))), '6 주의 핀을 놓고 종류를 주차로 바꾸면 P');
  await p.click('#gdTools [data-tool="line"]');
  await p.evaluate(([a, c]) => { window.__click(a, c); window.__click(a + 0.0005, c + 0.0005); window.__click(a + 0.001, c + 0.001); }, A);
  ok(await p.evaluate(() => window.__on('Polyline').length === 1 && window.__on('Polyline')[0].o.path.length === 3), '7 선 그리기: 누른 자리를 잇는 선');
  await p.click('#gdUndo');
  ok(await p.evaluate(() => window.__on('Polyline')[0].o.path.length === 2), '8 「선 한 점 취소」');
  await p.click('#gdTools [data-tool="line"]');
  await p.evaluate(() => document.querySelector('#gdPins [data-up="2"]').click());
  ok(await p.evaluate(() => [...document.querySelectorAll('#gdPins .rp-n')].map((x) => x.textContent).join() === '1,P,2'), '9 ▲ 로 순서 바꾸기 (번호는 다시 매김)');
  ok(/저장 \*/.test(await p.textContent('#gdSave')), '10 안 저장한 변경은 「저장 *」');
  await p.check('#gdPub'); await p.click('#gdSave'); await p.waitForFunction(() => document.querySelector('#gdSave').textContent === '저장', null, { timeout: 10000 });
  let sv = await evq("JSON.stringify(gdAll_())"); if (typeof sv === 'string') sv = JSON.parse(sv);
  ok(sv.length === 1 && sv[0].name === '519AB 개포4동' && sv[0].pub === true && sv[0].pins.length === 3 && sv[0].pins.map((x) => x.k).join() === 'num,park,num' && sv[0].pins[2].title === '영동빌라 앞 골목' && /\n/.test(sv[0].pins[2].tip) && sv[0].lines.length === 1 && sv[0].lines[0].length === 2, '11 저장: 서버에 이름 · 보이기 · 핀 3개(순서 · 제목 · 팁) · 선 1개');
  ok(await p.inputValue('#gdSel') === sv[0].id && /기사앱에 보임/.test(await p.textContent('#gdSel')), '12 저장한 가이드가 목록에 (기사앱에 보임 표시)');
  await p.click('#gdTools [data-tool="erase"]');
  await p.evaluate(() => window.__on('Marker')[0].__l.click());
  ok(await p.evaluate(() => window.__on('Marker').length === 2) && /저장 \*/.test(await p.textContent('#gdSave')), '13 지우기 도구: 핀을 누르면 지워짐 (저장 전)');
  await p.evaluate(() => window.__on('Polyline')[0].__l.click());
  ok(await p.evaluate(() => window.__on('Polyline').length === 0), '14 지우기 도구: 선을 누르면 지워짐');
  await p.click('#gdTabs [data-gt="auto"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.__on('Marker').length === 0) && await p.isVisible('#rzGo') && await p.isHidden('#gdTools'), '15 「구역 노선 자동」 탭으로 가면 가이드 핀은 지도에서 치움 · 예전 도구가 나옴');
  await p.click('#gdTabs [data-gt="guide"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.__on('Marker').length === 2), '16 돌아오면 편집하던 그대로');
  await p.selectOption('#gdSel', sv[0].id); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.__on('Marker').length === 3 && window.__on('Polyline').length === 1 && document.querySelector('#gdName').value === '519AB 개포4동' && document.querySelector('#gdPub').checked), '17 저장된 가이드를 다시 고르면 저장된 내용으로 (안 저장한 변경은 버림)');
  if (process.env.SHOT) await (await p.$('#view-rtplan')).screenshot({ path: process.env.SHOT + '-admin.png' });
  // ── 기사앱
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await q.addInitScript(STUB);
  const e2 = []; q.on('pageerror', (e) => e2.push(e.message.slice(0, 200))); q.on('dialog', (d) => d.dismiss());
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await q.waitForFunction(() => !document.getElementById('mGuide').classList.contains('hidden'), null, { timeout: 15000 }).catch(() => {});
  ok(await q.isVisible('#mGuide') && /배송 가이드/.test(await q.textContent('#mGuide')), '18 기사앱 첫 화면에 「배송 가이드」 (보이게 한 가이드가 있을 때)');
  await q.evaluate(() => document.getElementById('mGuide').click());
  await q.waitForFunction(() => document.querySelectorAll('#dgList .dg-row').length === 3 && window.__on('Marker').length === 3, null, { timeout: 15000 }).catch(() => {});
  const d1 = await q.evaluate(() => ({ view: document.getElementById('v-guide').classList.contains('on'), rows: [...document.querySelectorAll('#dgList .dg-n')].map((x) => x.textContent).join(), mk: window.__on('Marker').length, pl: window.__on('Polyline').length, map: !document.getElementById('dgMap').classList.contains('hidden'), card: document.getElementById('dgCard').innerText }));
  ok(d1.view && d1.rows === '1,P,2' && d1.mk === 3 && d1.pl === 1 && d1.map, '19 가이드 화면: 지도에 선 1개 · 핀 3개 · 아래 목록 1 · P · 2 ' + JSON.stringify(d1).slice(0, 200));
  await q.click('#dgNext'); await q.click('#dgNext');
  const d2 = await q.evaluate(() => ({ card: document.getElementById('dgCard').innerText, on: document.querySelector('#dgList .dg-row.on .dg-n').textContent, pan: !!window.__map.pan, next: document.getElementById('dgNext').disabled }));
  ok(/영동빌라 앞 골목/.test(d2.card) && /공터에 세우고 3동까지 걸어서 배송\.\n안쪽 골목/.test(d2.card) && d2.on === '2' && d2.pan && d2.next, '20 [다음 ▶] 으로 넘기면 그 핀의 제목 · 팁(줄바꿈 그대로) · 지도가 그 핀으로');
  if (process.env.SHOT) await q.screenshot({ path: process.env.SHOT + '-driver.png', fullPage: true });
  const back = await q.evaluate(() => { document.getElementById('dgBack').click(); return [...document.querySelectorAll('.view.on')].map((v) => v.id).join(); }); await q.waitForTimeout(500);
  ok(back === 'v-home', '21 ← 로 첫 화면 (' + back + ')');
  // 보이기를 끄면 기사앱에서 사라짐
  await p.uncheck('#gdPub'); await p.click('#gdSave'); await p.waitForFunction(() => document.querySelector('#gdSave').textContent === '저장', null, { timeout: 10000 });
  await q.reload(); await q.waitForSelector('#v-home.on #mSched', { state: 'visible', timeout: 20000 }).catch(() => {}); await q.waitForTimeout(3000);
  ok(await q.isHidden('#mGuide'), '22 「기사앱에 보이기」를 끄고 저장하면 기사앱 첫 화면에서 사라짐');
  ok(!errs.length && !e2.length, '23 화면 오류 없음 ' + errs.concat(e2).join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
