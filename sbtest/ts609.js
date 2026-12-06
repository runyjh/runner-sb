// (S609) 업무스케줄 메모는 기사스케줄 비고 줄에도 보이는데(S118), 업무스케줄(올인원) · 기사앱 직함자 쪽에서 메모를 쓰거나 고치거나 지워도
//  기사스케줄 영역의 「바뀐 때」가 안 올라가 다른 창에 열어 둔 기사스케줄 비고 줄이 옛 글 그대로였음 (비고 칸에서 고칠 때만 올라갔음)
//  → 메모 추가 · 수정 · 완료 체크 · 삭제도 기사스케줄 영역을 올림 (열어 둔 창이 다시 받음)
//  사용: node sbtest/ts609.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-07T10:00:00+09:00');
const T = JSON.stringify(s.tok);
const reset = () => s.J("(function(){ var sp = PropertiesService.getScriptProperties(); sp.setProperty('FS_AREAS', '{}'); if (fsDirty_.done) fsDirty_.done.ar = null; _props = null; return 1; })()");
const live = () => s.J('adm_live(' + T + ')');
// 0) 바탕: 비고 칸에서 고치면 올라감 (예전부터)
reset();
s.J('adm_schSave(' + T + ', ' + JSON.stringify([{ row: 'NOTE1', date: '2026-12-08', value: '비고 칸에서 씀', old: '' }]) + ')');
ok(live().schAt > 0, '0 비고 칸에서 고치면 기사스케줄 영역이 올라감 (예전부터)');
// 1) 업무스케줄에서 새 메모
reset(); ok(!live().schAt, '1 바탕: 영역 시각 비움');
let r = s.J('adm_memoSave(' + T + ", { date: '2026-12-09', content: '차량 점검' })");
ok(r.ok && live().schAt > 0, '2 새 메모 → 기사스케줄 영역이 올라감');
ok(live().schBy === '-', '3 바꾼 사람 칸은 「-」 (칸 저장의 「내가 방금 저장한 것」 판단에 걸리지 않게 · ' + live().schBy + ')');
const id = r.memo.id;
ok((s.J('adm_schWeek(' + T + ", '2026-12-06').notes")[0].cells || {})['2026-12-09'] === '차량 점검', '4 그 메모는 기사스케줄 비고 줄에 보임');
// 2) 고치기 · 완료 체크
reset(); s.J('adm_memoSave(' + T + ', { id: ' + JSON.stringify(id) + ", content: '차량 점검 (오후)' })"); ok(live().schAt > 0, '5 메모 고침');
reset(); s.J('adm_memoSave(' + T + ', { id: ' + JSON.stringify(id) + ', done: true })'); ok(live().schAt > 0, '6 완료 체크 (비고 줄 끝의 ✓)');
// 3) 바뀐 것 없는 저장은 안 올림
reset(); s.J('adm_memoSave(' + T + ', { id: ' + JSON.stringify(id) + ' })'); ok(!live().schAt, '7 바뀐 것 없는 저장은 그대로');
// 4) 지우기
reset(); r = s.J('adm_memoDelete(' + T + ', ' + JSON.stringify(id) + ')'); ok(r.ok && live().schAt > 0, '8 메모 지움');
reset(); s.J('adm_memoDelete(' + T + ', ' + JSON.stringify(id) + ')'); ok(!live().schAt, '9 이미 지워진 메모는 그대로');
// 5) 기사앱 직함자가 쓴 메모 · 앞사람 아이디가 남지 않음
s.J("(function(){ var o = driverById_('d1'); writeFields_(SH.DRIVERS, o._row, { title: '운영자' }); forgetDriver_(o); return 1; })()");
const ds = JSON.stringify(s.J("createSession_('d1', false).token"));
reset(); s.J('adm_schSave(' + T + ', ' + JSON.stringify([{ row: 'NOTE1', date: '2026-12-10', value: '가', old: '' }]) + ')');
const by0 = live().schBy;
r = s.J('api_memoSave(' + ds + ", { date: '2026-12-11', content: '직함자가 씀' })");
ok(r.ok && live().schAt > 0 && live().schBy !== by0, '10 기사앱 직함자 메모도 올림 · 앞사람 아이디(' + by0 + ')를 남기지 않음 (' + live().schBy + ')');
// 6) 화면: 이 창이 방금 메모를 고쳤으면(휴대폰 홈의 완료 체크 등) 다시 받은 뒤 비고 줄이 바뀐 것은 「기사스케줄이 바뀌었습니다」로 알리지 않음 (다른 칸이 바뀐 것은 그대로 알림)
(async () => {
  const F = require('./_fakedom.js'), ad = F.read(process.argv[2], 'Admin.html');
  const src = F.fnSrc(ad, 'function liveSched() {'), D = '2026-12-08';
  const run = async (mine, next) => {
    const td = { classList: { add() {}, remove() {} }, offsetWidth: 0 };
    const B = { currentView: 'sched', sEdit: null, document: { hidden: false }, window: { scrollY: 0, scrollTo() {} }, sPending: {}, toasts: [], toast: (m) => B.toasts.push(m), LIVE: { memoMine: mine ? Date.now() - 30000 : 0 },
      SD: { start: '2026-12-06', dates: [D], cells: { NOTE1: { [D]: '차량 점검' }, d1: { [D]: '출근' } } }, srows: [{ kind: 'n', row: 'NOTE1' }, { kind: 'd', row: 'd1' }],
      $: () => ({ scrollLeft: 0, querySelector: () => td }), loadSched: () => { B.SD.cells = next; return Promise.resolve(); }, JSON, Date, Object };
    F.run(src + '\nscope.liveSched = liveSched;', B); B.liveSched(); await F.tick();
    return B;
  };
  let B = await run(true, { NOTE1: { [D]: '차량 점검 ✓' }, d1: { [D]: '출근' } });
  ok(B.toasts.length === 0 && !B.LIVE.memoMine, '11 내가 고친 메모로 비고 줄만 바뀜 → 안내 없음 (' + JSON.stringify(B.toasts) + ')');
  B = await run(true, { NOTE1: { [D]: '차량 점검 ✓' }, d1: { [D]: '휴무' } });
  ok(B.toasts.length === 1 && /1칸/.test(B.toasts[0]), '12 그 사이 다른 사람이 기사 칸을 고쳤으면 그 칸은 알림 (' + JSON.stringify(B.toasts) + ')');
  B = await run(false, { NOTE1: { [D]: '차량 점검 ✓' }, d1: { [D]: '출근' } });
  ok(B.toasts.length === 1 && /1칸/.test(B.toasts[0]), '13 다른 사람이 고친 메모는 예전처럼 알림');
  ok(/if \(fn === 'adm_memoSave' \|\| fn === 'adm_memoDelete'\) LIVE\.memoMine = Date\.now\(\);/.test(F.fnSrc(ad, 'async function api(fn, ...args) {')), '14 이 창이 메모를 저장 · 삭제할 때 적어 둠');
  ok.end();
})();
