// (S703) 품앗이 나누기 창 (시안 3): 품앗이 일감 창 [✂ 나누기] → 배정 기사 카드 · 노선×회전 표 · 줄 전체 · ✕ · 자기/맡긴 ID · 기사별 배정 · 미배정 · N개 확정 · 끌어 옮기기
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 로 빌드한 사본을 SB_OUT 으로 _uisrv.js 실행 → node sbtest/ts703-browser.js (SHOTS=폴더 면 화면 저장)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts703-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="pumasi"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForSelector('#paRows [data-pa="PJS1"]', { timeout: 15000 });
  await p.click('#paRows [data-pa="PJS1"] td:nth-child(3)');
  await p.waitForSelector('#paBody [data-pasplit]', { timeout: 10000 });
  ok(true, '1 품앗이 일감 창에 [✂ 나누기]');
  await p.click('#paBody [data-pasplit]');
  await p.waitForSelector('#psModal:not(.hidden) .ps-g', { timeout: 10000 }); await p.waitForTimeout(300);
  const st = await p.evaluate(() => ({ z: [...document.querySelectorAll('.modal:not(.hidden)')].map((m) => getComputedStyle(m).zIndex + ':' + m.id).join(','), hd: [...document.querySelectorAll('#psBody .ps-g .hd')].map((x) => x.textContent).join('|'), rows: [...document.querySelectorAll('#psBody .ps-rh b')].map((x) => x.textContent).join('|'), no: document.querySelectorAll('#psBody .ps-c.no').length, cards: [...document.querySelectorAll('#psBody .ps-dc:not(.add)')].map((x) => x.innerText.replace(/\s+/g, ' ')).join(' / '), prog: document.querySelector('#psProg').innerText, go: document.querySelector('#psGo').textContent, dis: document.querySelector('#psGo').disabled, head: document.querySelector('#psBody .ps-head').innerText.replace(/\s+/g, ' ') }));
  ok(st.hd === '노선|D1|D2|F3' && st.rows === '527A|527B' && st.no === 6, '2 표: 줄 = 노선 글자 · 칸 = 회전 · 미배정 6칸 (' + st.hd + ' / ' + st.rows + ')');
  ok(/지원함/.test(st.cards) && /휴무/.test(st.cards) && !st.cards.includes(S.names[0]), '3 배정 기사 카드: 지원함 · 휴무 (맡긴 기사 빠짐) ' + st.cards);
  ok(/0\/6/.test(st.prog) && st.go === '바뀐 것 없음' && st.dis, '4 진행 0/6 · 버튼 잠김');
  ok(/527AB/.test(st.head) && /야간/.test(st.head) && /1,100원/.test(st.head), '5 머리: ' + st.head);
  ok(/45:psModal/.test(st.z), '5b 일감 창 위에 뜸 ' + st.z);
  // 첫 카드(지원 기사) → 527A 줄 전체
  const first = await p.$eval('#psBody .ps-dc.on', (e) => e.dataset.psd);
  await p.click('#psBody [data-psrow="527A"]'); await p.waitForTimeout(100);
  // 두 번째 지원 기사 → 527B D1 · D2
  const second = await p.$$eval('#psBody .ps-dc:not(.add)', (a, f) => (a.find((x) => x.dataset.psd !== f && /지원함/.test(x.innerText)) || a.find((x) => x.dataset.psd !== f)).dataset.psd, first);
  await p.click('#psBody [data-psd="' + second + '"]');
  await p.click('#psBody [data-psc="527B|D1"]'); await p.click('#psBody [data-psc="527B|D2"]'); await p.waitForTimeout(100);
  await p.click('#psBody [data-psid="527B|D1"]'); await p.waitForTimeout(100);
  const s2 = await p.evaluate(() => ({ prog: document.querySelector('#psProg').innerText, go: document.querySelector('#psGo').textContent, left: document.querySelector('#psLeft').textContent, sum: [...document.querySelectorAll('#psBody .ps-sr')].map((x) => x.innerText.replace(/\s+/g, ' ')).join(' / '), give: document.querySelectorAll('#psBody .ps-id.give').length, no: [...document.querySelectorAll('#psBody .ps-c.no')].map((x) => x.dataset.psc).join() }));
  ok(/5\/6/.test(s2.prog) && s2.go === '5개 확정' && s2.left === '미배정 1개' && s2.no === '527B|F3', '6 5칸 배정 · 「5개 확정」 · 미배정 527B F3');
  ok(s2.give === 2 && /3개 527A D1 · D2 · F3 자기 ID/.test(s2.sum) && /2개 527B D1 · D2 맡긴 ID/.test(s2.sum) && /미배정 1개 527B F3/.test(s2.sum), '7 맡긴 ID 는 그 기사 칸 모두 · 기사별 배정: ' + s2.sum);
  if (shots) await p.screenshot({ path: shots + '/S703_나누기창.png' });
  // ✕ 로 빼고 다시 넣기
  await p.click('#psBody [data-psrm="527A|F3"]'); const n1 = await p.$$eval('#psBody .ps-c.no', (a) => a.length);
  await p.click('#psBody [data-psd="' + first + '"]'); await p.click('#psBody [data-psc="527A|F3"]'); const n2 = await p.$$eval('#psBody .ps-c.no', (a) => a.length);
  ok(n1 === 2 && n2 === 1, '8 ✕ 로 빼면 미배정 2 · 다시 누르면 1');
  // 끌어 옮기기 (제목 줄)
  const box0 = await p.$eval('#psModal .m-box', (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y]; });
  const h = await p.$eval('#psH', (e) => { const r = e.getBoundingClientRect(); return [r.x + 80, r.y + r.height / 2]; });
  await p.mouse.move(h[0], h[1]); await p.mouse.down(); await p.mouse.move(h[0] + 60, h[1] + 30, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(100);
  const box1 = await p.$eval('#psModal .m-box', (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y]; });
  ok(Math.round(box1[0] - box0[0]) === 60 && Math.round(box1[1] - box0[1]) === 30, '9 제목 줄을 끌면 창이 옮겨짐 (리뉴얼 공통 팝업) ' + JSON.stringify([box0, box1]));
  // 맡긴 ID 를 쓰면 미배정이 있을 때 확정 막힘 → 남은 칸을 세 번째 기사에게
  const w1 = await p.evaluate(() => ({ dis: document.querySelector('#psGo').disabled, w: document.querySelector('#psBody [role=alert]').textContent }));
  ok(w1.dis && /모든 칸/.test(w1.w), '9b 맡긴 ID + 미배정 → 확정 잠김 · 「' + w1.w.slice(0, 30) + '」');
  const third = await p.$$eval('#psBody .ps-dc:not(.add)', (a, f) => a.find((x) => !/[1-9]$/.test(x.querySelector('em').textContent) && x.dataset.psd).dataset.psd);
  await p.click('#psBody [data-psd="' + third + '"]'); await p.click('#psBody [data-psc="527B|F3"]'); await p.waitForTimeout(100);
  const w2 = await p.evaluate(() => ({ dis: document.querySelector('#psGo').disabled, go: document.querySelector('#psGo').textContent }));
  ok(!w2.dis && w2.go === '6개 확정', '9c 다 채우면 「6개 확정」');
  // 확정
  await p.click('#psGo'); await p.waitForSelector('#psModal.hidden', { state: 'attached', timeout: 15000 }); await p.waitForTimeout(1500);
  const jobs = await evq("JSON.stringify(readAll_(SH.PJOB).filter(function (j) { return j.id === 'PJS1' || j.parentId === 'PJS1'; }).map(function (j) { return [j.id === 'PJS1' ? 'P' : 'K', j.status, j.route, j.rot, j.accepted, j.useId, j.split]; }))");
  const K = jobs.filter((x) => x[0] === 'K' && x[1] === '배차 확정');
  ok(jobs.find((x) => x[0] === 'P')[1] === '모집 마감' && K.length === 3 && K.some((x) => x[3] === '527B (D1,D2)' && x[5] === '주는 기사 아이디'), '10 확정: 원래 일감 마감 · 조각 3 ' + JSON.stringify(jobs));
  await p.waitForSelector('#paBody .pa-split', { timeout: 10000 });
  const sp = await p.$eval('#paBody .pa-split', (e) => e.innerText.replace(/\s+/g, ' '));
  ok(/여러 기사에게 나눔/.test(sp) && /527B \(D1,D2\) 맡긴 ID/.test(sp) && /527B \(F3\)/.test(sp) && /나누기 고치기/.test(sp), '11 일감 창에 나눈 조각 · [나누기 고치기]: ' + sp);
  // 다시 열면 그대로 · 버튼 바뀐 것 없음
  await p.click('#paBody [data-pasplit]'); await p.waitForSelector('#psModal:not(.hidden) .ps-g', { timeout: 10000 }); await p.waitForTimeout(300);
  const s3 = await p.evaluate(() => ({ prog: document.querySelector('#psProg').innerText, go: document.querySelector('#psGo').textContent, got: [...document.querySelectorAll('#psBody .ps-dc .gt')].length }));
  ok(/6\/6/.test(s3.prog) && s3.go === '바뀐 것 없음' && s3.got === 3, '12 다시 열면 6/6 그대로 · 받은 기사 「받음」 ' + JSON.stringify(s3));
  // Esc 는 나누기 창만 닫음
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  const esc1 = await p.evaluate(() => [document.querySelector('#psModal').classList.contains('hidden'), document.querySelector('#paModal').classList.contains('hidden')]);
  ok(esc1[0] && !esc1[1], '12b Esc → 나누기 창만 닫힘 ' + JSON.stringify(esc1));
  await p.click('#paBody [data-pasplit]'); await p.waitForSelector('#psModal:not(.hidden) .ps-g', { timeout: 10000 });
  await p.click('#psCancel'); await p.$eval('#paClose', (e) => e.click());
  // 목록 표시
  await p.waitForTimeout(1500);
  const tags = await p.$$eval('#paRows .ps-tag', (a) => a.map((x) => x.textContent).join(' '));
  ok(/다 나눔/.test(tags) && /조각/.test(tags), '13 품앗이 목록: ' + tags);
  // 좁은 화면 (휴대폰)
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click('#paRows [data-pa="PJS1"] td:nth-child(3)'); await p.waitForSelector('#paBody [data-pasplit]', { timeout: 10000 }); await p.click('#paBody [data-pasplit]'); await p.waitForSelector('#psModal:not(.hidden) .ps-g', { timeout: 10000 }); await p.waitForTimeout(300);
  const ov = await p.$eval('#psModal .m-box', (e) => e.scrollWidth - e.clientWidth);
  ok(ov <= 1, '14 휴대폰 너비 390: 가로로 넘치지 않음 (' + ov + ')');
  if (shots) await p.screenshot({ path: shots + '/S703_나누기창_휴대폰.png' });
  ok(!errs.length, '15 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
