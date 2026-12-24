// (S949) 관리자 앱(안드로이드): 화면이 만든 파일(엑셀 · PDF · 그림)을 누르면 앱의 「다운로드에 저장」으로 넘어감 · 브라우저에서는 예전 그대로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄움
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36';
async function open(b, app) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true, userAgent: app ? UA + ' RunnerAdmin/1.3' : UA });
  if (app) await ctx.addInitScript(() => { window.__nat = []; const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); window.__nat.push(m); setTimeout(() => R.onmessage && R.onmessage({ data: JSON.stringify({ id: m.id, r: m.c === 'save' ? (window.__r || 'ok') : m.c === 'state' ? null : '' }) }), 5); } }; window.RunnerApp = R; });
  const p = await ctx.newPage(), dl = []; p.on('download', (d) => dl.push(d.suggestedFilename()));
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForSelector('#app:not(.hidden)', { timeout: 30000 });
  return { ctx, p, dl };
}
const make = (p, name, type, how) => p.evaluate(async ({ name, type, how }) => {
  const u = URL.createObjectURL(new Blob(['hello'], { type })), a = document.createElement('a'); a.href = u; if (how !== 'open') a.download = name;
  if (how === 'open') window.open(u, '_blank'); else if (how === 'tap') { a.textContent = 'x'; document.body.appendChild(a); a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); a.remove(); } else a.click();
  URL.revokeObjectURL(u); await new Promise((r) => setTimeout(r, 250));
  return { s: (window.__nat || []).filter((m) => m.c === 'save').map((m) => [m.a.n, m.a.d]), t: [...document.querySelectorAll('#toast,.toast')].map((e) => e.textContent).join('/') };
}, { name, type, how });
(async () => {
  const b = await chromium.launch(), A = await open(b, true), last = (r) => r.s[r.s.length - 1] || [];
  let r = await make(A.p, '업로드.xlsx', 'application/octet-stream');
  ok(last(r)[0] === '업로드.xlsx' && last(r)[1] === 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,aGVsbG8=', '1 앱: 엑셀은 앱 저장으로 (바로 주소를 지워도 내용 그대로)');
  r = await make(A.p, '표.csv', 'text/csv;charset=utf-8', 'tap'); ok(last(r)[0] === '표.csv' && /^data:text\/csv;base64,/.test(last(r)[1]), '2 앱: 화면에 있는 받기 줄을 눌러도 저장');
  r = await make(A.p, '', 'application/pdf', 'open'); ok(r.s.length === 3 && /^data:application\/pdf;base64,/.test(last(r)[1]), '3 앱: 새 창으로 열던 PDF 도 저장');
  r = await make(A.p, '모음.zip', 'application/zip'); ok(r.s.length === 3 && /앱에서 받을 수 없습니다/.test(r.t), '4 앱: 앱이 못 받는 종류(zip)는 안내 ' + r.t);
  await A.p.evaluate(() => { window.__r = 'big'; }); r = await make(A.p, 'a.png', 'image/png'); ok(/저장하지 못했습니다/.test(r.t), '5 앱: 저장 실패를 알림');
  await A.ctx.close();
  const W = await open(b, false); await make(W.p, '업로드.xlsx', 'application/octet-stream'); await W.p.waitForTimeout(800); ok(W.dl.length === 1, '6 브라우저: 예전처럼 내려받음 ' + W.dl.join());
  await b.close();
})().catch((e) => { console.log('FAIL ' + e.stack); process.exit(1); });
