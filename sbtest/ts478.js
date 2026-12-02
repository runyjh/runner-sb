// (S478) 올인원 산재/고용 「연간」 · 계산서 「연간」 표: 줄을 「미신고(미발행) 많은 순」으로 매번 다시 세워,
//  한 기사의 칸을 누르면 그 줄이 바로 아래로 내려가고 같은 자리의 다음 누름이 다른 기사 칸에 들어가던 것(엉뚱한 기사가 신고 완료로 저장됨)
//  → 칸을 눌러 바꾸는 동안(keep 에 줄이 있는 동안)에는 처음 순서를 그대로 둠 · 탭을 바꾸거나 새로 받으면 다시 많은 순
//  사용: node sbtest/ts478.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const one = (re) => { const m = re.exec(A); return m ? m[0] : ''; };
const iy = one(/\n {4}list = [^\n]*cellsOf\(b, 'no'\)\.length - cellsOf\(a, 'no'\)\.length[^\n]*/);
const ey = one(/\n {4}list = [^\n]*noCells\(b\)\.length - noCells\(a\)\.length[^\n]*/);
ok(iy && ey, '0 두 연간 표의 정렬 줄을 찾음');
let helper = ''; try { helper = D.fnSrc(A, 'function yrOrd(') || ''; } catch (e) { helper = ''; }
const mk = (line, cntName) => {
  // 정렬 줄을 그대로 돌림: 칸을 누를 때처럼 keep 에 넣고 미신고 수를 줄인 뒤 다시 그림
  const f = new Function('Y', 'all', 'list', 'cnt', helper + '\nconst cellsOf = (d) => ({ length: cnt(d) }), noCells = (d) => ({ length: cnt(d) }); const IY = Y, EY = Y;' + line + '\nreturn list;');
  return (Y, all, cnt) => f(Y, all, all.slice(), cnt).map((d) => d.acct);
};
[['산재/고용 연간', iy], ['계산서 연간', ey]].forEach(([nm, line]) => {
  if (!line) return;
  let run; try { run = mk(line); } catch (e) { return ok(false, nm + ' 조각을 돌리지 못함 — ' + e); }
  const all = [{ acct: 'c', name: '기사3', no: 1 }, { acct: 'a', name: '기사2', no: 2 }, { acct: 'b', name: '기사0', no: 1 }];
  const Y = { keep: new Set() }, cnt = (d) => d.no;
  let o1; try { o1 = run(Y, all, cnt); } catch (e) { return ok(false, nm + ' 돌리다 오류 — ' + e); }
  ok(o1.join() === 'a,b,c', nm + ' 1 처음에는 미신고 많은 순 · 같으면 이름순 — ' + o1);
  Y.keep.add('a'); all[1].no = 1; // 기사2 의 9월 칸을 눌러 신고 완료로
  const o2 = run(Y, all, cnt);
  ok(o2[0] === 'a' && o2.join() === 'a,b,c', nm + ' 2 칸을 누른 뒤에도 그 줄이 제자리(다음 누름이 같은 기사에게) — ' + o2);
  all[1].no = 0; const o3 = run(Y, all, cnt);
  ok(o3.join() === 'a,b,c', nm + ' 3 모두 신고해도 탭을 바꾸기 전까지 제자리 — ' + o3);
  Y.keep.clear(); const o4 = run(Y, all, cnt); // 탭을 바꾸거나 새로 받으면
  ok(o4.join() === 'b,c,a', nm + ' 4 탭을 바꾸면(keep 비움) 다시 많은 순 — ' + o4);
  Y.keep.add('b'); all.push({ acct: 'z', name: '가', no: 5 }); const o5 = run(Y, all, cnt);
  ok(o5.join() === 'b,c,a,z', nm + ' 5 순서에 없던 줄은 맨 뒤 — ' + o5);
});
ok.end();
