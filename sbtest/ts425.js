// (S425) 올인원 확인 기록: 퇴사일이 지난 기사가 공지 「안 본 사람」 · 스케줄/허위 배송 「미확인」 · 「3일 넘게 앱 안 연 사람」에 세어짐 (알림은 그 기사에게 안 감 — seenUnseen_ 이 뺌) → 서버가 gone 을 내려 주고 화면이 수에서 뺌
//  사용: node sbtest/ts425.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
s.ev("(function () { var o = driverById_('d2'); writeFields_(SH.DRIVERS, o._row, { workStatus: '퇴사', leaveDate: '2026-11-20' }); forgetDriver_(o); o = driverById_('d3'); writeFields_(SH.DRIVERS, o._row, { workStatus: '퇴사', leaveDate: '2026-12-20' }); forgetDriver_(o); return 1; })()");
const r = s.J("adm_seenList(" + JSON.stringify(s.tok) + ")");
const g = {}; (r.drivers || []).forEach((d) => { g[d.id] = d.gone; });
ok(r.ok && g.d2 === 1 && !g.d1 && !g.d3, '서버: 퇴사일이 지난 기사만 gone (퇴사 예정은 아님) — ' + JSON.stringify(g));
const ad = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
const ln = (re) => { const m = ad.split('\n').filter((x) => re.test(x)); if (m.length !== 1) throw new Error('줄을 못 찾음 ' + re + ' ' + m.length); return m[0]; };
const f = new Function('D', 'drv', 'byId', 'rows', 'opens', 'dayGap',
  ln(/^    const tgt = \(n\) => drv\.filter/) + '\n' + ln(/^    const sch = rows\.filter.*schOpen = /) + '\n' + ln(/^    const fk = rows\.filter.*fkOpen = /) + '\n' + ln(/^      const staleL = drv\.filter/) +
  '\nreturn { tgt: tgt({ targets: [], targetDrv: [] }).map((x) => x.id), tgt2: tgt({ targets: [], targetDrv: ["d2"] }).map((x) => x.id), sch: schOpen.map((x) => x.d), schAll: sch.length, fk: fkOpen.map((x) => x.d), fkAll: fk.length, stale: staleL.map((x) => x.id) };');
const drv = [{ id: 'd1', camp: '군포1' }, { id: 'd2', camp: '군포1', gone: 1 }, { id: 'd3', camp: '군포1' }], byId = new Map(drv.map((x) => [x.id, x]));
const rows = [{ k: 'sch', d: 'd1', key: '2026-12-05' }, { k: 'sch', d: 'd2', key: '2026-12-05' }, { k: 'fake', d: 'd2', key: 'W|1' }, { k: 'fake', d: 'd3', key: 'W|1' }, { k: 'fake', d: 'zz', key: 'W|1' }];
const o = f({ today: '2026-12-01' }, drv, byId, rows, new Map(), () => null);
ok(JSON.stringify(o.tgt) === '["d1","d3"]' && JSON.stringify(o.tgt2) === '[]', '화면: 공지 대상(안 본 사람 · 본 사람)에서 퇴사일 지난 기사를 뺌 — ' + JSON.stringify(o.tgt));
ok(JSON.stringify(o.sch) === '["d1"]' && o.schAll === 2, '화면: 스케줄 미확인 수에서 뺌 (전체 기록에는 남음) — ' + JSON.stringify(o.sch));
ok(JSON.stringify(o.fk) === '["d3"]' && o.fkAll === 3, '화면: 허위 배송 미확인 수에서 뺌 — ' + JSON.stringify(o.fk));
ok(JSON.stringify(o.stale) === '["d1","d3"]', '화면: 3일 넘게 앱 안 연 사람에서 뺌 — ' + JSON.stringify(o.stale));
ok.end();
