// (S978) 메일 자동 수집: 저장에 실패해 다시 온 옛 원본이 나중에 온 정정본을 덮지 않음
//  사용: node sbtest/ts978.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas, __sbPako: { inflateRaw: (u) => new Uint8Array(require('zlib').inflateRawSync(Buffer.from(u))) } }); // 서버 묶음의 pako 대신
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const XLSX = process.argv[3] || path.join(__dirname, 'fixtures', 'fake-wk46.xlsx');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
KDate.__setClock(() => Date.parse('2026-11-19T21:30:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
const key = call('adm_mailKeyNew', [tok]).key; call('adm_mailSet', [tok, true]); const b64 = fs.readFileSync(XLSX).toString('base64');
const send = (id, date) => call('api_mailFile', [key, { name: 'WK46_허위 배송완료처리율 안내_러너_20261119.xlsx', b64, from: 'x@coupangls.com', subject: 's', date, msgId: id }]);
{ const a = send('N2', '2026-11-19 18:38'), b = send('N1', '2026-11-19 10:00'), c = send('N3', '2026-11-20 09:00'); ok(a.status === '저장' && b.status !== '저장' && /나중에 온 파일\(2026-11-19 18:38\)/.test(b.detail) && c.status === '저장', '1 허위배송: 옛 메일은 확인 필요 · 새 메일은 저장 ' + b.detail); }
const st = (n, date) => JSON.parse(ev("(function () { const log = [], f = { date: '" + date + "', b64: '', name: 'x' }; adm_stlRoundInfo = function () { return { ok: true, latest: 0 }; }; adm_stlSaveFile = function () { return { ok: true, name: 'n', url: '' }; }; adm_stlImport = function () { log.push(1); return { ok: true, changed: 0, newIds: [] }; }; _sysAdmin = { token: 't', a: { name: 'm' } }; const r = mailSave_({ kind: 'st', P: { month: '2026-11', from: 'a', to: 'b', raw: [[" + n + "]], loss: [], ids: 1, total: 1 } }, 'x', [], f); mailLog_({ at: nowText_(), msgId: 'S" + n + "', file: 'x', mailAt: f.date, kind: MAIL_KIND.st, status: r.status, period: r.period, detail: r.detail }); return JSON.stringify({ s: r.status, d: r.detail, n: log.length }); })()"));
{ const a = st(2, '2026-11-28 15:00'), b = st(1, '2026-11-28 09:00'), c = st(3, '2026-11-29 09:00'); ok(a.n === 1 && b.n === 0 && /나중에 온 파일/.test(b.d) && c.n === 1, '2 정산서: 정정본 뒤에 온 옛 원본은 반영 안 함 ' + JSON.stringify([a, b, c])); }
