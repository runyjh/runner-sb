// S681 설정 › 품앗이 (기본 단가 · 당일 할증) + 품앗이 등록 창 할증 칸 (ts1 seed)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: "appSetPut_('pmTierWk', '0', ''); appSetPut_('pmTier2', '0', ''); _props = null; 1" }); /* (S792) 시점별 단가는 ts792-browser 에서 · 여기는 당일 할증만 */ const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const nav = (v) => p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); }, v);
  await nav('uiset'); await p.waitForTimeout(2500);
  ok(!(await p.evaluate(() => /일감 올리기/.test((document.querySelector('#cfgApp') || document.body).textContent) && !!document.querySelector('#cfgApp'))), '1 기사앱 탭에서 품앗이 상자 빠짐');
  await p.click('#cfgTabs [data-cfgt="pm"]'); await p.waitForTimeout(2500);
  let t = await p.evaluate(() => document.querySelector('#cfgPm').innerText);
  ok(/일감 올리기/.test(t) && /기본 단가/.test(t) && /PDD/.test(t) && /일 전/.test(t) && /부담/.test(t), '2 설정 › 품앗이 한곳: 스위치 · 기본 단가 · 당일 할증');
  await p.fill('#cfgPm [data-cpm="dayP"]', '1400'); await p.waitForTimeout(200); // (S792) 당일 줄 = 건당 합계 칸
  const pv = await p.textContent('#cfgPm [data-cpa="dayP"]') + ' ' + await p.textContent('#cpmPv');
  ok(/\+300/.test(pv) && /1,400/.test(pv), '3 미리보기 ' + pv);
  await p.click('#cpmSave'); await p.waitForTimeout(2500);
  const reread = async () => { await p.click('#cfgTabs [data-cfgt="app"]'); await p.waitForTimeout(800); await p.click('#cfgTabs [data-cfgt="pm"]'); await p.waitForTimeout(2000);
    return p.evaluate(() => ({ on: 'on', add: String(Number(document.querySelector('#cfgPm [data-cpm="dayP"]').value) - 1100), by: document.querySelector('#cfgPm [data-cpmby].on').dataset.cpmby })); };
  const saved = await reread();
  ok(/checked|on/.test(saved.on) && saved.add === '300' && saved.by === '맡긴 쪽', '4 저장 후 다시 열어도 그대로 ' + JSON.stringify([saved.add, saved.by]));
  await p.click('#cfgPm [data-cpmby="러너"]'); await p.click('#cpmSave'); await p.waitForTimeout(2000);
  ok((await reread()).by === '러너', '5 부담 러너로 바꿔 저장');
  await p.click('#cfgPm [data-cpmby="맡긴 쪽"]'); await p.click('#cpmSave'); await p.waitForTimeout(2000);
  // 근무표 칸 → 품앗이로 받기 → 등록 창
  await nav('sched'); await p.waitForTimeout(4000);
  const opened = await p.evaluate(async () => { const c = document.querySelector('#sGrid td.c.k-work') || document.querySelector('#sGrid td.c'); c.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); await new Promise((r) => setTimeout(r, 1200));
    const b = document.querySelector('[data-cepmtake]'); if (!b) return 'no take btn'; b.click(); await new Promise((r) => setTimeout(r, 2500)); return document.querySelector('#pmcModal').classList.contains('hidden') ? 'hidden' : 'open'; });
  ok(opened === 'open', '6 등록 창 열림 ' + opened);
  const today = await p.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const far = await p.evaluate(() => { const d = new Date(Date.now() + 9 * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  await p.fill('#pmcDate', far); await p.dispatchEvent('#pmcDate', 'change');
  let u = await p.evaluate(() => ({ vis: !document.querySelector('#pmcUrgWrap').classList.contains('hidden'), v: document.querySelector('#pmcUrg').value, by: document.querySelector('#pmcUrgBy').textContent }));
  ok(u.vis && u.v === '0' && u.by === '맡긴 쪽', '7 9일 뒤 일감 = 할증 0 ' + JSON.stringify(u));
  const tm = await p.evaluate(() => { const d = new Date(Date.now() + 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  const hr = await p.evaluate(() => new Date(Date.now() + 9 * 36e5).getUTCHours()); // 한국 시각 (S683: 브라우저가 UTC 일 때 틀리던 시험 고침)
  await p.fill('#pmcDate', tm); await p.dispatchEvent('#pmcDate', 'change');
  u = await p.evaluate(() => document.querySelector('#pmcUrg').value);
  ok(u === (hr >= 7 ? '300' : '0'), '8 내일 일감 (지금 ' + hr + '시) = ' + u);
  await p.selectOption('#pmcPoster', 'RUNNER');
  ok((await p.textContent('#pmcUrgBy')) === '러너', '9 러너가 맡기면 부담 러너');
  await p.click('#pmcPrEd'); /* (S692) 내부용: 금액 「수정」을 눌러야 단가·할증 칸이 열림 */ await p.fill('#pmcUrg', '700'); await p.fill('#pmcDate', far); await p.dispatchEvent('#pmcDate', 'change');
  ok((await p.inputValue('#pmcUrg')) === '700', '10 직접 고친 값은 날짜 바꿔도 그대로');
  ok(!errs.length, '11 오류 없음 ' + errs.slice(0, 2).join('|')); await b.close(); })();
