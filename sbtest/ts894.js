// (S894) 기사앱 품앗이 일감 양식: 「쉬는 날 올린 기사」 상자(바로 확정 고르기)가 양식을 다시 열 때 비워짐
//   (예전: 고른 값만 비우고 상자는 그대로 → 내 일감 [수정] · 다시 연 일감 주기에 지난번 날짜의 기사 목록과 「바로 확정」 표시가 남아 보임)
//  사용: node sbtest/ts894.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const idx = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src', 'Index.html'), 'utf8');
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const a = idx.indexOf('  function openPmForm('), line = idx.slice(a, idx.indexOf("const token = pmTok(); if (!token) return;", a)).split('\n').filter((l) => /PF_AV = \[\]; pfDirect = null;/.test(l))[0] || '';
ok(a > 0 && !!line, '양식 여는 코드에서 「바로 확정 고른 것 비움」 줄을 찾음');
const els = {}; const el = (s) => els[s] || (els[s] = { innerHTML: '<b>기사X 바로 확정</b>', _c: {}, classList: { add: (k) => { els[s]._c[k] = 1; }, remove: (k) => { delete els[s]._c[k]; } } });
let st;
try { st = new Function('$', 'let PF_AV = [1], pfDirect = { id: "x" }, pfAvSeq = 3;' + line + '; return { av: PF_AV.length, dir: pfDirect, seq: pfAvSeq };')(el); } catch (e) { st = { err: String(e) }; }
ok(st && !st.err && st.av === 0 && st.dir === null && st.seq === 4, '고른 값 · 늦은 답 번호는 예전처럼 비움 ' + JSON.stringify(st));
ok(els['#pfAvTop'] && els['#pfAvTop'].innerHTML === '' && els['#pfAvTop']._c.hidden === 1, '상자 내용도 비우고 숨김');
ok(els['#pfForm'] && !els['#pfForm']._c.pfdir, '양식의 바로 확정 표시도 뗌');
console.log(fails ? '실패 ' + fails + ' / ' + n : 'OK ' + n + ' 모두 통과'); process.exit(fails ? 1 : 0);
