// (S1010) 기사앱: 「준비 중」 안내 창(#menuOffM)이 떠 있는데 3초 뒤 「앱 설치」 창이 그 밑에 겹쳐 뜨던 것 — 다른 안내 창처럼 닫힌 뒤에 뜸
//  사용: node sbtest/ts1010.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const sig = 'window.instAuto = function () {';
const a = ix.indexOf(sig); let d = 0, b = ix.indexOf('{', a + sig.length - 1);
for (; b < ix.length; b++) { if (ix[b] === '{') d++; else if (ix[b] === '}') { d--; if (!d) break; } }
const src = a < 0 ? '' : ix.slice(a, b + 1);
ok(!!src && /id="menuOffM"/.test(ix), '1 설치 창을 띄우는 함수 · 「준비 중」 창이 있음');
const mk = (hidden) => ({ textContent: '', disabled: false, classList: { _h: hidden, contains(c) { return c === 'hidden' && this._h; }, add(c) { if (c === 'hidden') this._h = true; }, remove(c) { if (c === 'hidden') this._h = false; }, toggle() {} } });
function world() {
  const els = { '#instPop': mk(true), '#menuOffM': mk(true) }, B = { timers: [], els };
  const $ = (q) => els[q] || (els[q] = mk(true)), win = {};
  B.fn = new Function('window', '$', 'pwOn', 'setTimeout', 'sessionStorage', 'store', 'TOKEN', 'MENU_OFF', 'installed', 'W', 'popOpen', 'ios', 'inApp', 'PVT', 'wantChrome', 'wait', 'autoN', src + '; return window.instAuto;')(
    win, $, () => false, (f, ms) => { B.timers.push({ f, ms }); }, { getItem: () => null }, { get: () => 'tok' }, 'T', ['settle'], false, { done: false }, () => !els['#instPop'].classList._h, false, false, false, false, () => {}, 0);
  win.instAuto = B.fn; return B;
}
if (src) {
  let B = world(); B.els['#menuOffM'].classList._h = false; B.fn();
  ok(B.els['#instPop'].classList._h === true, '2 「준비 중」 창이 떠 있으면 설치 창을 띄우지 않음');
  ok(B.timers.length === 1 && B.timers[0].ms >= 1000, '3 그 대신 조금 뒤 다시 봄');
  B.els['#menuOffM'].classList._h = true; if (B.timers[0]) B.timers[0].f();
  ok(B.els['#instPop'].classList._h === false, '4 「준비 중」 창을 닫으면 그때 설치 창이 뜸');
  B = world(); B.fn();
  ok(B.els['#instPop'].classList._h === false, '5 아무 창도 없으면 예전처럼 바로 뜸');
  B = world(); B.els['#ntPop'] = mk(false); B.fn();
  ok(B.els['#instPop'].classList._h === true && B.timers.length === 1, '6 공지 창이 떠 있으면 기다림(그대로)');
}
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
