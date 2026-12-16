// (S724) 품앗이 작은 보완: 「당일/임박」 · 매너 시간 묶음 나누기 · 「밤사이」 제목
//  사용: node sbtest/ts724.js <runner-allinone 폴더>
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
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
const at = (t) => KDate.__setClock(() => Date.parse('2026-12-14T' + t + ':00+09:00'));
at('10:00'); fresh().ensureColumns_();
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ev("appendObj_(SH.DRIVERS, { id: 'D1', name: '기사1', status: ST.ACTIVE }); appendObj_(SH.DRIVERS, { id: 'D2', name: '기사2', status: ST.ACTIVE }); 1");
const put = (o) => ev("(function(){" + Object.keys(o).map((k) => "appSetPut_('" + k + "', '" + o[k] + "', '');").join('') + "_props = null; return 1; })()");
at('13:00');
ok(J("pmUrgWord_('2026-12-14')") === '당일' && J("pmUrgWord_('2026-12-15')") === '당일' && J("pmUrgWord_('2026-12-16')") === '임박', '1 할증 일감 이름: 오늘 · 내일 = 당일, 모레부터 = 임박');
const t1 = J("PM_ALERT_TEXT.newjob({ date: '2026-12-16', route: '527B', kind: '야간', price: 1100, urg: 400 }, '기사1')[1]");
ok(/임박 1,500원/.test(t1), '2 새 일감 알림도 모레 일감은 「임박 1,500원」 (' + t1.slice(-16) + ')');
// 매너 시간 묶음: 받는 사람이 아주 많으면 나눠 넣음 (버리지 않음)
const big = J("(function(){ PropertiesService.getScriptProperties().deleteProperty(PUSH_QUIET.PROP); _props = null; var L = []; for (var i = 0; i < 400; i++) L.push({ driverId: 'D' + String(1e6 + i) + 'abcdefghijklmnopqrstuvwxyz', jobId: 'J1', kind: 'newjob', title: '📢 새 품앗이 일감', text: '기사1 기사님이 527B 일감을 올렸습니다.' }); var over = pmQuietAdd_(L); var q = JSON.parse(PropertiesService.getScriptProperties().getProperty(PUSH_QUIET.PROP) || '[]'); var n = 0; q.forEach(function (x) { n += x.to.length; }); return { over: over.length, groups: q.length, n: n, max: Math.max.apply(null, q.map(function (x) { return unescape(encodeURIComponent(JSON.stringify(x))).length; })) }; })()");
ok(big.n + big.over === 400 && big.groups > 1 && big.max <= 4000, '3 받는 사람 400명 묶음 → 여러 묶음으로 나눠 넣고 넘친 것만 따로 ' + JSON.stringify(big));
const small = J("(function(){ PropertiesService.getScriptProperties().deleteProperty(PUSH_QUIET.PROP); _props = null; return pmQuietAdd_([{ driverId: 'D1', jobId: 'J2', kind: 'apply', title: 'x', text: 'y' }]).length; })()");
ok(small === 0, '4 보통 알림은 넘침 없음');
// 제목: 낮 매너 시간이면 「밤사이」 아님
const put2 = (o) => ev("(function(){" + Object.keys(o).map((k) => "appSetPut_('" + k + "', '" + o[k] + "', '');").join('') + "_props = null; return 1; })()");
const ttl = (from, to) => { put2({ pmQtFrom: from, pmQtTo: to }); return J("(function(){ var got = []; var o = pmPushSend_; pmPushSend_ = function (l) { got = l; return 0; }; try { pmQuietSendList_([{ j: '', t: 'a', b: 'b', k: 'apply', to: ['D1'] }, { j: '', t: 'c', b: 'd', k: 'apply', to: ['D1'] }, { j: '', t: 'e', b: 'f', k: 'apply', to: ['D1'] }]); } finally { pmPushSend_ = o; } return got.map(function (x) { return x.title; }); })()"); };
const n1 = ttl('01:00', '07:00'), n2 = ttl('12:00', '13:00');
ok(n1.some((t) => /밤사이 알림 3건/.test(t)) && n2.some((t) => /매너 시간 동안 알림 3건/.test(t)), '5 제목: 밤 매너 시간 「밤사이」 · 낮이면 「매너 시간 동안」 ' + JSON.stringify([n1, n2]));
const n3 = ttl('00:00', '09:00'), n4 = ttl('18:00', '19:00');
ok(n3.some((t) => /밤사이/.test(t)) && n4.some((t) => /밤사이/.test(t)), '6 (S724-2) 00:00~09:00 · 18:00~19:00 도 「밤사이」 ' + JSON.stringify([n3, n4]));
const keep = J("(function(){ var sp = PropertiesService.getScriptProperties(); sp.deleteProperty(PUSH_QUIET.PROP); _props = null; pmQuietAdd_([{ driverId: 'OLD1', jobId: 'J0', kind: 'apply', title: 'old', text: 'old' }]); var L = []; for (var i = 0; i < 400; i++) L.push({ driverId: 'D' + String(1e6 + i) + 'abcdefghijklmnopqrstuvwxyz', jobId: 'J1', kind: 'newjob', title: 't', text: 'x' }); var over = pmQuietAdd_(L); var q = JSON.parse(sp.getProperty(PUSH_QUIET.PROP)); var n = 0; q.forEach(function (x) { if (x.j === 'J1') n += x.to.length; }); return { old: q[0].to[0], n: n, over: over.length, same: over.every(function (a) { return L.indexOf(a) >= 0; }), bytes: unescape(encodeURIComponent(JSON.stringify(q))).length }; })()");
ok(keep.old === 'OLD1' && keep.n + keep.over === 400 && keep.over > 0 && keep.same && keep.bytes <= 8000, '7 (S724-2) 먼저 모은 알림은 밀려나지 않고 · 넘친 것은 들어온 알림 그대로 돌려줌 ' + JSON.stringify(keep));
const src = require('fs').readFileSync(process.argv[2] + '/src/Index.html', 'utf8');
ok(/escH\(won\(j && j\.price\)\)/.test(src) && /escH\(won\(js\[k\] && js\[k\]\.price\)\)/.test(src) && /e\.repeat[^)]*e\.shiftKey/.test(src), '8 (S724-2) 숫자 아닌 단가는 글자로만 · 키 누르고 있어도 한 번만');
const fill = J("(function(){ var sp = PropertiesService.getScriptProperties(); sp.deleteProperty(PUSH_QUIET.PROP); _props = null; var O = []; for (var i = 0; i < 13; i++) O.push({ driverId: 'OLD' + i, jobId: 'J' + i, kind: 'apply', title: 'old ' + i, text: new Array(120).join('가') }); pmQuietAdd_(O); var b0 = unescape(encodeURIComponent(sp.getProperty(PUSH_QUIET.PROP))).length; var L = []; for (var i = 0; i < 200; i++) L.push({ driverId: 'D' + String(1e6 + i) + 'abcdefghijklmnopqrstuvwxyz', jobId: 'JN', kind: 'newjob', title: 't', text: 'x' }); var over = pmQuietAdd_(L); var q = JSON.parse(sp.getProperty(PUSH_QUIET.PROP)); var got = []; q.forEach(function (x) { if (x.j === 'JN') got = got.concat(x.to); }); return { b0: b0, n: got.length, first: got[0] === L[0].driverId, over: over.length, bytes: unescape(encodeURIComponent(JSON.stringify(q))).length }; })()");
ok(fill.n > 0 && fill.first && fill.n + fill.over === 200 && fill.bytes <= 8000 && fill.bytes > 7700, '9 (S724-3) 남은 자리가 작아도 들어갈 만큼 앞사람부터 넣음 ' + JSON.stringify(fill));
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
