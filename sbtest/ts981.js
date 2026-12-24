// (S981) 통장 자동 분류: 이름 규칙보다 정산 실입금 · 급여 실지급과 같은 금액이 먼저
//  사용: node sbtest/ts981.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ev } = await require('./sim-h.js')(); let bad = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  const cls = (memo, amt, io) => ev("bkClassify_({ memo: '" + memo + "', amt: " + amt + ", io: '" + (io || '출금') + "', date: '2026-12-15' }, { rules: { '김가원': { cat: '가불 지급', refName: '김가원' }, '박나준': { cat: '사업 무관', refName: 'x' }, '이다호': { cat: '운영비', refName: '이다호' } }, names: { '김가원': ['a1'], '박나준': ['b1'] }, nets: { a1: [{ month: '2026-10', id: 'a1', name: '김가원', net: 3000000 }, { month: '2026-11', id: 'a1', name: '김가원', net: 3000900 }] }, staff: { '이다호': { pay: '2000000', taxRate: '' } }, payNets: { '이다호': [1934000] }, deposits: {}, owner: '' })");
  let r = await cls('김가원', 3000900); ok('1 정산금과 같은 금액 = 기사 정산 (가까운 달)', r.cat === '기사 정산' && r.ref === '2026-11|a1' && r.status === '자동', r);
  r = await cls('김가원', 200000); ok('2 다른 금액 = 고른 규칙 그대로', r.cat === '가불 지급', r);
  r = await cls('김가원', 3000900, '입금'); ok('3 들어온 돈은 규칙 그대로', r.cat === '가불 지급', r);
  r = await cls('박나준', 500000); ok('4 정산 자료 없는 기사 = 규칙', r.cat === '사업 무관', r);
  r = await cls('이다호', 1934005); ok('5 급여 실지급 = 직원 급여', r.cat === '직원 급여' && r.refName === '이다호', r);
  r = await cls('이다호', 50000); ok('6 직원에게 보낸 다른 돈 = 규칙', r.cat === '운영비', r);
  process.exit(bad ? 1 : 0);
})();
