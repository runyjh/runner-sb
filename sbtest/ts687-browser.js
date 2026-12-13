// S687 올인원 설정 (PC): 밑줄 탭 · 사업자 정보 2칸 · 설명 문장 숨김 · 휴대폰 그대로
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
const toBiz = (p) => p.evaluate(async () => { const a = document.querySelector('.nav a[data-view="uiset"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open') && g.querySelector('.ngh')) g.querySelector('.ngh').click(); a.click(); await new Promise((r) => setTimeout(r, 2000)); document.querySelector('[data-cfgt="biz"]').click(); await new Promise((r) => setTimeout(r, 1500)); });
(async () => {
  const b = await chromium.launch();
  const { p, errs } = await open(b, { viewport: { width: 1440, height: 900 } });
  await toBiz(p);
  const r = await p.evaluate(() => { const on = document.querySelector('.cfg-tabs button.on'), cs = getComputedStyle(on); const cards = [...document.querySelectorAll('#cfgBiz > .cfg-card')].slice(0, 2).map((c) => Math.round(c.getBoundingClientRect().top)); return { bg: cs.backgroundColor, shadow: cs.boxShadow, two: cards.length === 2 && cards[0] === cards[1], help: [...document.querySelectorAll('#cfgBiz .rn-help')].every((e) => getComputedStyle(e).display === 'none') && document.querySelectorAll('#cfgBiz .rn-help').length >= 4, inp: document.querySelectorAll('#cfgBiz [data-co]').length }; });
  ok(/inset/.test(r.shadow) && /0, 0, 0, 0|transparent/.test(r.bg), '1 밑줄 탭 ' + r.shadow);
  ok(r.two, '2 사업자 · 쿠팡 카드 나란히');
  ok(r.help, '3 설명 문장 숨김');
  ok(r.inp > 10, '4 입력칸 그대로 ' + r.inp);
  ok(!errs.length, '5 오류 없음 ' + errs.join(' | '));
  const m = await open(b, devices['iPhone 13']);
  await toBiz(m.p);
  const mm = await m.p.evaluate(() => [getComputedStyle(document.querySelector('.cfg-tabs button.on')).backgroundColor, getComputedStyle(document.querySelector('#cfgBiz .rn-help')).display]);
  ok(!/0, 0, 0, 0/.test(mm[0]) && mm[1] !== 'none', '6 휴대폰 그대로 ' + JSON.stringify(mm));
  ok(!m.errs.length, '7 휴대폰 오류 없음 ' + m.errs.join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
