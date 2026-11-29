// (S301) 노선관리: 사진을 캠프 공통 / 노선별로 · 노선마다 다른 입차지 · 사무실이 넣는 노선 기본 안내 → 기사앱 노선 정보 · 품앗이 일감에 그 노선 것만
//  사용: node sbtest/ts301.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const FILES = new Map(), BYTES = new Map(); let fseq = 0;
const FD = { get: (id) => FILES.get(id) || null, put: (r) => { FILES.set(r.id, r); }, children: (pid) => [...FILES.values()].filter((r) => r.parent === pid), content: (id) => BYTES.get(id) || null, setContent: (id, b) => { BYTES.set(id, b); }, newId: () => 'FILE' + String(++fseq).padStart(21, '0') };
const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate, files: FD });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
KDate.__setClock(() => Date.parse('2026-12-01T09:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); var sp = PropertiesService.getScriptProperties(), rt = DriveApp.createFolder('루트'); sp.setProperty('ROOT_FOLDER_ID', rt.getId()); sp.setProperty('CAMP_IMG_FOLDER_ID', rt.createFolder('캠프 이미지').getId()); 1");
const tok = fresh().__sbLogin('boss', true).token;
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
call('adm_campSave', [tok, { name: '인천7캠프', address: '인천 서구 1', guide: '입차 전 단톡 필수' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['919CD', '703AB'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const B = Buffer.from('img').toString('base64');
const add = (desc, route) => call('adm_campImageAdd', [tok, C1, { data: B, mime: 'image/jpeg', desc, route }]);
const a = add('캠프 입구', ''), b = add('919 진입로', '919CD'), c = add('703 구역 지도', '703AB'), d = add('없는 노선', '555ZZ');
t(a.ok && a.image.route === '' && b.ok && b.image.route === '919C,919D' && c.image.route === '703A,703B' && d.ok && d.image.route === '', '1 올릴 때: 캠프 공통(빈칸) · 노선 사진(글자별 코드) · 그 캠프에 없는 노선은 캠프 공통으로');
let r = call('adm_campImageSave', [tok, a.image.id, { route: '919CD,703AB', seen: a.image.updatedAt }]);
t(r.ok && r.image.route === '919C,919D,703A,703B' && r.image.desc === '캠프 입구', '2 구분만 바꿔도 설명은 그대로 · 노선 여러 개');
r = call('adm_campImageSave', [tok, a.image.id, { route: '', seen: r.image.updatedAt }]);
const r2 = call('adm_campImageSave', [tok, a.image.id, { desc: '캠프 입구 · 주차', seen: r.image.updatedAt }]);
t(r.ok && r.image.route === '' && r2.ok && r2.image.desc === '캠프 입구 · 주차' && r2.image.route === '', '3 다시 캠프 공통으로 · 설명만 고쳐도 구분은 그대로');
// 입차지: 919CD 만 다른 곳
r = call('adm_campSave', [tok, { id: C1, name: '인천7캠프', address: '인천 서구 1', guide: '입차 전 단톡 필수', seen: call('adm_routeAll', [tok]).camps[0].updatedAt, addresses: [{ label: '2센터', address: '인천 서구 99', route: '919CD' }, { label: '상차지', address: '인천 서구 2', route: '' }, { label: '703 전용', address: '인천 서구 77', route: '703AB' }] }]);
const all = call('adm_routeAll', [tok]);
t(r.ok && all.addresses.length === 3 && all.addresses.find((x) => x.label === '2센터').route === '919C,919D' && all.addresses.find((x) => x.label === '상차지').route === '', '4 캠프 주소마다 「이 주소로 입차하는 노선」 저장 ' + (r.msg || ''));
// 노선 기본 안내 (사무실)
const R919 = all.routes.find((x) => x.code === '919CD');
r = call('adm_routeSave', [tok, { id: R919.id, seen: R919.updatedAt, guide: '입차 21:30 · 2센터 3번 도크' }]);
t(r.ok && r.route.guide === '입차 21:30 · 2센터 3번 도크' && r.route.memo === R919.memo, '5 노선에 「기사 안내」 저장 (메모와 따로)');
// 기사앱
call('adm_createDriver', [tok, { name: '기사A', loginId: 'adrv01', driverType: '고정', phone: '010-4000-2010', schCampId: C1, baseRoute: '703AB' }]);
const DA = call('adm_listDrivers', [tok]).rows.find((x) => x.name === '기사A').id, TA = ev("createSession_('" + DA + "', true).token");
const ri = call('api_routeInfo', [TA, C1]);
t(ri.ok && ri.images.length === 4 && ri.images.find((x) => x.desc === '919 진입로').route === '919C,919D' && ri.images.find((x) => x.desc === '캠프 입구 · 주차').route === '' && (ri.guides || []).length === 1 && ri.guides[0].code === '919CD' && ri.guides[0].units.join() === '919C,919D', '6 기사앱 노선 정보: 사진마다 노선 표시 · 사무실 노선 안내');
const info = J("pmJobInfo_({ campId: '" + C1 + "', route: '919CD', date: '2026-12-13', qty: '' })");
const im = info.images.map((x) => x.desc + ':' + x.route).join('|');
t(info.images.length === 3 && info.images[0].desc === '919 진입로' && info.images[0].route === '919CD' && !/703/.test(im) && info.images.slice(1).every((x) => !x.route), '7 품앗이 일감(919CD): 그 노선 사진 먼저 · 캠프 공통 · 다른 노선(703) 사진은 안 나옴 ' + im);
t(info.addrs.length === 2 && info.addrs[0].label === '2센터' && info.addrs[0].mine === true && info.addrs[1].label === '상차지' && !info.addrs[1].mine, '8 입차지: 이 노선 입차지가 맨 위 · 공통 주소 · 다른 노선 전용(703)은 빠짐 ' + JSON.stringify(info.addrs.map((x) => x.label)));
t(info.rguide.length === 1 && info.rguide[0].text === '입차 21:30 · 2센터 3번 도크' && info.routeLabel === '919CD' && info.guide === '입차 전 단톡 필수', '9 일감에 노선 기본 안내 + 캠프 필수 안내');
const info2 = J("pmJobInfo_({ campId: '" + C1 + "', route: '703A', date: '2026-12-13', qty: '' })");
t(info2.images[0].desc === '703 구역 지도' && info2.rguide.length === 0 && info2.addrs[0].label === '703 전용', '10 703A 일감: 703 사진 · 703 전용 입차지 · 919 안내는 안 나옴');
const A = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8'), I = fs.readFileSync(path.join(SRC, 'Index.html'), 'utf8');
t(/data-imgf=/.test(A) && /id="ivRoutes"/.test(A) && /data-iart=/.test(A) && /id="rmGuide"/.test(A) && /data-ar /.test(A), '11 관리자: 골라 보기(없는 노선 표시) · 사진 구분 · 올릴 때 구분 · 기사 안내 · 입차 노선 칸');
t(/노선 사진/.test(I) && /캠프 공통 사진/.test(I) && /이 노선 입차지/.test(I) && /노선 기본 안내/.test(I) && /아직 안내 사진이 없습니다/.test(I), '12 기사앱: 노선 사진 / 캠프 공통 사진 · 이 노선 입차지 · 노선 기본 안내 · 사진 없음 안내');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
