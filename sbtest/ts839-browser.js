// (S839) 기사앱 미회수 사진 빠르게: 작은 사진을 읽기 묶음으로 한 번에 · 보이는 줄부터 · 폰에 기억(IndexedDB)해 다시 열면 요청 없이
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본(+ runner-sb lib/ 폴더를 그대로 복사)을 _uisrv.js 로 띄운 뒤 실행
//  PDF=쿠팡 「프레시백 비정상 사진」 PDF 경로 (기본: 인천7 703A 9건 · 919C 6건이 든 12/17 파일) · SHOTS=폴더 면 화면 저장
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const asAdm = (body) => evq('var oa = requireAdmin_; requireAdmin_ = function () { return { name: "시험", id: "a1" }; }; var out; try { out = (function () { ' + body + ' })(); } catch (e) { out = { err: String(e.stack || e).slice(0, 400) }; } finally { requireAdmin_ = oa; } JSON.stringify(out);');
(async () => {
  const PDF = process.env.PDF, shots = process.env.SHOTS || '';
  if (!PDF || !fs.existsSync(PDF)) { console.log('FAIL PDF 경로 없음 (PDF=...)'); process.exitCode = 1; return; }
  const S = await evq(fs.readFileSync(__dirname + '/ts809-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch();
  // ── 관리자: PDF 올리기
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e1 = []; p.on('pageerror', (e) => e1.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const t0 = Date.now();
  await p.setInputFiles('#rpFile', PDF);
  await p.waitForSelector('#rpMuModal:not(.hidden)', { timeout: 120000 });
  const ml = await p.textContent('#rpMuList');
  ok(/미회수 사진 78건 · 노선 22개 · PDD 12\/9~12\/15/.test(ml) && !/못 읽은 줄/.test(ml), '1 PDF 읽기: ' + ml.replace(/\s+/g, ' ').slice(0, 120) + ' (' + Math.round((Date.now() - t0) / 1000) + '초)');
  if (shots) await p.screenshot({ path: shots + '/S809_4_관리자_PDF올리기.png' });
  await p.click('#rpMuOk');
  let L = null;
  for (let i = 0; i < 90; i++) { await p.waitForTimeout(1000); L = await asAdm('var L = adm_fbpList("x"); return { n: L.rows.length, f: L.files.length, r: L.routes.length };'); if (L.n >= 78) break; }
  ok(L && L.n === 78 && L.f === 1 && L.r === 22, '2 저장: 78줄 · 파일 1개 · 노선 22개 ' + JSON.stringify(L));
  const pics = await evq('JSON.stringify((function () { var s = {}; fbpAll_().forEach(function (o) { s[o.m] = 1; s[o.d] = 1; }); return { pics: Object.keys(s).length, thumbs: fbpAll_().filter(function (o) { return o.mt && o.dt; }).length }; })())');
  ok(pics.pics > 0 && pics.pics < 156 && pics.thumbs === 78, '3 같은 사진은 한 번만 저장 · 작은 사진도 (' + JSON.stringify(pics) + ')');
  await p.waitForTimeout(2500);
  const sec = await p.evaluate(() => { const s = document.getElementById('fbpSec'); return s && s.offsetParent ? s.textContent : ''; });
  ok(/프레시백 미회수 사진/.test(sec) && /703A/.test(sec), '4 노선관리 › 가중요인 아래 미회수 사진 칸');
  if (shots && sec) { await p.evaluate(() => document.getElementById('fbpSec').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300); await p.screenshot({ path: shots + '/S809_5_관리자_사진목록.png' }); }
  // 다시 올리면 새로 늘지 않음
  await p.setInputFiles('#rpFile', PDF); await p.waitForSelector('#rpMuModal:not(.hidden)', { timeout: 120000 }); await p.click('#rpMuOk');
  for (let i = 0; i < 30; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => !document.querySelector('#rpMuOk') || /저장 중/.test(document.querySelector('#rpMuOk').textContent) === false && document.querySelector('#rpMuModal').classList.contains('hidden') || /같음|건너|저장했/.test(document.querySelector('#rpMuList').textContent))) break; }
  await p.waitForTimeout(1500);
  const L2 = await asAdm('return { n: adm_fbpList("x").rows.length };');
  ok(L2.n === 78, '5 같은 PDF 를 다시 올려도 78줄 그대로 (' + L2.n + ')');
  // ── 기사앱
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e2 = []; q.on('pageerror', (e) => e2.push(e.message)); q.on('dialog', (d) => d.dismiss());
  const calls = { one: 0, batch: 0, inBatch: 0 }; q.on('request', (rq) => { try { const d = rq.postData() || ''; if (!/api_fbpPhoto/.test(d)) return; const j = JSON.parse(d); if (j.fn === 'api_batch') { calls.batch++; calls.inBatch += (j.args[1] || []).filter((c) => c.fn === 'api_fbpPhoto').length; } else if (j.fn === 'api_fbpPhoto') calls.one++; } catch (e) { /* 무시 */ } });
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await q.click('#mMy');
  await q.waitForSelector('#myFbBtn:not(.hidden)', { state: 'attached', timeout: 20000 });
  await q.evaluate(() => { const g = document.querySelector('[data-grp-t="st"]'); if (g && g.getAttribute('aria-expanded') !== 'true') g.click(); });
  await q.evaluate(() => { const bt = document.getElementById('myFbBtn'); if (bt.getAttribute('aria-expanded') !== 'true') bt.click(); });
  await q.waitForSelector('#fbpBox .fbp-rt', { timeout: 20000 });
  const mine = await q.$$eval('#fbpBox .fbp-rt', (L) => L.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  ok(mine.length === 1 && /인천7 703A 내 노선/.test(mine[0]) && /📷 9건 · 최근 12\/1\d/.test(mine[0]), '6 내 노선 탭: ' + mine.join(' / '));
  if (shots) { await q.evaluate(() => document.getElementById('fbpBox').scrollIntoView({ block: 'start' })); await q.evaluate(() => window.scrollBy(0, -60)); await q.waitForTimeout(300); await q.screenshot({ path: shots + '/S809_1_기사앱_내노선.png' }); }
  await q.click('[data-fbpt="camp"]');
  const camp = await q.$$eval('#fbpBox .fbp-rt b', (L) => L.map((x) => x.textContent));
  const other = await q.$$eval('#fbpBox .fbp-rt b', (L) => L.filter((x) => !/^인천7 /.test(x.textContent)).length);
  ok(camp.length >= 2 && other === 0 && camp.some((x) => /919C/.test(x)), '7 캠프 노선 찾기 = 소속 캠프(인천7) 노선만: ' + camp.join(', '));
  await q.fill('#fbpQ', '919');
  const f1 = await q.$$eval('#fbpRl .fbp-rt b', (L) => L.map((x) => x.textContent));
  ok(f1.length === 2 && f1.every((x) => /919[CD]/.test(x)) && await q.evaluate(() => document.activeElement && document.activeElement.id === 'fbpQ'), '8 노선 찾기 919 → ' + f1.join(','));
  if (shots) { await q.waitForTimeout(200); await q.screenshot({ path: shots + '/S809_2_기사앱_캠프노선찾기.png' }); }
  await q.fill('#fbpQ', ''); await q.click('[data-fbpt="mine"]');
  await q.click('#fbpBox [data-fbpr="인천7|703A"]');
  await q.waitForSelector('#fbpSheet:not(.hidden) .fbp-row', { timeout: 15000 });
  const nrow = await q.$$eval('#fbpSheet .fbp-row', (L) => L.length);
  ok(nrow === 9, '9 703A 사진 9건 (' + nrow + ')');
  await q.waitForFunction(() => [...document.querySelectorAll('#fbpSheet img[data-fbpi]')].slice(0, 4).every((i) => /^data:image\//.test(i.src) && i.naturalWidth > 0), null, { timeout: 30000 });
  const first = await q.$$eval('#fbpSheet img[data-fbpi]', (L) => L.filter((i) => i.src).length);
  ok(first >= 4 && first < 18, 's1 처음엔 보이는 줄(과 바로 아래)만 받음 ' + first + '/18');
  await q.evaluate(() => { const s = document.querySelector('#fbpSheet .pmsheet'); s.scrollTop = s.scrollHeight; window.scrollTo(0, document.body.scrollHeight); const r = document.querySelectorAll('#fbpSheet .fbp-row'); r[r.length - 1].scrollIntoView(); });
  await q.waitForFunction(() => [...document.querySelectorAll('#fbpSheet img[data-fbpi]')].slice(-2).every((i) => /^data:image\//.test(i.src) && i.naturalWidth > 0), null, { timeout: 30000 });
  for (let i = 0; i < 9; i++) { await q.evaluate((n) => document.querySelectorAll('#fbpSheet .fbp-row')[n].scrollIntoView(), i); await q.waitForTimeout(120); }
  await q.waitForFunction(() => [...document.querySelectorAll('#fbpSheet img[data-fbpi]')].every((i) => /^data:image\//.test(i.src) && i.naturalWidth > 0), null, { timeout: 30000 });
  const total = calls.one + calls.inBatch, trips = calls.one + calls.batch;
  ok(total === 18 && calls.one === 0 && trips <= 9, 's2 18장을 ' + trips + '번 왕복으로 (묶음 ' + calls.batch + '번에 ' + calls.inBatch + '장 · 낱개 ' + calls.one + '장) — 예전은 장마다');
  await q.waitForTimeout(500);
  const dbn = await q.evaluate(() => new Promise((res) => { const rq = indexedDB.open('runner-fbp', 1); rq.onsuccess = () => { const c = rq.result.transaction('t').objectStore('t').count(); c.onsuccess = () => res(c.result); }; rq.onerror = () => res(-1); }));
  ok(dbn === 18, 's3 폰에 18장 기억 (' + dbn + ')');
  // 앱을 다시 열어도 요청 없이 바로
  calls.one = calls.batch = calls.inBatch = 0;
  await q.reload(); await q.waitForTimeout(4000); // 마지막 메뉴(내 정보)로 바로 열릴 수 있음
  if (await q.isVisible('#lgId')) { await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn'); await q.waitForTimeout(3000); }
  await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  if (await q.isVisible('#mMy')) await q.click('#mMy');
  await q.waitForSelector('#myFbBtn:not(.hidden)', { state: 'attached', timeout: 20000 });
  await q.evaluate(() => { const g = document.querySelector('[data-grp-t="st"]'); if (g && g.getAttribute('aria-expanded') !== 'true') g.click(); });
  await q.evaluate(() => { const bt = document.getElementById('myFbBtn'); if (bt.getAttribute('aria-expanded') !== 'true') bt.click(); });
  await q.waitForSelector('#fbpBox [data-fbpr="인천7|703A"]', { timeout: 20000 }); await q.click('#fbpBox [data-fbpr="인천7|703A"]');
  await q.waitForSelector('#fbpSheet:not(.hidden) .fbp-row', { timeout: 15000 });
  await q.waitForFunction(() => [...document.querySelectorAll('#fbpSheet img[data-fbpi]')].slice(0, 4).every((i) => /^data:image\//.test(i.src) && i.naturalWidth > 0), null, { timeout: 15000 });
  await q.waitForTimeout(400);
  ok(calls.one + calls.inBatch === 0, 's4 다시 열면 서버 요청 없이 폰에 기억한 사진으로 (요청 ' + (calls.one + calls.inBatch) + ')');
  // 저장된 기사만 바뀌고 토큰은 그대로인 어긋난 상태 → 기억을 쓰지 않음
  await q.evaluate(() => { const u = JSON.parse(localStorage.getItem('runner.user') || sessionStorage.getItem('runner.user') || '{}'); u.id = 'other-driver'; u.loginId = 'other'; const s = localStorage.getItem('runner.user') ? localStorage : sessionStorage; s.setItem('runner.user', JSON.stringify(u)); });
  await q.evaluate(() => { const s = document.querySelector('#fbpSheet .pmsheet'); document.querySelectorAll('#fbpSheet .fbp-row')[8].scrollIntoView(); });
  await q.waitForTimeout(1200);
  const keys2 = await q.evaluate(() => new Promise((res) => { const rq = indexedDB.open('runner-fbp', 1); rq.onsuccess = () => { const c = rq.result.transaction('t').objectStore('t').getAllKeys(); c.onsuccess = () => res(c.result.map(String)); }; rq.onerror = () => res(['ERR']); }));
  const bad2 = keys2.filter((k) => k.indexOf('other-driver') === 0 || k === 'ERR').length;
  const shown9 = await q.evaluate(() => Array.from(document.querySelectorAll('#fbpSheet .fbp-row')[8].querySelectorAll('img[data-fbpi]')).filter((im) => im.src).length);
  ok(bad2 === 0 && shown9 === 0 && keys2.every((k) => k.indexOf('\n') > 0), 's5 (Codex) 저장된 기사와 토큰이 짝이 안 맞으면 기억을 읽지도 쓰지도 않음 · 키 앞에 기사 id (다른 기사 키 ' + bad2 + '개 · 새로 보인 사진 ' + shown9 + '장 / ' + keys2.length + ')');
  ok(e2.length === 0, 's6 화면 오류 없음 ' + e2.slice(0, 2).join(' | '));
  await b.close();
})();
