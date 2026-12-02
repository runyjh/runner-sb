// (S477) 퇴사일(leaveDate)은 「근무상태가 퇴사일 때만 쓰는 값」(Code.gs 기사 칸 설명 · schLeaveFrom_ · leaveStopAt_ 모두 그 규칙).
//  퇴사를 번복해 재직 · 휴직으로 돌린 기사는 옛 퇴사일이 칸에 남는데, 올인원 기사 목록의 「퇴사일」 칸과
//  정산관리 › 아이디 관리 표의 상태 이름표(「정지 · 12/3 퇴사」)가 근무상태를 안 보고 그 날짜를 그대로 보여 주던 것
//  사용: node sbtest/ts477.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const line = (re) => { const m = re.exec(A); return m ? m[0] : ''; };
const helper = line(/\n {2}const lvShown = [^\n]*/);
const dsv = line(/\n {2}const dsVal = [^\n]*/);
const cell = line(/\n {8}'<td class="sub">' \+ esc\([^\n]*lv-stop[^\n]*/);
const st = line(/\n {4}const stTxt = \(x\) => x\.status === '정지'[^\n]*\n[^\n]*/);
ok(dsv && cell && st, '0 목록 정렬 값 · 퇴사일 칸 · 아이디 표 상태 줄을 찾음');
const esc = (v) => String(v == null ? '' : v), mdTxt = (v) => Number(String(v).slice(5, 7)) + '/' + Number(String(v).slice(8, 10)), docKeys = () => [];
let dsVal, cellOf, stTxt;
try {
  dsVal = new Function('docKeys', helper + dsv + '\n return dsVal;')(docKeys);
  cellOf = new Function('esc', 'r', helper + '\n return ' + cell.trim().replace(/\+\s*$/, '') + ';');
  stTxt = new Function('esc', 'mdTxt', helper + st + '\n return stTxt;')(esc, mdTxt);
} catch (e) { ok(false, '0-1 조각을 돌리지 못함 — ' + e); }
if (dsVal && cellOf && stTxt) {
  const back = { workStatus: '', leaveDate: '2026-12-03', stopAt: '' }, rest = { workStatus: '휴직', leaveDate: '2026-12-03', stopAt: '' }, gone = { workStatus: '퇴사', leaveDate: '2026-12-03', stopAt: '' };
  const txt = (h) => String(h).replace(/<[^>]+>/g, '');
  ok(!/2026-12-03/.test(txt(cellOf(esc, back))) && !/2026-12-03/.test(txt(cellOf(esc, rest))), '1 재직 · 휴직으로 돌린 기사는 목록 「퇴사일」 칸이 빔 — ' + txt(cellOf(esc, back)) + '|' + txt(cellOf(esc, rest)));
  ok(/2026-12-03/.test(txt(cellOf(esc, gone))), '2 퇴사한 기사는 퇴사일이 그대로 보임');
  ok(dsVal(back, 'leaveDate') === '' && dsVal(gone, 'leaveDate') === '2026-12-03', '3 퇴사일로 정렬할 때도 재직 기사는 빈칸(맨 뒤)');
  ok(dsVal(back, 'workStatus') === '재직' && dsVal(gone, 'name') === '', '3-1 다른 정렬 값은 그대로');
  const a = txt(stTxt({ status: '정지', workStatus: '', leaveDate: '2026-12-03' })), b = txt(stTxt({ status: '정지', workStatus: '퇴사', leaveDate: '2026-12-03' })), c = txt(stTxt({ status: '사용', workStatus: '퇴사', leaveDate: '2026-12-03' })), d = txt(stTxt({ status: '사용', workStatus: '', leaveDate: '2026-12-03' }));
  ok(a === '정지', '4 아이디 표: 재직으로 돌린 기사의 정지 아이디에 「퇴사」가 안 붙음 — ' + a);
  ok(b === '정지 · 퇴사 · 12/3 퇴사' && c === '사용 · 12/3 퇴사 예정' && d === '사용', '5 퇴사한 기사 · 사용 중 아이디는 그대로 — ' + [b, c, d].join(' | '));
}
ok.end();
