// (S441) 통장 내역: 올리는 창에서 「기사 정산」으로 자동 분류된 줄을 「쿠팡 입금」으로 바꾸면 이어진 값(정산월|기사)이 그대로 남음
//  → 「쿠팡 입금 확인」을 켜고 저장하면 자금 표에 달 이름이 「2026-10|d1」인 쿠팡 입금 줄이 생김. 이어진 값은 분류에 맞는 모양일 때만 받음
//  사용: node sbtest/ts441.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const base = { bank: '우리', acct4: '6789', bankName: '', time: '10:00:00', bal: 0, kind: '' };
const save = (list, opt) => s.J("adm_bankSave(" + T + ", " + JSON.stringify({ rows: list, bankName: '', opt: Object.assign({ learn: false }, opt || {}) }) + ")");
const fund = () => s.J("stlRead_('stl_fund').filter(function (x) { return x.item === '쿠팡 입금'; }).map(function (x) { return { month: x.month, amt: Number(x.amt) }; })");
const stored = (k) => s.J("stlReadMonth_('stl_bankrows', '2026-11').map(function (x) { return { key: x.key, cat: x.cat, ref: x.ref }; })").filter((x) => x.key === k)[0];
// 1) 「기사 정산」이던 줄을 「쿠팡 입금」으로 바꾼 모양 (이어진 값은 예전 그대로)
const a = Object.assign({}, base, { key: 'k-a', date: '2026-11-10', io: '입금', amt: 1234567, memo: '홍길동', cat: '쿠팡 입금', ref: '2026-10|d1', refName: '홍길동 2026년 10월 정산', status: '확인됨' });
let r = save([a], { deposit: true }); ok(r.ok, '저장 — ' + JSON.stringify(r));
ok(fund().every((x) => /^\d{4}-\d{2}$/.test(x.month)), '자금 표에 달 이름이 이상한 쿠팡 입금 줄이 안 생김 — ' + JSON.stringify(fund()));
ok(stored('k-a').ref === '', '저장된 줄의 이어진 값도 비움 — ' + JSON.stringify(stored('k-a')));
// 2) 제대로 된 값은 그대로
const b = Object.assign({}, base, { key: 'k-b', date: '2026-11-10', io: '입금', amt: 5000000, memo: '쿠팡로지스틱', cat: '쿠팡 입금', ref: '2026-10', refName: '쿠팡 2026년 10월 정산', status: '자동' });
const c = Object.assign({}, base, { key: 'k-c', date: '2026-11-12', io: '출금', amt: 300000, memo: '홍길동', cat: '기사 정산', ref: '2026-10|d1', refName: '홍길동 2026년 10월 정산', status: '자동' });
r = save([b, c], { deposit: true }); ok(r.ok && r.deposit === 1, '쿠팡 입금 1건 확인 — ' + JSON.stringify(r));
ok(fund().some((x) => x.month === '2026-10' && x.amt === 5000000), '10월 쿠팡 입금 줄에 금액');
ok(stored('k-b').ref === '2026-10' && stored('k-c').ref === '2026-10|d1', '맞는 모양의 이어진 값은 그대로');
// 3) 통장 내역 탭에서 분류를 바꾸면 예전 분류의 이어진 값은 지움 · 같은 분류로 다시 저장하면 그대로
s.J("adm_bankSetCat(" + T + ", '2026-11', " + JSON.stringify([{ key: 'k-c', cat: '쿠팡 입금', refName: '', note: '' }, { key: 'k-b', cat: '쿠팡 입금', refName: '쿠팡', note: '메모' }]) + ")");
ok(stored('k-c').ref === '' && stored('k-c').cat === '쿠팡 입금', '탭에서 「기사 정산」 → 「쿠팡 입금」: 이어진 값 비움 — ' + JSON.stringify(stored('k-c')));
ok(stored('k-b').ref === '2026-10', '같은 분류로 메모만 고친 줄은 이어진 값 그대로');
s.J("adm_bankSetCat(" + T + ", '2026-11', " + JSON.stringify([{ key: 'k-b', cat: '운영비', refName: '', note: '' }]) + ")");
ok(stored('k-b').ref === '', '다른 분류로 바꾸면 이어진 값 비움');
ok.end();
