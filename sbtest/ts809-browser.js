// (S809) 프레시백 미회수 사진: 관리자 PDF 올리기(브라우저가 사진을 잘라 보냄) → 기사앱 🧺 「내 노선 / 캠프 노선 찾기」 · 사진 보기 · 사무실에 소명 → 관리자 자료 제출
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
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await q.click('#mMy');
  await q.waitForSelector('#myFbBtn:not(.hidden)', { state: 'attached', timeout: 20000 });
  await q.evaluate(() => { const g = document.querySelector('[data-grp-t="st"]'); if (g && g.getAttribute('aria-expanded') !== 'true') g.click(); });
  await q.evaluate(() => { const bt = document.getElementById('myFbBtn'); if (bt.getAttribute('aria-expanded') !== 'true') bt.click(); });
  await q.waitForSelector('#fbpBox .fbp-rt', { timeout: 20000 });
  const mine = await q.$$eval('#fbpBox .fbp-rt', (L) => L.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  ok(mine.length === 1 && /인천7 703A 내 노선/.test(mine[0]) && /📷 9건 · 최근 12\/1\d/.test(mine[0]), '6 내 노선 (탭 없이 바로): ' + (await q.$$eval('.fbp-tabs', (L) => L.length)) + ' ' + mine.join(' / '));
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
  ok(true, '10 작은 사진이 차례로 보임');
  const btn = await q.$$eval('#fbpSheet [data-fbpcl]', (L) => L.length);
  ok(btn === 9 && /안내|같은 곳/.test(await q.textContent('#fbpSheet .fbp-g')), '11 「사무실에 소명하기」 9개 · 같은 곳 안내');
  if (shots) { await q.waitForTimeout(800); await q.screenshot({ path: shots + '/S809_3_기사앱_노선사진.png' }); }
  await q.click('#fbpSheet .fbp-row figure');
  await q.waitForFunction(() => { const im = document.querySelectorAll('#fbpView:not(.hidden) img'); return im.length === 2 && [...im].every((i) => i.naturalWidth >= 500); }, null, { timeout: 30000 });
  ok(true, '12 누르면 두 사진 크게 (원본)');
  if (shots) await q.screenshot({ path: shots + '/S809_6_기사앱_크게보기.png' });
  await q.click('#fbpView [data-fbpvx]');
  ok(await q.evaluate(() => document.getElementById('fbpView').classList.contains('hidden') && !document.getElementById('fbpSheet').classList.contains('hidden')), '13 크게 보기 닫으면 목록 그대로');
  // 소명
  await q.click('#fbpSheet [data-fbpcl]');
  await q.waitForSelector('#fbpNote');
  await q.click('#fbpSend');
  ok(await q.evaluate(() => !!document.getElementById('fbpNote')), '14 내용 없으면 안 보냄');
  await q.fill('#fbpNote', '그날 문 앞에서 프레시백을 회수했습니다. 회수한 사진을 함께 올립니다.');
  ok(await q.evaluate(() => !document.getElementById('fbpFile') && !document.getElementById('fbpAdd') && !document.getElementById('fbpWhy')), '14-2 (S840) 내 사진 고르기 · 사유 단추 없음');
  if (shots) { await q.screenshot({ path: shots + '/S809_7_기사앱_소명쓰기.png', fullPage: false }); }
  await q.click('#fbpSend');
  await q.waitForSelector('#fbpSheet .fbp-st.wait', { timeout: 15000 });
  const after = await q.$$eval('#fbpSheet [data-fbpcl]', (L) => L.length);
  ok(after === 8, '15 보낸 건은 「사무실 확인 중」 · 소명 단추 8개 남음');
  // 관리자 자료 제출
  const dq = await asAdm('var it = adm_docList("x").items.filter(function (x) { return x.typeId === "fbp"; })[0]; return it ? { st: it.status, n: it.n, reason: it.reason, note: it.note, id: it.id } : {};');
  ok(dq.st === '제출됨' && dq.n === 2 && /인천7 703A/.test(dq.reason), '16 올인원 자료 제출에 들어옴: ' + JSON.stringify(dq).slice(0, 160));
  await p.reload(); await p.waitForTimeout(6000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="docs"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) { const h = g.querySelector('.ngh'); if (h) h.click(); } a.click(); });
  await p.waitForSelector('[data-dqv="' + dq.id + '"]', { timeout: 20000 });
  await p.click('[data-dqv="' + dq.id + '"]');
  await p.waitForTimeout(2500);
  const side = await p.evaluate(() => document.body.innerText);
  ok(/쿠팡 미회수 사진/.test(side) && /인정/.test(side) && /불인정/.test(side), '17 자료 제출 보기 창: 쿠팡 사진 · 인정/불인정');
  const pair = await p.evaluate(() => { const L = Array.from(document.querySelectorAll('#dqVImg .dq-pf')); return [L.length, L.filter((f) => { const im = f.querySelector('img'); return im && im.naturalWidth > 0; }).length, L.map((f) => f.querySelector('figcaption').textContent).join('|'), document.getElementById('dqVNext').classList.contains('hidden')]; });
  ok(pair[0] === 2 && pair[1] === 2 && pair[2] === '미회수 사진|배송완료 사진' && pair[3] === true, '17-2 (S846) 소명 보기: 미회수 · 배송완료 사진 2장이 나란히 ' + JSON.stringify(pair));
  if (shots) await p.screenshot({ path: shots + '/S809_8_관리자_소명보기.png' });
  // (S809-2) 인정 → 쿠팡 서베이 열기 (칸 미리 채움) · 서베이 냄 표시
  await evq('var P = PropertiesService.getScriptProperties(); P.setProperty("FBP_FORM", JSON.stringify({ link: "https://forms.gle/rwur9XQ5ecep16Wt8", url: "https://docs.google.com/forms/d/e/1FAIpQLSdXIS84stD8yEKt9ZpklKZndaz0G-jAsDljFIaHzNSYtwUw6w/viewform", title: "[CLS] 프레시백 인센티브 소명 접수(12월)", due: "2026-12-31", map: { co: "160551998", tel: "623961048", wave: "1535116500", date: "78170444", camp: "1538485245", route: "1739537601", note: "782545880", ok: "1292713886", okv: "확인" }, waves: ["WAVE 1", "WAVE 2"], readAt: nowText_() })); P.setProperty("FBP_TEL", "010-0000-0000"); JSON.stringify(1);');
  await p.waitForFunction(() => { const b = document.getElementById('dqVOk'); return b && !b.disabled; }, null, { timeout: 15000 }); await p.waitForTimeout(1500);
  await p.click('#dqVOk');
  await p.waitForSelector('#dqVSv', { timeout: 15000 });
  if (shots) await p.screenshot({ path: shots + '/S809_9_관리자_인정_서베이.png' });
  await p.context().route('https://docs.google.com/**', (rt) => rt.fulfill({ status: 200, contentType: 'text/html', body: '<p>form</p>' })); // 시험에서는 구글에 나가지 않음 (주소만 확인)
  const [pop] = await Promise.all([p.waitForEvent('popup', { timeout: 15000 }), p.click('#dqVSv')]);
  let pu = ''; for (let i = 0; i < 20 && !/entry\./.test(pu); i++) { await p.waitForTimeout(500); pu = pop.url(); }
  const PU = decodeURIComponent(pu);
  ok(/^https:\/\/docs\.google\.com\/forms\/d\/e\/1FAIp.*\/viewform\?usp=pp_url/.test(pu) && /entry\.1535116500=WAVE 1/.test(PU.replace(/\+/g, " ")) && /entry\.1538485245=인천7/.test(PU) && /entry\.1739537601=703A/.test(PU) && /entry\.782545880=그날 문 앞에서 프레시백을 회수했습니다(&|$)/.test(PU.replace(/\+/g, " ")) && !/함께 올립니다/.test(PU), '19 인정 → 쿠팡 서베이가 칸이 채워진 채 열림: ' + PU.slice(0, 60) + '…');
  await pop.close().catch(() => {});
  await p.click('#dqVSvM'); await p.waitForFunction(() => /냄 ·/.test((document.getElementById('dqVSide') || {}).textContent || ''), null, { timeout: 10000 });
  const sv = await asAdm('var it = adm_docList("x").items.filter(function (x) { return x.typeId === "fbp"; })[0]; return { sv: it.svAt };');
  ok(!!sv.sv, '20 「서베이 냈어요」 → 냄 표시 저장');
  if (shots) await p.screenshot({ path: shots + '/S809_10_관리자_서베이냄.png' });
  ok(!e1.length && !e2.length, '18 화면 오류 없음 ' + e1.concat(e2).join(' / '));
  await b.close();
})().catch((e) => { console.log('FAIL 예외 ' + e.message); process.exitCode = 1; process.exit(); });
