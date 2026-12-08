// S631 기사앱 상태: 명의만 있는 기사(실제 근무자 연결)도 앱을 쓰면 목록에 보이게 — 챙길 사람 · 위 숫자에는 안 셈 (TZ=UTC)
//  사용: node sbtest/ts631.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas, __sbPako: { inflateRaw: (u) => new Uint8Array(require('zlib').inflateRawSync(Buffer.from(u))) } });
const ROOT = process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), SRC = path.join(ROOT, 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const FILES = new Map([['DOCSxxxxxxxxxxxxxxxxxxxxxxxxxx', { id: 'DOCSxxxxxxxxxxxxxxxxxxxxxxxxxx', name: '기사 서류', folder: true, parent: null }]]), BYTES = new Map(); let fseq = 0;
const FS = { get: (id) => FILES.get(id), put: (r) => { FILES.set(r.id, r); }, children: (pid) => [...FILES.values()].filter((f) => f.parent === pid), content: (id) => BYTES.get(id) || null, setContent: (id, b) => { BYTES.set(id, b); }, newId: () => 'FILE' + String(++fseq).padStart(26, 'x') };
const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate, files: FS });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DOCS_FOLDER_ID: 'DOCSxxxxxxxxxxxxxxxxxxxxxxxxxx', DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
let now = Date.parse('2026-12-08T08:00:00+09:00'); KDate.__setClock(() => now);
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); 1");
const tok = fresh().__sbLogin('boss', true).token;
ev("appendObj_(SH.DRIVERS, { id: 'D1', loginId: 'd1', name: '홍길동', status: ST.ACTIVE, createdAt: nowText_() }); appendObj_(SH.DRIVERS, { id: 'D2', loginId: 'd2', name: '김명의', status: ST.ACTIVE, workerId: 'D1', createdAt: nowText_() }); 1");
const r = call('adm_seenList', [tok]);
ok(r.ok && r.drivers.length === 1 && r.drivers[0].id === 'D1', '1 챙길 사람 목록(drivers)에는 명의 계정이 그대로 없음 ' + JSON.stringify(r.drivers.map((d) => d.id)));
ok(r.alias && r.alias.length === 1 && r.alias[0].id === 'D2' && r.alias[0].alias === 1 && r.alias[0].worker === '홍길동', '2 명의 계정은 따로 내려옴 (연결된 근무자 이름) ' + JSON.stringify(r.alias));
const adm = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
ok(/const ali = \(D\.alias \|\| \[\]\)\.filter\(\(x\) => \{ const a = AS\[x\.id\]; return !!\(a && \(a\.app \|\| a\.web \|\| a\.at\)\); \}\), drvA = drv\.concat\(ali\);/.test(adm), '4 화면: 앱을 쓴 기록이 있는 명의 계정만 목록에 더함');
ok(/cntOf = \(k\) => drv\.filter/.test(adm) && /L\.filter\(\(x\) => !x\.alias\)\.length \+ '명<\/b>'/.test(adm) && /\+ 명의 계정 ' \+ L\.filter\(\(x\) => x\.alias\)\.length/.test(adm), '5 화면: 위 숫자 · 전체 N명에는 안 세고 「+ 명의 계정 n명」');
ok(/x\.alias \? '명의 · '/.test(adm) && /'과' : '와'\) \+ ' 연결'/.test(adm), '6 화면: 이름 밑에 「명의 · ○○○과 연결」');
// 이름 찾기 (같은 탭): 치는 대로 줄을 거르고 Enter 로 맨 위 기사의 기사앱 보기
ok(/id="apsQ"/.test(adm) && /data-apsn="/.test(adm) && /function apsFilter\(\)/.test(adm), '7 화면: 기사앱 상태에 이름 찾기 칸');
{ const m = adm.match(/function apsFilter\(\) \{[\s\S]*?\n  \}/); const rows = ['홍길동 인천7', '김 명의 안양1 홍길동', 'Lee 강서1'].map((n) => ({ dataset: { apsn: n }, hid: false, classList: { toggle(c, v) { this.o.hid = v; }, o: null } })); rows.forEach((r) => { r.classList.o = r; });
  const AL = { q: '' }, f = new Function('AL', '$$', m[0] + '; return apsFilter;')(AL, () => rows);
  AL.q = '김명'; const n1 = f(), h1 = rows.map((r) => r.hid).join(); AL.q = ' lee'; const n2 = f(), h2 = rows.map((r) => r.hid).join(); AL.q = ''; const n3 = f();
  ok(n1 === 1 && h1 === 'true,false,true' && n2 === 1 && h2 === 'true,true,false' && n3 === 3, '8 이름 찾기: 띄어쓰기 · 대소문자 무시 · 비우면 모두 ' + [n1, h1, n2, h2, n3].join(' / ')); }
ok(/e\.key !== 'Enter' \|\| e\.isComposing/.test(adm) && /aps-row\[data-apsn\]:not\(\.hidden\) \[data-alpv\]/.test(adm), '9 Enter = 보이는 맨 위 기사의 기사앱 보기 (한글 조합 중에는 안 넘어감)');
