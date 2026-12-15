// S721 주간 수행률: 가장 최근 쿠팡 파일의 평균 구간(파일에 든 WK 열 4·5·6주)을 기억 → adm_perfList 의 span
//  준비: SB_OUT=<out> node sbtest/_uisrv.js 를 띄운 뒤 실행 (화면 시험 ts721-browser.js 가 이 자료를 그대로 씀)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  // 라우트 4개 · 주차별 등급 (W43~W50): 대상(4주 중 3번) · 임박(2번) · 예전에만 나빴음 · 늘 1등급
  var G = { '101A': [1,1,1,1,3,1,3,4], '102A': [1,1,1,1,1,3,1,3], '103A': [3,3,3,1,1,1,1,1], '104A': [1,1,1,1,1,1,1,1] };
  var file = function (wks, last) { var rows = []; Object.keys(G).forEach(function (c) { wks.forEach(function (w) { var g = G[c][w - 43]; rows.push({ wk: w, year: 2026, wave: 'W1', camp: '강서1', code: c, perf: g >= 3 ? '90%' : '100%', grade: String(g), partial: w !== last }); }); }); return rows; };
  var tk = 't';
  out.r1 = adm_perfSave(tk, { year: 2026, wk: 50, file: 'WK50_6주.xlsx', rows: file([45,46,47,48,49,50], 50) });
  out.s1 = adm_perfList(tk, 16).span;
  adm_perfSave(tk, { year: 2026, wk: 46, file: 'WK46_옛.xlsx', rows: file([43,44,45,46], 46) }); // 지난 파일을 다시 올림 → 그대로
  out.s2 = adm_perfList(tk, 16).span;
  adm_perfSave(tk, { year: 2026, wk: 50, file: 'WK50_4주.xlsx', rows: file([47,48,49,50], 50) }); // 같은 최신 주차 · 4주 파일 → 4주
  var L = adm_perfList(tk, 16); out.s3 = L.span; out.weeks = L.weeks;
  out.r5 = adm_perfSave(tk, { year: 2026, wk: 50, file: 'WK50_고침_2주.xlsx', rows: file([49,50], 50) }); // 몇 주만 든 고침 파일 → 구간 그대로
  out.s5 = adm_perfList(tk, 16).span;
} finally { requireAdmin_ = oa; }
out;`);
  ok(a.r1 && a.r1.ok, '1 6주 파일 저장');
  ok(a.s1 && a.s1.from === '2026-W45' && a.s1.to === '2026-W50', '2 6주 파일 → 평균 구간 W45~W50 ' + JSON.stringify(a.s1));
  ok(a.s2 && a.s2.from === '2026-W45', '3 지난 주차 파일을 다시 올려도 구간 그대로 ' + JSON.stringify(a.s2));
  ok(a.s3 && a.s3.from === '2026-W47' && a.s3.to === '2026-W50', '4 같은 주차 4주 파일 → W47~W50 ' + JSON.stringify(a.s3));
  ok(a.r5 && a.r5.ok && !a.r5.spanErr && a.s5 && a.s5.from === '2026-W47', '6 2주만 든 고침 파일은 구간을 안 바꿈 ' + JSON.stringify(a.s5));
  ok(a.weeks && a.weeks.length === 8, '5 주차 8개 ' + (a.weeks || []).join(','));
})();
