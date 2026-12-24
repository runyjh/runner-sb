// (S944) 기사앱: 게시판 「더 보기」 쪽 건너뜀 · 노선 메모 두 번 저장 · 저장 뒤 잘못된 「연결」 안내 · 정산 알림의 달  /  관리자: 가이드 목록 다시 받기
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행
const fs = require('fs'), { chromium } = require('playwright');
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) bad++; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts880-setup.txt', 'utf8')); if (S.err) throw new Error(S.err);
  const b = await chromium.launch(), H = {}, seen = [];
  const hook = async (p) => p.route('**/*', async (rt) => { // H[fn] = (args, 몇 번째) => 답 · 'fail' = 연결 끊김 · 없으면 진짜 서버
    const q = rt.request(); let j = null; try { j = q.method() === 'POST' ? JSON.parse(q.postData()) : null; } catch (e) { j = null; }
    if (!j || !H[j.fn]) return rt.continue();
    seen.push([j.fn, j.args]); const a = await H[j.fn](j.args);
    if (a === 'fail') return rt.abort(); if (a === undefined) return rt.continue();
    return rt.fulfill({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify({ out: a }) });
  });
  const cnt = (fn) => seen.filter((x) => x[0] === fn).length;
  const p = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage(); p.on('pageerror', (e) => ok(false, '화면 오류 ' + e.message)); await hook(p);
  await p.goto('http://127.0.0.1:8765/runner-sb/'); await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', S.x.loginId); await p.fill('#lgPw', 'Test12345'); await p.click('#lgBtn');
  await p.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await p.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,.pmbanner{display:none!important}' });
  await p.evaluate(() => { window.__t = []; new MutationObserver(() => window.__t.push(document.getElementById('toast').textContent)).observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true }); });

  // 1 게시판
  let off = false; const post = (n) => ({ id: 'P' + n, cat: '자유', title: '글' + n, author: 'x', at: '2026-12-01 10:00', likes: 0, cmts: 0 });
  H.api_bdList = async (a) => { const g = a[1].page; await wait(200); if (off) return 'fail'; return { ok: true, cats: ['자유'], posts: [post(g * 2 + 1), post(g * 2 + 2)], more: g < 3 }; };
  const titles = () => p.evaluate(() => [...document.querySelectorAll('#bdList .bdi .t')].map((x) => x.textContent.replace(/[^\d]/g, '')).join(''));
  await p.evaluate(() => document.getElementById('mBoard').click()); await p.waitForSelector('#bdMore:not(.hidden)');
  await p.evaluate(() => { const m = document.getElementById('bdMore'); m.click(); m.click(); }); await p.waitForTimeout(900);
  ok(await titles() === '1234', '1 「더 보기」 두 번 눌러도 한 쪽씩 ' + await titles());
  off = true; await p.evaluate(() => document.getElementById('bdMore').click()); await p.waitForTimeout(900); off = false;
  await p.evaluate(() => document.getElementById('bdMore').click()); await p.waitForTimeout(900);
  ok(await titles() === '123456', '2 못 받은 뒤 다시 눌러도 건너뛰지 않음 ' + await titles());

  // 3 정산 알림
  const mon = (m) => ({ month: m, closed: false }); H.api_mySettle = async () => { await wait(1500); return { ok: true, months: [mon('2026-12'), mon('2026-11'), mon('2026-10')], first: null, firstErr: '시험' }; };
  H.api_mySlip = async () => ({ ok: false, msg: '시험 달' });
  await p.evaluate(() => navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { type: 'pm-open', jobId: 'SL-2026-10' } })));
  await p.waitForTimeout(3500); const mv = await p.evaluate(() => document.getElementById('slMonth').value); ok(mv === '2026-10', '3 정산 알림 → 그 달 ' + mv);

  // 4 노선 메모
  let nn = 0; H.api_routeNoteSave = async (a) => { await wait(1200); return { ok: true, note: { id: 'N' + (++nn), route: a[1].route, text: a[1].text, author: '나', at: '2026-12-24 12:00', mine: true, photos: [] } }; };
  await p.evaluate(() => document.getElementById('mSched').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const c = [...document.querySelectorAll('#v-sched button')].find((x) => /캠프/.test(x.textContent)); c.click(); }); await p.waitForSelector('#riBox [data-rifold]', { state: 'attached', timeout: 15000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { if (document.querySelector('#riBox .fold')) document.querySelector('#riBox [data-rifold]').click(); }); await p.waitForSelector('#riGo');
  await p.fill('#riTx', '메모 하나'); await p.evaluate(() => { document.getElementById('riGo').click(); document.querySelector('#riBox [data-rif="*"]').click(); document.getElementById('riGo').click(); });
  ok(await p.evaluate(() => document.getElementById('riGo').disabled), '4 올리는 중 칩을 눌러도 단추 잠김'); await p.waitForTimeout(1600);
  ok(cnt('api_routeNoteSave') === 1 && await p.evaluate(() => !document.getElementById('riGo').disabled && !document.getElementById('riTx').value), '5 한 번만 올라감 · 입력칸 비움 ' + cnt('api_routeNoteSave'));
  await p.fill('#riTx', '메모 둘'); await p.evaluate(() => { window.__t = []; document.getElementById('riGo').click(); document.getElementById('riBox').innerHTML = ''; }); await p.waitForTimeout(1600);
  const t = await p.evaluate(() => window.__t.join('|')); ok(/올렸습니다/.test(t) && !/연결/.test(t), '6 화면이 바뀐 뒤 저장돼도 「올렸습니다」 ' + t);

  // 7 관리자 가이드 목록
  const q = await b.newPage({ viewport: { width: 1400, height: 900 } }); await hook(q); let gf = true; H.adm_gdList = async () => gf ? 'fail' : { ok: true, list: [{ id: 'G1', name: '가이드 하나', pub: false, lines: [], pins: [], shapes: [] }] };
  await q.goto('http://127.0.0.1:8765/runner-sb/admin/'); await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForSelector('#app:not(.hidden)', { timeout: 30000 });
  const nav = (v) => q.evaluate((v) => document.querySelector('.nav a[data-view="' + v + '"]').click(), v);
  await nav('rtplan'); await q.waitForTimeout(1500); gf = false; await nav('notice'); await q.waitForTimeout(300); await nav('rtplan'); await q.waitForTimeout(1500);
  const g = await q.evaluate(() => document.getElementById('gdSel').textContent); ok(/가이드 하나/.test(g), '7 목록을 못 받은 뒤 다시 열면 다시 받음 ' + g);
  await b.close(); console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('FAIL ' + e); process.exit(1); });
