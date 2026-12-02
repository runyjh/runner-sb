// (S474) 올인원 휴대폰 화면의 빈 목록 안내: 계정관리 「오른쪽 위 "+ 새 계정"으로 추가하세요」 · 배번호 관리 「오른쪽 위 "새 신청서"로 만들어 주세요」 · 노선관리 「오른쪽 위 + 캠프 추가를 눌러…」
//  — 휴대폰 화면(html.m)에는 그 단추(#acNew · #bibNew · #campNew)가 숨겨져 있어 누를 것이 없었음 → 휴대폰에서는 「PC에서 …해 주세요」 (PC 글은 그대로)
//  사용: node sbtest/ts474.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
ok(/html\.m #drvNew[^\n]*html\.m #bibNew[^\n]*html\.m #campNew[^\n]*html\.m #acNew/.test(A), '0 휴대폰 화면에서는 새 계정 · 새 신청서 · 캠프 추가 단추가 숨겨짐(앞선 규칙 그대로)');
const helper = (/\n {2}const pcTxt = [^\n]*/.exec(A) || [''])[0];
const line = (re) => { const m = re.exec(A); return m ? m[0] : ''; };
const L = {
  acc: line(/\$\('#acEmpty'\)\.textContent = AC\.accounts\.length \? [^\n]*/),
  bib: line(/\$\('#bempty'\)\.textContent = bOfKind\(\)\.length \? [^\n]*/),
  camp: line(/m\.innerHTML = '<div class="sec empty">' \+ \(RT\.camps\.length \? [^\n]*/)
};
ok(L.acc && L.bib && L.camp, '0-1 빈 목록 글을 넣는 세 줄을 찾음');
const run = (mob) => {
  const el = {}, $ = (q) => (el[q] = el[q] || { textContent: '', innerHTML: '' });
  const document = { documentElement: { classList: { contains: (c) => c === 'm' && mob } } };
  const f = new Function('document', '$', 'AC', 'bOfKind', 'bkind', 'RT', 'm', helper + '\n' + L.acc + '\n' + L.bib + '\n' + L.camp + '\n');
  const m = { innerHTML: '' };
  try { f(document, $, { accounts: [] }, () => [], '신규', { camps: [] }, m); } catch (e) { return { err: String(e) }; }
  return { acc: el['#acEmpty'].textContent, bib: el['#bempty'].textContent, camp: m.innerHTML.replace(/<[^>]+>/g, '') };
};
const pc = run(false), mo = run(true);
ok(!pc.err && /오른쪽 위 "\+ 새 계정"으로 추가하세요\.$/.test(pc.acc) && /오른쪽 위 "새 신청서"로 만들어 주세요\.$/.test(pc.bib) && /오른쪽 위 \+ 캠프 추가를 눌러 첫 캠프를 등록하세요\.$/.test(pc.camp), '1 PC: 예전 글 그대로 — ' + JSON.stringify(pc));
ok(!mo.err && !/오른쪽 위/.test(mo.acc + mo.bib + mo.camp), '2 휴대폰: 없는 단추를 누르라고 하지 않음 — ' + JSON.stringify(mo));
ok(mo.acc === '아직 등록된 계정이 없습니다. 계정은 PC에서 추가해 주세요.' && mo.bib === '아직 신규 신청서가 없습니다. 신청서는 PC에서 만들어 주세요.' && mo.camp === '아직 캠프가 없습니다. 캠프는 PC에서 등록해 주세요.', '3 휴대폰: 「PC에서」 안내');
ok.end();
