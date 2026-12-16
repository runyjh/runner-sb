// (S749) 노선 화면 안의 탭을 왼쪽 메뉴로: 운영관리 아래 노선 · 단가·물량 · 협상·수수료 · 수행률 · SLA · 프백·피크 · 변경이력 (하위 묶음 없음) · PC 는 화면 위 탭 줄 없음 · 좁은 화면은 예전 그대로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행 · SHOTS=<폴더> 면 그림 저장
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const shots = process.env.SHOTS || '';
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); let dlgNo = false, asked = 0; p.on('dialog', (d) => { asked++; return dlgNo ? d.dismiss() : d.accept(); });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const st = () => p.evaluate(() => { const vis = (e) => !!e && e.getClientRects().length > 0, q = (s) => document.querySelector(s);
    return { links: [...document.querySelectorAll('.nav .g-ops a')].filter(vis).map((a) => a.textContent.trim()).join('|'), on: [...document.querySelectorAll('.nav a.on')].map((a) => a.textContent.trim()).join('|'),
      crumb: (q('#crumb') || {}).textContent || '', h2: (q('#view-route > .head h2') || {}).textContent || '', tabs: vis(q('#rtvTabs')), view: [...document.querySelectorAll('[id^="view-"]')].filter(vis).map((x) => x.id).join(','),
      routes: vis(q('#view-route .rt-wrap')), price: vis(q('#allPrices')), fee: vis(q('#rtvFee')), perf: vis(q('#rtvPerf')), ln: vis(q('#rtvLn')), sub: [...document.querySelectorAll('#perfBox [data-rptab]')].filter(vis).map((x) => x.dataset.rptab).join(','), indent: [...document.querySelectorAll('.nav .g-ops a')].filter(vis).map((a) => Math.round(a.getBoundingClientRect().left)).filter((v, i, L) => L.indexOf(v) === i).length }; });
  const click = async (t) => { await p.evaluate((t) => { const a = [...document.querySelectorAll('.nav .g-ops a')].find((x) => x.textContent.trim() === t); a.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, t); await p.waitForTimeout(1300); };
  const real = async (t) => { await p.evaluate(() => { const g = document.querySelector('.nav .g-ops'); if (!g.classList.contains('open')) g.querySelector('.ngh').click(); }); await p.waitForTimeout(300); await p.click('.nav .g-ops a:text-is("' + t + '")'); await p.waitForTimeout(1500); };
  await real('노선'); let s = await st();
  ok(s.links === '노선|단가·물량|협상·수수료|수행률|SLA|프백·피크|변경이력|업무달력' && s.indent === 1, '1 운영관리 아래 같은 줄의 메뉴 8개 (들여쓴 하위 줄 없음) ' + s.links);
  ok(!s.tabs && s.routes && s.on === '노선' && /노선/.test(s.crumb), '2 노선: 화면 위 탭 줄 없음 · 왼쪽 「노선」 표시 (' + s.on + ' · ' + s.crumb + ')');
  if (shots) await p.screenshot({ path: shots + '/S749_노선.png', clip: { x: 0, y: 0, width: 1440, height: 620 } });
  await real('단가·물량'); s = await st(); ok(s.price && !s.routes && s.on === '단가·물량' && s.h2 === '단가·물량' && /단가·물량/.test(s.crumb), '3 단가·물량 (' + s.on + ' · 제목 ' + s.h2 + ' · ' + s.crumb + ')');
  await real('협상·수수료'); s = await st(); ok(s.fee && !s.price && s.on === '협상·수수료', '4 협상·수수료 (' + s.on + ')');
  await real('수행률'); s = await st(); ok(s.perf && s.on === '수행률' && s.sub === 'wk,fk', '5 수행률: 안의 작은 탭은 주간 · 허위배송 (' + s.on + ' · ' + s.sub + ')');
  if (shots) await p.screenshot({ path: shots + '/S749_수행률.png', clip: { x: 0, y: 0, width: 1440, height: 620 } });
  await real('SLA'); s = await st(); ok(s.perf && s.on === 'SLA' && s.sub === '' && s.h2 === 'SLA', '6 SLA: 따로 메뉴 (' + s.on + ' · ' + s.sub + ')');
  await real('수행률'); s = await st(); ok(s.on === '수행률' && s.sub === 'wk,fk', '7 SLA → 수행률로 돌아옴 (' + s.on + ' · ' + s.sub + ')');
  await real('프백·피크'); s = await st(); ok(s.perf && s.on === '프백·피크' && s.sub === 'fb,pk', '8 프백·피크 (' + s.on + ' · ' + s.sub + ')');
  await real('변경이력'); s = await st(); ok(s.ln && s.on === '변경이력', '9 변경이력 (' + s.on + ')');
  // 다른 메뉴에서 바로 들어가기 · 돌아오기
  await p.evaluate(() => document.querySelector('.nav a[data-view="memo"]').click()); await p.waitForTimeout(1200);
  await real('SLA'); s = await st(); ok(/view-route/.test(s.view) && s.on === 'SLA' && s.sub === '', '10 다른 메뉴(업무달력)에서 SLA 로 바로 (' + s.on + ')');
  await p.evaluate(() => document.querySelector('.nav a[data-view="memo"]').click()); await p.waitForTimeout(1200);
  await real('노선'); s = await st(); ok(s.routes && s.on === '노선', '11 다른 메뉴에서 「노선」을 누르면 노선 탭 (' + s.on + ')');
  // 예전 길: 코드가 수행률 화면을 여는 경우(switchView) 도 왼쪽 표시가 맞음
  await p.evaluate(() => document.querySelector('.nav a[data-view="memo"]').click()); await p.waitForTimeout(800);
  await p.evaluate(() => { const t = document.querySelector('#rtvTabs [data-rtv="perf"]'); document.querySelector('.nav a[data-view="route"]').click(); t.click(); }); await p.waitForTimeout(1500); s = await st();
  ok(s.perf && ((s.on === '수행률' && s.sub === 'wk,fk') || (s.on === 'SLA' && s.sub === '')), '12 숨긴 탭 단추로 열어도 (찾기 · 대시보드 길) 왼쪽 표시가 화면과 맞음 (' + s.on + ' · ' + s.sub + ')');
  // (S749-2) 검토 보완
  await real('단가·물량'); await p.evaluate(() => document.querySelector('.nav a[data-view="memo"]').click()); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('.nav a[data-view="route"]:not(.nrt)').click()); await p.waitForTimeout(900); s = await st();
  ok(s.routes && s.on === '노선', '15 코드가 「노선」 을 눌러도 (찾기) 노선 탭 (' + s.on + ')');
  await real('수행률'); await p.click('#view-route [data-rptab="fk"]'); await p.waitForTimeout(500); await real('변경이력'); await real('수행률');
  const rpOn = () => p.evaluate(() => { const t = document.querySelector('#perfBox [data-rptab].on'); return t ? t.dataset.rptab : ''; }); let rp = await rpOn(); s = await st(); ok(rp === 'fk' && s.on === '수행률', '16 수행률: 허위배송을 보던 중이면 돌아와도 그대로 (' + rp + ')');
  await real('협상·수수료'); await p.waitForTimeout(800);
  const inp = await p.$('#rtvFee input[type="number"]:not([disabled]), #rtvFee input[inputmode]:not([disabled]), #rtvFee td input:not([disabled])');
  if (inp) {
    await inp.fill('1234'); await inp.dispatchEvent('input'); await inp.dispatchEvent('change'); await p.waitForTimeout(300);
    asked = 0; dlgNo = true; await real('SLA'); s = await st(); dlgNo = false;
    ok(asked === 1 && s.fee && s.on === '협상·수수료', '17 저장 안 한 협상안에서 옮기기를 취소하면 그대로 (물음 ' + asked + ' · ' + s.on + ')');
    await real('수행률'); rp = await rpOn(); s = await st();
    ok(s.on === '수행률' && rp === 'fk', '17b 취소 뒤 수행률로 가면 보던 안쪽 탭 그대로 (' + s.on + ' · ' + rp + ')');
  } else ok(false, '17 협상·수수료에 넣을 칸을 못 찾음');
  await real('SLA'); const one = await p.evaluate(() => { const t = document.querySelector('#view-route .rp-tabs'); return !!t && t.getClientRects().length === 0; });
  ok(one, '18 SLA: 하나뿐인 안쪽 탭 줄은 보이지 않음');
  await p.focus('.nav a[data-rtv-go="ln"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(700); s = await st();
  ok(s.ln && s.on === '변경이력', '19 키보드 (Tab · Enter) 로도 메뉴를 고름 (' + s.on + ')');
  const gs = async (q) => { await p.click('#gsBtn'); await p.waitForTimeout(300); await p.fill('#gsQ', q); await p.waitForTimeout(400); const r = await p.evaluate(() => [...document.querySelectorAll('#gsList .gs-i .gl')].map((e) => e.textContent.trim())); await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('#gsModal').classList.add('hidden')); return r; };
  let g = await gs('변경이력'); ok(g.filter((x) => /변경이력/.test(x)).length === 1, '20 찾기 (PC): 변경이력은 한 줄만 ' + JSON.stringify(g));
  g = await gs('노선관리'); ok(g.length >= 1 && !g.some((x) => /^(단가·물량|SLA|변경이력)$/.test(x)), '21 찾기: 옛 이름 「노선관리」 는 「노선」 만 ' + JSON.stringify(g));
  const uk = await p.evaluate(() => [...document.querySelectorAll('.nav a[data-view="route"]')].map((a) => a.dataset.uik || '')); ok(new Set(uk).size === uk.length, '22 글자 바꾸기 열쇠가 메뉴마다 다름 ' + uk.join(','));
  // 좁은 화면: 예전 그대로 (탭 줄 보임 · 새 메뉴 숨김)
  await real('수행률');
  await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(600);
  const nar = await p.evaluate(() => { const vis = (e) => !!e && e.getClientRects().length > 0; return { tabs: vis(document.querySelector('#rtvTabs')), nrt: [...document.querySelectorAll('.nav a.nrt')].filter((a) => getComputedStyle(a).display !== 'none').length, dbg: innerWidth + '/' + matchMedia('(min-width: 821px)').matches + '/' + getComputedStyle(document.querySelector('.nav a.nrt')).display, sub: [...document.querySelectorAll('#perfBox [data-rptab]')].filter(vis).map((x) => x.dataset.rptab).join(',') }; });
  ok(nar.tabs && nar.nrt === 0 && nar.sub === 'wk,sla,fk', '13 좁은 화면은 예전 그대로 (탭 줄 · 수행률 안 SLA 탭) ' + JSON.stringify(nar));
  g = await gs('변경이력'); ok(g.some((x) => /노선.*변경이력/.test(x)) && !g.some((x) => x === '변경이력'), '23 찾기 (좁은 화면): 예전처럼 노선 › 변경이력 ' + JSON.stringify(g));
  ok(errs.length === 0, '14 화면 오류 없음 ' + errs.slice(0, 3).join(' / '));
  await b.close();
})();
