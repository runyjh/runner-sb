// (S396) 정산 마감 알림: 마감을 풀었다가 다시 마감할 때마다 전원에게 「○월 정산서가 마감되었습니다」가 다시 감(11-29 에 3번) → 전원 알림은 첫 마감 한 번만 · 다시 마감 때는 금액이 바뀐 기사에게만(예전 그대로)
//  사용: node sbtest/ts396.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const close = (prev) => s.J("(function () { var push = [], al = [], chg = 0; pmPushSend_ = function (l) { push = push.concat(l); return l.length; }; pmAlertAdd_ = function (l) { al = al.concat(l); };" +
  "stlCompute_ = function () { return { summary: { drivers: [], advAuto: [] } }; }; stlSnapRows_ = function () { return []; }; stlReplaceMonth_ = function () {}; stlWriteAll_ = function () {}; stlRead_ = function () { return []; }; stlAdvMark_ = function () {}; stlLastCloseSet_ = function () {}; stlBump_ = function () {};" +
  "stlPrevNotify_ = function (m) { var sp = PropertiesService.getScriptProperties(); if (!sp.getProperty('STL_PREV_' + m)) return []; sp.deleteProperty('STL_PREV_' + m); _props = null; chg++; return [{ name: 'x' }]; };" +
  (prev ? "PropertiesService.getScriptProperties().setProperty('STL_PREV_2026-11', '{\"d1\":[1,1,\"d1\",\"기사0\",0]}'); _props = null;" : "PropertiesService.getScriptProperties().deleteProperty('STL_PREV_2026-11'); _props = null;") +
  "var r = adm_stlClose('" + s.tok + "', '2026-11', true); return { r: r, slip: push.filter(function (x) { return x.kind === 'slip' && /마감되었습니다/.test(x.title); }).length, al: al.length, chg: chg }; })()");
let o = close(false);
ok(o.r.ok && o.slip === 3, '첫 마감: 기사 전원(3명)에게 「마감되었습니다」 — ' + o.slip);
o = close(true);
ok(o.r.ok && o.slip === 0 && o.chg === 1, '풀었다가 다시 마감: 전원 알림 없음 · 금액이 바뀐 기사 알림은 그대로 부름 — 전원 ' + o.slip + ' · 바뀐 기사 ' + o.chg);
ok.end();
