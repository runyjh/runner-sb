// (S734) 파일 올리기는 「자료 올리기」 한 곳에서만: 각 메뉴의 올리기 단추 · 놓는 상자가 안 보이고, 「자료 올리기」가 그 자리 처리로 그대로 넘긴다 (달을 고르는 두 가지는 넘기기 전에 달 확인)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = [], dlg = []; let accept = true; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => { dlg.push(d.message().split('\n')[0]); accept ? d.accept() : d.dismiss(); });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { window.__got = []; document.addEventListener('change', (e) => { const t = e.target; if (t && t.type === 'file' && t.id !== 'fhFile') window.__got.push(t.id + ':' + [...t.files].map((f) => f.name).join(',')); }, true); });
  const nav = async (view, go) => { await p.evaluate(([v, g]) => { const a = [...document.querySelectorAll('.nav a[data-view="' + v + '"]')].find((x) => (x.dataset.stGo || '') === g); if (a) a.click(); }, [view, go || '']); await p.waitForTimeout(1500); };
  // 보이는 올리기 단추 · 상자 찾기: 글자에 「올리기」 「파일 찾기」 「내 PC 파일」 「끌어다」가 든 보이는 단추/상자 (자료 올리기 자체 · 사진/첨부/양식 올리기는 제외)
  const upVis = () => p.evaluate(() => [...document.querySelectorAll('[id^="view-"]:not(.hidden) button, [id^="view-"]:not(.hidden) .updrop, [id^="view-"]:not(.hidden) .imp-drop')].filter((e) => e.getClientRects().length && /올리기|파일 찾기|내 PC 파일|끌어다/.test(e.textContent) && !/사진|첨부|양식|이미지/.test(e.textContent)).map((e) => (e.id || e.className) + ':' + e.textContent.trim().slice(0, 18)));
  const seen = {};
  await nav('settle', ''); await p.evaluate(() => { const s = document.querySelector('#stSteps [data-step="imp"], #stSteps [data-step]'); if (s) s.click(); }); await p.waitForTimeout(1200); seen['정산서 가져오기'] = await upVis();
  const drv = await p.evaluate(() => { const e = document.getElementById('stDrvBtn'); return !!e && e.getClientRects().length === 0; });
  await nav('settle', 'pnl'); await p.evaluate(() => { const t = [...document.querySelectorAll('#stSub .tab, #stSub [data-go]')].find((x) => /통장 내역/.test(x.textContent)); if (t) t.click(); }); await p.waitForTimeout(1500); seen['통장 내역'] = await upVis();
  await p.evaluate(() => { const a = document.querySelector('a[data-view="route"]'); if (a) a.click(); }); await p.waitForTimeout(1200);
  await p.evaluate(() => { const t = [...document.querySelectorAll('#view-route .tab, #view-route button')].find((x) => /수행률/.test(x.textContent) && x.getClientRects().length); if (t) t.click(); }); await p.waitForTimeout(1500); seen['수행률'] = await upVis();
  await nav('taxinv'); await p.evaluate(() => { const t = document.querySelector('#view-taxinv [data-txv="einv"]'); if (t) t.click(); }); await p.waitForTimeout(1500); seen['계산서 홈택스 대조'] = await upVis();
  await nav('payroll'); seen['직원급여'] = await upVis();
  const left = Object.keys(seen).filter((k) => seen[k].length).map((k) => k + '=' + seen[k].join(','));
  ok(!left.length, '1 다섯 메뉴에 올리기 단추 · 놓는 상자 없음 ' + left.join(' / '));
  ok(drv, '2 (S751) 정산서 「저장소 폴더에서」 단추도 없앰 (러너 결정)');
  const inputs = await p.evaluate(() => ['#stFile', '#rpFile', '#prFile', '#stHtFile'].filter((x) => !document.querySelector(x)).join(','));
  ok(!inputs, '3 「자료 올리기」가 넘겨줄 파일 칸은 그대로 ' + inputs);
  const old = await p.evaluate(() => document.body.innerHTML.match(/\[쿠팡 파일 올리기\]|\[통장 내역 올리기\]/g));
  ok(!old, '4 안내 글의 예전 단추 이름을 「자료 올리기」로 바꿈');

  const give = (L) => p.evaluate((L) => { const dt = new DataTransfer(); L.forEach(([n, body]) => dt.items.add(new File([body], n))); const i = document.getElementById('fhFile'); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); }, L);
  const st = () => p.evaluate(() => ({ open: !document.getElementById('fhModal').classList.contains('hidden'), badge: document.getElementById('fhNavB').textContent, got: window.__got.join(' ; '), view: [...document.querySelectorAll('[id^="view-"]')].filter((x) => x.getClientRects().length).map((x) => x.id).join(',') }));
  // 급여대장: 달 확인에서 [취소] → 안 넘기고 파일은 남음 → 다시 [올리기] + 확인 → 넘어감
  await nav('today'); accept = false;
  await p.click('#fhNav'); await p.waitForTimeout(500); await give([['12월 급여대장.pdf', '%PDF-1.4 y']]); await p.waitForTimeout(5000); let s = await st();
  ok(/payroll/.test(s.view) && !s.got && s.badge === '1' && /급여대장으로 보관할까요/.test(dlg.join('|')), '5 급여대장: 어느 달인지 묻고, [취소]하면 넘기지 않고 파일은 남음 (' + dlg.slice(-1) + ' · 배지 ' + s.badge + ')');
  accept = true; await p.click('#fhNav'); await p.waitForTimeout(500); await p.click('#fhList [data-fhgo="pay"]'); await p.waitForTimeout(4000); s = await st();
  ok(/prFile:12월 급여대장\.pdf/.test(s.got) && !s.badge, '6 다시 [올리기] → 확인 → 직원급여의 그 칸이 받음 (' + s.got + ')');
  // (S734-2) 올리기 상자가 없는 화면에 파일을 놓으면 「자료 올리기」가 받음 (브라우저가 파일을 열어 화면을 떠나지 않음) · 휴대폰 화면은 예전 그대로
  await nav('today'); await p.evaluate(() => document.getElementById('fhModal').classList.add('hidden'));
  const dr = await p.evaluate(() => { const dt = new DataTransfer(); dt.items.add(new File(['x'], '모르는파일.xls')); const t = document.querySelector('[id^="view-"]:not(.hidden)') || document.body; const o = new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }); t.dispatchEvent(o); const d = new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }); t.dispatchEvent(d); return { over: o.defaultPrevented, drop: d.defaultPrevented }; });
  await p.waitForTimeout(1500); s = await st(); const inList = await p.evaluate(() => /모르는파일\.xls/.test(document.getElementById('fhList').textContent));
  ok(dr.over && dr.drop && s.open && inList, '8 올리기 상자가 없는 화면에 놓은 파일은 「자료 올리기」 창이 받음 (' + JSON.stringify(dr) + ' · 열림 ' + s.open + ' · 목록 ' + inList + ')');
  const mob = await p.evaluate(() => { const h = document.documentElement, e = document.getElementById('stUpBtn'); const pc = getComputedStyle(e).display; h.classList.add('m'); const m = getComputedStyle(e).display; h.classList.remove('m'); return pc + '/' + m; });
  ok(/^none\//.test(mob) && !/\/none$/.test(mob), '9 숨김은 PC 화면만 (PC/휴대폰 ' + mob + ')');
  ok(errs.length === 0, '7 화면 오류 없음 ' + errs.slice(0, 3).join(' / '));
  await b.close();
})();
