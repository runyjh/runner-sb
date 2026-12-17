// (S780 · S784) 스케줄 위 노란 「📌 업무스케줄 항상 보기」 줄 없앰 → 날짜 머리 「📌 N」 (하루 일정 · 시작일 · 마감일) + 왼쪽 위 「📌 N」 전체
//  마우스를 올리면 미리보기 (그날 + 진행 중) · 누르면 업무스케줄 그 날짜로
//  (S784) 고정 안 한 그날 업무스케줄 일정 · 지시도 같은 📌 에 셈 · 이름 칸 「📌 N」 없앰 → 지난 날 시작한 항상 보기는 오늘 칸 · 지시만 있는 날은 누르면 그 칸
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄우고, 오늘(KST) 기준 고정 메모 5건을 넣은 뒤 실행 (아래 SEED 참고)
const { chromium } = require('playwright');
const http = require('http');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ymd = (d) => new Date(d.getTime() + 9 * 3600000).toISOString().slice(0, 10);
const T = new Date(), D = (n) => ymd(new Date(T.getTime() + n * 86400000));
const evalSrv = (code) => new Promise((res, rej) => { const r = http.request({ host: '127.0.0.1', port: 8765, path: '/__eval', method: 'POST' }, (s) => { let b = ''; s.on('data', (c) => { b += c; }); s.on('end', () => res(b)); }); r.on('error', rej); r.end(code); });
(async () => {
  // 오늘 = D(0). 내일 하루 일정 · 2일 전 ~ 3일 뒤 기간 · 5~7일 뒤 기간 · 7일 뒤 하루 · 40일 뒤 하루 (2주 보기 = 이번 주 일요일부터 14일이라 7일 뒤까지는 늘 보임)
  const M = [
    { date: D(1), time: '10:00', content: '캠프 회의 (팀장 전원)', pin: true },
    { date: D(-2), until: D(3), content: '정산서 제출 기한', pin: true, color: '파랑' },
    { date: D(5), until: D(7), content: '출입구 공사 → 후문 입차', pin: true },
    { date: D(7), content: '물량 많음 · 백업 대기', pin: true },
    { date: D(40), content: '먼 일정 (기간 밖)', pin: true },
    { date: D(2), content: '고정 안 한 그날 일정', pin: false },
    { date: D(-5), content: '지난 날 시작 · 항상 보기', pin: true },
    { date: D(4), content: '완료한 일 (안 셈)', pin: false, done: true },
  ];
  const sv = await evalSrv("var a=adminByLogin_('boss'); var o=adminByLogin_('boss'); var t=createSession_(ADMIN_SESSION + o.id, true).token; var d=readAll_(SH.DRIVERS).filter(function(x){return x.workStatus!=='퇴사'})[0]; JSON.stringify(" + JSON.stringify(M) + ".map(function(m){return memoSave_(a,m).ok}).concat([adm_schIssueSave(t,{date:'" + D(4) + "',driverId:d.id,kind:'지시',reason:'8시까지 입차 · 키 반납'}).ok]))");
  ok(/^"?\[true,true,true,true,true,true,true,true,true\]/.test(sv.replace(/\\/g, '')), '0 메모 8건 · 지시 1건 넣기 ' + sv);
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: shots ? 2 : 1, timezoneId: 'Asia/Seoul' })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="sched"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForTimeout(5000);
  ok(await p.evaluate(() => !document.querySelector('#sPinBox')), '1 노란 「업무스케줄 항상 보기」 줄 없음');
  const tags = () => p.evaluate(() => Array.from(document.querySelectorAll('#sGrid th.dc .tg-pin')).map((x) => ({ dt: x.dataset.pindt, t: x.textContent, c: x.className })));
  let tg = await tags();
  const at = (d) => tg.find((x) => x.dt === d);
  console.log('   ', JSON.stringify(tg));
  ok(!!at(D(1)) && /hot/.test(at(D(1)).c) && at(D(1)).t === '📌 1', '2 내일 하루 일정 → 「📌 1」 주황 (' + JSON.stringify(at(D(1))) + ')');
  ok(!!at(D(3)) && at(D(3)).t === '📌 1' && /due/.test(at(D(3)).c), '3 3일 안에 끝나는 기간 일정 → 마감일 빨강 (' + JSON.stringify(at(D(3))) + ')');
  ok(!!at(D(7)) && at(D(7)).t === '📌 2' && !/due|hot/.test(at(D(7)).c), '3b 7일 뒤: 기간 끝 + 하루 일정 → 「📌 2」 보통 노랑 (' + JSON.stringify(at(D(7))) + ')');
  ok(!!at(D(5)) && !at(D(6)) && !!at(D(2)) && at(D(2)).t === '📌 1' && !!at(D(4)) && at(D(4)).t === '📌 1' && !!at(D(0)) && at(D(0)).t === '📌 2', '4 (S784) 고정 안 한 그날 일정 · 지시도 셈 · 지난 날 시작해 안 끝난 항상 보기 2건은 오늘 칸 · 기간 사이 날짜는 없음');
  const vis = await p.evaluate(() => (window.getComputedStyle(document.querySelector('#sGrid th.dc .tg-pin')).display));
  ok(vis === 'inline-block', '5 날짜 머리 아래에 작은 아이콘 (' + vis + ')');
  const all = await p.evaluate(() => document.querySelector('#sGrid thead th.f2 .pin-all'));
  ok(!all, '6 (S784) 이름 칸 「📌 N」 없음');
  // 미리보기
  await p.hover('#sGrid th.dc .tg-pin[data-pindt="' + D(1) + '"]'); await p.waitForTimeout(250);
  let tip = await p.evaluate(() => { const x = document.querySelector('#sPinTip'); return x && !x.classList.contains('hidden') ? { n: x.querySelectorAll('.tr').length, t: x.textContent } : null; });
  ok(!!tip && tip.n === 2 && /진행 중 1/.test(tip.t) && /캠프 회의/.test(tip.t) && true && /D-3/.test(tip.t) && /정산서/.test(tip.t) && /내일/.test(tip.t), '7 마우스를 올리면 미리보기: 그날 1 + 진행 중 1 (' + (tip ? tip.t.slice(0, 90) : '안 뜸') + ')');
  if (shots) await p.screenshot({ path: shots + '/S780_미리보기.png', clip: { x: 0, y: 0, width: 1600, height: 560 } });
  await p.mouse.move(5, 880); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelector('#sPinTip').classList.contains('hidden')), '8 마우스를 떼면 닫힘');
  await p.evaluate((d) => document.querySelector('#sGrid th.dc .tg-pin[data-pindt="' + d + '"]').scrollIntoView({ block: 'nearest', inline: 'center' }), D(4)); await p.waitForTimeout(300);
  await p.hover('#sGrid th.dc .tg-pin[data-pindt="' + D(4) + '"]'); await p.waitForTimeout(250);
  tip = await p.evaluate(() => { const x = document.querySelector('#sPinTip'); return x && !x.classList.contains('hidden') ? { n: x.querySelectorAll('.tr').length, t: x.textContent } : null; });
  ok(!!tip && tip.n === 2 && /완료 1/.test(tip.t) && /지시 1/.test(tip.t) && /8시까지 입차/.test(tip.t) && /칸으로/.test(tip.t), '9 지시 + 완료한 일정 날: 미리보기에 완료 1 · 지시 (칸으로) (' + (tip ? tip.t.slice(0, 60) : '안 뜸') + ')');
  await p.mouse.move(5, 880); await p.waitForTimeout(150);
  // (S780-2) 키보드로 꼬리표에 가면 미리보기 · 미리보기를 연 채 표를 다시 그리면 닫힘
  await p.focus('#sGrid th.dc .tg-pin[data-pindt="' + D(3) + '"]'); await p.waitForTimeout(400);
  tip = await p.evaluate(() => { const x = document.querySelector('#sPinTip'); return x && !x.classList.contains('hidden') ? x.textContent : ''; });
  ok(/오늘 마감|내일 마감|D-3/.test(tip) && /마감 · /.test(tip), '9b 키보드로 꼬리표에 가면 미리보기 (' + tip.slice(0, 60) + ')');
  await p.evaluate(() => { const x = Array.from(document.querySelectorAll('#view-sched button')).find((x) => x.textContent.trim() === '한 달'); x && x.click(); });
  await p.waitForTimeout(4000);
  ok(await p.evaluate(() => document.querySelector('#sPinTip').classList.contains('hidden')), '9c 표를 다시 그리면 옛 미리보기 닫힘');
  // 한 달 보기 · ⚠ 주7일 과 같은 칸이면 📌 가 앞
  tg = await tags();
  ok(tg.length >= 1 && tg.every((x) => x.dt.slice(0, 7) === tg[0].dt.slice(0, 7)), '10 한 달 보기에도 표시 (' + tg.length + '개)');
  const order = await p.evaluate(() => { const th = document.querySelector('#sGrid th.dc .tg-pin').closest('th'); const w = th.querySelector('.tg-wk'); return w ? Array.from(th.children).indexOf(th.querySelector('.tg-pin')) < Array.from(th.children).indexOf(w) : 'none'; });
  ok(order === true || order === 'none', '11 「⚠ 주7일」 이 같은 칸이면 📌 가 앞 (' + order + ')');
  if (shots) await p.screenshot({ path: shots + '/S780_한달.png', clip: { x: 0, y: 0, width: 1600, height: 460 } });
  // 누르면 업무스케줄 그 날짜
  await p.evaluate(() => { const x = Array.from(document.querySelectorAll('#view-sched button')).find((x) => x.textContent.trim() === '2주'); x && x.click(); });
  // (S784-3) 누르면 목록 창 (고정) · 항목마다 바로 가기
  const pop = () => p.evaluate(() => { const x = document.querySelector('#sPinTip'); return x && !x.classList.contains('hidden') ? { on: x.classList.contains('on'), pg: Array.from(x.querySelectorAll('[data-pg]')).map((g) => g.dataset.pg) } : null; });
  await p.evaluate((d) => document.querySelector('#sGrid th.dc .tg-pin[data-pindt="' + d + '"]').scrollIntoView({ block: 'nearest', inline: 'center' }), D(4)); await p.waitForTimeout(300);
  await p.click('#sGrid th.dc .tg-pin[data-pindt="' + D(4) + '"]'); await p.waitForTimeout(300);
  let pp = await pop();
  ok(!!pp && pp.on && pp.pg.some((g) => /^c:\d+$/.test(g)) && pp.pg.includes('x'), '11a 누르면 목록 창 (고정 · 지시 항목 · ✕) ' + JSON.stringify(pp));
  await p.mouse.move(5, 880); await p.waitForTimeout(200);
  ok(!!(await pop()), '11a2 마우스를 떼도 목록 창은 그대로');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  ok(!(await pop()), '11a3 Esc 로 닫힘');
  // (S784-4) 키보드로 열면 창 안으로 포커스 · Esc 로 닫으면 📌 로 돌아오고 미리보기가 다시 뜨지 않음 · 창 높이 제한
  await p.focus('#sGrid th.dc .tg-pin[data-pindt="' + D(4) + '"]'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  const kf = await p.evaluate(() => ({ inTip: !!(document.activeElement && document.activeElement.closest('#sPinTip')), mh: getComputedStyle(document.querySelector('#sPinTip')).maxHeight, oy: getComputedStyle(document.querySelector('#sPinTip')).overflowY }));
  ok(kf.inTip && kf.mh !== 'none' && kf.oy === 'auto', '11a4 키보드로 열면 창 안 첫 항목에 포커스 · 높이 제한 (' + JSON.stringify(kf) + ')');
  await p.keyboard.press('Escape'); await p.waitForTimeout(450);
  const ek = await p.evaluate(() => ({ back: !!(document.activeElement && document.activeElement.classList.contains('tg-pin')), tip: document.querySelector('#sPinTip').classList.contains('hidden') }));
  ok(ek.back && ek.tip, '11a5 창 안에서 Esc → 📌 로 돌아오고 미리보기 다시 안 뜸 (' + JSON.stringify(ek) + ')');
  await p.click('#sGrid th.dc .tg-pin[data-pindt="' + D(4) + '"]'); await p.waitForTimeout(300);
  await p.click('#sPinTip [data-pg^="c:"]'); await p.waitForTimeout(500);
  const fl = await p.evaluate(() => ({ sched: !document.querySelector('#view-sched').classList.contains('hidden'), flash: !!document.querySelector('#sGrid td.c.flash'), closed: document.querySelector('#sPinTip').classList.contains('hidden') }));
  ok(fl.sched && fl.flash && fl.closed, '11b 목록 창의 지시 항목을 누르면 그 칸으로 가서 반짝 (' + JSON.stringify(fl) + ')');
  await p.evaluate((d) => document.querySelector('#sGrid th.dc .tg-pin[data-pindt="' + d + '"]').scrollIntoView({ block: 'nearest', inline: 'center' }), D(7)); await p.waitForTimeout(300);
  await p.click('#sGrid th.dc .tg-pin[data-pindt="' + D(7) + '"]'); await p.waitForTimeout(300);
  if (shots) await p.screenshot({ path: shots + '/S784_목록창.png', clip: { x: 0, y: 0, width: 1600, height: 620 } });
  await p.click('#view-sched h2, #view-sched .head', { position: { x: 5, y: 5 } }).catch(() => p.mouse.click(400, 40)); await p.waitForTimeout(200);
  ok(!(await pop()), '11c 바깥을 누르면 닫힘');
  await p.click('#sGrid th.dc .tg-pin[data-pindt="' + D(7) + '"]'); await p.waitForTimeout(300);
  const pgs = await p.evaluate(() => Array.from(document.querySelectorAll('#sPinTip .tr[data-pg^="m:"]')).map((x) => x.dataset.pg));
  ok(pgs.includes('m:' + D(5)) && pgs.includes('m:' + D(7)), '11d 끝나는 기간 일정은 그 시작일(' + D(5) + ')로 · 하루 일정은 그날로 (' + pgs.join(',') + ')');
  await p.click('#sPinTip .tr[data-pg="m:' + D(7) + '"]'); await p.waitForTimeout(2500);
  const mv = await p.evaluate(() => ({ memo: !document.querySelector('#view-memo').classList.contains('hidden'), sel: (document.querySelector('#calGrid .cal-day.sel') || {}).dataset, tip: (document.querySelector('#sPinTip') || { classList: { contains: () => true } }).classList.contains('hidden') }));
  ok(mv.memo && mv.sel && mv.sel.date === D(7) && mv.tip, '12 누르면 업무스케줄 ' + D(7) + ' 로 (' + JSON.stringify(mv.sel || null) + ')');
  ok(!errs.length, '13 화면 오류 없음 ' + errs.join(' | '));
  await b.close();
})();
