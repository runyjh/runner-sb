// S813 설정 › 저장 공간: 용량 읽기(서버 함수 usage) · 30분 기억 · 경고 · 미회수 사진 보관 기간 (3 · 6 · 12개월 · 계속 보관) → fbpSweep_ 가 그 기간을 씀
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, n = 0;
try {
  var AD = readAll_(SH.ADMINS).filter(function (x) { return x.id && x.status === AST.ACTIVE; });
  requireAdmin_ = function () { return { name: '시험관리', id: String(AD[0].id), loginId: 'adm1' }; };
  var G = 1073741824, U = { db: String(0.25 * G), bak: String(0.14 * G), tabs: [{ n: 'sb_rows', b: 57819136 }, { n: '<b>x', b: 5 }], bk: [{ k: 'files', n: 667, b: 0.6 * G }, { k: 'cafeimg', n: 16, b: 3786362 }], trash: '224982', new30: '81696164' };
  UrlFetchApp.sbStore = function (op) { n++; if (op !== 'usage') throw new Error('op ' + op); return U; };
  cache_().remove('sbUsage');
  var r1 = adm_sbUsage('x', {});
  out.read = [r1.ok, r1.u.db === Math.round(0.25 * G), r1.u.file === Math.round(0.6 * G) + 3786362, Math.round(r1.pct.db * 10) / 10, Math.round(r1.pct.file * 100) / 100, r1.keep, n, r1.u.tabs.length];
  var r2 = adm_sbUsage('x', {}); out.cached = [n];
  adm_sbUsage('x', { force: true }); out.force = [n]; adm_sbUsage('x', { force: true }); out.force.push(n); cache_().remove('sbUsageF');
  out.warnLow = [adm_sbWarn('x').warn];
  U.db = String(6 * G); cache_().remove('sbUsage');
  var w = adm_sbWarn('x'); out.warnHi = [w.warn && w.warn.db, w.warn && w.warn.file];
  UrlFetchApp.sbStore = function () { throw new Error('파일 저장소: 없음'); }; cache_().remove('sbUsage');
  var r3 = adm_sbUsage('x', {}); out.fail = [r3.ok, !!r3.err, r3.u, adm_sbWarn('x').warn];
  // 보관 기간
  out.bad = [adm_sbKeepSave('x', 1).ok, adm_sbKeepSave('x', 'abc').ok, adm_sbKeepSave('x', 24).ok, adm_sbKeepSave('x', '').ok, adm_sbKeepSave('x', null).ok, adm_sbKeepSave('x', 0.4).ok, adm_sbKeepSave('x', 2.6).ok];
  UrlFetchApp.sbStore = function () { return { ok: false }; }; cache_().remove('sbUsage'); var r4 = adm_sbUsage('x', {}); out.empty = [r4.u, !!r4.err, cache_().get('sbUsage')];
  appSetPut_('stFbpKeep', 'xx'); out.broken = [sbuKeepMonths_(), sbuKeepDays_()]; appSetPut_('stFbpKeep', '');
  out.def = [sbuKeepMonths_(), sbuKeepDays_()];
  out.s6 = [adm_sbKeepSave('x', 6).ok, sbuKeepMonths_(), sbuKeepDays_()];
  out.s0 = [adm_sbKeepSave('x', 0).ok, sbuKeepMonths_(), sbuKeepDays_()];
  out.s12 = [adm_sbKeepSave('x', '12').ok, sbuKeepDays_()];
  // fbpSweep_ 가 보관 기간을 씀: 100일 전 · 200일 전 줄
  var d100 = ymd_(new Date(Date.now() - 100 * 864e5)), d200 = ymd_(new Date(Date.now() - 200 * 864e5));
  var f = fbpFolder_(), mk = function (nm) { return f.createFile(Utilities.newBlob([1, 2, 3], 'image/jpeg', nm)).getId(); };
  appendObj_(SH.RFBP, { key: 'K813a', date: d100, code: 'T813', route: 'T813A', camp: '시험', m: mk('a1'), mt: mk('a2'), d: mk('a3'), dt: mk('a4') });
  appendObj_(SH.RFBP, { key: 'K813b', date: d200, code: 'T813', route: 'T813B', camp: '시험', m: mk('b1'), mt: mk('b2'), d: mk('b3'), dt: mk('b4') });
  var row = function (k) { return fbpAll_().filter(function (o) { return o.key === k; })[0]; };
  // (S812-3) 1단계 숨김 → 30분 뒤 2단계 지움: 숨긴 시각을 31분 앞으로 돌려 두 번 돌림
  var sweep2 = function () { cache_().remove('fbpSweep'); fbpSweep_(); var old = Utilities.formatDate(new Date(Date.now() - 31 * 60000), CFG.TZ, 'yyyy-MM-dd HH:mm:ss'); fbpAll_().forEach(function (o) { if (o.hide === 'Y' && /^K813/.test(o.key)) writeFields_(SH.RFBP, o._row, { hidAt: old }); }); cache_().remove('fbpSweep'); fbpSweep_(); };
  var st = sbuFbpStat_(); out.stat = [st.cut[3] >= 2, st.cut[6] >= 1, st.cut[6] < st.cut[3] || st.cut[6] === 1, st.cut[12]];
  adm_sbKeepSave('x', 0); sweep2();
  out.keep0 = [!!row('K813a').m, !!row('K813b').m];
  adm_sbKeepSave('x', 6); sweep2();
  out.keep6 = [!!row('K813a').m, !!row('K813b').m, row('K813b').hide];
  adm_sbKeepSave('x', 3); sweep2();
  out.keep3 = [!!row('K813a').m, row('K813a').hide];
  // (S813-3) 나이로 숨긴 뒤 30분 안에 기간을 늘리면 되살림 (ups 가 있는 줄)
  appendObj_(SH.RFBP, { key: 'K813c', date: d100, code: 'T813', route: 'T813C', camp: '시험', ups: 'U1', m: mk('c1'), mt: mk('c2'), d: mk('c3'), dt: mk('c4') });
  cache_().remove('fbpSweep'); fbpSweep_(); out.cHid = [row('K813c').hide, !!row('K813c').m];
  adm_sbKeepSave('x', 0); sweep2(); out.cBack = [row('K813c').hide, !!row('K813c').m];
  // (S813-3) 다른 관리자가 먼저 바꿨으면 거절
  var rj = adm_sbKeepSave('x', 6, 3); out.race = [rj.ok, rj.changed, rj.keep, sbuKeepMonths_()];
  var ra = adm_sbKeepSave('x', 6, 0); out.raceOk = [ra.ok, sbuKeepMonths_()]; adm_sbKeepSave('x', 3);
  UrlFetchApp.sbStore = function () { throw new Error('x'); }; cache_().remove('sbUsage'); out.warnFail = [adm_sbWarn('x').fail];
  out.log = readAll_(SH.ALOG).filter(function (o) { return /저장 공간 설정/.test(JSON.stringify(o)); }).length;
} catch (e) { out.err = String(e && e.stack || e); }
JSON.stringify(out);`);
  if (a.err) { console.log(a.err); process.exitCode = 1; return; }
  ok(a.read[0] && a.read[1] && a.read[2], '용량 읽기: DB · 파일 합계 (버킷 둘 더함) ' + JSON.stringify(a.read));
  ok(a.read[3] === 3.4 && a.read[4] === 0.65, 'DB 3.4% · 파일 0.65% (10진 8GB · 100GB 기준) ' + a.read[3] + ' ' + a.read[4]);
  ok(a.read[5] === 3, '보관 기간 기본 3개월');
  ok(a.read[6] === 1 && a.cached[0] === 1, '두 번째는 기억한 값 (서버 함수 다시 안 부름)');
  ok(a.force[0] === 2 && a.force[1] === 2, '[새로 읽기] = 다시 부름 · 1분 안에 또 누르면 기억한 값');
  ok(a.warnLow[0] === null, '70% 아래면 홈 경고 없음');
  ok(a.warnHi[0] === 80 && a.warnHi[1] === 0, 'DB 6GiB/8GB = 80% (내림) → 홈 경고 ' + JSON.stringify(a.warnHi));
  ok(a.fail[0] === true && a.fail[1] && a.fail[2] === null && a.fail[3] === null, '못 읽으면 화면은 안내 · 홈 경고는 조용히');
  ok(a.bad.every((x) => x === false), '1개월 · 글자 · 24개월 · 빈 값 · null · 소수는 저장 안 됨 ' + JSON.stringify(a.bad));
  ok(a.empty[0] === null && a.empty[1] && !a.empty[2], '빈 응답은 0바이트로 기억하지 않음');
  ok(a.broken[0] === 0 && a.broken[1] === 0, '망가진 설정 값이면 지우지 않음(계속 보관)');
  ok(a.def[0] === 3 && a.def[1] === 92, '기본 92일 (S812 그대로)');
  ok(a.s6[0] && a.s6[1] === 6 && a.s6[2] === 184, '6개월 = 184일');
  ok(a.s0[0] && a.s0[1] === 0 && a.s0[2] === 0, '계속 보관 = 0');
  ok(a.s12[0] && a.s12[1] === 366, '1년 = 366일');
  ok(a.stat.slice(0, 3).every(Boolean) && a.stat[3] === 0, '미리보기: 기간별 지워질 줄 수 ' + JSON.stringify(a.stat));
  ok(a.keep0[0] && a.keep0[1], '계속 보관이면 200일 지난 사진도 그대로');
  ok(a.keep6[0] && !a.keep6[1] && a.keep6[2] === 'Y', '6개월이면 200일 줄만 지우고 숨김 · 100일 줄은 남김');
  ok(!a.keep3[0] && a.keep3[1] === 'Y', '3개월이면 100일 줄도 지움');
  ok(a.cHid[0] === 'Y' && a.cHid[1], '3개월: 100일 줄은 먼저 숨기기만 (사진 남음)');
  ok(a.cBack[0] === '' && a.cBack[1], '그 사이 계속 보관으로 바꾸면 숨김 풀리고 사진 그대로 ' + JSON.stringify(a.cBack));
  ok(a.race[0] === false && a.race[1] && a.race[2] === 0 && a.race[3] === 0, '화면 값(3)과 지금 값(계속 보관)이 다르면 저장 거절 ' + JSON.stringify(a.race));
  ok(a.raceOk[0] && a.raceOk[1] === 6, '같으면 저장');
  ok(a.warnFail[0] === true, '홈 경고: 못 읽음은 fail 로 따로');
  ok(a.log >= 5, '관리자 기록 남음 ' + a.log);
})();
