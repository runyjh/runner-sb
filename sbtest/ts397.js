// (S397) 「🔁 다시 모집」 알림: 기사가 올린 일감은 확정 기사가 취소하면 다른 지원자의 지원이 저절로 되살아나(S137) 알림을 눌러 지원하면 「이미 지원했습니다」 → 그 기사들에게는 「지원은 그대로 살아 있습니다 …」
//  사용: node sbtest/ts397.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const t = s.J("[PM_ALERT_TEXT.reopen({ date: '2026-12-04', route: '205AB', camp: '삼성1' }, 'keep'), PM_ALERT_TEXT.reopen({ date: '2026-12-04', route: '205AB', camp: '삼성1' }, '')]");
ok(/지원은 그대로 살아 있습니다/.test(t[0][1]) && /지원을 취소해 주세요/.test(t[0][1]), '되살아난 기사: ' + t[0][1]);
ok(/다시 지원해 주세요/.test(t[1][1]) && !/살아 있습니다/.test(t[1][1]), '그 밖(사무실 일감 · 다시 모집 단추)은 예전 글: ' + t[1][1]);
const src = require('fs').readFileSync(require('path').join(process.argv[2], 'src', 'Pumasi.gs'), 'utf8');
ok(/if \(!j\.byOffice\) writeFields_\(SH\.PAPP, x\._row, \{ status: PAST\.APPLY[^\n]*\n\s*out\.push\(pmA_\(x\.driverId, x\.name, j, 'reopen', j\.byOffice \? '' : 'keep'\)\)/.test(src), '확정 기사가 취소할 때 지원을 되살린 기사에게만 keep');
const b = s.J("(function () { var a = pmA_('d1', '기사0', { id: 'J1', date: '2026-12-04', route: '205AB' }, 'reopen', 'keep'); return [a.w, PM_ALERT_TEXT[a.kind]({ date: '2026-12-04', route: '205AB' }, a.w)[1]]; })()");
ok(b[0] === 'keep' && /살아 있습니다/.test(b[1]), '알림을 묶어 다시 쓸 때도(w) 같은 글');
ok.end();
