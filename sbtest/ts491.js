// S491: 올인원 노선관리 — 변경이력 「이후 캠프」 · 「이후 라우트」 · 협상·수수료 「일괄」 칸의 안내 글(placeholder)이 칸보다 길어 잘리던 것
//   (휴대폰 화면은 입력 글자가 16px · 칸 안 여백 34px — 「723A (종료면 비움)」이 「723A (종료」까지만 보였음)
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const adm = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
/* 글자 너비 어림: 한글 1 · 영문 대문자/숫자 0.62 · 띄어쓰기/기호 0.33 (글자 크기의 배수) */
const est = (t, px) => [...t].reduce((a, c) => a + (/[가-힣]/.test(c) ? 1 : /[A-Z0-9%+]/.test(c) ? 0.62 : /[ ·.,:()\-]/.test(c) ? 0.33 : 0.55) * px, 0);
['lnTc', 'lnT', 'ngBulk'].forEach((id) => {
  const m = new RegExp('<input class="inp" id="' + id + '"[^>]*>').exec(adm);
  ok(!!m, id + ' 칸을 찾음');
  if (!m) return;
  const ph = /placeholder="([^"]*)"/.exec(m[0]), w = /style="width:(\d+)px"/.exec(m[0]);
  ok(ph && w, id + ' 안내 글 · 너비');
  if (!ph || !w) return;
  const need = Math.ceil(est(ph[1], 16) + 34);
  ok(+w[1] >= need, id + ' 「' + ph[1] + '」 너비 ' + w[1] + 'px — 휴대폰에서 ' + need + 'px 는 돼야 다 보임');
});
ok(/placeholder="723A \(종료면 비움\)"/.test(adm) && /placeholder="\(같으면 비움\)"/.test(adm), '안내 글은 그대로');
console.log(fails ? 'FAILED ' + fails : 'ts491 ok'); process.exit(fails ? 1 : 0);
