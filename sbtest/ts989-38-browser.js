// (S989-38) 근무표: 저장되는 사이 지우기 · Ctrl+Z · 다시 고치기 → 서버에도 마지막에 보인 값이 남는지
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움 · 사용: node sbtest/ts989-38-browser.js
const { chromium } = require('playwright'), PORT = process.env.PORT || 8765; let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; };
process.on('unhandledRejection', (e) => { console.log('FAIL', String(e).slice(0, 300)); process.exit(1); });
(async () => {
  const b = await chromium.launch(), q = await b.newPage({ viewport: { width: 1500, height: 900 }, timezoneId: 'Asia/Seoul', permissions: ['clipboard-read', 'clipboard-write'] }); q.on('dialog', (d) => d.accept());
  await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/admin/'); await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(4000);
  const open = async () => { await q.evaluate(() => document.querySelector('[data-view="sched"]').click()); await q.waitForSelector('#sGrid td.c'); await q.waitForTimeout(1500); };
  await open(); let slow = 0, sent = 0; await q.route(/functions\/v1\/api/, async (r) => { if (/adm_schSave/.test(r.request().postData() || '')) { sent++; if (slow) await new Promise((x) => setTimeout(x, slow)); } r.continue().catch(() => {}); });
  const cells = await q.evaluate(() => { const w = document.querySelector('#sWrap').getBoundingClientRect(); return [...document.querySelectorAll('#sGrid td.c')].filter((t) => { const c = t.getBoundingClientRect(); return !t.innerText.trim() && !/pmk|uc|inst|iss/.test(t.className) && c.left > w.left + 380 && c.right < w.right - 20 && c.top > w.top + 90 && c.bottom < innerHeight - 40; }).slice(0, 4).map((t) => [t.dataset.r, t.dataset.c]); });
  const sel = (c) => '#sGrid td.c[data-r="' + c[0] + '"][data-c="' + c[1] + '"]', txt = (c) => q.$eval(sel(c), (t) => t.innerText.replace(/연속 \d+일|주7일/g, '').trim());
  const src = await q.evaluate(() => { const w = document.querySelector('#sWrap').getBoundingClientRect(), L = [...document.querySelectorAll('#sGrid td.c')].filter((t) => { const c = t.getBoundingClientRect(); return !/pmk|inst|iss/.test(t.className) && c.left > w.left + 380 && c.right < w.right - 20 && c.top > w.top + 90 && c.bottom < innerHeight - 40; }); return ['출근', '휴무'].map((v) => { const t = L.find((x) => x.innerText.replace(/연속 \d+일|주7일/g, '').trim() === v); return t && [t.dataset.r, t.dataset.c]; }); });
  const put = async (c, i) => { await q.click(sel(src[i])); await q.keyboard.press('Control+C'); await q.waitForTimeout(150); await q.click(sel(c)); await q.keyboard.press('Control+V'); }; // 칸 복사 · 붙여넣기 (글자를 치면 큰 창이 열림)
  ok('빈 칸 세 개 찾음', cells.length >= 3 && src[0] && src[1], [cells, src]); slow = 1500; const want = {};
  await put(cells[0], 0); await q.waitForTimeout(1100); await q.click(sel(cells[0])); await q.keyboard.press('Delete'); await q.waitForTimeout(4500); want[0] = await txt(cells[0]);
  await put(cells[1], 1); await q.waitForTimeout(1100); await q.keyboard.press('Control+Z'); await q.waitForTimeout(4500); want[1] = await txt(cells[1]);
  await put(cells[2], 0); await q.waitForTimeout(1100); await put(cells[2], 1); await q.waitForTimeout(4500); want[2] = await txt(cells[2]);
  ok('화면: 빈칸 · 빈칸 · 휴무', want[0] === '' && want[1] === '' && /^휴무/.test(want[2]), want); slow = 0;
  await q.reload(); await q.waitForTimeout(3000); await open(); const got = [await txt(cells[0]), await txt(cells[1]), await txt(cells[2])];
  ok('새로 열어도 같음', got[0] === '' && got[1] === '' && /^휴무/.test(got[2]), got); ok('저장 요청', sent >= 5, sent);
  console.log(bad ? 'FAIL ' + bad : '모두 통과'); await b.close(); process.exit(bad ? 1 : 0);
})();
