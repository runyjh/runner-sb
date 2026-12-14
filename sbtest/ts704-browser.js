// (S704) 스케줄 품앗이 알림음: 🔔 버튼(기본 켬 · 이 PC에 기억) · 새 모집 = 「띵동」(두 음) · 지원만 = 「띵」(한 음) · 3초 안에 한 번
//  다른 탭을 보고 있어도(화면 숨김) 1분마다 품앗이 바뀜만 확인 → 소리 + 탭 제목 「(N) 🤝 품앗이」 · 돌아오면 제목 되돌림
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움 · ts690-setup.txt 를 /__eval 로 한 번 (아래에서 함)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const addJob = (S, id, di, route, app) => evq(`var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; }); var now = nowText_(); var pdd = '${S.pdd}';
  ${id ? `appendObj_(SH.PJOB, { id: '${id}', status: PST.OPEN, posterId: D[${di}].id, poster: D[${di}].name, kind: '야간', date: pdd, time: '20:30', camp: '군포1캠프', route: '${route}', price: 1100, pay: '정산 차감', createdAt: now, updatedAt: now });` : ''}
  ${app ? `appendObj_(SH.PAPP, { id: '${app}', jobId: 'PJT2', driverId: D[6].id, name: D[6].name, date: pdd, status: PAST.APPLY, createdAt: now, updatedAt: now });` : ''}
  try { _pmData = null; } catch (e) {} pmTouch_(); JSON.stringify(1);`);
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts690-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  // 소리 대신 기록: 울린 음 높이
  await p.addInitScript(() => {
    window.__tones = []; window.__hid = false;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__hid });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (window.__hid ? 'hidden' : 'visible') });
    class FA { constructor() { this.state = 'suspended'; this.currentTime = 0; this.destination = {}; } resume() { this.state = 'running'; return Promise.resolve(); }
      createOscillator() { const o = { type: '', frequency: { value: 0 }, connect() {}, start() { window.__tones.push(o.frequency.value); }, stop() {} }; return o; }
      createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; } }
    window.AudioContext = FA;
  });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const nav = (v) => p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); }, v);
  await nav('sched'); await p.waitForTimeout(5000);
  const bt = await p.evaluate(() => { const x = document.querySelector('#sPmSnd'); return x && { t: x.textContent, pr: x.getAttribute('aria-pressed'), vis: !!x.offsetWidth }; });
  ok(bt && bt.pr === 'true' && /🔔/.test(bt.t) && bt.vis, '1 스케줄 위 🔔 알림음 버튼 (기본 켬) ' + JSON.stringify(bt));
  await p.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); // 한 번 누름 → 소리 잠금 풀림
  await addJob(S, 'PJT8', 4, '529A', '');
  await p.waitForFunction(() => window.__tones.length >= 2, null, { timeout: 70000 }).catch(() => {});
  let t = await p.evaluate(() => window.__tones.splice(0));
  ok(t.length === 2 && t[0] > t[1], '2 새 모집 → 「띵동」 두 음 (높→낮) ' + JSON.stringify(t));
  await p.waitForTimeout(3200);
  await addJob(S, '', 0, '', 'PAT8');
  await p.waitForFunction(() => window.__tones.length >= 1, null, { timeout: 70000 }).catch(() => {});
  await p.waitForTimeout(500); t = await p.evaluate(() => window.__tones.splice(0));
  ok(t.length === 1, '3 지원만 → 「띵」 한 음 ' + JSON.stringify(t));
  // 끄기 → 저장 · 다음 변경에 소리 없음
  await p.click('#sPmSnd');
  const off = await p.evaluate(() => ({ ls: localStorage.getItem('runner.sch.pmsnd'), t: document.querySelector('#sPmSnd').textContent, pr: document.querySelector('#sPmSnd').getAttribute('aria-pressed') }));
  ok(off.ls === '0' && /🔕/.test(off.t) && off.pr === 'false', '4 누르면 🔕 꺼짐 · 이 PC에 기억 ' + JSON.stringify(off));
  await p.waitForTimeout(3200); await addJob(S, 'PJT7', 5, '530B', '');
  await p.waitForFunction(() => document.querySelectorAll('#pmLive .pml').length && [...document.querySelectorAll('#pmLive .pml')].some((x) => /530B/.test(x.textContent)), null, { timeout: 70000 }).catch(() => {});
  t = await p.evaluate(() => window.__tones.splice(0));
  ok(t.length === 0, '5 꺼 두면 카드만 · 소리 없음 ' + JSON.stringify(t));
  await p.click('#sPmSnd'); await p.waitForTimeout(300); t = await p.evaluate(() => window.__tones.splice(0));
  ok(t.length === 2, '6 다시 켜면 시험음 「띵동」 한 번 ' + JSON.stringify(t));
  // 다른 탭(숨김): 실시간 연결은 멈추지만 1분 확인으로 울림 + 탭 제목
  const title0 = await p.title();
  await p.evaluate(() => { window.__hid = true; document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(6000);
  await addJob(S, 'PJT6', 7, '531A', '');
  await p.waitForFunction(() => window.__tones.length >= 2, null, { timeout: 140000 }).catch(() => {});
  t = await p.evaluate(() => window.__tones.splice(0));
  const ti = await p.title();
  ok(t.length === 2 && /^\(1\) 🤝 품앗이 · /.test(ti), '7 다른 탭에 있어도 1분 안에 「띵동」 + 탭 제목 (' + ti + ') ' + JSON.stringify(t));
  await p.evaluate(() => { window.__hid = false; document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(1500);
  ok((await p.title()) === title0, '8 돌아오면 탭 제목 되돌림');
  await p.waitForTimeout(15000);
  ok(await p.evaluate(() => [...document.querySelectorAll('#pmLive .pml')].some((x) => /531A/.test(x.textContent))), '8b 다른 탭에 있는 동안 온 카드는 돌아온 뒤에도 남아 있음 (돌아온 뒤부터 20초)');
  ok(!errs.length, '9 관리자 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
})();
