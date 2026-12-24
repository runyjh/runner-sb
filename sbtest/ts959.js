// (S959) 시트가 가득 찬 뒤(줄을 지우면 전체 줄 수도 줄어듦)에도 이슈 · 노선 미입차 · 미수행 용차가 저장되는지
//  사용: node sbtest/ts959.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
let s = fs.readFileSync(path.join(__dirname, 'ts955.js'), 'utf8'); s = s.slice(0, s.indexOf('const job = (id)')); // ts955 와 같은 준비 (캠프 · 기사 · 스케줄)
new Function('require', 'process', '__dirname', s + `
const full = (book, name) => { const t = S.book(book).tabs.find((x) => x.name === name); if (t) t.maxRows = t.rows.length; return !!t; };
const save = (k, d) => call('adm_schIssueSave', [tok, { id: '', driverId: D[k], date: d, end: d, result: '노쇼', cut: '', kind: '차량고장', reason: 'r', sub: '', subWho: '', force: true }]);
let r = save('P', DAYS[0]); const had = full('sch', 'issues'); r = save('P', DAYS[2]);
rep(had && r.ok, '1', '이슈 표가 가득 차도 저장 ' + (r.msg || ''));
const n = J("schIssues_().length"); rep(n === 2, '2', '이슈 ' + n + '건');
const more = J("(function () { var sh = schSS_().insertSheet('가득'); sh.getRange(1, 1, 1, 1).setValues([['a']]); sh.deleteRows(2, sh.getMaxRows() - 1); var r = nextRow_(sh, 3); sh.getRange(r, 1, 3, 1).setValues([['1'], ['2'], ['3']]); return [r, sh.getLastRow()]; })()");
rep(more[0] === 2 && more[1] === 4, '3', '여러 줄 이어 적기 ' + more);
console.log(R.every(Boolean) ? '\\n모두 정상 / ' + R.length : '\\n문제 있음'); process.exit(R.every(Boolean) ? 0 : 1);
`)(require, process, __dirname);
