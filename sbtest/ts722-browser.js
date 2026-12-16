// (S722) 세부 설정을 설정 한 곳으로: 왼쪽 메뉴 설정 › 정산 설정 · 매입·매출 설정 (예전 ⚙ 설정) · 올인원 설정 탭 (산재·고용 신고 · 프레시백 · 화면)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행 · SHOTS=<폴더> 면 화면 저장
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const shot = async (n) => { if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + n + '.png' }); };
  const nav = async (view, go) => { await p.evaluate(([v, g]) => { const a = [...document.querySelectorAll('.nav a[data-view="' + v + '"]')].find((x) => (x.dataset.stGo || '') === g); a.click(); }, [view, go || '']); await p.waitForTimeout(1400); };
  const st = () => p.evaluate(() => { const vis = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }; const on = [...document.querySelectorAll('.nav a.on')].map((a) => a.textContent.trim()); return { setm: document.getElementById('view-settle').classList.contains('st-setm'), title: document.getElementById('stTitle').textContent.trim(), on: on.join('|'), steps: vis('#stSteps'), fing: vis('#stFinG'), banks: vis('#stBanks'), gear: vis('#stGearBtn'), crumb: (document.getElementById('crumb') || {}).textContent || '', subs: [...document.querySelectorAll('#stSub .tab')].map((x) => x.textContent.trim()).join('|'), shown: !document.getElementById('view-settle').classList.contains('hidden') }; });

  const items = await p.$$eval('.nav .g-set a[data-view]', (L) => L.map((a) => a.textContent.trim()).join('|'));
  ok(items === '계정|올인원 설정|정산 설정|매입·매출 설정', '1 왼쪽 메뉴 설정 아래: ' + items);

  await nav('settle', ''); let s = await st();
  ok(s.shown && !s.setm && !s.gear && s.steps && s.on === '정산서', '2 정산서: ⚙ 설정 단추 없음 · 단계 줄 그대로 (' + s.on + ' · ' + s.title + ')');
  await nav('settle', 'cfg'); s = await st();
  ok(s.setm && s.title === '정산 설정' && s.on === '정산 설정' && !s.steps && /설정/.test(s.crumb) && /기본/.test(s.subs) && /세부정산/.test(s.subs), '3 정산 설정: 제목 · 왼쪽 표시 · 단계 줄 없이 설정 묶음만 (' + s.title + ' · ' + s.on + ' · ' + s.crumb + ' · ' + s.subs + ')');
  await shot('S722_정산설정');
  await p.click('#stSub [data-stg="ids"]'); await p.waitForTimeout(900);
  await p.evaluate(() => [...document.querySelectorAll('#stSub [data-go]')].find((x) => x.dataset.go === 'tab:vendors').click()); await p.waitForTimeout(1500); s = await st();
  const vend = await p.evaluate(() => { const t = document.querySelector('#stTabs [data-st="vendors"]'); return !!t && t.classList.contains('on'); });
  ok(vend && s.setm && s.on === '정산 설정' && /용차업체/.test(s.subs), '4 설정 › 정산 설정 › 아이디 · 업체 › 용차업체 (' + s.on + ' · ' + s.subs + ')');
  await shot('S722_용차업체');
  await nav('settle', ''); s = await st();
  ok(!s.setm && s.steps && s.on === '정산서' && s.title === '정산서', '5 다시 정산서: 설정 모양 풀림 (' + s.on + ' · ' + s.title + ')');
  await nav('settle', 'pnlcfg'); s = await st();
  ok(s.setm && s.title === '매입·매출 설정' && s.on === '매입·매출 설정' && !s.fing && !s.banks && /통장 목록/.test(s.subs) && /고정 운영비/.test(s.subs), '6 매입·매출 설정: 통장 목록 · 배분 규칙 · 고정 운영비 · 직원 (' + s.title + ' · ' + s.subs + ')');
  await shot('S722_매입매출설정');
  await nav('settle', 'pnl'); s = await st();
  ok(!s.setm && s.fing && s.on === '매입·매출' && s.title === '매입·매출', '7 매입·매출: 설정 모양 풀림 · 단계 줄 보임 (' + s.on + ' · ' + s.title + ')');
  // 다른 메뉴에서 바로 들어오기
  await nav('drivers'); await nav('settle', 'cfg'); const a1 = await st();
  await nav('drivers'); await nav('settle', ''); const a2 = await st();
  await nav('drivers'); await nav('settle', 'pnlcfg'); const a3 = await st();
  await nav('drivers'); await nav('settle', 'pnl'); const a4 = await st();
  ok(a1.setm && a1.on === '정산 설정' && !a2.setm && a2.on === '정산서' && a3.setm && a3.on === '매입·매출 설정' && !a4.setm && a4.on === '매입·매출', '8 다른 메뉴에서 들어와도 네 화면이 각각 제 모양 (' + [a1, a2, a3, a4].map((x) => x.on + (x.setm ? '(설정)' : '')).join(' / ') + ')');

  // 올인원 설정 탭
  await nav('uiset'); const tabs = await p.$$eval('#cfgTabs [data-cfgt]', (L) => L.map((x) => x.dataset.cfgt).join(','));
  ok(/ins/.test(tabs) && /fb/.test(tabs) && /view/.test(tabs), '9 올인원 설정 탭에 산재·고용 신고 · 프레시백 · 화면 (' + tabs + ')');
  await p.click('#cfgTabs [data-cfgt="fb"]'); await p.waitForSelector('#cfgFb [data-cfb="won1"]', { timeout: 15000 });
  const fb0 = await p.$$eval('#cfgFb [data-cfb]', (L) => L.map((i) => i.value).join(','));
  await p.fill('#cfgFb [data-cfb="won1"]', '15'); await p.click('#cfgFb [data-cfbsw]'); await p.click('#cfbSave'); await p.waitForTimeout(1500);
  const fb1 = await p.evaluate(() => ({ v: [...document.querySelectorAll('#cfgFb [data-cfb]')].map((i) => i.value).join(','), sw: document.querySelector('#cfgFb [data-cfbsw]').classList.contains('on') }));
  ok(fb0 === '95,75,14,9' && fb1.v === '95,75,15,9' && fb1.sw === false, '10 설정 › 프레시백: 기준 · 단가 · 기사앱 카드 저장 (' + fb0 + ' → ' + fb1.v + ' · 카드 ' + (fb1.sw ? '켬' : '끔') + ')');
  await shot('S722_프레시백');
  await p.click('#cfgTabs [data-cfgt="ins"]'); await p.waitForTimeout(2500);
  const ins = await p.evaluate(() => { const c = document.getElementById('irCfg'); return { inBox: !!c.closest('#cfgInsBox'), vis: c.getClientRects().length > 0, job: document.getElementById('irJob').value, dis: !!c.inert, note: [...c.querySelectorAll('.db-note')].some((x) => x.getClientRects().length > 0) }; });
  await p.fill('#irBizNo', '12345678900'); await p.click('#irCfgSave'); await p.waitForTimeout(1500);
  const ins2 = await p.evaluate(() => ({ v: document.getElementById('irBizNo').value }));
  ok(ins.inBox && ins.vis && !ins.dis && !ins.note && ins.job && ins2.v === '12345678900', '11 설정 › 산재·고용 신고: 상자가 옮겨 와 저장됨 · 설명 문구 없음 (' + JSON.stringify(ins) + ')');
  await shot('S722_산재고용신고');
  await p.click('#cfgTabs [data-cfgt="view"]'); await p.waitForTimeout(300);
  const m0 = await p.evaluate(() => { const b = document.querySelector('#cfgView .cfg-it b'); return parseFloat(getComputedStyle(document.body).fontSize); });
  await p.click('#cfgView [data-vw="fs"][data-v="l"]'); await p.click('#cfgView [data-vw="td"][data-v="c"]'); await p.waitForTimeout(200);
  await shot('S722_화면');
  await nav('drivers');
  const m1 = await p.evaluate(() => { const td = document.querySelector('#view-drivers tbody td'); const cs = getComputedStyle(td); return { th: parseFloat(getComputedStyle(document.querySelector('#view-drivers thead th')).fontSize), fs: parseFloat(cs.fontSize), pad: parseFloat(cs.paddingTop), body: parseFloat(getComputedStyle(document.body).fontSize), cls: document.documentElement.className, ls: localStorage.getItem('runner.vwFs') + '/' + localStorage.getItem('runner.vwTd') }; });
  await shot('S722_크게_좁게_기사명단');
  await p.evaluate(() => { document.querySelector('.nav a[data-view="uiset"]').click(); }); await p.waitForTimeout(600);
  await p.click('#cfgView [data-vw="fs"][data-v="s"]'); const m2 = await p.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  await p.click('#cfgView [data-vw="fs"][data-v=""]'); await p.click('#cfgView [data-vw="td"][data-v=""]');
  const m3 = await p.evaluate(() => ({ body: parseFloat(getComputedStyle(document.body).fontSize), cls: document.documentElement.className }));
  ok(m1.th === 13.5 && m1.body > m0 && m1.fs === 15.5 && m2 < m0 && m3.body === m0 && m1.pad === 6 && /fs-l/.test(m1.cls) && /td-c/.test(m1.cls) && m1.ls === 'l/c' && !/fs-|td-c/.test(m3.cls), '12 설정 › 화면: 글자 크기 3단계 · 표 간격 2단계 (보통 ' + m0 + ' · 크게 ' + m1.body + ' · 작게 ' + m2 + ' · 좁게 줄 여백 ' + m1.pad + ' · 표 글자 ' + m1.fs + ')');

  // 옮긴 자리에는 단추가 없음
  await nav('pumasi'); const pm = await p.evaluate(() => ['#paPostSw', '#paOfferSw', '#paExtSw'].filter((s) => { const e = document.querySelector(s); return e && e.getClientRects().length; }).join(','));
  await nav('insrep'); const ir = await p.evaluate(() => { const e = document.querySelector('#irCfgBtn'); return !!e && e.getClientRects().length > 0; });
  await nav('route'); await p.evaluate(() => { const t = [...document.querySelectorAll('#rtvTabs button')].find((x) => /프레시백/.test(x.textContent)); if (t) t.click(); }); await p.waitForTimeout(2500);
  const fbScr = await p.evaluate(() => ({ btn: !!document.querySelector('#fbSetBtn'), tbl: !!document.querySelector('.fb-table, #rtvPerf .empty, .empty') }));
  ok(!pm && !ir && !fbScr.btn && fbScr.tbl, '13 품앗이 스위치 · 산재·고용 ⚙ 신고 설정 · 프레시백 기준·단가 단추는 화면에서 빠짐 (' + (pm || '없음') + ' · ' + ir + ' · ' + JSON.stringify(fbScr) + ')');
  ok(!errs.length, '14 화면 오류 없음 ' + errs.join(' / ').slice(0, 300));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exitCode = 1; });
