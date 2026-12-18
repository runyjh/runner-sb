// (S807) 메뉴마다 마지막에 고른 탭을 이 PC에 기억: 창을 닫고 다시 들어와도 그 탭 (품앗이 「모집 중」 · 공지 · 이슈 빠른 기간 · 노선 탭 · 계산서 연간)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  const open = async () => {
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
    await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
    const need = await p.waitForSelector('#sbEm, #lgId', { state: 'visible', timeout: 30000 }).then(() => p.evaluate(() => !!document.querySelector('#sbEm') && !!document.querySelector('#sbEm').getClientRects().length));
    if (need) { await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri'); }
    await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
    await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
    return p;
  };
  const go = async (p, v) => { await p.evaluate((v) => { if (v === 'einv') { document.querySelector('.nav a[data-view="taxinv"]').click(); document.querySelector('#view-taxinv [data-txv="einv"]').click(); } else document.querySelector('.nav a[data-view="' + v + '"]').click(); }, v); await p.waitForTimeout(2200); };
  const onOf = (p, id) => p.evaluate((id) => { const r = document.getElementById(id); const o = r && r.querySelector('.on'); return o ? o.textContent.trim() : '(없음)'; }, id);
  const saved = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('runner.tabKeep') || '{}'));

  // ── 첫 창: 사람이 탭을 고름
  let p = await open();
  await go(p, 'pumasi'); const pa0 = await onOf(p, 'paTabs');
  await p.click('#paTabs [data-pst="모집 중"]'); await p.waitForTimeout(500);
  const pa1 = await onOf(p, 'paTabs');
  await go(p, 'notice'); const nt = await p.evaluate(() => [...document.querySelectorAll('#ntTabs [data-nf]')].map((x) => x.dataset.nf));
  const ntPick = nt.find((k) => k !== '전체') || nt[0]; if (ntPick) await p.click('#ntTabs [data-nf="' + ntPick + '"]'); await p.waitForTimeout(400);
  await go(p, 'issue'); await p.click('#isQuick [data-q="prev"]'); await p.waitForTimeout(1500);
  await go(p, 'route'); await p.click('#rtvTabs [data-rtvk="perf"]'); await p.waitForTimeout(1500);
  await go(p, 'einv'); await p.click('#evMode [data-evm="year"]'); await p.waitForTimeout(2500);
  const ey = await p.evaluate(() => [...document.querySelectorAll('#eyTabs [data-eyt]')].map((x) => x.dataset.eyt));
  const eyPick = ey.find((k) => k !== '전체') || ''; if (eyPick) { await p.click('#eyTabs [data-eyt="' + eyPick + '"]'); await p.waitForTimeout(500); }
  const sv = await saved(p);
  ok(/^전체/.test(pa0) && /^모집 중/.test(pa1), '1 처음엔 품앗이 「전체」 → 「모집 중」 누름 (' + pa0 + ' → ' + pa1 + ')');
  ok(sv.paTabs && sv.paTabs[1] === '모집 중' && sv.isQuick && sv.isQuick[1] === 'prev' && sv.rtvTabs && sv.rtvTabs[1] === 'perf' && sv.evMode && sv.evMode[1] === 'year' && (!ntPick || (sv.ntTabs && sv.ntTabs[1] === ntPick)), '2 누른 탭이 이 PC에 기억됨 ' + JSON.stringify(sv));
  await p.close();

  // ── 창을 닫고 새로 열기 (sessionStorage 새로) → 메뉴에 들어가면 기억한 탭
  p = await open();
  const view0 = await p.evaluate(() => sessionStorage.getItem('runner.admView'));
  await go(p, 'pumasi'); const pa2 = await onOf(p, 'paTabs');
  const paRows = await p.evaluate(() => [...document.querySelectorAll('#paRows tr, #paBody tr, #view-pumasi tbody tr')].filter((x) => x.getClientRects().length && x.querySelector('.badge')).map((x) => [...x.querySelectorAll('.badge')].map((y) => y.textContent.trim()).join(',')));
  ok(view0 === 'einv', '3a PC는 다시 열면 마지막 메뉴(계산서 발행 체크)부터 (' + view0 + ')');
  ok(/^모집 중/.test(pa2), '3 다시 들어온 품앗이 = 「모집 중」 (' + pa2 + ')');
  ok(paRows.every((t) => /모집 중/.test(t)), '4 「모집 중」 일감만 보임 (' + paRows.length + '줄)');
  await go(p, 'notice'); const nt2 = await onOf(p, 'ntTabs');
  ok(!ntPick || nt2.indexOf(ntPick === '게시' ? '게시 중' : ntPick) === 0, '5 공지 탭도 그대로 (' + ntPick + ' → ' + nt2 + ')');
  await go(p, 'issue'); const iq = await onOf(p, 'isQuick'); const isFrom = await p.evaluate(() => document.getElementById('isFrom').value);
  const t = new Date(), pm = new Date(t.getFullYear(), t.getMonth() - 1, 1); const want = pm.getFullYear() + '-' + String(pm.getMonth() + 1).padStart(2, '0') + '-01';
  ok(iq === '지난달' && isFrom === want, '6 이슈 = 「지난달」 (' + iq + ' · ' + isFrom + ')');
  await go(p, 'route'); const rt = await onOf(p, 'rtvTabs'); const rtv = await p.evaluate(() => !document.getElementById('rtvPerf') || !!document.getElementById('rtvPerf').getClientRects().length);
  ok(/수행률/.test(rt) && rtv, '7 노선 = 「수행률」 탭 (' + rt + ')');
  await go(p, 'einv'); const ev = await onOf(p, 'evMode');
  await p.waitForTimeout(1500); const ey2 = await onOf(p, 'eyTabs');
  ok(ev === '연간' && (!eyPick || ey2.indexOf(eyPick) === 0), '8 계산서 = 「연간」 + 그 아래 탭도 (' + ev + ' · ' + eyPick + ' → ' + ey2 + ')');
  // 한 번 되살린 뒤에는 사람이 고르는 대로 (다시 강제로 바꾸지 않음)
  await go(p, 'pumasi'); await p.click('#paTabs [data-pst="전체"]'); await p.waitForTimeout(400); await go(p, 'dash'); await go(p, 'pumasi');
  const pa3 = await onOf(p, 'paTabs'); const sv2 = await saved(p);
  ok(/^전체/.test(pa3) && sv2.paTabs[1] === '전체', '9 같은 창에서 「전체」로 바꾸면 그대로 · 기억도 「전체」 (' + pa3 + ')');
  await p.close();

  p = await open();
  // 기억한 값이 이상해도 화면은 기본 탭
  await p.evaluate(() => localStorage.setItem('runner.tabKeep', JSON.stringify({ paTabs: ['pst', '없는 탭'], bmTabs: 'x', ntTabs: ['bad"]x', '1'], isQuick: ['q', 'prev'] })));
  await p.close(); p = await open(); await go(p, 'pumasi'); await p.waitForTimeout(1500);
  const pa4 = await onOf(p, 'paTabs');
  ok(/^전체/.test(pa4), '9b 기억한 탭이 없어졌으면 기본 「전체」 (' + pa4 + ')');
  await go(p, 'notice'); await go(p, 'issue'); const iq3 = await onOf(p, 'isQuick');
  ok(iq3 === '지난달', '9c 망가진 기억이 섞여 있어도 나머지 탭은 되살림 (' + iq3 + ')');
  // 두 축 탭 줄(자료 제출 상태 · 종류)과 위 → 아래 탭(배번호 종류 → 단계): 되풀이 누르기 없음
  await go(p, 'docs'); const dq = await p.evaluate(() => [...document.querySelectorAll('#dqTabs [data-dqty]')].map((x) => x.dataset.dqty));
  await go(p, 'bib'); await p.click('#bKind [data-kind="재허가"]'); await p.waitForTimeout(400);
  const bt = await p.evaluate(() => [...document.querySelectorAll('#btabs [data-f]')].map((x) => x.dataset.f)); const btPick = bt.find((k) => k !== '전체') || '';
  if (btPick) { await p.click('#btabs [data-f="' + btPick + '"]'); await p.waitForTimeout(300); }
  await p.evaluate((t) => { const o = JSON.parse(localStorage.getItem('runner.tabKeep') || '{}'); o['dqTabs:dqst'] = ['dqst', 'all']; if (t) o['dqTabs:dqty'] = ['dqty', t]; localStorage.setItem('runner.tabKeep', JSON.stringify(o)); localStorage.setItem('runner.admViewPc', 'dash'); }, dq[0] || '');
  await p.close(); p = await open();
  await p.evaluate(() => { window.__tkClicks = 0; document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#dqTabs,#btabs,#bKind')) window.__tkClicks++; }, true); });
  await go(p, 'docs'); await p.waitForTimeout(3000); await go(p, 'bib'); await p.waitForTimeout(1500);
  const cl = await p.evaluate(() => window.__tkClicks), bk = await onOf(p, 'bKind'), bt2 = await onOf(p, 'btabs'), dq2 = await p.evaluate(() => [...document.querySelectorAll('#dqTabs .on')].map((x) => x.textContent.trim()).join('|'));
  ok(cl >= 1 && cl <= 4, '9d 두 축 · 위아래 탭 되살리기는 몇 번만 누름 (' + cl + '번 · 자료 제출 ' + dq2 + ')');
  ok(/재허가/.test(bk) && (!btPick || bt2.indexOf(btPick) === 0), '9e 배번호 「재허가」 + 그 아래 단계 탭도 (' + bk + ' · ' + btPick + ' → ' + bt2 + ')');
  // 기사명단: 고른 탭 기억 · 단 승인 기다리는 기사가 있으면 「승인대기」가 먼저
  await go(p, 'drivers'); await p.waitForTimeout(1500);
  const df = await p.evaluate(() => [...document.querySelectorAll('#tabs [data-f]')].map((x) => [x.dataset.f, x.textContent.trim()]));
  const pend = (df.find((x) => x[0] === '승인대기') || ['', ''])[1].replace(/\D/g, '') > 0, dPick = (df.find((x) => !/전체|승인대기/.test(x[0])) || [''])[0];
  if (dPick) { await p.click('#tabs [data-f="' + dPick + '"]'); await p.waitForTimeout(400); }
  await p.evaluate(() => localStorage.setItem('runner.admViewPc', 'dash')); await p.close(); p = await open(); await go(p, 'drivers'); await p.waitForTimeout(2000);
  const d2 = await onOf(p, 'tabs');
  ok(!dPick || (pend ? /^승인대기/.test(d2) : d2.indexOf(dPick) === 0), '9f 기사명단 탭 (' + dPick + ' · 승인대기 ' + (pend ? '있음' : '없음') + ' → ' + d2 + ')');
  await p.evaluate(() => localStorage.setItem('runner.tabKeep', '{깨짐')); await go(p, 'board'); await go(p, 'pumasi');
  ok(errs.length === 0, '10 화면 오류 없음 ' + errs.slice(0, 3).join(' / '));
  await b.close();
})();
