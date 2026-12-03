// (S484) 이슈 등록 창 미리 보기 상자: 결과를 안 골랐을 때(S482 「기록만」) 앞에 올 글이 없어 맨 앞에 줄바꿈만 남아 빈 줄이 보이던 것
//  사용: node sbtest/ts484.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const m = /\n {4}\$\('#isMCell'\)\.innerHTML = ([\s\S]*?);\n {2}\}\n {2}function isOpen/.exec(A);
ok(!!m, '0 미리 보기 상자를 채우는 줄을 찾음');
const helper = (/\n {2}const isNoBr = [^\n]*/.exec(A) || [''])[0];
if (m) {
  let f;
  try { f = new Function('old', 'put', 'ISM', 'subLine', 'now', 'esc', 'isMd0', 'IS', 'span', '$', helper + '\n return ' + m[1] + ';'); } catch (e) { ok(false, '0-1 조각을 돌리지 못함 — ' + e); }
  if (f) {
    const esc = (v) => String(v), $ = (now) => () => ({ textContent: now });
    const run = (old, put, res, sub, now) => f(old, put, { res: res }, sub, now, esc, (d) => d, { ruleFrom: '2026-11-01' }, '12/3', $(now));
    const a = run(false, '', '', '', '지금 12/3 칸: (빈 칸)');
    ok(!/^<br>/.test(a) && /지금 12\/3 칸/.test(a), '1 결과를 안 고르면 상자가 빈 줄 없이 「지금 … 칸」으로 시작 — ' + a.slice(0, 30));
    const b = run(false, '미입차', '미입차', '', '지금 12/3 칸: 200AB');
    ok(/^기사스케줄 12\/3 칸 → <b>미입차<\/b>/.test(b) && /<br>지금 12\/3 칸: 200AB$/.test(b), '2 결과를 고르면 예전 그대로(바뀌는 칸 → 줄바꿈 → 지금 칸)');
    const c = run(false, '', '', '<br>기사1 12/3 칸 → <b>200AB</b> 자동 배정', '');
    ok(!/^<br>/.test(c) && /^기사1/.test(c), '3 대신 뛴 기사 줄만 있을 때도 빈 줄 없이 시작');
    ok(run(false, '', '', '', '') === '', '4 보여 줄 것이 없으면 빈 상자');
  }
}
ok.end();
