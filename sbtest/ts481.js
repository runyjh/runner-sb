// (S481) 올인원 산재/고용 신고 「월별」의 「미신고」 · 「신고 완료」 탭, 계산서 발행 체크 「월별」의 「미발행」 · 「발행 완료」 탭:
//  줄의 [미신고 ↔ 신고 완료] · [미발행 ↔ 발행 완료] 단추를 누르면 그 줄이 바로 탭에서 사라지고 아래 줄이 올라와,
//  같은 자리의 다음 누름(두 번 누름)이 다른 기사를 신고 완료 · 발행 완료로 저장하던 것 → 방금 누른 줄은 탭을 바꾸거나 새로 받을 때까지 남김 (연간 표 S478 의 keep 과 같은 장치)
//  사용: node sbtest/ts481.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const ir = /\n {4}const list0 = all\.filter\(\(x\) => ([^\n]*?) &&\n/.exec(A);
const ev = /\n {4}const list = all\.filter\(\(x\) => (\(EV\.tab === '전체'[^\n]*?) &&\n/.exec(A);
ok(ir && ev, '0 두 표의 줄 고르기 식을 찾음');
if (ir && ev) {
  try {
    const IR = { tab: '미신고', keep: new Set() }, irTarget = () => true, irEnrSt = () => '';
    const fi = new Function('IR', 'irTarget', 'irEnrSt', 'x', 'return ' + ir[1] + ';');
    const rows = [{ acct: 'a', done: false }, { acct: 'b', done: false }, { acct: 'c', done: true }];
    const vis = () => rows.filter((x) => fi(IR, irTarget, irEnrSt, x)).map((x) => x.acct).join();
    ok(vis() === 'a,b', '1 산재/고용 「미신고」 탭: 처음에는 미신고만 — ' + vis());
    rows[0].done = true; IR.keep.add('a');
    ok(vis() === 'a,b', '2 방금 신고 완료로 누른 줄은 그 자리에 남음 — ' + vis());
    IR.tab = '신고 완료'; IR.keep.clear(); ok(vis() === 'a,c', '3 탭을 바꾸면(비움) 그 탭의 줄만 — ' + vis());
    rows[2].done = false; IR.keep.add('c'); ok(vis() === 'a,c', '4 「신고 완료」 탭에서 미신고로 돌린 줄도 남음 — ' + vis());
  } catch (e) { ok(false, '산재/고용 조각을 돌리지 못함 — ' + e); }
  try {
    const EV = { tab: '미발행', keep: new Set() }, evState = (x) => (x.done ? 'ok' : 'no'), gap = [];
    const fe = new Function('EV', 'evState', 'gap', 'x', 'return ' + ev[1] + ';');
    const rows = [{ acct: 'a', done: false }, { acct: 'b', done: false }, { acct: 'c', done: true }];
    const vis = () => rows.filter((x) => fe(EV, evState, gap, x)).map((x) => x.acct).join();
    ok(vis() === 'a,b', '5 계산서 「미발행」 탭: 처음에는 미발행만 — ' + vis());
    rows[0].done = true; EV.keep.add('a');
    ok(vis() === 'a,b', '6 방금 발행 완료로 누른 줄은 그 자리에 남음 — ' + vis());
    EV.keep.clear(); ok(vis() === 'b', '7 비우면 미발행만 — ' + vis());
  } catch (e) { ok(false, '계산서 조각을 돌리지 못함 — ' + e); }
  ok(/x\.savedBosu = x\.done \? x\.bosu : 0;\n {4}IR\.keep\.add\(x\.acct\); renderInsRep\(\);/.test(A) && /\n {4}EV\.keep\.add\(x\.acct\); renderEinv\(\);\n {4}evSave\(\[x\]\)/.test(A), '8 단추를 누르면 그 줄을 남길 줄로 적음');
  ok(/IR\.tab = b\.dataset\.irt; IR\.keep\.clear\(\);/.test(A) && /EV\.tab = b\.dataset\.evt; EV\.keep\.clear\(\);/.test(A) && /IR\.info = r; IR\.keep\.clear\(\);/.test(A) && /EV\.info = r; EV\.keep\.clear\(\);/.test(A), '9 탭을 바꾸거나 새로 받으면 비움');
}
ok.end();
