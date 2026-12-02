// (S456) 매입·매출 도움말이 서버와 어긋남: ① 통장 잔액 「부가세·산재 납부, 고정비 결제 … 는 [입·출금 기록]에」 · 입·출금 기록 「(부가세 납부 · 산재고용 납부 · 고정비 결제 …)」
//  — 세금 일정의 낸 금액 · 고정 운영비는 잔액에서 저절로 빠지므로 그대로 따르면 두 번 빠짐 ② 통장 목록 「통장명을 바꾸면 … 같이 바꿔 주세요」 — S99 부터 저절로 따라 바뀜
//  → 도움말을 서버가 하는 대로. 서버가 정말 그렇게 하는지도 함께 돌려 봄 · 사용: node sbtest/ts456.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-02T15:00:00+09:00');
const D = require('./_fakedom.js'), A = D.read(process.argv[2], 'Admin.html');
const T = JSON.stringify(s.tok);
const banks = s.J("stlBanks_().map(function (b) { return { name: b.name, role: b.role, bankName: b.bankName || '', account: b.account || '', opening: b.opening || '', openDate: b.openDate || '', memo: b.memo || '' }; })");
const B0 = banks[0].name, B1 = banks[1].name;
// 서버: 세금 일정에 낸 금액 → 그 통장에서 빠짐 · 고정 운영비 → 결제일에 빠짐
ok(s.J("adm_stlTableSave(" + T + ", 'cost', '2026-11', " + JSON.stringify([{ cat: '사무실', name: '임대료', amt: '550000', proof: '', bank: B0, day: '25', from: '2026-11', to: '', memo: '' }]) + ", '')").ok, '고정 운영비 저장');
const tx = s.J("stlTax_('2026-11').items.map(function (x) { return x.key; })");
const key = tx.filter((k) => /^vat/.test(k))[0];
const sv = s.J("adm_stlTaxSave(" + T + ", '2026-11', " + JSON.stringify(key) + ", { amt: '300000', date: '2026-11-30', bank: " + JSON.stringify(B1) + " })");
ok(sv.ok, '세금 일정에 낸 금액 저장 — ' + (sv.msg || key));
const mv = () => s.J("stlBankMoves_().moves.map(function (m) { return { bank: m.bank, amt: m.amt, kind: m.kind }; })");
let m = mv();
ok(m.some((x) => x.bank === B1 && x.amt === -300000 && x.kind === '세금'), '1 서버: 세금 일정의 낸 금액은 출금 통장에서 저절로 빠짐');
ok(m.some((x) => x.bank === B0 && x.amt === -550000), '2 서버: 고정 운영비는 결제일에 결제 통장에서 저절로 빠짐');
// 서버: 통장 이름을 바꿔 저장하면 고정 운영비 · 세금 납부의 통장 이름도 따라 바뀜
const ren = banks.map((b, i) => Object.assign({}, b, i === 0 ? { name: B0 + ' 새이름' } : {}));
const rs = s.J("adm_stlTableSave(" + T + ", 'banks', '2026-11', " + JSON.stringify(ren) + ", '')");
ok(rs.ok && s.J("stlRead_('stl_cost')[0].bank") === B0 + ' 새이름', '3 서버: 통장명을 바꿔 저장하면 고정 운영비의 결제 통장도 따라 바뀜 — ' + (rs.msg || ''));
// 도움말
const help = (k) => { const i = A.indexOf('\n    ' + k + ': [\n'); return i < 0 ? '' : A.slice(i, A.indexOf('\n    ],', i)); };
const bal = help('bal'), btx = help('banktx'), bks = help('banks');
ok(bal && btx && bks, '도움말 세 꼭지를 찾음');
const direct = (/\['직접', '([^']*)'\]/.exec(bal) || [])[1] || '';
ok(direct && !/부가세·산재 납부|고정비 결제,/.test(direct) && /두 번/.test(direct), '4 통장 잔액 도움말 「직접」: 세금 · 고정비를 [입·출금 기록]에 넣으라고 하지 않음 — ' + direct.slice(0, 40));
const what = (/\['하는 일', '([^']*)'\]/.exec(btx) || [])[1] || '';
ok(what && !/\(부가세 납부 · 산재고용 납부 · 고정비 결제/.test(what) && /세금 일정/.test(what) && /고정 운영비/.test(what), '5 입·출금 기록 도움말: 세금 · 고정비는 제 탭에 넣으라고 알려 줌');
ok(!/같이 바꿔 주세요/.test(bks) && /함께 바뀜/.test(bks), '6 통장 목록 도움말: 통장명을 바꾸면 함께 바뀐다고 알려 줌');
ok(/\['자동', '[^']*고정 운영비[^']*세금 일정에 낸 금액'\]/.test(bal), '7 통장 잔액 도움말 「자동」 줄은 그대로');
ok.end();
