// S679 Codex·Gemini 검토 반영: 노선 정보 다시 그려도 칩 동작 · 캠프 바꾸면 거르기 초기화 · 한 번만 불러오기 · 예정 칸 대상 — SEED=./seed-big.js 로 _uisrv.js 를 띄우고 실행
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone 13'])).newPage();
  const errs = [], calls = []; p.on('request', (q) => { try { const b = q.postData() || ''; if (/adm_routeNotes/.test(b)) calls.push(1); } catch (e) {} });
  const _e = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p.waitForTimeout(1500); // (S772 뒤) 첫 화면은 오늘 → 스케줄 탭
  const pick = (name) => p.evaluate((nm) => { const s = document.querySelector('#smbCamp'); s.value = [...s.options].find((o) => o.textContent === nm).value; s.dispatchEvent(new Event('change', { bubbles: true })); }, name);
  await pick('군포1'); await p.waitForTimeout(1500);
  const c0 = calls.length;
  await p.evaluate(() => { document.querySelector('#smbRi').open = true; }); await p.waitForTimeout(2500);
  ok(calls.length - c0 === 1, '1 펼치면 노선 정보 한 번만 불러옴 (' + (calls.length - c0) + ')');
  await p.evaluate(() => [...document.querySelectorAll('.smb-c[data-smbd]')].filter((x) => !x.classList.contains('sel'))[3].click()); await p.waitForTimeout(1200);
  const c1 = calls.length;
  await p.evaluate(() => [...document.querySelectorAll('#smbRi [data-smbrif]')].find((b) => b.textContent === '200A').click()); await p.waitForTimeout(500);
  const n2 = await p.$$eval('#smbRi .smb-note', (L) => L.length);
  ok(n2 === 2, '2 날짜 바꾼 뒤(1분 안 · 저장본)에도 노선 칩 동작 (200A ' + n2 + ')');
  ok(calls.length === c1, '3 1분 안에는 다시 안 불러옴');
  await pick('인천7'); await p.waitForTimeout(2500); await pick('군포1'); await p.waitForTimeout(1500);
  const st = await p.evaluate(() => ({ n: document.querySelectorAll('#smbRi .smb-note').length, on: (document.querySelector('#smbRi [data-smbrif].on') || {}).textContent }));
  ok(st.n === 4 && /^전체/.test(st.on || ''), '4 캠프 바꿨다 오면 거르기는 전체 ' + JSON.stringify(st));
  ok(!errs.length, '5 오류 없음 ' + errs.slice(0, 2).join('|')); await b.close(); })();
