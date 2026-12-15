// (S716) 정산서 「확인」 단계: 숨겨진 명단 표의 검색 줄도 숨김 · 스케줄 「한 달」 보기 도구 줄 한 줄(1440px)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const go = async (v, ms) => { await p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) { const h = g.querySelector('.ngh'); h && h.click(); } a.click(); }, v); await p.waitForTimeout(ms || 1800); };
  // ── 정산서
  await go('settle', 4000);
  const st = async (step) => { await p.evaluate((s) => document.querySelector('#stSteps [data-step="' + s + '"]').click(), step); await p.waitForTimeout(3500);
    return p.evaluate(() => { const s = document.getElementById('view-settle'), vis = (e) => !!e && e.getClientRects().length > 0; return { bar: Array.from(s.querySelectorAll('.tkbar')).filter(vis).length, tb: vis(document.querySelector('#stTable')), hx: Array.from(s.querySelectorAll('.tk-hx')).filter(vis).length, csv: Array.from(s.querySelectorAll('.tkbar .tk-csv')).filter(vis).length, q: vis(document.querySelector('#stQ')) }; }); };
  const l1 = await st('list');
  ok(l1.tb && l1.bar === 1 && l1.q && l1.hx === 1 && l1.csv === 0, '1 명단 단계: 표 · 검색 줄 · 제목 줄 「⬇ 엑셀」 그대로');
  const c1 = await st('check');
  ok(!c1.tb && c1.bar === 0 && !c1.q && c1.hx === 0 && c1.csv === 0, '2 확인 단계: 표가 숨겨진 동안 검색 줄 · 엑셀 단추도 없음');
  if (shots) await p.screenshot({ path: shots + '/S716_정산서_확인.png', clip: { x: 0, y: 0, width: 1440, height: 520 } });
  const l2 = await st('list');
  ok(l2.tb && l2.bar === 1 && l2.q && l2.hx === 1, '3 명단 단계로 돌아오면 다시 보임');
  // ── 스케줄 한 달 보기
  await go('sched', 4500);
  const m = () => p.evaluate(() => { const s = document.getElementById('view-sched'), st = s.querySelector('.stools'), vis = (e) => !!e && e.getClientRects().length > 0; return { h: Math.round(st.getBoundingClientRect().height), up: document.querySelector('#sUpload').innerText.trim(), basis: vis(document.querySelector('#sBasis')), all: ['#sMode', '#sPrev', '#sToday', '#sNext', '#sDate', '#sCamp', '#sQ', '#sUpload', '#cmOpen', '#sReload', '#sMoreWrap'].filter((q) => !vis(document.querySelector(q))).join(','), over: document.documentElement.scrollWidth > innerWidth + 2 }; });
  const w2 = await m();
  ok(w2.h <= 44 && w2.up === '어드민 업로드' && !w2.basis, '4 2주 보기(1440px): 예전 그대로 한 줄 · 「' + w2.up + '」');
  await p.click('#sMode [data-mode="month"]'); await p.waitForTimeout(4500);
  const mo = await m();
  ok(mo.h <= 44 && mo.basis && mo.all === '' && !mo.over, '5 한 달 보기(1440px): 기준 칸이 생겨도 한 줄 (높이 ' + mo.h + ') · 단추 모두 그대로 ' + mo.all);
  if (shots) await p.screenshot({ path: shots + '/S716_한달_1440.png', clip: { x: 0, y: 0, width: 1440, height: 200 } });
  await p.click('#sMode [data-mode="2w"]'); await p.waitForTimeout(4000);
  const w3 = await m();
  ok(w3.h <= 44 && w3.up === '어드민 업로드', '6 2주로 돌아오면 원래 글자');
  ok(!errs.length, '7 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exitCode = 1; });
