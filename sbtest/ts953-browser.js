// (S953) 앱 인쇄 안내가 미리보기 뒤에 가리던 것 · 그림 형식 이름 · 스케줄 설정에서 노선만 막혔을 때 목록과 다음 저장
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36';
async function open(b, app, vw) {
  const ctx = await b.newContext({ viewport: { width: vw || 390, height: 844 }, acceptDownloads: true, userAgent: app ? UA + ' RunnerAdmin/1.3' : UA });
  if (app) await ctx.addInitScript(() => { window.__nat = []; const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); window.__nat.push(m); setTimeout(() => R.onmessage && R.onmessage({ data: JSON.stringify({ id: m.id, r: m.c === 'save' ? (window.__r || 'ok') : m.c === 'state' ? null : '' }) }), 5); } }; window.RunnerApp = R; });
  const p = await ctx.newPage(), dl = []; p.on('download', (d) => dl.push(d.suggestedFilename()));
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForSelector('#app:not(.hidden)', { timeout: 30000 });
  return { ctx, p, dl };
}
(async () => {
  const b = await chromium.launch(), A = await open(b, true);
  let r = await A.p.evaluate(async () => {
    const m = document.createElement('div'); m.id = 'docPv'; m.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#000'; document.body.appendChild(m);
    window.print(); await new Promise((q) => setTimeout(q, 400));
    const t = document.querySelector('#toast'), c = t.getBoundingClientRect(); t.style.pointerEvents = 'auto';
    const top = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2); m.remove(); t.style.pointerEvents = '';
    return [t.textContent, top === t || t.contains(top)];
  });
  ok(/인쇄할 수 없습니다/.test(r[0]) && r[1], '1 앱: 인쇄 안내가 미리보기 위에 보임');
  r = await A.p.evaluate(async () => {
    for (const [n, ty] of [['사진.jpg', 'image/png'], ['사진', 'image/jpeg'], ['사진.jpeg', 'image/jpeg'], ['표.xlsx', 'application/octet-stream']]) { const u = URL.createObjectURL(new Blob(['x'], { type: ty })), a = document.createElement('a'); a.href = u; a.download = n; a.click(); await new Promise((q) => setTimeout(q, 150)); }
    return window.__nat.filter((m) => m.c === 'save').map((m) => m.a.n + ' ' + m.a.d.split(';')[0]);
  });
  ok(r.join() === '사진.png data:image/png,사진.jpg data:image/jpeg,사진.jpeg data:image/jpeg,표.xlsx data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '2 앱: 그림은 실제 형식대로 이름 ' + r.join(' / '));
  await A.ctx.close();
  // 스케줄 설정: 메모는 저장되고 노선 예약은 연결 실패 → 안내에 저장된 것을 알리고, 메모를 원래대로 되돌려 저장하면 그것도 보내짐
  const { p } = await open(b, false, 1440), sent = []; let block = true;
  await p.route('**/*', (rt) => { const d = rt.request().postData() || ''; if (/adm_updateDriver|adm_rcSave/.test(d)) { sent.push(d); if (block && /adm_rcSave/.test(d)) return rt.abort(); } return rt.continue(); });
  await p.evaluate(() => document.querySelector('[data-view="sched"]').click());
  await p.waitForSelector('[data-drv]', { timeout: 40000 });
  const id = await p.evaluate(() => { const e = [...document.querySelectorAll('[data-drv]')].find((x) => x.offsetParent && !x.dataset.drv.includes('#')); e.click(); return e.dataset.drv; });
  await p.waitForSelector('#sdModal:not(.hidden)');
  const memo0 = await p.inputValue('#sdMemo');
  await p.fill('#sdMemo', '시험 메모'); await p.evaluate(() => { const s = document.querySelector('#sdCamp'); s.value = [...s.options].find((o) => o.value && o.value !== s.value).value; s.dispatchEvent(new Event('change')); });
  await p.fill('#sdWhen', '2027-06-01'); const toast = () => p.textContent('#toast');
  p.on('dialog', (d) => d.accept());
  await p.click('#sdSave'); await p.waitForFunction(() => !document.querySelector('#sdSave').disabled, null, { timeout: 60000 });
  const t1 = await toast(); ok(/캠프·노선 말고는 저장했습니다/.test(t1) && !(await p.evaluate(() => document.querySelector('#sdModal').classList.contains('hidden'))), '3 노선 예약만 실패: 나머지는 저장됐다고 알림 「' + t1 + '」');
  const n = sent.length; await p.fill('#sdMemo', memo0); await p.fill('#sdWhen', ''); await p.evaluate(() => { document.querySelector('#sdCancel').blur(); });
  block = false; await p.fill('#sdWhen', '2027-06-01'); await p.click('#sdSave'); await p.waitForFunction(() => document.querySelector('#sdModal').classList.contains('hidden'), null, { timeout: 60000 }).catch(() => {});
  const s2 = sent.slice(n); ok(s2.some((d) => /adm_updateDriver/.test(d) && /schMemo/.test(d)), '4 메모를 원래대로 되돌려 다시 저장하면 그것도 보냄 ' + s2.length + ' ' + (await toast()));
  await b.close();
})().catch((e) => { console.log('FAIL ' + e.stack); process.exit(1); });
