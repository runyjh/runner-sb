// (S264) 대시보드 「자료 크기가 한도에 가까움」: 수파베이스판에는 없는 「한 값 9KB · 전체 500KB」 한도로 경고하던 것 → 실제로 느려질 크기(한 값 50KB · 전체 2MB)에서만
//  사용: node sbtest/ts264.js <runner-allinone 폴더>   (TZ=UTC)
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const warnOf = (props) => {
  const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate });
  ['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
  Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1' }, props);
  const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
  fresh().ensureColumns_();
  return JSON.parse(fresh().__sbEval('JSON.stringify(sizeInfo_().warn)'));
};
let w = warnOf({ CHECK_REPORTS: '가'.repeat(3200), APP_STATE: 'y'.repeat(8275) });
ok(!w.some((x) => /CHECK_REPORTS|APP_STATE/.test(x)), '1 9.6KB · 8.3KB 저장값은 경고 안 함 ' + JSON.stringify(w));
w = warnOf({ BIG_ONE: 'y'.repeat(60000) });
ok(w.some((x) => /BIG_ONE/.test(x)) && !w.some((x) => /9KB/.test(x)), '2 60KB 저장값은 경고 · 「9KB 한도」라는 말은 없음 ' + JSON.stringify(w));
w = warnOf({ A1: 'y'.repeat(45000), A2: 'y'.repeat(45000), A3: 'y'.repeat(45000), A4: 'y'.repeat(45000), A5: 'y'.repeat(45000), A6: 'y'.repeat(45000), A7: 'y'.repeat(45000), A8: 'y'.repeat(45000), A9: 'y'.repeat(45000), A10: 'y'.repeat(45000) });
ok(!w.some((x) => /설정 저장 공간/.test(x)), '3 전체 450KB 는 경고 안 함 (500KB 한도는 구글 판의 것)');
console.log(process.exitCode ? '문제 있음' : '모두 통과');
