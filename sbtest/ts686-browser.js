// S686 설정 카드 (PC): 세부정산 설정 3칸 카드 · Y/N 스위치 · 원 단위 · 짧은 이름 · 산재·고용 미리 계산 / S685 검토 반영: ✕·[뒤로]가 [이슈 아님]·줄 안의 [취소]를 누르지 않음 · 창 제목 연결
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
async function open(b, opt) {
  const p = await (await b.newContext(opt)).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4500); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  return { p, errs };
}
const toCfg = async (p) => {
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="settle"]:not([data-st-go])'); const g = a.closest('.ng'); if (g && !g.classList.contains('open') && g.querySelector('.ngh')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForTimeout(2500); await p.evaluate(() => document.querySelector('[data-st="cfg"]').click()); await p.waitForTimeout(2500);
};
(async () => {
  const b = await chromium.launch();
  const { p, errs } = await open(b, { viewport: { width: 1440, height: 900 } });
  await toCfg(p);
  const g = await p.evaluate(() => { const cs = [...document.querySelectorAll('#stEditor .cf-card')]; const tops = cs.slice(0, 3).map((c) => Math.round(c.getBoundingClientRect().top)); return { n: cs.length, row1: new Set(tops).size === 1, pv: !!document.querySelector('#cfPv b'), small: [...document.querySelectorAll('#stEditor .cf-l small')].every((e) => getComputedStyle(e).display === 'none') }; });
  ok(g.n >= 4 && g.row1, '1 카드 3칸 ' + JSON.stringify(g));
  ok(g.small, '2 설명 줄 안 보임');
  const nm = await p.evaluate(() => [...document.querySelectorAll('#stEditor .cf-l')].map((l) => [...l.querySelectorAll('b')].find((b) => getComputedStyle(b).display !== 'none').textContent));
  ok(nm.includes('산재 요율') && nm.includes('경비율') && nm.includes('고용 최저 보수') && nm.every((t) => t.length <= 14), '3 짧은 이름 ' + nm.length + '개');
  // Y/N 스위치 → 같은 고르기 값 · 저장할 줄 값 · 저장 단추
  const t = await p.evaluate(() => {
    const tg = document.querySelector('#stEditor .cf-tg'), sel = tg.parentElement.querySelector('select.cf-yn'), before = sel.value;
    tg.click(); const r = { value: sel.classList.contains('dirty') ? sel.value : '?' };
    return { before, after: sel.value, row: r.value, pressed: tg.getAttribute('aria-checked'), save: !document.getElementById('edSave').disabled, selHidden: getComputedStyle(sel).display === 'none' };
  });
  ok(t.before !== t.after && t.row === t.after && t.pressed === (t.after === 'Y' ? 'true' : 'false') && t.save && t.selHidden, '4 스위치 = Y/N 값 바뀜 · 저장 단추 켜짐 ' + JSON.stringify(t));
  const pv0 = await p.$eval('#cfPv', (e) => e.textContent);
  ok(/정산 2,000,000/.test(pv0) && /보수 1,308,000/.test(pv0) && /산재 11,510 · 고용 10,460/.test(pv0), '5 미리 계산 (2,000,000 → 보수 1,308,000 · 산재 11,510 · 고용 10,460) ' + pv0);
  await p.evaluate(() => { const i = [...document.querySelectorAll('#stEditor input.cf-num')].find((x) => /800,000/.test(x.value)); i.value = '1500000'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  const pv1 = await p.$eval('#cfPv', (e) => e.textContent);
  ok(/고용 0/.test(pv1) && /산재 11,510/.test(pv1), '6 고용 최저 보수 1,500,000 으로 바꾸면 바로 고용 0 (보수 1,308,000 < 최저) ' + pv1);
  await p.evaluate(() => { const i = [...document.querySelectorAll('#stEditor input.cf-num')].find((x) => x.value === '1.6%'); i.value = '1..6%'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  const pv2 = await p.$eval('#cfPv', (e) => e.textContent);
  ok(/고용 —/.test(pv2), '6b 못 읽는 요율은 0 대신 — ' + pv2);
  // 원 단위 칸: 콤마로 보여도 저장 값은 숫자
  const amt = await p.evaluate(() => { const i = [...document.querySelectorAll('#stEditor input.cf-num')].find((x) => /^\d{1,3}(,\d{3})+$/.test(x.value)); return i ? [i.value, i.nextElementSibling && i.nextElementSibling.textContent] : null; });
  ok(amt && amt[1] === '원', '7 금액 칸 콤마 + 원 ' + JSON.stringify(amt));
  // S685 검토: ✕ 가 [이슈 아님](iqNo) 을 누르지 않음
  const iq = await p.evaluate(async () => { window.__iq = 0; const no = document.getElementById('iqNo'); no.classList.remove('hidden'); no.addEventListener('click', (e) => { window.__iq++; e.stopImmediatePropagation(); }, true); document.getElementById('iqModal').classList.remove('hidden'); await new Promise((r) => setTimeout(r, 100)); document.querySelector('#iqModal .m-x').click(); await new Promise((r) => setTimeout(r, 100)); return [window.__iq, document.getElementById('iqModal').classList.contains('hidden')]; });
  ok(iq[0] === 0 && iq[1], '8 이슈 창 ✕: [이슈 아님] 안 누르고 닫힘 ' + JSON.stringify(iq));
  // 줄 안의 [취소](예약 취소) 보다 창 아래 [닫기]
  const rc = await p.evaluate(async () => {
    const m = document.getElementById('rcModal'); if (!m) return 'no rcModal';
    window.__rc = 0; const bx = m.querySelector('.m-box'), row = document.createElement('button'); row.className = 'btn sm'; row.dataset.rccancel = 'x'; row.textContent = '취소'; row.addEventListener('click', (e) => { window.__rc++; e.stopImmediatePropagation(); }, true);
    bx.insertBefore(row, bx.children[2] || null); const fx = document.createElement('button'); fx.className = 'btn sm'; fx.dataset.mifix = 'x'; fx.textContent = '✕'; fx.addEventListener('click', (e) => { window.__rc++; e.stopImmediatePropagation(); }, true); bx.appendChild(fx); m.classList.remove('hidden'); await new Promise((r) => setTimeout(r, 100)); m.querySelector('.m-x').click(); await new Promise((r) => setTimeout(r, 150)); row.remove(); fx.remove();
    return [window.__rc, m.classList.contains('hidden')];
  });
  ok(Array.isArray(rc) && rc[0] === 0 && rc[1], '9 줄 안 [취소] · data-…x 단추 안 누르고 [닫기] ' + JSON.stringify(rc));
  const lab = await p.evaluate(() => { const m = document.getElementById('campModal'), id = m.getAttribute('aria-labelledby'); return !!(id && document.getElementById(id) && document.getElementById(id).tagName === 'H3'); });
  ok(lab, '10 창 제목 연결 (aria-labelledby)');
  ok(!errs.length, '11 화면 오류 없음 ' + errs.join(' | '));
  const m = await open(b, devices['iPhone 13']);
  await toCfg(m.p);
  const mm = await m.p.evaluate(() => { const tg = document.querySelector('#stEditor .cf-tg'), sel = document.querySelector('#stEditor select.cf-yn'), sm = document.querySelector('#stEditor .cf-l small'); return [tg && getComputedStyle(tg).display, sel && getComputedStyle(sel).display, sm && getComputedStyle(sm).display]; });
  ok(mm[0] === 'none' && mm[1] !== 'none' && mm[2] !== 'none', '12 휴대폰: Y/N 고르기 · 설명 그대로 ' + JSON.stringify(mm));
  ok(!m.errs.length, '13 휴대폰 오류 없음 ' + m.errs.join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
