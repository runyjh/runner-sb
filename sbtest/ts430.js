// (S430) 예약 작업 안에서 오류가 나면 아무 데도 안 남음: 실행기가 작업이 던진 오류를 「서버 오류: …」 결과로 바꿔 돌려주고 서버 함수는 200 으로 끝냄 (오류 기록 · 대시보드 경고는 DB 호출 자체가 실패했을 때만 — ts28) → 그 결과도 실패로 적음
//  사용: node sbtest/ts430.js [api-handler.js 경로]
const T1 = require('./ts1.js'), { makeFakeDb } = require('./fake-db.js'), { sbMakeHandler } = require(process.argv[2] && /\.js$/.test(process.argv[2]) ? require('path').resolve(process.argv[2]) : './api-handler.js');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const db = makeFakeDb(); db.seed(T1.seed.S);
  const A = T1.makeServer(db);
  const logged = [];
  let mode = 'in';
  // in = 작업 안에서 오류(실행기가 결과로 바꿔 줌) · ok = 정상 · soft = 작업이 스스로 돌려준 ok:false (서버 오류 아님)
  const core = { call: (fn, args, m) => { if (m === 'cron' && mode === 'in') return Promise.resolve({ out: { ok: false, msg: '서버 오류: Cannot read properties of undefined (reading \'getRange\')' }, T: {} }); if (m === 'cron' && mode === 'soft') return Promise.resolve({ out: { ok: false, msg: '보낼 것이 없습니다' }, T: {} }); return A.call(fn, args, m); } };
  const H = sbMakeHandler({ core: async () => core, db: { errLog: async (fn, msg) => { logged.push(fn + ' ' + msg); } }, who: async () => null, allowed: async () => true, cronOk: async (k) => k === 'sbcron_k', origins: ['https://runyjh.github.io'] });
  const post = (b) => H(new Request('https://x/api', { method: 'POST', headers: { authorization: 'Bearer sbcron_k', 'content-type': 'application/json' }, body: JSON.stringify(b) }));
  const items = async () => JSON.parse((await A.call('', ["JSON.stringify(hbItems_(true))"], 'eval')).out);
  let r = await post({ op: 'cron', fn: 'cleanupSessions' });
  ok(r.status === 500, '1 작업 안에서 오류가 나면 500 (예전: 200) — ' + r.status);
  ok(logged.length === 1 && /^cron:cleanupSessions Cannot read properties/.test(logged[0]), '2 서버 오류 기록에 원인이 남음 (' + logged[0] + ')');
  let it = await items();
  ok(it.items.length === 1 && it.items[0].list.some((x) => /새벽 작업 실패/.test(x) && /getRange/.test(x)), '3 대시보드 경고: ' + (it.items[0] ? it.items[0].list.join(' / ') : '없음'));
  mode = 'soft'; const n0 = logged.length; r = await post({ op: 'cron', fn: 'pushQuietFlush' });
  ok(r.status === 200 && logged.length === n0, '4 작업이 스스로 돌려준 결과(서버 오류 아님)는 실패로 적지 않음');
  mode = 'ok'; await new Promise((f) => setTimeout(f, 5)); r = await post({ op: 'cron', fn: 'cleanupSessions' });
  it = await items();
  ok(r.status === 200 && !it.items.length, '5 다음에 성공하면 200 · 경고 사라짐');
})();
