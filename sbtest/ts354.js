// (S354) 조용한 시간(01~07시)에 올렸다 닫고 다시 연 일감: 모아 둔 줄이 두 개라 07시에 「밤사이 새 품앗이 일감 2건」(같은 일감 두 번)으로 감 → 같은 일감은 한 번
//  사용: node sbtest/ts354.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
KDate.__setClock(() => Date.parse('2026-11-23T11:00:00+09:00'));
KDate.__setClock(() => Date.parse('2026-12-01T07:00:30+09:00'));
fresh().ensureColumns_();
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const run = (adds) => JSON.parse(ev("(function () { var got = []; pmPushSend_ = function (l) { got = l; return l.length; }; pmRemind_ = function () {};" +
  "PropertiesService.getScriptProperties().deleteProperty(PUSH_QUIET.PROP); _props = null;" + adds + "var r = pushQuietFlush(); return JSON.stringify({ r: r, got: got }); })()"));
ev("appendObj_(SH.PJOB, { id: 'J1', status: PST.OPEN, date: '2026-12-04', createdAt: nowText_() }); appendObj_(SH.PJOB, { id: 'J2', status: PST.OPEN, date: '2026-12-05', createdAt: nowText_() }); 1");
const A = (j, to) => "pmQuietAdd_([" + to.map((d) => "{ driverId: '" + d + "', jobId: '" + j + "', title: '📢 새 품앗이 일감', text: '가 기사님이 12/4 200AB 일감을 올렸습니다. 확인', kind: 'newjob' }").join(',') + "]);";
let o = run(A('J1', ['D1', 'D2']) + A('J1', ['D1', 'D2']));
ok(o.got.length === 2 && o.got.every((x) => x.jobId === 'J1' && !/2건/.test(x.title)), '1 같은 일감이 두 번 모였어도 한 건으로 (' + o.got.map((x) => x.title + '/' + x.jobId).join(' , ') + ')');
o = run(A('J1', ['D1']) + A('J2', ['D1']) + A('J1', ['D1']));
ok(o.got.length === 1 && /일감 2건/.test(o.got[0].title) && o.got[0].jobId === 'PM-LIST', '2 다른 일감 둘이면 「2건」 묶음 (' + (o.got[0] || {}).title + ')');
o = run(A('J1', ['D1']) + A('J9', ['D1']));
ok(o.got.length === 1 && o.got[0].jobId === 'J1', '3 닫힌(없는) 일감은 예전처럼 빠짐');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
