// (S812) 메일로 온 프레시백 PDF: 수집기가 보낸 PDF → PC 관리자 화면이 열리면 알아서 사진을 뽑아 올림 · 확인 필요는 「자료 올리기」로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본(+ runner-sb lib/ 폴더 복사)을 _uisrv.js 로 새로 띄운 뒤 실행 · PDF=12/17 쿠팡 PDF 경로
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const asAdm = (body) => evq('var oa = requireAdmin_; requireAdmin_ = function () { return { name: "시험", id: "a1", loginId: "t" }; }; var out; try { out = (function () { ' + body + ' })(); } catch (e) { out = { err: String(e.stack || e).slice(0, 400) }; } finally { requireAdmin_ = oa; } JSON.stringify(out);');
const send = (b64, msgId, name) => evq('JSON.stringify(api_mailFile("k812", { name: ' + JSON.stringify(name) + ', b64: ' + JSON.stringify(b64) + ', from: "GRP_Quickflex <grp_quickflex@coupangls.com>", subject: "[CLS] 프레시백 미회수 사진 안내(Weekly)_러너", date: "2026-12-17 18:09", msgId: ' + JSON.stringify(msgId) + ' }))');
const login = async (b) => {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(3000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  return { p, errs };
};
(async () => {
  const PDF = process.env.PDF;
  if (!PDF || !fs.existsSync(PDF)) { console.log('FAIL PDF 경로 없음 (PDF=...)'); process.exitCode = 1; return; }
  const buf = fs.readFileSync(PDF), b64 = buf.toString('base64');
  await evq("var P = PropertiesService.getScriptProperties(); P.setProperty('MAIL_KEY_HASH', sha256b64_('k812')); P.setProperty('MAIL_ON', '1'); _props = null; '1'");
  const r1 = await send(b64, 'g1', '프레시백 비정상 사진_러너_20261217.pdf');
  ok(r1.ok && r1.status === '받음', '1 수집기가 보낸 PDF 받아 둠 ' + JSON.stringify(r1));
  const b = await chromium.launch();
  // ── PC 관리자 화면을 열면 알아서 읽고 올림
  const t0 = Date.now(), A = await login(b);
  let L = null, Q = null;
  for (let i = 0; i < 150; i++) { await A.p.waitForTimeout(1000); L = await asAdm('return { n: adm_fbpList("x").rows.length, q: fbpMailQ_().map(function (x) { return x.st + ":" + (x.msg || ""); }) };'); if (L.n >= 78 && /^done/.test(L.q[0] || '')) break; }
  ok(L && L.n === 78 && /^done:사진 78건/.test(L.q[0]), '2 화면을 열자 사진 78줄을 알아서 올리고 끝 표시 (' + Math.round((Date.now() - t0) / 1000) + '초) ' + JSON.stringify(L));
  const log = await evq('JSON.stringify(readAll_(SH.MAILLOG).filter(function (o) { return o.kind === "미회수 사진"; }).map(function (o) { return o.status; }))');
  ok(log.join(',') === '받음,저장', '3 수집 기록: 받음 → 저장 ' + JSON.stringify(log));
  await A.p.waitForTimeout(1500);
  const fh0 = await A.p.evaluate(() => (document.querySelector('#fhNavB') || {}).textContent || '');
  ok(!fh0, '4 다 읽은 것은 「자료 올리기」에 남지 않음 (' + fh0 + ')');
  // ── 확인 필요(chk) → 「자료 올리기」에 들어가고, 사람이 올리면 끝 표시
  const b64b = Buffer.concat([buf, Buffer.from('\n%x\n')]).toString('base64');
  const r2 = await send(b64b, 'g2', '프레시백 비정상 사진_러너_20261210.pdf');
  await asAdm('var q = fbpMailQ_(); q[q.length - 1].st = "chk"; q[q.length - 1].msg = "못 읽은 줄 1개"; fbpMailQPut_(q); return 1;');
  ok(r2.status === '받음', '5 둘째 PDF 받음 (확인 필요로 바꿈)');
  const B = await login(b);
  let badge = '';
  for (let i = 0; i < 40; i++) { await B.p.waitForTimeout(1000); badge = await B.p.evaluate(() => (document.querySelector('#fhNavB') || {}).textContent || ''); if (badge) break; }
  ok(badge === '1', '6 확인 필요한 PDF 는 「자료 올리기」에 1개로 (' + badge + ')');
  const st1 = await asAdm('return fbpMailQ_().map(function (x) { return x.st; });');
  ok(st1[1] === 'chk', '7 자동으로 다시 저장하지 않음 ' + JSON.stringify(st1));
  await B.p.click('#fhNav'); await B.p.waitForSelector('[data-fhgo="rp"]'); await B.p.click('[data-fhgo="rp"]');
  await B.p.waitForSelector('#rpMuModal:not(.hidden)', { timeout: 120000 }); await B.p.click('#rpMuOk');
  let st2 = null;
  for (let i = 0; i < 90; i++) { await B.p.waitForTimeout(1000); st2 = await asAdm('return fbpMailQ_().map(function (x) { return x.st; });'); if (st2[1] === 'done') break; }
  ok(st2 && st2[1] === 'done', '8 손으로 [올리기] 하면 메일 PDF 도 끝 표시 ' + JSON.stringify(st2));
  const n2 = await asAdm('return adm_fbpList("x").rows.length;');
  ok(n2 === 78, '9 같은 사진은 다시 늘지 않음 (' + n2 + ')');
  ok(!A.errs.length && !B.errs.length, '10 화면 오류 없음 ' + JSON.stringify(A.errs.concat(B.errs)).slice(0, 300));
  await b.close();
})();
