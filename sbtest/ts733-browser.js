// (S733) 거르기 드롭다운은 늘 「전체」에서 시작: 노선 탭에서 고른 캠프가 단가·물량 · 수행률 · 프백·피크 탭의 캠프 칸으로 넘어가지 않음 · 전체 단가표 설명 줄 없음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => document.querySelector('a[data-view="route"]').click()); await p.waitForTimeout(1800);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('#view-route button, #view-route .tab')].filter((x) => x.getClientRects().length && /단가·물량|수행률|프백·피크|협상·수수료/.test(x.textContent)).map((x) => x.textContent.trim()));
  const chip = await p.evaluate(() => { const on = [...document.querySelectorAll('#view-route .on, #view-route [aria-pressed="true"]')].map((x) => x.textContent.trim()).filter((x) => /\d$/.test(x) || /캠프|군포|시흥|인천/.test(x)); return on.join('|'); });
  const tab = async (re) => { await p.evaluate((re) => { const t = [...document.querySelectorAll('.nav .g-ops a, #view-route button, #view-route .tab')].find((x) => x.getClientRects().length && new RegExp(re).test(x.textContent)); if (t) t.click(); }, re); /* (S747) 탭이 왼쪽 메뉴로 */ await p.waitForTimeout(1600); };
  const sel = (id) => p.evaluate((id) => { const s = document.getElementById(id); return s && s.getClientRects().length ? s.options[s.selectedIndex].textContent.trim() : '(없음)'; }, id);
  await tab('단가·물량'); const xp = await sel('xpCamp');
  const desc = await p.evaluate(() => ({ d: document.querySelectorAll('#view-route .xp-desc').length, p: [...document.querySelectorAll('#view-route p')].filter((x) => /라우트 코드 = 숫자/.test(x.textContent)).length, rows: document.querySelectorAll('#view-route table tbody tr').length }));
  ok(xp === '캠프 전체', '1 노선에서 캠프를 고른 채(' + chip + ') 단가·물량으로 가도 캠프 칸은 「캠프 전체」 (' + xp + ' · ' + desc.rows + '줄)');
  ok(desc.d === 0 && desc.p === 0, '2 전체 단가표 위 · 아래 설명 줄 없음');
  await tab('수행률'); const rp = await sel('rpCamp');
  ok(rp === '캠프 전체' || rp === '(없음)', '3 수행률의 캠프 칸도 「캠프 전체」 (' + rp + ')');
  await tab('프백·피크'); const fb = await sel('fbCamp'), pk = await sel('pkCamp');
  ok((fb === '캠프 전체' || fb === '(없음)') && (pk === '캠프 전체' || pk === '(없음)'), '4 프백 · 피크의 캠프 칸도 「캠프 전체」 (' + fb + ' · ' + pk + ')');
  await tab('협상·수수료'); const fe = await sel('feCamp');
  ok(fe === '캠프 전체' || fe === '(없음)', '5 협상·수수료의 캠프 칸도 「캠프 전체」 (' + fe + ')');
  // 직접 고른 것은 그 탭에서 그대로 걸러짐
  await tab('단가·물량'); const n0 = await p.evaluate(() => document.querySelectorAll('#view-route table tbody tr').length);
  await p.evaluate(() => { const s = document.getElementById('xpCamp'); s.selectedIndex = 1; s.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(800);
  const n1 = await p.evaluate(() => document.querySelectorAll('#view-route table tbody tr').length);
  ok(n1 > 0 && n1 < n0, '6 직접 캠프를 고르면 그 캠프만 (' + n0 + '줄 → ' + n1 + '줄)');
  ok(errs.length === 0, '7 화면 오류 없음 ' + errs.slice(0, 3).join(' / ') + ' · 탭: ' + tabs.join(','));
  await b.close();
})();
