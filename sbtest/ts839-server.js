// (S839) 읽기 묶음(api_batch) 안에서는 미회수 사진 범위 계산을 기사마다 한 번만 · 묶음이 끝나면 기억을 비움
//  새 서버에서 실행: SB_OUT=<out> node sbtest/_uisrv.js → node sbtest/ts839-server.js
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {};
try {
  var n = 0, real = fbpScopeOf0_; fbpScopeOf0_ = function (u) { n++; return { on: true, who: String(u.id), rows: [] }; };
  // 묶음 밖: 매번 계산
  fbpScopeOf_({ id: 'd1' }); fbpScopeOf_({ id: 'd1' }); out.outside = [n, _batchMemo === null];
  // 묶음 안: 기사마다 한 번 · 다른 기사는 따로
  n = 0; var seen = [], inMemo = null;
  var oldA = GLOBAL_.api_fbpRoutes, oldB = GLOBAL_.api_myFb;
  GLOBAL_.api_fbpRoutes = function (t) { inMemo = !!_batchMemo; seen.push(fbpScopeOf_({ id: t }).who); return { ok: true }; };
  GLOBAL_.api_myFb = function () { throw new Error('일부러'); };
  var r = api_batch('d1', [{ fn: 'api_fbpRoutes', args: ['d1'] }, { fn: 'api_fbpRoutes', args: ['d1'] }, { fn: 'api_fbpRoutes', args: ['d2'] }, { fn: 'api_myFb', args: ['d1'] }, { fn: 'api_fbpRoutes', args: ['d1'] }]);
  GLOBAL_.api_fbpRoutes = oldA; GLOBAL_.api_myFb = oldB;
  out.inside = [n, seen.join(','), inMemo, r.ok, r.res.length, r.res[3] && r.res[3].ok === false, _batchMemo === null];
  // 묶음이 끝난 뒤 다시: 새로 계산 (앞 묶음의 기억이 남지 않음)
  n = 0; fbpScopeOf_({ id: 'd1' }); out.after = n;
  fbpScopeOf0_ = real;
} catch (e) { out.err = String(e && e.stack || e); }
JSON.stringify(out);`);
  if (a.err) { ok(false, a.err); return; }
  ok(a.outside[0] === 2 && a.outside[1], '1 묶음 밖에서는 매번 계산 ' + JSON.stringify(a.outside));
  ok(a.inside[0] === 2 && a.inside[1] === 'd1,d1,d2,d1' && a.inside[2] === true, '2 묶음 안: 기사마다 한 번만 계산 (d1 3번 요청 → 1번 · d2 따로) ' + JSON.stringify(a.inside.slice(0, 3)));
  ok(a.inside[3] === true && a.inside[4] === 5 && a.inside[5] === true && a.inside[6] === true, '3 한 요청이 실패해도 나머지는 그대로 · 끝나면 기억 비움');
  ok(a.after === 1, '4 다음 요청은 새로 계산 (앞 묶음 기억이 남지 않음)');
})();
