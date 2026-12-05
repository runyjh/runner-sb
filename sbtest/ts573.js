// (S573) 기사앱 회원가입: 아이디도 비운 채 [가입 신청]을 누르면 「비밀번호는 …」 안내가 먼저 뜸
//   (빈 아이디는 「중복확인을 해 주세요」 줄을 그냥 지나감) → 맨 위 칸(아이디)부터 안내
//  사용: node sbtest/ts573.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const src = D.fnSrc(X, 'function checkSignup(f) {');
ok(!!src, '0 회원가입 확인 함수를 찾음');
const mk = (idChecked) => {
  const B = { toasts: [], bads: [] };
  const el = (q) => ({ value: '', classList: { add: () => B.bads.push(q), remove: () => {} }, scrollIntoView: () => {} });
  const f = new Function('$', '$$', 'toast', 'idChecked', 'pwRule', 'eulReul', 'onlyDigits', 'docs', 'document',
    src + '; return checkSignup;')((q) => el(q), () => [], (m) => B.toasts.push(m), idChecked,
    (p) => /[a-zA-Z]/.test(p) && /\d/.test(p) && p.length >= 8, (w) => w + '를', (v) => String(v || '').replace(/\D/g, ''), {}, { querySelector: () => el('doc') });
  return { B, f };
};
const blank = { loginId: '', password: '', name: '', rrn: '', phone: '', bizNo: '', qualDate: '', qualNo: '', licenseNo: '', licenseType: '', carName: '', carYear: '', maxLoad: '', bankName: '', account: '', accountHolder: '', agree: false };
let t = mk('');
ok(t.f(Object.assign({}, blank)) === false, '1 모두 비우면 막음');
ok(t.B.toasts[0] === '쿠팡플렉스 아이디를 입력해 주세요.', '2 맨 먼저 아이디를 입력하라고 안내 (지금: ' + t.B.toasts[0] + ')');
ok(t.B.bads[0] === '#suId', '3 아이디 칸에 표시');
t = mk('');
t.f(Object.assign({}, blank, { loginId: 'abc@x' }));
ok(t.B.toasts[0] === '쿠팡플렉스 아이디 중복확인을 해 주세요.', '4 아이디를 적었는데 중복확인을 안 했으면 예전 그대로');
t = mk('abc@x');
t.f(Object.assign({}, blank, { loginId: 'ABC@x' }));
ok(/^비밀번호는/.test(t.B.toasts[0] || ''), '5 중복확인까지 했으면 다음은 비밀번호 (그대로)');
ok.end();
