// S805 드라이브 리포트(adm_teamsReport)는 따로 줄(core2)에서 → 리포트가 오래 걸려도 다른 요청은 기다리지 않음
//  사용: node sbtest/ts805.js
const fs = require('fs'), path = require('path');
const { sbMakeHandler } = require('./api-handler.js');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const wait = (ms) => new Promise((f) => setTimeout(f, ms));
(async () => {
  // 한 줄에 하나씩 처리하는 가짜 서버 (실제 server-core 의 R.chain 과 같은 모양)
  const lane = (name, log) => { let chain = Promise.resolve(); return { call: (fn, args) => { const p = chain.then(async () => { log.push(name + ':' + fn + ':start'); if (fn === 'adm_teamsReport') await wait(400); log.push(name + ':' + fn + ':end'); return { out: { ok: true, lane: name, fn } }; }); chain = p.catch(() => {}); return p; } }; };
  const mk = (withLane2) => {
    const log = [], c1 = lane('core', log), c2 = lane('core2', log), made = { core: 0, core2: 0 };
    const deps = { core: async () => { made.core++; return c1; }, db: {}, origins: ['https://x'], who: async () => 'u1', allowed: async () => true, cronOk: async () => false };
    if (withLane2) deps.core2 = async () => { made.core2++; return c2; };
    return { H: sbMakeHandler(deps), log, made };
  };
  const post = (H, fn) => H(new Request('https://x/api', { method: 'POST', headers: { authorization: 'Bearer tok', 'content-type': 'application/json' }, body: JSON.stringify({ fn, args: ['t'] }) })).then((r) => r.json());

  // 1. 리포트가 도는 동안 다른 요청이 바로 끝남
  let S = mk(true), t0 = Date.now();
  const pr = post(S.H, 'adm_teamsReport');
  await wait(20);
  const t1 = Date.now(), j = await post(S.H, 'adm_pmJob'), dt = Date.now() - t1;
  ok(j.out && j.out.lane === 'core' && dt < 200, '1 리포트가 도는 동안 품앗이 창 요청은 기다리지 않음 (' + dt + 'ms)');
  const jr = await pr;
  ok(jr.out && jr.out.lane === 'core2', '2 리포트는 따로 줄(core2)에서 처리');
  ok(S.log.indexOf('core:adm_pmJob:end') < S.log.indexOf('core2:adm_teamsReport:end'), '3 품앗이 요청이 리포트보다 먼저 끝남');
  ok(S.made.core2 === 1 && S.made.core === 1, '4 다른 기능은 원래 줄(core) 그대로');

  // 2. 예전 모양(core2 없음) → 원래 줄로 (예전처럼 줄 서서 기다림)
  S = mk(false);
  const pr2 = post(S.H, 'adm_teamsReport'); await wait(20);
  const t2 = Date.now(); await post(S.H, 'adm_pmJob'); const dt2 = Date.now() - t2; await pr2;
  ok(dt2 >= 300, '5 core2 가 없으면 원래 줄에서 (기다림 ' + dt2 + 'ms = 예전 딜레이 재현)');

  // 3. index.ts: 서버 묶음은 한 번만 읽고, 줄(서버)은 둘을 따로 만든다 · handler 에 core2 를 넘김
  const ix = fs.readFileSync(path.join(__dirname, 'index.ts'), 'utf8');
  ok(/function mod\(\)/.test(ix) && /coreP = mp\.then\(mkCore\)/.test(ix) && /core2P = mp\.then\(mkCore\)/.test(ix) && /if \(coreP === p\) coreP = null/.test(ix) && /if \(core2P === p\) core2P = null/.test(ix) && /if \(modP === mp0\)/.test(ix), '6 index.ts: 묶음 한 번 · 서버 두 개 (core · core2)');
  ok(/sbMakeHandler\(\{ core, core2,/.test(ix), '7 index.ts: handler 에 core2 전달');
  ok(/modP = null; coreP = null; core2P = null/.test(ix), '8 이전 묶음으로 돌던 중 30초 뒤 다시 받을 때 두 줄 모두 새로');
  const tpl = fs.readFileSync(path.join(__dirname, 'index.template.ts'), 'utf8');
  ok(tpl.indexOf('function core2()') > 0, '9 템플릿에도 같은 내용 (make-index 로 다시 만들어도 유지)');

  // 4. 실제 서버 실행기: 같은 묶음에서 만든 두 서버는 상태를 나누지 않음 (한쪽이 외부 연결을 기다려도 다른 쪽은 진행)
  const T1 = require('./ts1.js'), { makeFakeDb } = require('./fake-db.js');
  const db = makeFakeDb(); db.seed(T1.seed.S);
  const A = T1.makeServer(db), B = T1.makeServer(db);
  ok(A !== B && typeof A.call === 'function', '10 서버 두 개 생성');
  const ra = await A.call('', ['1+1'], 'eval'), rb = await B.call('', ['2+2'], 'eval');
  ok(ra.out === 2 && rb.out === 4, '11 두 서버 모두 같은 자료로 정상 실행');
})();
