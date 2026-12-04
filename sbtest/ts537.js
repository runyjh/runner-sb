// S537: 기사앱 공지 관리(직함자) › 공지 쓰기 — 「대상 기사」 찾기 칸만 type 이 없어 입력 칸 꾸밈(너비 100% · 높이 48px)이 빠져
//   작은 기본 상자로 보이고 안내 글 「🔍 기사 이름 입력 → 고르기」가 잘리던 것 (S476 과 같은 모양)
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const idx = fs.readFileSync(path.join(root, 'src', 'Index.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const rule = /\n\s*(input\[type=text\][^{]*)\{[^}]*width:\s*100%;\s*height:\s*48px/.exec(idx);
ok(!!rule, '입력 칸 꾸밈 규칙을 찾음');
const styled = rule ? rule[1].match(/input\[type=([a-z]+)\]/g).map((x) => /=([a-z]+)/.exec(x)[1]) : [];
const more = ['time', 'search', 'checkbox', 'file', 'radio', 'hidden'];
const m = /<input[^>]*id="neDrvQ"[^>]*>/.exec(idx);
ok(!!m, '대상 기사 칸을 찾음');
const ty = m && /type="?([a-z]+)/.exec(m[0]);
ok(ty && styled.includes(ty[1]), '대상 기사 칸에 꾸밈을 받는 type 이 있음 (지금: ' + (ty ? ty[1] : '없음') + ')');
ok(m && /list="neDrvDL"/.test(m[0]) && /placeholder="🔍 기사 이름 입력 → 고르기"/.test(m[0]), '고르기 목록 · 안내 글은 그대로');
/* 같은 모양이 또 없는지: 화면의 모든 input 은 꾸밈을 받는 type 이거나 따로 꾸미는 종류 */
(idx.match(/<input [^>]*>/g) || []).forEach((t) => { if (/'\s*\+|\+\s*'/.test(t)) return; const y = /type="?([a-z]+)/.exec(t); ok(y && (styled.includes(y[1]) || more.includes(y[1])), 'type 없는/모르는 입력 칸: ' + t.slice(0, 80)); });
console.log(fails ? 'FAILED ' + fails : 'ts537 ok'); process.exit(fails ? 1 : 0);
