// (S989-40) 체크 · 스위치: 켰다 바로 끄면 두 저장이 한꺼번에 가서 늦게 끝난 앞의 것이 남던 것 → 같은 칸은 차례로
//  사용: node sbtest/ts989-40.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), src = F.read(process.argv[2] || 'runyjh/runner-allinone', 'Admin.html'), ok = F.report();
const a = src.indexOf('  const PQ = {'), z = src.indexOf('\n  };\n', a), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const mk = (lag, res, mem) => { mem = mem || {}; const srv = { sent: [], v: null }; let i = 0;
  const api = (fn, m, v) => { const k = i++; srv.sent.push(v); return wait(lag[k]).then(() => { const r = res && res[k]; if (r === 'cut') throw new Error('cut'); if (!r || r.ok) srv.v = v; return r || { ok: true }; }); };
  const ls = { getItem: (k) => mem[k] || null, setItem: (k, v) => { mem[k] = v; } };
  return { PQ: new Function('api', 'localStorage', src.slice(a, z + 5) + '\nreturn PQ;')(api, ls), srv, rec: () => (JSON.parse(mem['runner.pq'] || '{}')).k }; };
(async () => {
  ok(a > 0 && z > a, 'PQ 코드 조각');
  { const t = mk([60, 5]); await Promise.all([t.PQ.send('k', 'f', ['m', 1], true), t.PQ.send('k', 'f', ['m', 0], false)]); ok(t.srv.v === 0, '앞 저장이 느려도 마지막에 누른 것이 남음 (' + t.srv.v + ')'); ok(t.rec().ok === 1 && t.rec().v === false, '기록도 마지막 것'); }
  { const t = mk([5, 60]); const p = t.PQ.send('k', 'f', ['m', 1], true), q = t.PQ.send('k', 'f', ['m', 0], false); await p; await wait(10); ok(t.rec() && t.rec().ok === 0 && t.rec().v === false, '앞 답이 와도 뒤에 누른 기록은 「보내는 중」 그대로'); await q; ok(t.rec().ok === 1, '뒤 답이 오면 끝남'); }
  { const t = mk([5, 5], [{ ok: false }, null]); const p = t.PQ.send('k', 'f', ['m', 1], true), q = t.PQ.send('k', 'f', ['m', 0], false); await p; ok(!!t.rec(), '앞 저장이 거절돼도 뒤 기록은 남음'); await q; ok(t.srv.v === 0, '뒤 저장은 됨'); }
  { const t = mk([5, 5], ['cut', null]); const p = t.PQ.send('k', 'f', ['m', 1], true).catch(() => 'cut'), q = t.PQ.send('k', 'f', ['m', 0], false); ok(await p === 'cut', '끊긴 것은 부른 쪽이 앎'); await q; ok(t.srv.v === 0 && t.rec().ok === 1, '앞이 끊겨도 뒤는 감'); }
  { const t = mk([40, 5]); let n = 0; t.PQ.send('k', 'f', ['m', 1], true).then(() => n++); t.PQ.send('k2', 'f', ['m', 2], true).then(() => n++); ok(t.srv.sent.length === 2, '다른 칸은 기다리지 않음'); await wait(60); ok(n === 2 && Object.keys(t.PQ.run || {}).length === 0, '끝나면 줄을 비움'); }
  { const t = mk([60, 5], null, { 'runner.pq': JSON.stringify({ k: { t: Date.now() - 20000, ok: 0, fn: 'f', a: ['m', 1], v: true } }) }); t.PQ.resend(); await wait(5); await t.PQ.send('k', 'f', ['m', 0], false); await wait(70); ok(t.srv.v === 0 && t.rec().v === false && t.rec().ok === 1, '(S989-41) 끊긴 저장을 다시 보내는 사이 누른 것이 마지막에 남음'); }
  ok.end();
})();
