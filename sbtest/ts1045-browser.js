// (S1045) 산재 · 고용 엑셀 받기: 저장할 곳 고르기 창 (공단 업로드 엑셀 · 입직신고 엑셀) · 취소/실패면 신고 상태 그대로 · 창을 못 띄우는 브라우저는 예전처럼 다운로드
//  준비: ts1044-browser.js 와 같음 (SEED=./seed-big.js _uisrv.js)
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (p, src) => { const t = await p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src); try { return JSON.parse(JSON.parse(t)); } catch (e) { throw new Error(t.slice(0, 300)); } };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), ctx = await b.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  await ctx.route('https://cdn.jsdelivr.net/**', (r) => r.abort());
  const p = await ctx.newPage(), errs = [], dlg = []; let yes = true; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => { dlg.push(d.message()); return yes ? d.accept() : d.dismiss(); });
  // 가짜 저장 창: __pk = 'ok' | 'cancel' | 'fail'
  await p.addInitScript(() => { window.__pk = 'ok'; window.__log = []; window.showSaveFilePicker = async (o) => { __log.push({ name: o.suggestedName, id: o.id, act: navigator.userActivation.isActive }); if (__pk === 'cancel') throw new DOMException('x', 'AbortError'); return { name: o.suggestedName, createWritable: async () => { if (__pk === 'fail') throw new DOMException('x', 'NoModificationAllowedError'); return { write: async (x) => { __log[__log.length - 1].size = x.size; __log[__log.length - 1].buf = [...new Uint8Array(await x.arrayBuffer()).slice(0, 2)].join(); }, close: async () => { __log[__log.length - 1].closed = 1; } }; }, remove: async () => { __log[__log.length - 1].removed = 1; } }; }; });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn'); await p.waitForTimeout(4500); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await ev(p, "const RR = readAll_(SH.DRIVERS); RR.forEach(function (o, i) { writeFields_(SH.DRIVERS, o._row, { enr: i < 2 ? '대상' : '완료', enrAt: i < 2 ? '' : '2026-01-05', rrnEnc: encrypt_('900101-1234567') }); }); const II = readAll_(SH.INSREP); delRows_(sheet_(SH.INSREP), II.map(function (o) { return o._row; })); JSON.stringify(1)").catch((e) => console.log('seed', e.message));
  await p.evaluate(() => document.querySelector('.nav a[data-view="insrep"]').click()); await p.waitForSelector('#irRows tr[data-acct]', { timeout: 30000 }); await p.waitForTimeout(800);
  const L = () => p.evaluate(() => window.__log[window.__log.length - 1]), n = () => p.evaluate(() => window.__log.length), wait = (ms) => p.waitForTimeout(ms || 2500), pk = (v) => p.evaluate((v) => { window.__pk = v; }, v), toast = () => p.evaluate(() => (document.querySelector('.toast') || document.querySelector('#toast') || {}).textContent || '');
  const done = () => ev(p, "JSON.stringify(readAll_(SH.INSREP).filter(function (o) { return o.done === 'Y'; }).length)"), ing = () => ev(p, "JSON.stringify(readAll_(SH.DRIVERS).filter(function (o) { return o.enr === '신고중'; }).length)");
  await pk('cancel'); await p.click('#irXlsx'); await wait(1500); let x = await L();
  ok(await n() === 1 && x.act && /^노무제공자_월보수액신고_202611_\d+명\.xlsx$/.test(x.name) && !dlg.length && !(await done()) && !(await p.$eval('#irXlsx', (e) => e.disabled)) && /취소/.test(await toast()), '1 누르면 저장 창 · 취소하면 받지도 신고 완료로 바꾸지도 않음 ' + x.name);
  await pk('fail'); await p.click('#irXlsx'); await wait(); x = await L(); ok(!x.closed && x.removed && !dlg.length && !(await done()) && /저장하지 못했습니다/.test(await toast()), '2 저장을 못 하면(엑셀에서 열려 있음) 안내 · 신고 상태 그대로');
  yes = false; await pk('ok'); await p.click('#irXlsx'); await wait(); x = await L(); ok(x.closed && x.size > 1000 && x.buf === '80,75' && !x.removed && dlg.length === 1 && /신고 완료/.test(dlg[0]) && /저장했습니다/.test(await toast()), '3 고른 곳에 엑셀이 저장된 뒤 신고 완료로 바꿀지 물음 ' + x.size);
  dlg.length = 0; await p.click('#irEnrX'); await wait(); x = await L(); ok(/^노무제공자_취득입직신고_2026-11\.xlsx$/.test(x.name) && x.act && dlg.length === 1 && x.removed && !x.closed && !(await ing()), '4 입직신고 엑셀도 저장 창 · 내용 확인에서 취소하면 빈 파일을 지우고 제출 표시 안 함 ' + JSON.stringify(dlg).slice(0, 80));
  yes = true; await p.click('#irEnrX'); await wait(3500); x = await L(); ok(x.closed && !x.removed && await ing() === 2, '5 확인하면 저장 · 제출 표시 ' + await ing() + '명');
  // (S1046) 모두 신고 완료한 달: 다시 받기 · 취소가 아닌 오류면 다운로드로
  yes = true; dlg.length = 0; await p.click('#irXlsx'); await wait(4000); const bt = () => p.$eval('#irXlsx', (e) => e.textContent), c0 = await n(); ok(await done() === 127 && /다시 받기/.test(await bt()), '5-1 신고 완료로 바꾸면 단추가 [' + await bt() + ']');
  dlg.length = 0; await p.click('#irXlsx'); await wait(); x = await L(); ok(await n() === c0 + 1 && x.closed && /127명/.test(x.name) && !dlg.length && /이미 신고 완료한 명단/.test(await toast()), '5-2 다 신고 완료해도 저장 창이 뜨고 127명을 다시 받음 · 상태는 안 물음');
  await p.evaluate(() => { window.showSaveFilePicker = async () => { throw new TypeError('x'); }; }); const [d0] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.click('#irXlsx')]); ok(fs.statSync(await d0.path()).size > 1000, '5-3 창을 못 띄우는 오류면 다운로드로 받음');
  await p.evaluate(() => { delete window.showSaveFilePicker; window.showSaveFilePicker = undefined; }); yes = false;
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.click('#irXlsx')]); ok(fs.statSync(await d.path()).size > 1000, '6 저장 창이 없는 브라우저(휴대폰)는 예전처럼 다운로드');
  const xl = () => p.evaluate(() => [...document.querySelectorAll('#view-insrep button')].filter((b) => b.getClientRects().length && /엑셀/.test(b.textContent)).map((b) => b.textContent.trim()).join('|'));
  await wait(800); const m1 = await xl(); ok(!/(^|\|)⬇ 엑셀($|\|)/.test(m1) && /공단 업로드 엑셀/.test(m1), '6-1 월별에는 겹치던 [⬇ 엑셀] 이 없음: ' + m1); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  await p.click('#irAll'); await wait(500); ok(/고른 기사만 엑셀/.test(await xl()), '6-2 기사를 고르면 [⬇ 고른 기사만 엑셀]');
  await p.click('#irMode [data-irm="year"]'); await wait(3000); ok(/(^|\|)⬇ 엑셀($|\|)/.test(await xl()), '6-3 연간 보기의 [⬇ 엑셀] 은 그대로');
  await wait(800); ok(!errs.length, '7 화면 오류 없음 ' + errs.join(' / ')); await b.close();
})().catch((e) => { console.log('ERR ' + e.message.slice(0, 500)); process.exit(1); });
