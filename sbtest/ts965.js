// (S965) 한 기사가 같은 날 두 이슈에 걸린 뒤(두 명을 대신 뜀 · 대신 뛸 기사가 노쇼) 어느 순서로 지워도 모든 칸이 처음 값으로
//  사용: node sbtest/ts965.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'ts955.js'), 'utf8'); // 준비(캠프 · 기사 · 도우미)는 ts955 와 같음
eval(src.slice(src.indexOf("const path = "), src.indexOf('// 1 선착순')).replace("const path = require('path');", '').replace(/(^|; )(const|let) /gm, "$1var ").replace(/require\('\.\//g, "require(__dirname + '/"));
const N = Object.keys(NM), dt = DAYS[2], snap = () => N.map((k) => cell(D[k], dt)).join('|'), s0 = snap();
var iss = (k, result, subK, d2) => { const r = call('adm_schIssueSave', [tok, { id: '', driverId: D[k], date: dt, end: d2 || dt, result, cut: '', kind: '차량고장', reason: 'r', sub: subK ? '업체백업' : '', subWho: subK ? D[subK] : '', force: true }]); return r.issue.id; };
const del = (id) => call('adm_schIssueDel', [tok, id]);
const left = () => J("schIssues_().length");
const run = (name, mk) => { [0, 1].forEach((rev) => { const ids = mk(), mid = snap(); if (!rev) ids.reverse(); const oks = ids.map((i) => del(i).ok).join(); rep(oks === 'true,true' && snap() === s0 && left() === 0, name + (rev ? ' · 먼저 넣은 것부터' : ' · 나중 것부터') + ' 지움', mid + ' → ' + snap() + ' 남은 이슈 ' + left()); J("schIssues_().map(function (x) { return x.id; })").forEach(del); call('adm_schSave', [tok, N.map((k, i) => ({ row: D[k], date: dt, value: s0.split('|')[i], old: cell(D[k], dt) }))]); }); };
run('1 X 가 P 와 W 를 대신 뜀', () => [iss('P', '노쇼', 'X'), iss('W', '노쇼', 'X')]);
run('2 X 가 P 를 대신 뛰기로 했다가 X 도 노쇼', () => [iss('P', '노쇼', 'X'), iss('X', '노쇼', '')]);
run('3 노쇼인 X 를 P 대신 뛰게 함', () => [iss('X', '노쇼', ''), iss('P', '노쇼', 'X')]);
{ const a = iss('P', '노쇼', 'X'), b = iss('W', '노쇼', 'X'), c = iss('P', '병가', 'Y'); del(b); const x = cell(D.X, dt); del(c); rep(x === '휴무' && snap() === s0, '4 P 의 대신 뛸 기사를 새 이슈로 바꾼 뒤', x + ' → ' + snap()); }
{ iss('P', '노쇼', 'X'); const b = iss('W', '노쇼', 'X'), c = iss('P', '병가', 'X'); const o1 = del(c).ok, o2 = del(b).ok; rep(o1 && o2 && snap() === s0, '4-2 같은 기사로 새 이슈를 다시 넣은 뒤', snap()); }
// 5 노선 이관 뒤 스케줄 화면을 열기 전(시트의 기본노선 사본이 옛 번호)에도 「출근」 날 품앗이를 맡기면 휴무로
{ let r = call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '527', toNum: '627', date: '2026-11-21', toCampId: C1 }, false]); clock('2026-11-21T08:00:00'); ev('rcApplyDue_(); 1');
  call('adm_schSave', [tok, [{ row: D.P, date: DAYS[4], value: '출근', old: cell(D.P, DAYS[4]) }]]);
  ev("(function () { const sh = schSheet_(), h = schHeader_().fixed, L = sh.getDataRange().getValues(); L.forEach(function (x, i) { if (x[h['행ID']] === '" + D.P + "') sh.getRange(i + 1, h['기본노선'] + 1).setValue('527AB'); }); return 1; })()");
  const g = call('api_pmGive', [T.P, { date: DAYS[4], codes: ['627A', '627B'], price: 1100, pick: '선착순' }]), ap = call('api_pmApply', [T.X, (g.ids || [])[0], '']);
  rep(r.ok && ap.confirmed === true && cell(D.P, DAYS[4]) === '휴무', '5 이관 뒤 「출근」 날을 맡기면 휴무', JSON.stringify([r.msg, g.msg, ap.msg, cell(D.P, DAYS[4])])); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
