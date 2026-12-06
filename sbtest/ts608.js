// (S608) 올인원 기사스케줄: 표를 다시 받는 사이(다른 관리자가 고쳐 실시간으로 다시 받음 · 주를 넘김 · 메뉴로 돌아옴) 이 창이 칸을 저장해 답까지 받았는데,
//  먼저 떠난 「표 받기」 답이 그 뒤에 오면(서버가 저장 전에 읽은 표) 방금 저장한 칸이 옛 값으로 되돌아가 보이고 「모두 저장됨」 — 같은 칸을 다시 적으면 「다른 곳에서 먼저 바뀐 칸」
//  → 받는 사이 이 창의 저장이 화면에 반영됐으면(sWriteN) 그 답은 버리고 다시 받음 (저장 답이 아직 안 온 칸은 예전처럼 sPending 이 지킴)
//  사용: node sbtest/ts608.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const ad = F.read(process.argv[2], 'Admin.html');
(async () => {
  const src = F.fnSrc(ad, 'function loadSched(start) {');
  ok(!!src, '0 loadSched 를 찾음');
  const mk = () => {
    const q = [], D = F.dom();
    const B = { SD: { dates: ['2026-12-07', '2026-12-08'], start: '2026-12-06', cells: { d1: { '2026-12-07': '출근' } }, notes: [], camps: [] }, sMode: 'week', sMonth: '', sBasis: '', sPending: {}, sBase: { 'd1|2026-12-07': '출근' }, sLoadSeq: 0, sWriteN: 0, sStale: false,
      SCACHE: new Map(), SCFLY: new Map(), sKeep: new Set(), sKeepAt: 'k', scKey: () => 'k', fetchSched: () => new Promise((res) => q.push(res)), $: D.$, document: { documentElement: { classList: { contains: () => false } } },
      admKeep: { getP: () => null, setP: () => {} }, mobOn: () => false, toasts: [], toast: (m) => B.toasts.push(m), applied: 0, renderSched: () => { B.applied++; }, Object, JSON, Array, Date, ymdLocal: () => '2026-12-07', monthOf: (d) => String(d).slice(0, 7) };
    F.run(src + '\nscope.loadSched = loadSched;', B);
    return { B, q };
  };
  const res = (cells) => ({ ok: true, start: '2026-12-06', dates: ['2026-12-07', '2026-12-08'], cells: cells, notes: [], camps: [], drivers: [] });
  // 1) 받는 사이 이 창의 저장이 끝남 → 늦게 온 답(저장 전 표)은 버리고 다시 받음
  { const { B, q } = mk();
    B.loadSched('2026-12-06'); await F.tick();
    ok(q.length === 1, '1 표 받기 요청 1번');
    B.SD.cells.d1['2026-12-08'] = '휴무'; B.sBase['d1|2026-12-08'] = '휴무'; B.sWriteN++; /* 저장 답이 와서 바탕 · 칸이 맞춰진 상태 (sPending 은 비어 있음) */
    q[0](res({ d1: { '2026-12-07': '출근' } })); await F.tick();
    ok((B.SD.cells.d1 || {})['2026-12-08'] === '휴무' && B.sBase['d1|2026-12-08'] === '휴무', '2 방금 저장한 칸이 옛 표로 되돌아가지 않음 (' + JSON.stringify(B.SD.cells.d1) + ')');
    ok(q.length === 2, '3 그 답은 버리고 한 번 더 받음 (요청 ' + q.length + '번)');
    if (q[1]) { q[1](res({ d1: { '2026-12-07': '출근', '2026-12-08': '휴무' }, d2: { '2026-12-08': '출근' } })); await F.tick(); }
    ok((B.SD.cells.d1 || {})['2026-12-08'] === '휴무' && (B.SD.cells.d2 || {})['2026-12-08'] === '출근' && B.sStale === false && q.length === 2, '4 다시 받은 표(저장한 칸 + 다른 관리자가 고친 칸)를 그림 · 더 받지 않음');
  }
  // 2) 받는 사이 저장이 없었으면 예전 그대로 한 번만 받아 그림
  { const { B, q } = mk();
    B.loadSched('2026-12-06'); await F.tick();
    q[0](res({ d1: { '2026-12-07': '휴가' } })); await F.tick();
    ok(q.length === 1 && B.SD.cells.d1['2026-12-07'] === '휴가' && B.sBase['d1|2026-12-07'] === '휴가', '5 저장이 없었으면 한 번만 받아 그대로 그림');
  }
  // 3) 저장 답이 아직 안 온 칸(sPending)은 예전처럼 화면 글자를 지킴 (다시 받지 않음)
  { const { B, q } = mk();
    B.loadSched('2026-12-06'); await F.tick();
    B.SD.cells.d1['2026-12-08'] = '휴무'; B.sPending['d1|2026-12-08'] = { row: 'd1', date: '2026-12-08', value: '휴무' };
    q[0](res({ d1: { '2026-12-07': '출근' } })); await F.tick();
    ok(q.length === 1 && B.SD.cells.d1['2026-12-08'] === '휴무' && (B.sBase['d1|2026-12-08'] || '') === '', '6 저장 대기 칸은 그대로 · 바탕은 원래 값');
  }
  // 4) 저장이 화면에 반영되는 두 길이 횟수를 올림: 칸에 바로 적은 저장의 답 · 칸 입력 창/이슈/품앗이로 바뀐 칸
  ok(/sRetry = 0; LIVE\.mySaveAt = Date\.now\(\); sWriteN\+\+;/.test(ad), '7 칸 저장 답');
  ok(/try \{ sBase\[c\.row \+ '\|' \+ c\.date\] = c\.value; sWriteN\+\+; \} catch/.test(F.fnSrc(ad, 'function isApplyCells(cells) {')), '8 칸 입력 창 · 이슈로 바뀐 칸');
  ok(/if \(!r\.ok\) \{ sStale = false; schFail\(\); return toast\(r\.msg\); \}\n\s+if \(w0 !== sWriteN\) return loadSched\(start\);/.test(src), '9 거절 안내 다음 · 그리기 전에 확인');
  ok.end();
})();
