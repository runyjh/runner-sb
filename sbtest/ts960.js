// (S960) 「처음 가는 노선」 알림: 번호만 바뀐 노선(이관)은 옛 번호로 다닌 기사에게 안 감 · 정말 처음인 기사에게는 감
//  사용: node sbtest/ts960.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
let s = fs.readFileSync(path.join(__dirname, 'ts955.js'), 'utf8'); s = s.slice(0, s.indexOf('const job = (id)')); // ts955 와 같은 준비 (캠프 · 기사 · 스케줄)
new Function('require', 'process', '__dirname', s + `
let r = call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '527', toNum: '627', date: DAYS[5], toCampId: C1 }, false]);
call('adm_schSave', [tok, [{ row: D.X, date: DAYS[5], value: '627B', old: '휴무' }]]);
const find = (d) => J("frFind_('" + d + "').map(function (x) { return [x.id, x.newCamp, x.units.join()]; })");
clock(DAYS[4] + 'T18:00:00'); let L = find(DAYS[5]);
rep(r.ok && !L.some((x) => x[0] === D.P), '1', '적용 전날 저녁(번호만 바뀐 기사)에는 알림 없음 ' + JSON.stringify(L.filter((x) => x[0] === D.P)));
rep(L.some((x) => x[0] === D.X && x[1] === true), '2', '정말 처음인 기사에게는 그대로');
clock(DAYS[5] + 'T18:00:00'); L = find(DAYS[6]); rep(!L.some((x) => x[0] === D.P), '3', '적용 뒤에도 알림 없음');
call('adm_schSave', [tok, [{ row: D.P, date: DAYS[7], value: '530A', old: '627AB' }]]); clock(DAYS[6] + 'T18:00:00'); L = find(DAYS[7]);
rep(L.some((x) => x[0] === D.P && x[2] === '530A'), '4', '다른 노선으로 가면 알림 ' + JSON.stringify(L.filter((x) => x[0] === D.P)));
console.log(R.every(Boolean) ? '\\n모두 정상 / ' + R.length : '\\n문제 있음'); process.exit(R.every(Boolean) ? 0 : 1);
`)(require, process, __dirname);
