// (S270) 품앗이: 기사를 못 구한 채 배차일이 지난 일감은 화면에 「모집 실패」 (저장된 상태는 그대로)
//  사용: node sbtest/ts270.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const ev = (src) => fresh().__sbEval(src);
KDate.__setClock(() => Date.parse('2026-11-29T12:00:00+09:00'));
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const v = (st, date, kind) => ev("pmView_({ status: " + JSON.stringify(st) + ", date: '" + date + "', kind: '" + (kind || '야간') + "' }, '2026-11-29')");
t(v('모집 중', '2026-11-26') === '모집 실패' && v('배차 협의중', '2026-11-26') === '모집 실패', '1 모집 중 · 협의중인 채 배차일이 지남 → 모집 실패');
t(v('모집 중', '2026-12-04') === '모집 중' && v('배차 협의중', '2026-12-04') === '배차 협의중', '2 아직 안 지난 일감은 그대로');
t(v('배차 확정', '2026-11-26') === '완료' && v('모집 마감', '2026-11-26') === '모집 마감' && v('취소', '2026-11-26') === '취소', '3 확정 → 완료 · 마감 · 취소는 그대로');
t(v('모집 중', '2026-11-29', '야간') === '모집 실패' && v('모집 중', '2026-11-29', '주간') === '모집 중', '4 오늘 일감: 야간은 아침 7시가 지나면 지난 것 · 주간은 오늘까지 모집');
const A = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8'), I = fs.readFileSync(path.join(SRC, 'Index.html'), 'utf8');
t(/PA_ST = \[[^\]]*'완료', '모집 실패', '모집 마감'/.test(A) && /\.p-모집실패 \{/.test(A), '5 관리자 품앗이 관리: 「모집 실패」 탭 · 배지');
t(/'모집 실패': 'closed'/.test(I) && /PM_STL = \{ '모집 실패': '모집 실패'/.test(I), '6 기사앱: 「모집 실패」 띠 (지원 버튼 없음)');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
