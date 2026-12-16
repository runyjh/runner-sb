// S727 SLA 캠프코드 자동 잡기: 이름이 안 붙은 코드(F_SSG1) → 최근 주간 수행률 라우트로 캠프 후보 · [연결] = 캠프 쿠팡 캠프코드 + 지난 SLA 줄 고치기(원본 코드 기준) · 캠프 정보에서 코드를 지우면 되돌림
//  준비: SB_OUT=<out> node sbtest/_uisrv.js 를 띄운 뒤 실행 (화면 시험 ts727-browser.js 가 이 자료를 그대로 씀)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var tk = 't';
  // 캠프: F_삼성7 (코드 없음) · 비슷한 캠프 수원9 (코드 없음, 라우트 2개만 겹침)
  var mkCamp = function (nm) { var e = readAll_(SH.CAMPS).filter(function (c) { return c.name === nm; })[0]; if (e) return e.id; return adm_campSave(tk, { name: nm, address: '', memo: '', rot: 'D1,D2' }).camp.id; };
  var cS = mkCamp('F_삼성7캠프'), cW = mkCamp('수원9캠프');
  // 주간 수행률 (최근 주차): F_삼성7 = 904A~905D 8개, 수원9 = 905C·905D
  var wr = []; ['904A','904B','904C','904D','905A','905B','905C','905D'].forEach(function (c) { wr.push({ wk: 50, year: 2026, wave: 'W1', camp: 'F_삼성7', code: c, perf: '100%', grade: '1' }); });
  ['905C','905D'].forEach(function (c) { wr.push({ wk: 49, year: 2026, wave: 'W1', camp: '수원9', code: c, perf: '100%', grade: '1' }); });
  adm_perfSave(tk, { year: 2026, wk: 50, file: 'w.xlsx', rows: wr });
  // SLA 11월: F_SSG9 (모르는 코드) 8개 + SWN_9(모르는 코드) 905C·905D
  var sr = ['904A','904B','904C','904D','905A','905B','905C','905D'].map(function (c) { return { wave: 'W1', cpCamp: 'F_SSG9', camp: 'F_SSG9', route: c, type: '', total: 96, miss: 15, ret: 15, cs: 46, cx: 20 }; });
  sr.push({ wave: 'W1', cpCamp: 'SWN_9', camp: 'SWN_9', route: '905C', total: 90, miss: 15, ret: 15, cs: 40, cx: 20 });
  out.save = adm_slaSave(tk, { from: '2031-06-01', to: '2031-11-25', file: 's.xlsx', rows: sr });
  var L = adm_slaList(tk, 24); out.unk = (L.unmapped || []).filter(function (u) { return /_9$|SSG9/.test(u.code); }).map(function (u) { return { code: u.code, n: u.routes.length, best: u.best && u.best.name, hit: u.best && u.best.hit }; });
  out.free = (L.linkCamps || []).map(function (c) { return c.name; }).filter(function (n) { return /7|9/.test(n); });
  // 연결
  out.link = adm_slaCampLink(tk, { code: 'F_SSG9', campId: cS });
  var rows = slaAll_().filter(function (o) { return o.period === '2031-11-25'; });
  out.campsS = rows.filter(function (o) { return o.cpCamp === 'F_SSG9'; }).map(function (o) { return o.camp + '|' + o.key.split('|')[1]; });
  out.swn = rows.filter(function (o) { return o.cpCamp === 'SWN_9'; }).map(function (o) { return o.camp; });
  out.cp = readAll_(SH.CAMPS).filter(function (c) { return c.id === cS; })[0].cpCode;
  out.unk2 = (adm_slaList(tk, 24).unmapped || []).map(function (u) { return u.code; });
  out.dup = adm_slaCampLink(tk, { code: 'F_SSG9', campId: cW });
  out.def = adm_slaCampLink(tk, { code: 'AYG_1', campId: cW });
  // 다음 업로드는 바로 F_삼성7 로
  adm_slaSave(tk, { from: '2031-06-01', to: '2031-12-25', file: 's2.xlsx', rows: sr.slice(0, 2) });
  out.next = slaAll_().filter(function (o) { return o.period === '2031-12-25' && o.cpCamp === 'F_SSG9'; }).map(function (o) { return o.camp; });
  // 캠프 정보에서 코드 지움 → 되돌림
  var cc = readAll_(SH.CAMPS).filter(function (c) { return c.id === cS; })[0];
  adm_campSave(tk, { id: cS, name: cc.name, address: '', memo: '', cpCode: '' });
  out.back = slaAll_().filter(function (o) { return o.period === '2031-11-25' && o.cpCamp === 'F_SSG9'; }).map(function (o) { return o.camp; });
  // 캠프 정보에서 다시 넣음 → 다시 맞춤
  adm_campSave(tk, { id: cS, name: cc.name, address: '', memo: '', cpCode: 'f_ssg9' });
  out.again = slaAll_().filter(function (o) { return o.period === '2031-11-25' && o.cpCamp === 'F_SSG9'; }).map(function (o) { return o.camp; });
  out.keys = slaAll_().filter(function (o) { return o.period === '2031-11-25'; }).length;
  // 화면 시험용: 다시 풀어 둠 (ts727-browser 가 [연결] 을 누름)
  adm_slaCampLink(tk, { code: 'F_SSG9', undo: true });
} finally { requireAdmin_ = oa; }
out;`);
  ok(a.save && a.save.ok, '1 SLA 저장 (모르는 코드 ' + (a.save && a.save.unknownCamps || []).join(',') + ')');
  const u = (a.unk || []).find((x) => x.code === 'F_SSG9'), w = (a.unk || []).find((x) => x.code === 'SWN_9');
  ok(u && u.n === 8 && u.best === 'F_삼성7' && u.hit === 8, '2 F_SSG9 → 추천 F_삼성7 · 8/8 ' + JSON.stringify(u));
  ok(w && !w.best, '3 SWN_9 (1개 · 두 캠프에 비슷) → 추천 없음 (고르기만) ' + JSON.stringify(w));
  ok(a.link && a.link.ok && a.link.changed === 8 && a.link.camp === 'F_삼성7', '4 [연결] → SLA 8줄 고침 ' + JSON.stringify(a.link));
  ok(a.campsS && a.campsS.length === 8 && a.campsS.every((x) => x === 'F_삼성7|F_삼성7'), '5 캠프 · 키 모두 F_삼성7');
  ok(a.swn && a.swn.join() === 'SWN_9', '6 같은 라우트(905C)라도 다른 코드 줄은 그대로');
  ok(a.cp === 'F_SSG9', '7 캠프 정보 쿠팡 캠프코드 = F_SSG9');
  ok(a.unk2 && a.unk2.indexOf('F_SSG9') < 0, '8 연결 뒤 목록에서 빠짐 ' + (a.unk2 || []).join(','));
  ok(a.dup && a.dup.ok === false, '9 같은 코드를 다른 캠프에 → 막음 ' + (a.dup && a.dup.msg));
  ok(a.def && a.def.ok === false, '10 기본 코드표 코드(AYG_1) → 막음 ' + (a.def && a.def.msg));
  ok(a.next && a.next.length === 2 && a.next.every((x) => x === 'F_삼성7'), '11 다음 SLA 업로드는 바로 F_삼성7');
  ok(a.back && a.back.length === 8 && a.back.every((x) => x === 'F_SSG9'), '12 캠프 정보에서 코드 지우면 지난 줄 되돌림');
  ok(a.again && a.again.every((x) => x === 'F_삼성7'), '13 캠프 정보에서 다시 넣으면 다시 맞춤 (소문자도)');
  ok(a.keys === 9, '14 줄 수 그대로 (8+1, 키 겹침 없음) ' + a.keys);
})();
