// (S396~) 서버 묶음을 띄우고 관리자 · 기사 몇 명을 만든 작은 바탕 (ts348 의 앞머리를 떼어 냄)
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
exports.start = (dir, now) => {
  const SRC = path.join(dir, 'src');
  const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
  const S = sbMakeStore(); S.DateCls = KDate;
  const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
  ['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
  Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
  const g = F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
  const ev = (src) => g.__sbEval(src);
  KDate.__setClock(() => Date.parse(now || '2026-12-01T17:00:00+09:00'));
  g.ensureColumns_();
  ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); ['d1','d2','d3'].forEach(function (id, i) { appendObj_(SH.DRIVERS, { id: id, loginId: id + 'x', name: '기사' + i, status: ST.ACTIVE, driverType: '고정' }); }); schSheet_(); 1");
  const tok = g.__sbLogin('boss', true).token;
  return { g, ev, tok, J: (src) => JSON.parse(ev('JSON.stringify(' + src + ')')) };
};
exports.report = () => { let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } }; ok.end = () => { console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0); }; return ok; };
