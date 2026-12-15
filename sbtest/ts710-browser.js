// (S710) 모든 메뉴 표 도구: 「☰ 열」 · 「⧉ 복사」 없앰 · 「⬇ 엑셀」 하나만 화면 제목 줄 오른쪽 끝 (PC) · 휴대폰 화면은 그대로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1, acceptDownloads: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const go = async (v) => { await p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) { const h = g.querySelector('.ngh'); h && h.click(); } a.click(); }, v); await p.waitForTimeout(1800); };
  const views = await p.evaluate(() => Array.from(document.querySelectorAll('.nav a[data-view]')).map((a) => a.dataset.view).filter((v, i, L) => L.indexOf(v) === i));
  const bad = [], withX = [], noX = []; let old = 0;
  for (const v of views) {
    await go(v);
    const r = await p.evaluate((v) => { const s = document.getElementById('view-' + v); if (!s) return null; const vis = (e) => e.getClientRects().length > 0;
      const tools = s.querySelector(':scope > .head .tools'), xs = Array.from(s.querySelectorAll(':scope > .head .tk-hx')).filter(vis);
      const tbs = Array.from(s.querySelectorAll('table.tk')).filter((t) => !t.closest('.modal') && vis(t));
      const csv = Array.from(s.querySelectorAll('.tkbar .tk-csv')).filter(vis).length; // 표 위에 남은 엑셀 단추 = 같이 보이는 둘째 표부터
      const hr = s.querySelector(':scope > .head').getBoundingClientRect(), xr = xs[0] && xs[0].getBoundingClientRect();
      return { x: xs.length, tb: tbs.length, csv, last: !!xs[0] && tools.lastElementChild === xs[0], old: document.querySelectorAll('.tk-cols, .tk-copy, .tk-panel').length,
        right: xr ? Math.round(hr.right - xr.right) : -1, headH: Math.round(hr.height), over: document.documentElement.scrollWidth > innerWidth + 2 }; }, v);
    if (!r) continue; old += r.old;
    if (r.tb) { withX.push(v); if (r.x !== 1 || !r.last || r.csv !== r.tb - 1 || r.over) bad.push(v + JSON.stringify(r)); } else { noX.push(v); if (r.x) bad.push(v + ' 표 없는데 단추'); }
    if (shots && ['eod', 'drivers', 'issue', 'acc', 'pumasi', 'taxinv'].includes(v)) await p.screenshot({ path: shots + '/S710_' + v + '.png', clip: { x: 0, y: 0, width: 1440, height: 420 } });
  }
  ok(old === 0, '1 「☰ 열」 · 「⧉ 복사」 · 열 패널이 어느 화면에도 없음');
  ok(!bad.length, '2 표가 있는 화면마다 제목 줄 맨 끝에 「⬇ 엑셀」 하나 · 표 위에는 없음 (' + withX.join(',') + ') ' + bad.join(' | '));
  console.log('     표가 없어 단추도 없는 화면: ' + noX.join(', '));
  // 내려받기: 마감보고
  await go('eod');
  await p.evaluate(() => { window.__dl = []; const c = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) window.__dl.push(this.download); return c.call(this); }; });
  await p.click('#view-eod > .head .tk-hx'); await p.waitForTimeout(800);
  const dl = await p.evaluate(() => window.__dl);
  ok(dl.length === 1 && /^마감보고.*\.xlsx$/.test(dl[0]), '3 제목 줄 「⬇ 엑셀」 → 파일 내려받기 (' + dl.join(',') + ')');
  // 검색 · 결과 N줄 · 초기화 · 머리글 끌어 열 옮기기는 그대로
  let q = null;
  for (const v of ['drivers', 'bib', 'notice', 'board', 'acc', 'issue']) { await go(v);
    q = await p.evaluate(async (v) => { const s = document.getElementById('view-' + v), bar = s.querySelector('.tkbar.tk-main'), i = bar && Array.from(bar.querySelectorAll('input.tk-q')).find((e) => e.getClientRects().length > 0); if (!i) return null; const w = () => new Promise((r) => setTimeout(r, 300)); const n0 = bar.querySelector('.tk-n').textContent; i.value = 'zzzz없는글'; i.dispatchEvent(new Event('input', { bubbles: true })); await w(); const n1 = bar.querySelector('.tk-n').textContent; bar.querySelector('.tk-rs').click(); await w(); return { v, n0, n1, n2: bar.querySelector('.tk-n').textContent, val: i.value }; }, v);
    if (q) break; }
  await go('drivers');
  const dr = await p.evaluate(() => document.querySelector('#view-drivers table.tk thead th:not(:first-child)').draggable);
  ok(!!q && q.n0 !== q.n1 && q.n2 === q.n0 && q.val === '' && dr, '4 표 안에서 찾기 · 초기화 · 머리글 끌기 그대로 (' + (q ? q.v + ': ' + q.n0 + ' → ' + q.n1 + ' → ' + q.n2 : '찾기 칸 없음') + ')');
  // 예전에 숨겨 둔 열이 있어도 모두 보임
  const hid = await p.evaluate(async () => { const tb = document.querySelector('#view-drivers table.tk'); const ks = Object.keys(localStorage).filter((k) => { try { const v = JSON.parse(localStorage[k]); return v && typeof v === 'object'; } catch (e) { return false; } }); return { th: Array.from(tb.tHead.rows[0].cells).filter((c) => c.style.display === 'none').length, ks: ks.length }; });
  ok(hid.th === 0, '5 숨겨진 열 없음');
  // 창 안의 표: 표 위 단추 그대로 (제목 줄 단추와 따로)
  const md = await p.evaluate(() => { const L = Array.from(document.querySelectorAll('.modal .tkbar')); return { n: L.length, csv: L.filter((x) => x.querySelector('.tk-csv')).length, main: L.filter((x) => x.classList.contains('tk-main')).length }; });
  ok(md.csv === md.n && md.main === 0, '6 창 안의 표 ' + md.n + '개: 표 위 「⬇ 엑셀」 그대로');
  // 좁은 화면 · 휴대폰 화면: 제목 줄 단추 없음
  await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(500);
  const nar = await p.evaluate(() => Array.from(document.querySelectorAll('.tk-hx')).filter((e) => e.getClientRects().length > 0).length);
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(500);
  const back = await p.evaluate(() => Array.from(document.querySelectorAll('#view-drivers .tk-hx')).filter((e) => e.getClientRects().length > 0).length);
  ok(nar === 0 && back === 1, '7 좁은 화면에서는 숨고 넓히면 다시 나옴');
  // 제목 줄이 통째로 다시 그려져 단추가 지워져도: 곧바로 표 위 단추가 보이고, 조금 뒤 제목 줄 단추가 돌아옴
  const rd = await p.evaluate(async () => { const s = document.getElementById('view-drivers'), tl = s.querySelector(':scope > .head .tools'), vis = (e) => !!e && e.getClientRects().length > 0; tl.querySelector('.tk-hx').remove(); const a = vis(s.querySelector('.tkbar .tk-csv')); await new Promise((r) => setTimeout(r, 2000)); return { a, hx: vis(tl.querySelector('.tk-hx')), csv: vis(s.querySelector('.tkbar .tk-csv')), last: tl.lastElementChild.classList.contains('tk-hx') }; });
  ok(rd.a && rd.hx && !rd.csv && rd.last, '8 제목 줄 단추가 지워지면 표 위 단추가 바로 보이고, 곧 제목 줄 맨 끝에 다시 생김');
  // visibility 로 숨긴 표는 대상에서 빠짐
  const vh = await p.evaluate(async () => { const s = document.getElementById('view-drivers'), tb = s.querySelector('table.tk'); tb.style.visibility = 'hidden'; await new Promise((r) => setTimeout(r, 1800)); const x = s.querySelector('.head .tk-hx'); const r = x.getClientRects().length; tb.style.visibility = ''; await new Promise((r) => setTimeout(r, 1800)); return { r, back: x.getClientRects().length }; });
  ok(vh.r === 0 && vh.back > 0, '9 안 보이게 한 표(visibility)는 내려받기 대상이 아님 · 다시 보이면 단추도 돌아옴');
  ok(!errs.length, '10 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
