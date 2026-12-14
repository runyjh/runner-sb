// (S692) 품앗이 등록 창 내부용 모양 (외부용 스위치 꺼짐): 야간 고정 · 노선 칩 · 받는 기사 칩(휴무 먼저) · 금액 한 줄 · 접힌 칸 · 버튼 글자 · 등록까지
//  준비: ts690-browser 와 같음 (SB_URL=…/sbfake 사본 + _uisrv.js, ts690-setup.txt 를 여기서 한 번 실행)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts690-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const S2 = await evq("var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; }; var o; try { var D = readAll_(SH.DRIVERS).filter(function (x) { return x.status === '승인'; }); o = adm_schSave('x', [{ row: D[5].id, date: '" + S.pdd + "', value: '527AB', old: '' }]); o = { ok: o.ok, msg: o.msg, name: D[5].name }; } catch (e) { o = { err: String(e) }; } finally { requireAdmin_ = oa; } JSON.stringify(o);");
  if (!S2.ok) console.log('setup2', JSON.stringify(S2));
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="sched"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForTimeout(5000);
  // 스케줄에서 출근 칸(노선 있는 기사) 하나를 열고 [품앗이 맡기기]
  const opened = await p.evaluate(async () => { const tds = [...document.querySelectorAll('#sGrid td.c')].filter((td) => /\d{3}[A-Z]/.test(td.textContent) && !td.getAttribute('data-pmo')); const td = tds.find((x) => /\d{3}[A-Z]{2}/.test(x.textContent)) || tds[0] || document.querySelector('#sGrid td.c.k-work'); if (!td) return ''; td.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); await new Promise((r) => setTimeout(r, 1200)); return td.textContent.trim().slice(0, 30) || 'cell'; });
  const go = await p.$('[data-cepmgo]');
  ok(!!go, '1 칸 입력 창에 [품앗이 맡기기] (' + opened + ')'); if (!go) { await b.close(); return; }
  await go.click(); await p.waitForSelector('#pmcModal:not(.hidden)', { timeout: 8000 }); await p.waitForTimeout(400);
  await p.evaluate((pdd) => { const d = document.querySelector('#pmcDate'); d.value = pdd; d.dispatchEvent(new Event('change', { bubbles: true })); }, S.pdd); await p.waitForTimeout(300);
  const vis = (s) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, s);
  const st = await p.evaluate(() => ({ inn: document.querySelector('#pmcModal .m-box').classList.contains('pmc-in'), bdg: document.querySelector('#pmcBdg').textContent, kind: (document.querySelector('#pmcKind .on') || {}).dataset.k, modes: [...document.querySelectorAll('#pmcMode [data-m]')].map((x) => x.textContent).join('|'), rt: document.querySelector('#pmcRoute').value, chips: [...document.querySelectorAll('#pmcRtChips [data-u]')].map((x) => x.textContent + (x.classList.contains('on') ? '*' : '')).join(' '), to: [...document.querySelectorAll('#pmcToChips [data-to]')].map((x) => x.textContent).join(' '), pr: document.querySelector('#pmcPrT').textContent.trim(), go: document.querySelector('#pmcGo').textContent, txt: document.querySelector('#pmcModal .m-box').innerText }));
  ok(st.inn && /^야간 · \d+\/\d+ \(.\)$/.test(st.bdg) && st.kind === '야간', '2 내부용: 제목 옆 「' + st.bdg + '」 · 구분 = 야간 고정');
  ok(!(await vis('#pmcKind')) && !(await vis('#pmcTime')) && !(await vis('#pmcNote')) && !(await vis('#pmcUse')) && !(await vis('#pmcDesc')) && !(await vis('#pmcPrice')) && !/맡기는 기사 이름으로/.test(st.txt), '3 구분 · 안내 문장 · 배송 아이디 · 메모 · 단가 칸 안 보임');
  ok(st.modes === '바로 확정|제안|모집', '4 받는 기사: ' + st.modes);
  ok(/\d{3}[A-Z]\*/.test(st.chips) && /\+ 직접/.test(st.chips) && !(await vis('#pmcRoute')), '5 노선 칩 (' + st.chips + ') · 입력 칸은 숨김 · 값 ' + st.rt);
  ok(/휴무/.test(st.to) && /전체/.test(st.to) && !(await vis('#pmcTo')), '6 받는 기사 칩: 그날 휴무 기사 먼저 (' + st.to + ')');
  ok(/원$/.test(st.pr) && st.go === '확정', '7 금액 한 줄 「' + st.pr + '」 · 버튼 「' + st.go + '」');
  // 노선 칩 끄기/켜기 → 값
  const nchip = await p.$$eval('#pmcRtChips [data-u]:not([data-u=""])', (a) => a.length);
  if (nchip > 1) { await p.click('#pmcRtChips [data-u]:not([data-u=""])'); const v1 = await p.$eval('#pmcRoute', (e) => e.value); await p.click('#pmcRtChips [data-u]:not([data-u=""])'); const v2 = await p.$eval('#pmcRoute', (e) => e.value); ok(v1 !== st.rt && pmNorm(v2) === pmNorm(st.rt), '8 노선 칩 끄면 ' + v1 + ' · 다시 켜면 ' + v2); } else ok(true, '8 (노선 한 글자뿐 — 건너뜀)');
  function pmNorm(t) { return String(t).replace(/\s*\(.*$/, '').replace(/\s/g, ''); }
  await p.click('#pmcToChips [data-to]:not([data-to=""])'); await p.waitForTimeout(200);
  const g1 = await p.$eval('#pmcGo', (e) => e.textContent), tv = await p.$eval('#pmcTo', (e) => e.value);
  ok(/ 확정$/.test(g1) && !!tv, '9 기사 칩 누르면 버튼 「' + g1 + '」');
  if (shots) await p.screenshot({ path: shots + '/S692_내부용등록창.png' });
  // (검토 반영) 칩으로 못 나타내는 노선 글자 → 입력 칸이 닫히지 않고 값도 안 바뀜 (보이는 것 = 보내는 것)
  await p.click('#pmcRtChips [data-u=""]'); await p.fill('#pmcRoute', '527AB,528'); await p.click('#pmcRtChips [data-u=""]'); await p.waitForTimeout(100);
  const mix = await p.evaluate(() => ({ v: document.querySelector('#pmcRoute').value, vis: document.querySelector('#pmcRoute').getClientRects().length > 0, chips: document.querySelectorAll('#pmcRtChips [data-u]:not([data-u=""])').length }));
  ok(mix.v === '527AB,528' && mix.vis && mix.chips === 0, '9b 「527AB,528」: 입력 칸 그대로 보임 · 칩 없음 · 값 그대로 ' + JSON.stringify(mix));
  await p.fill('#pmcRoute', '527AB'); await p.click('#pmcRtChips [data-u=""]'); await p.waitForTimeout(100);
  ok(!(await vis('#pmcRoute')) && (await p.$$eval('#pmcRtChips .on', (a) => a.map((x) => x.textContent).join(' '))) === '527A 527B', '9c 「527AB」로 고치면 다시 칩');
  await p.click('#pmcMode [data-m="open"]'); await p.click('#pmcMode [data-m="confirm"]'); await p.waitForTimeout(100);
  ok(!(await vis('#pmcTo')), '9d 모집을 눌렀다 돌아와도 기사 전체 목록이 저절로 열리지 않음');
  await p.click('#pmcPrEd'); await p.fill('#pmcPrice', ''); await p.evaluate(() => { const w = document.querySelector('#pmcUrgWrap'), i = document.querySelector('#pmcUrg'); w.classList.remove('hidden'); i.value = '400'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  const pr0 = await p.$eval('#pmcPrT', (e) => e.textContent.trim()); ok(/당일\s*\+400원/.test(pr0), '9e 단가 없이 할증만: 「' + pr0 + '」');
  await p.evaluate(() => { const w = document.querySelector('#pmcUrgWrap'), i = document.querySelector('#pmcUrg'); i.value = ''; delete i.dataset.touched; w.classList.add('hidden'); }); await p.fill('#pmcPrice', '1100');
  await p.click('#pmcMode [data-m="open"]'); await p.waitForTimeout(150);
  ok((await p.$eval('#pmcGo', (e) => e.textContent)) === '모집 올리기' && !(await vis('#pmcToWrap')), '10 모집: 버튼 「모집 올리기」 · 받는 기사 숨김');
  await p.click('#pmcMode [data-m="offer"]'); ok((await p.$eval('#pmcGo', (e) => e.textContent)) === '제안 보내기', '11 제안: 버튼 「제안 보내기」');
  await p.fill('#pmcPrice', '1300'); await p.waitForTimeout(100);
  const pr2 = await p.$eval('#pmcPrT', (e) => e.textContent.trim()); ok(await vis('#pmcPrice') && /1,[37]00원/.test(pr2), '12 수정 → 단가 칸 열림 · 금액 ' + pr2);
  await p.click('#pmcMoreBtn'); ok(await vis('#pmcUse') && await vis('#pmcDesc'), '13 「배송 아이디 · 메모」 펼침');
  await p.click('#pmcToChips [data-to=""]'); ok(await vis('#pmcTo'), '14 전체 ▾ → 기사 전체 목록');
  await p.click('#pmcMode [data-m="open"]'); await p.click('#pmcGo'); await p.waitForTimeout(2500);
  const done = await p.evaluate(() => document.querySelector('#pmcModal').classList.contains('hidden'));
  const jobs = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function(j){return j.id!=='PJT1'&&j.id!=='PJT2';}).map(function(j){return [j.kind,j.status,j.route,j.price,j.time,j.top];}))");
  ok(done && jobs.length === 1 && jobs[0][0] === '야간' && Number(jobs[0][3]) === 1300 && !jobs[0][4], '15 모집 등록됨: ' + JSON.stringify(jobs));
  ok(!errs.length, '16 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
