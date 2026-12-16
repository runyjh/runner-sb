// (S741) 직원 설정은 한 곳: 설정 › 매입·매출 설정의 「직원 (원천세)」 탭 없음 · 직원급여 › 👤 직원 설정은 그대로 (같은 표 stl_staff)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const nav = async (view, go) => { await p.evaluate(([v, g]) => { const a = [...document.querySelectorAll('.nav a[data-view="' + v + '"]')].find((x) => (x.dataset.stGo || '') === g); if (a) a.click(); }, [view, go || '']); await p.waitForTimeout(1800); };
  await nav('settle', 'pnlcfg');
  const tabs = await p.evaluate(() => [...document.querySelectorAll('#stSub button, #stSub a, #stSub .tab')].filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()));
  ok(tabs.length === 3 && !tabs.some((t) => /직원/.test(t)) && ['통장 목록', '고정 운영비'].every((k) => tabs.some((t) => t.indexOf(k) >= 0)), '1 매입·매출 설정: 직원 탭 없음 · 통장 목록 / 배분 규칙 / 고정 운영비는 그대로 (' + tabs.join(' | ') + ')');
  const txt = await p.evaluate(() => [...document.querySelectorAll('.nav a, #stPnlTabs .tab, #stSub *')].filter((x) => x.getClientRects().length && /직원 \(원천세\)/.test(x.textContent) && !x.children.length).length);
  ok(txt === 0, '2 메뉴 · 탭 어디에도 「직원 (원천세)」 글자 없음');
  await nav('payroll');
  const has = await p.evaluate(() => { const e = document.getElementById('prStaff'); return !!e && e.getClientRects().length > 0; });
  if (has) { await p.click('#prStaff'); await p.waitForTimeout(1500); }
  const ov = await p.evaluate(() => { const o = document.getElementById('prStaffOv'); return o ? o.querySelectorAll('[data-psk="name"]').length + '명 · 저장 ' + !!o.querySelector('[data-psgo]') : ''; });
  ok(has && /저장 true/.test(ov), '3 직원급여 › 👤 직원 설정은 그대로 열림 (' + ov + ')');
  ok(errs.length === 0, '4 화면 오류 없음 ' + errs.slice(0, 3).join(' / '));
  await b.close();
})();
