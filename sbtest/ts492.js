// S492: 올인원 정산관리 › 설정 › 프레시백 차감 표의 「일괄 값」 칸 — 안내 글(placeholder)이 칸보다 길어 「… 비우면 차감 없음」이 잘리던 것 (PC · 글자 13px · 칸 안 여백 50px)
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const adm = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const est = (t, px) => [...t].reduce((a, c) => a + (/[가-힣]/.test(c) ? 1 : /[A-Z0-9%+]/.test(c) ? 0.62 : /[ ·.,:()\-]/.test(c) ? 0.33 : 0.55) * px, 0);
const m = /<input class="inp" id="fbBulk"[^>]*>/.exec(adm);
ok(!!m, '일괄 값 칸을 찾음');
if (m) {
  const ph = /placeholder="([^"]*)"/.exec(m[0]), w = /style="width:(\d+)px"/.exec(m[0]);
  ok(ph && w, '안내 글 · 너비');
  if (ph && w) {
    ok(/비우면 차감 없음/.test(ph[1]), '안내 글은 그대로');
    const need = Math.ceil(est(ph[1], 13) + 50);
    ok(+w[1] >= need, '「' + ph[1] + '」 너비 ' + w[1] + 'px — ' + need + 'px 는 돼야 다 보임');
  }
}
console.log(fails ? 'FAILED ' + fails : 'ts492 ok'); process.exit(fails ? 1 : 0);
