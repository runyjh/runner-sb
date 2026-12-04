// S545 업무스케줄 첨부 (사진 · 동영상 · 파일) 브라우저 시험 (로컬 시험 서버 server2.js: 저장소 흉내 /__store)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const BASE = 'http://127.0.0.1:8765';
const ev = (p, src) => p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src);
const st = (p) => p.evaluate(async () => (await fetch('/__store')).json());
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
  const dl = []; p.on('dialog', (d) => { dl.push(d.message()); d.accept(); }); p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await p.goto(BASE + '/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForFunction(() => { const n = document.querySelector('.nav a[data-view="memo"]'); return n && n.offsetParent; }, null, { timeout: 20000 });
  await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.click('.nav a[data-view="memo"]'); await p.waitForTimeout(2500);
  await p.fill('#memoText', '안양1캠프 723C 하차장 위치 변경'); await p.click('#memoAddBtn'); await p.waitForTimeout(2500);
  const box = '#memoList .memo:first-child';
  // 큰 사진(2400×1800) 을 이 브라우저에서 만들어 둠
  const png = Buffer.from(await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 2400; c.height = 1800; const g = c.getContext('2d'); for (let i = 0; i < 40; i++) { g.fillStyle = 'hsl(' + i * 9 + ',70%,55%)'; g.fillRect(i * 60, 0, 60, 1800); } g.fillStyle = '#fff'; g.font = '200px sans-serif'; g.fillText('723C', 700, 950); const bl = await new Promise((r) => c.toBlob(r, 'image/png')); return Array.from(new Uint8Array(await bl.arrayBuffer())); }));
  const vid = Buffer.alloc(3 * 1024 * 1024, 7), pdf = fs.readFileSync('/home/claude/guide/사업자등록증.pdf');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click(box + ' [data-act="fpick"]')]);
  await fc.setFiles([{ name: '하차장.png', mimeType: 'image/png', buffer: png }, { name: '동영상.mp4', mimeType: 'video/mp4', buffer: vid }, { name: '변경안내.pdf', mimeType: 'application/pdf', buffer: pdf }]);
  await p.waitForTimeout(5000);
  const S1 = await st(p); console.log(S1.keys.map((k) => k.join(' ')).join('\n'));
  const rows = JSON.parse(JSON.parse(await ev(p, 'JSON.stringify(readAll_(SH.MFILE).map(function(o){return [o.kind,o.name,o.mime,o.size,o.thumb,o.status,o.path]}))')));
  console.log(rows);
  ok(rows.length === 3 && rows.every((r) => r[5] === '완료'), '1 세 개 모두 「완료」 (사진 · 동영상 · 파일)');
  const ph = rows.find((r) => r[0] === '사진'), main = S1.keys.find((k) => k[0] === ph[6]), th = S1.keys.find((k) => k[0] === ph[6].replace(/\.jpg$/, '_t.jpg'));
  ok(ph[1] === '하차장.jpg' && ph[2] === 'image/jpeg' && ph[4] === 'Y' && main && main[1] < png.length && th && th[1] < main[1], '2 사진은 줄여서 JPEG(' + (main && main[1]) + 'B < 원본 ' + png.length + 'B) + 작은 그림(' + (th && th[1]) + 'B)');
  ok(S1.keys.some((k) => /\.mp4$/.test(k[0]) && k[1] === vid.length && k[2] === 'video/mp4') && S1.keys.some((k) => /\.pdf$/.test(k[0]) && k[1] === pdf.length), '3 동영상 · 파일은 그대로 저장소로 바로');
  const ui = await p.$eval(box, (x) => ({ img: x.querySelectorAll('.mf-t img').length, vid: x.querySelectorAll('.mf-t .pl').length, doc: x.querySelectorAll('.mf-f a').length, href: (x.querySelector('.mf-f a') || {}).href || '', w: (x.querySelector('.mf-t img') || {}).naturalWidth }));
  ok(ui.img === 1 && ui.vid === 1 && ui.doc === 1 && /__store\/get\/memo\//.test(ui.href) && ui.w === 320, '4 화면: 사진 작은 그림(320) · 동영상 ▶ · 파일 줄(보기 주소) ' + JSON.stringify(ui));
  ok(/📎3/.test(await p.$eval('.cal-day.sel', (x) => x.textContent)), '5 달력에 📎3');
  await p.click(box + ' .mf-t img'); await p.waitForTimeout(800);
  const v = await p.$eval('#mfView', (x) => ({ on: !x.classList.contains('hidden'), w: (x.querySelector('img') || {}).naturalWidth, t: x.querySelector('.mv-top span').textContent }));
  ok(v.on && v.w === 1600 && /1\/2/.test(v.t), '6 누르면 크게 (1600) · ◀ ▶ 1/2 ' + JSON.stringify(v));
  await p.click('#mfView .mv-nav.r'); await p.waitForTimeout(400);
  ok(await p.$eval('#mfView', (x) => !!x.querySelector('video[controls]')), '7 다음 → 동영상 재생 칸');
  if (process.env.SHOT) { await p.click('#mfView [data-mv="x"]'); await p.waitForTimeout(300); }
  await p.keyboard.press('Escape');
  // 댓글에 사진만 붙이기
  await p.click(box + ' [data-act="copen"]');
  const [fc2] = await Promise.all([p.waitForEvent('filechooser'), p.click(box + ' [data-act="cfpick"]')]);
  await fc2.setFiles([{ name: 'cmt.png', mimeType: 'image/png', buffer: png }]);
  await p.click(box + ' [data-cform] button[type="submit"]'); await p.waitForTimeout(4000);
  const c1 = await p.$eval(box + ' .mcm-i', (x) => ({ t: x.querySelector('.mcm-t') ? x.querySelector('.mcm-t').textContent : '', img: x.querySelectorAll('.mf-t img').length }));
  ok(c1.t === '' && c1.img === 1, '8 댓글에 사진만 (글 없이) · 댓글 아래 작은 그림 ' + JSON.stringify(c1));
  if (process.env.SHOT) await (await p.$('#memoList')).screenshot({ path: process.env.SHOT });
  // 새로 읽어도 그대로
  await p.click('#memoReload'); await p.waitForTimeout(3500);
  ok(await p.$eval(box, (x) => x.querySelectorAll('.mf-t img').length === 2 && x.querySelectorAll('.mf-f').length === 1), '9 새로 읽어도 첨부 그대로 (메모 3 · 댓글 1)');
  // 첨부 하나 지우기 (pdf)
  dl.length = 0;
  await p.click(box + ' .mf-f [data-act="fdel"]'); await p.waitForTimeout(2500);
  const S2 = await st(p);
  ok(!S2.keys.some((k) => /\.pdf$/.test(k[0])) && S2.del.some((k) => /\.pdf$/.test(k)) && /변경안내\.pdf/.test(dl[0] || ''), '10 첨부 지우기 → 줄 · 저장소 파일 함께');
  // 서버 막기: 큰 동영상 · 남의 첨부 지우기
  const big = await ev(p, '(function(){ try { memoFileStart_({ name: "x", key: "A:boss" }, readAll_(SH.MEMO)[0].id, "", [{ name: "a.mp4", size: 60 * 1048576, mime: "video/mp4" }]); return "통과"; } catch (e) { return e.message; } })()');
  const other = await ev(p, '(function(){ try { memoFileDel_({ name: "y", key: "A:other" }, readAll_(SH.MFILE)[0].id); return "통과"; } catch (e) { return e.message; } })()');
  ok(/50MB까지/.test(big) && /내가 올린 첨부만/.test(other), '11 서버: 동영상 50MB 넘으면 막음 · 남이 올린 첨부는 못 지움 ' + big + ' / ' + other);
  // 새벽 정리: 완료 3개월 지난 메모의 동영상만 · 못 다 올린 줄(하루 지남)
  const cl = JSON.parse(JSON.parse(await ev(p, '(function(){ var m = readAll_(SH.MEMO)[0]; writeFields_(SH.MEMO, m._row, { done: "Y", updatedAt: "2026-08-01 10:00:00" }); appendObjs_(SH.MFILE, [{ id: "MFold1", memoId: m.id, kind: "사진", name: "x.jpg", mime: "image/jpeg", size: 10, path: "memo/MFold1.jpg", status: "올리는 중", authorId: "A:boss", createdAt: "2026-01-01 00:00:00" }]); var n = memoFileClean_(); return JSON.stringify({ n: n, left: readAll_(SH.MFILE).map(function(o){ return o.kind; }) }); })()')));
  ok(cl.n === 2 && cl.left.join() === '사진,사진', '12 새벽 정리: 완료 3개월 지난 동영상 + 못 다 올린 줄 지움 · 사진은 남김 ' + JSON.stringify(cl));
  // 메모 지우면 첨부 모두
  await p.click('#memoReload'); await p.waitForTimeout(3000);
  await p.click(box + ' [data-act="del"]'); await p.waitForTimeout(3000);
  const S3 = await st(p), n3 = await ev(p, 'readAll_(SH.MFILE).length');
  ok(n3 === '0' && !S3.keys.length, '13 메모 지우면 첨부 줄 · 저장소 파일 모두 (댓글 첨부까지)');
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exitCode = 1; });
