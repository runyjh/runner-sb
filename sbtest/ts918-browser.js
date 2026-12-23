// (S918) PC 알림음: 설정 › 올인원 설정 › 화면 에서 켜기·끄기 + 고르기(띵동 + 앱 소리 27가지) · 🔔 알림 목록에 새 것이 오면 그 소리 · 관리자 앱에는 이 칸 없음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움 · 화면 사진: SHOT=<파일.png>
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text());
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 RunnerAdmin/1.3';
async function open(b, app) {
  const ctx = await b.newContext(app ? { viewport: { width: 390, height: 844 }, userAgent: UA } : { viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript((app) => {
    window.__snd = []; window.__tones = [];
    class FA { constructor() { this.state = 'suspended'; this.currentTime = 0; this.destination = {}; } resume() { this.state = 'running'; return Promise.resolve(); }
      createOscillator() { return { type: '', frequency: { value: 0 }, connect() {}, start() { window.__tones.push(1); }, stop() {} }; }
      createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
      decodeAudioData(a) { return Promise.resolve({ n: a.byteLength }); }
      createBufferSource() { const o = { buffer: null, connect() {}, start() { window.__snd.push(o.buffer.n); }, stop() {} }; return o; } }
    window.AudioContext = FA;
    if (app) { const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); setTimeout(() => R.onmessage && R.onmessage({ data: JSON.stringify({ id: m.id, r: m.c === 'state' ? { on: true, ready: true, tok: '', snd: 1, snds: 27 } : true }) }), 5); } }; window.RunnerApp = R; }
  }, app);
  await ctx.route('**/admin/snd/*.mp3', (r) => r.fulfill({ status: 200, contentType: 'audio/mpeg', body: fs.readFileSync(path.join(__dirname, '../admin/snd', r.request().url().split('/').pop())) }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForSelector('#app:not(.hidden)', { timeout: 30000 }); await p.waitForTimeout(3000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { document.querySelector('.nav a[data-view="uiset"]').click(); document.querySelector('#cfgTabs [data-cfgt="view"]').click(); });
  await p.waitForTimeout(800);
  return { ctx, p, errs };
}
const size = (k) => fs.statSync(path.join(__dirname, '../admin/snd', k + '.mp3')).size;
(async () => {
  const b = await chromium.launch();
  const A = await open(b, false), p = A.p;
  ok(await p.evaluate(() => document.querySelectorAll('#pcSndList [data-pcsnd]').length === 28 && document.querySelector('#pcSndList [data-pcsnd="0"]').getAttribute('aria-checked') === 'true' && /사장님 결재 사항 있습니다/.test(document.querySelector('#pcSndList [data-pcsnd="27"]').textContent)), '1 설정 › 화면: 띵동(기본) + 27가지 · 끝에 녹음');
  ok([...Array(27)].every((_, i) => size(i + 1) > 1000), '2 소리 파일 27개 있음');
  await p.click('#pcSndList [data-pcsnd="27"]'); await p.waitForTimeout(800);
  let s = await p.evaluate(() => ({ k: localStorage.getItem('runner.pcSnd'), snd: window.__snd.splice(0), tones: window.__tones.splice(0).length }));
  ok(s.k === '27' && s.snd.length === 1 && s.snd[0] === size(27) && !s.tones, '3 고르면 기억 · 그 소리를 들려 줌 ' + JSON.stringify(s));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  await evq("admFeedAdd_('eod', '마감보고', '시험', true); JSON.stringify(1)");
  await p.waitForFunction(() => window.__snd.length, null, { timeout: 90000 }).catch(() => {});
  ok((await p.evaluate(() => window.__snd.splice(0))).join() === String(size(27)), '4 알림 목록에 새 것 → 고른 소리');
  await p.click('#cfgView [data-pcon="0"]');
  ok(await p.evaluate(() => !document.querySelector('#pcSndList') && localStorage.getItem('runner.sch.pmsnd') === '0'), '5 끄기 → 목록 접힘 · 기억');
  await evq("admFeedAdd_('doc', '자료 제출', '시험2', false); JSON.stringify(1)");
  await p.waitForTimeout(55000);
  ok(!(await p.evaluate(() => window.__snd.length + window.__tones.length)), '6 꺼 두면 새 알림에도 소리 없음');
  ok(!A.errs.length, '7 화면 오류 없음 ' + A.errs.join());
  await A.ctx.close();
  const B = await open(b, true);
  ok(await B.p.evaluate(() => !document.querySelector('#cfgView [data-pcon]')), '8 관리자 앱에는 PC 알림음 칸 없음');
  await B.ctx.close();
  await b.close();
})();
