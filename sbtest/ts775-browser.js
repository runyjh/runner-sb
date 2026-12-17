// S775 캠프 운영 종료일 (관리자 화면): 노선관리 캠프 목록 맨 뒤 · 흐리게 · 「종료」 · 캠프 수정 창에 종료일 · 가중요인 캠프 칸에서 빠짐 · 스케줄 캠프 칸에서 빠짐
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄운 뒤 실행 (자료는 이 시험이 직접 넣음)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const prep = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var tk = 't', y = ymd_(new Date(Date.now() - 60 * 86400000)); // 보는 기간(이번 주~) 전에 끝남
  var e = readAll_(SH.CAMPS).filter(function (c) { return c.name === '끝남9캠프'; })[0];
  var cid = e ? e.id : adm_campSave(tk, { name: '끝남9캠프', address: '', memo: '', rot: 'D1,D2,F3' }).camp.id;
  adm_campSave(tk, { id: cid, name: '끝남9캠프', address: '', memo: '', endDate: y });
  var live = readAll_(SH.CAMPS).filter(function (c) { return c.id !== cid && c.name && !/운영자/.test(c.name); })[0];
  out.live = rpfCamp_(live.name);
  // 가중요인: 지난 기간엔 끝남9 · 최신 기간엔 운영 중 캠프만
  adm_fbSave(tk, { file: 'a.xlsx', blocks: [{ kind: '누적', from: '2026-09-26', to: '2026-10-20', rows: [{ wave: 'W1', camp: '끝남9', code: '901A', f1pct: 96, f1: '해당', f2pct: 80, f2: '해당' }, { wave: 'W1', camp: out.live, code: '777A', f1pct: 96, f1: '해당', f2pct: 80, f2: '해당' }] }] });
  adm_fbSave(tk, { file: 'b.xlsx', blocks: [{ kind: '누적', from: '2026-11-26', to: '2026-12-10', rows: [{ wave: 'W1', camp: out.live, code: '777A', f1pct: 96, f1: '해당', f2pct: 80, f2: '해당' }] }] });
  out.cid = cid; out.y = y;
} catch (er) { out.err = String(er && er.stack || er); }
requireAdmin_ = oa; JSON.stringify(out);`);
  ok(!prep.err, '0 자료 준비 ' + (prep.err || JSON.stringify(prep)));
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +process.env.DSF || 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="route"]', (a) => a.click()); await p.waitForSelector('#campList .camp-item', { timeout: 20000 }); await p.waitForTimeout(800);
  const items = await p.$$eval('#campList .camp-item', (L) => L.map((x) => ({ id: x.dataset.camp, ended: x.classList.contains('ended'), tag: !!x.querySelector('.cend'), op: getComputedStyle(x).opacity })));
  const it = items.find((x) => x.id === prep.cid), real = items.filter((x) => x.id !== '__orphan__' && !/orphan/.test(x.id));
  ok(it && it.ended && it.tag && Number(it.op) < 1, '1 노선관리 캠프 목록: 끝남9 흐리게 + 「종료」 ' + JSON.stringify(it));
  ok(real.length && real[real.length - 1].id === prep.cid, '2 종료 캠프는 맨 뒤');
  if (process.env.SHOT) await p.$eval('#campList', (e) => e.scrollIntoView());
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '_list.png' }).catch(() => {});
  await p.$eval('[data-camp="' + prep.cid + '"]', (x) => x.click()); await p.waitForTimeout(800);
  for (let i = 0; i < 3; i++) { await p.click('[data-ract="camp-edit"]:visible', { timeout: 8000 }).catch(() => {}); if (await p.$('#campModal:not(.hidden)')) break; await p.waitForTimeout(1000); }
  await p.waitForSelector('#campModal:not(.hidden)', { timeout: 8000 }).catch(() => {});
  const endV = await p.$eval('#cmEnd', (x) => x.value).catch(() => 'none');
  ok(endV === prep.y, '3 캠프 수정 창에 운영 종료일 ' + endV);
  if (process.env.SHOT && endV === prep.y) await p.screenshot({ path: process.env.SHOT + '_modal.png' }).catch(() => {});
  await p.$eval('#cmCancel', (x) => x.click()).catch(() => {});
  await p.click('[data-rtvk="fb"]'); await p.waitForTimeout(800);
  await p.waitForSelector('#fbCamp', { timeout: 20000 }); await p.waitForTimeout(500);
  const fbOpts = await p.$$eval('#fbCamp option', (L) => L.map((o) => o.value));
  ok(!fbOpts.includes('끝남9') && fbOpts.includes(prep.live), '4 가중요인 캠프 칸: 끝남9 빠지고 운영 중 캠프는 있음 ' + JSON.stringify(fbOpts));
  await p.click('[data-rtvk="sla"]'); await p.waitForSelector('#slCamp', { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(500);
  const slOpts = await p.$$eval('#slCamp option', (L) => L.map((o) => o.value)).catch(() => []);
  ok(!slOpts.includes('끝남9'), '4b SLA 캠프 칸: 끝남9 없음 (' + slOpts.length + '개)');
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click()); await p.waitForTimeout(4000);
  const sOpts = await p.$$eval('#sCamp option', (L) => L.map((o) => o.value)).catch(() => []);
  ok(sOpts.length > 1 && !sOpts.includes(prep.cid), '5 스케줄 캠프 칸: 보는 기간 전에 끝난 캠프 빠짐 (' + sOpts.length + '개)');
  // 보는 기간 안에 끝난 캠프는 남음 (지난 칸을 볼 수 있게)
  await ev(`var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; }; try { adm_campSave('t', { id: '${prep.cid}', name: '끝남9캠프', address: '', memo: '', endDate: ymd_(new Date()) }); } finally { requireAdmin_ = oa; } '1'`);
  await p.reload(); await p.waitForTimeout(6000); await p.$eval('.nav a[data-view="sched"]', (a) => a.click()).catch(() => {}); await p.waitForTimeout(4000);
  const sOpts2 = await p.$$eval('#sCamp option', (L) => L.map((o) => o.value)).catch(() => []);
  ok(sOpts2.includes(prep.cid), '5b 오늘 끝나는 캠프는 스케줄 캠프 칸에 남음 (' + sOpts2.length + '개)');
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
