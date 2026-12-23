// (S921) 프레시백 소명 줄은 서류 올리기(api_docUp)로 다시 낼 수 없음 — 미회수 사진 화면(api_fbpClaim)의 겹침 · 서베이 막음(S809-3)을 돌아가지 못하게. 보통 서류 요청은 그대로
//  사용: node sbtest/ts921.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', STL_IDS_V2: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
const clock = (t) => KDate.__setClock(() => Date.parse(t + '+09:00'));
clock('2026-12-10T10:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
let _ph = 1000;
const mk = (name, lid, extra) => { const r = call('adm_createDriver', [tok, Object.assign({ name, loginId: lid, driverType: '고정', phone: '010-4000-' + (++_ph) }, extra || {}), 'temp1234']); const l = call('api_login', [lid, 'temp1234', true]); return { id: r.driver.id, tok: call('api_changePassword', [l.token, 'temp1234', 'newpass99']).token }; };
const R = []; const rep = (good, id, m) => { R.push(good); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
const done = () => { const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '건' : '모두 정상 (' + R.length + ')'); process.exit(bad ? 1 : 0); };
let _n = 0; const files = {};
const mkFile = (blob) => { const fid = 'FILE' + String(++_n).padStart(12, '0'); const f = { trashed: false, getUrl: () => 'https://drive.google.com/file/d/' + fid + '/view', getId: () => fid, getName: () => 'f', getSize: () => 10, getBlob: () => blob, setTrashed(v) { f.trashed = v; }, isTrashed: () => f.trashed }; files[fid] = f; return f; };
const mkFolder = (id) => ({ getId: () => id, getUrl: () => 'https://drive.google.com/drive/folders/' + id, isTrashed: () => false, setTrashed() {}, getParents: () => ({ hasNext: () => false }), createFolder: () => mkFolder('FOLDER' + String(++_n).padStart(10, '0')), getFoldersByName: () => ({ hasNext: () => false }), createFile: mkFile });
G.DriveApp = { getFolderById: (id) => mkFolder(id), createFolder: () => mkFolder('FOLDER' + String(++_n).padStart(10, '0')), getFileById: (id) => { if (!files[id]) throw new Error('찾을 수 없습니다'); return files[id]; } };
S.props.DOCS_FOLDER_ID = 'DOCSROOTFOLDER0000000000000';
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]), Buffer.alloc(40, 1)]).toString('base64');
const A = mk('기사A', 'adrv01'), B = mk('기사B', 'bdrv01');
// 보통 서류 요청: 올리기 그대로
const rq = call('adm_docReq', [tok, { driverIds: [A.id], typeId: 'etc', reason: '시험', due: '' }]);
let r = call('api_docUp', [A.tok, rq.items[0].id, [{ data: png }], true]);
rep(rq.ok && r.ok === true, '1', '보통 서류 요청은 올리기 그대로 (' + JSON.stringify(r).slice(0, 80) + ')');
// 프레시백 소명 줄: 불인정(다시 요청) 상태의 A 줄 + 같은 건으로 이미 인정된 B 줄
ev("appendObj_(SH.DREQ, { id: 'DQFBP1', driverId: '" + A.id + "', name: '기사A', typeId: FBP_TYPE.id, type: FBP_TYPE.name, status: DOC_ST.RE, reMsg: '불인정', files: '[]', fbpKey: 'K1', note: '처음 소명', ver: 1, reqAt: nowText_() }); appendObj_(SH.DREQ, { id: 'DQFBP2', driverId: '" + B.id + "', name: '기사B', typeId: FBP_TYPE.id, type: FBP_TYPE.name, status: DOC_ST.OK, files: '[]', fbpKey: 'K1', note: '인정된 소명', ver: 1, reqAt: nowText_() }); 1");
const st = (id) => J("docById_('" + id + "').status");
const RE = J('DOC_ST.RE');
r = call('api_docUp', [A.tok, 'DQFBP1', [{ data: png }], true]);
rep(r.ok === false && /요청을 찾을 수 없습니다/.test(r.msg || ''), '2a', '프레시백 소명 줄은 서류 올리기로 못 냄 (' + (r.msg || JSON.stringify(r).slice(0, 80)) + ')');
rep(st('DQFBP1') === RE, '2b', '그 줄은 「다시 요청」 그대로 (' + st('DQFBP1') + ')');
rep(J("docById_('DQFBP1').note") === '처음 소명', '2c', '소명 내용도 그대로');
rep(st('DQFBP2') === J('DOC_ST.OK'), '2d', '다른 기사의 인정된 줄은 그대로');
r = call('api_docMine', [A.tok]);
rep(r.ok && JSON.stringify(r).indexOf('DQFBP1') < 0, '3', '내 서류 목록에는 프레시백 소명 줄이 안 나옴 (원래 규칙)');
done();
