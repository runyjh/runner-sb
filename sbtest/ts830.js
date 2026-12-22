// S830 배송 가이드 — 서버: 저장 · 고치기 · 지우기 · 기사앱에는 보이게 한 것만 · 사진 주소 · 한도 / 기사앱 보안 설정(네이버 지도)
const fs = require('fs'), path = require('path'), vm = require('vm');
const W = process.argv[2] || '/home/claude/w51';
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const P = { NMAP_ID: 'cid', NMAP_SECRET: 'sec' }; let drv = true, store = { urls: ['https://x.supabase.co/up?t=1'], pub: ['https://x.supabase.co/storage/v1/object/public/cafeimg/cafe/gdabc123def456.jpg'] }, asked = null;
const ctx = { JSON, Math, String, Number, Object, Array, Date, isFinite, RegExp,
  run_: (f) => { try { return f(); } catch (e) { return { ok: false, msg: e.userMsg || e.message }; } },
  requireAdmin_: (t) => { if (t !== 'adm') throw new Error('로그인이 필요합니다'); return {}; }, fail_: (m) => { throw new Error(m); },
  pmUser_: (t) => { if (t !== 'drv' || !drv) { const e = new Error('x'); e.userMsg = '로그인이 만료되었습니다.'; throw e; } return { id: 'D1' }; },
  str_: (v) => String(v == null ? '' : v).trim(), ncRe_: () => {},
  Utilities: { getUuid: () => '12345678-9abc-def0-1234-56789abcdef0' },
  PropertiesService: { getScriptProperties: () => ({ setProperty: (k, v) => { P[k] = String(v); } }) },
  UrlFetchApp: { sbStore: (op, q) => { asked = { op, q }; return store; } } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(W, 'src/RoutePlan.gs'), 'utf8') + '\n' + fs.readFileSync(path.join(W, 'src/Guide.gs'), 'utf8') + '\n;var _props = null; function props_() { return __P; }', Object.assign(ctx, { __P: P }));
const call = (fn, ...a) => vm.runInContext(fn + '(' + a.map((x) => JSON.stringify(x)).join(',') + ')', ctx);
const G = { name: ' 519AB 개포4동 ', pub: false, lines: [[[37.48, 127.045], [37.481, 127.05], [37.476, 127.052]], [[37.48, 127.045]]], pins: [{ k: 'num', lat: 37.48, lng: 127.045, title: '영동빌라 앞', tip: '공터에 세우고 걸어서', img: store.pub[0] }, { k: 'park', lat: 37.479, lng: 127.046, title: '', tip: '', img: '' }] };
let r = call('adm_gdSave', 'adm', G);
ok(r.ok && /^G/.test(r.id) && r.list.length === 1 && r.list[0].name === '519AB 개포4동' && r.list[0].lines.length === 1 && r.list[0].pins.length === 2 && r.list[0].pins[0].img === store.pub[0], '1 새 가이드 저장 (이름 다듬기 · 점 하나짜리 선은 버림 · 핀 2개 · 사진 주소)');
const id = r.id;
ok(call('api_gdList', 'drv').list.length === 0 && call('api_gdList', 'drv').mapId === 'cid' && !JSON.stringify(call('api_gdList', 'drv')).includes('sec'), '2 「기사앱에 보이기」를 안 켠 가이드는 기사앱에 안 감 · 지도는 Client ID 만');
r = call('adm_gdSave', 'adm', Object.assign({}, G, { id, pub: true, name: '519AB' }));
ok(r.ok && r.id === id && r.list.length === 1 && r.list[0].pub === true && r.list[0].name === '519AB', '3 같은 id 로 저장하면 고쳐짐 (새로 안 생김)');
r = call('api_gdList', 'drv');
ok(r.ok && r.list.length === 1 && r.list[0].pins[0].tip === '공터에 세우고 걸어서' && r.list[0].pub === undefined, '4 켜면 기사앱에 보임 (이름 · 선 · 핀)');
ok(call('api_gdList', 'x').ok === false && call('adm_gdList', 'drv').ok === false && call('adm_gdSave', 'drv', G).ok === false && call('adm_gdDel', 'drv', id).ok === false, '5 로그인 안 한 사람 · 기사는 고치기 · 관리자 목록 못 씀');
const bad = (g, re) => { const x = call('adm_gdSave', 'adm', Object.assign({}, G, g)); return x.ok === false && re.test(x.msg); };
ok(bad({ name: '' }, /이름/) && bad({ pins: [{ k: 'zzz', lat: 37.48, lng: 127.04 }] }, /종류/) && bad({ pins: [{ k: 'num', lat: 1, lng: 2 }] }, /좌표/) && bad({ pins: [{ k: 'num', lat: 37.48, lng: 127.04, img: 'https://evil.example/a.jpg' }] }, /사진 주소/) && bad({ pins: Array.from({ length: 81 }, () => ({ k: 'num', lat: 37.48, lng: 127.04 })) }, /80개/) && bad({ id: 'G없음' }, /없습니다/), '6 이름 없음 · 이상한 종류 · 좌표 · 남의 사진 주소 · 핀 81개 · 없는 id 는 저장 안 함');
r = call('adm_gdSave', 'adm', Object.assign({}, G, { pins: [{ k: 'memo', lat: 37.48, lng: 127.04, title: 'ㄱ'.repeat(90), tip: 'ㄴ'.repeat(900) }] }));
ok(r.ok && r.list.length === 2 && r.list[1].pins[0].title.length === 40 && r.list[1].pins[0].tip.length === 400, '7 제목 40자 · 팁 400자까지');
r = call('adm_gdImgStart', 'adm', { mime: 'image/jpeg', size: 300000 });
ok(r.ok && r.up === store.urls[0] && r.url === store.pub[0] && asked.op === 'signUpPub' && /^cafe\/gd[0-9a-f]{18}\.jpg$/.test(asked.q.paths[0]), '8 핀 사진: 공개 저장소 cafe/gd… 에 올릴 주소');
ok(call('adm_gdImgStart', 'adm', { mime: 'application/pdf', size: 10 }).ok === false && call('adm_gdImgStart', 'adm', { mime: 'image/png', size: 11 * 1048576 }).ok === false && call('adm_gdImgStart', 'drv', { mime: 'image/png', size: 10 }).ok === false, '9 사진 아님 · 10MB 넘음 · 기사는 못 올림');
r = call('adm_gdDel', 'adm', id);
ok(r.ok && r.list.length === 1 && call('api_gdList', 'drv').list.length === 0 && call('adm_gdDel', 'adm', id).ok === false, '10 지우면 기사앱에서도 없어짐');
const S = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
ok(/const PUB_PATH = \/\^cafe\\\//.test(S('index.ts')), '11 서버 공개 저장소 규칙(cafe/…)과 맞음');
const out = process.env.SB_OUT;
if (out) {
  const adm = fs.readFileSync(path.join(out, 'admin/index.html'), 'utf8'), app = fs.readFileSync(path.join(out, 'index.html'), 'utf8'), head = (x) => x.split('</head>')[0], sc = (x) => (head(x).match(/script-src[^;]*/) || [''])[0];
  ok(/oapi\.map\.naver\.com/.test(sc(app)) && /\*\.pstatic\.net/.test(sc(app)) && /www\.gstatic\.com\/firebasejs/.test(sc(app)) && /t1\.daumcdn\.net/.test(sc(app)), '12 기사앱: 네이버 지도 허용 · 예전 허용(알림 · 주소 검색)은 그대로');
  ok(/<meta name="referrer" content="origin">/.test(head(app)) && /<meta name="referrer" content="origin">/.test(head(adm)), '13 기사앱도 사이트 주소(origin)만 실어 보냄 → 네이버 지도 인증');
  ok(/id="v-guide"/.test(app) && /id="mGuide"/.test(app) && /api_gdList/.test(app) && /id="gdTools"/.test(adm), '14 기사앱 「배송 가이드」 화면 · 관리자 편집 도구가 들어감');
}
// 이름 겹침: 같은 화면 파일 안에서 같은 이름의 함수 · 값을 두 번 만들면 뒤의 것이 앞의 것을 덮어씀 (S824 의 rpList 가 수행률 리포트의 rpList 를 덮어썼던 일) · 같은 id 두 번도 마찬가지
['Admin.html', 'Index.html'].forEach((f) => {
  const t = fs.readFileSync(path.join(W, 'src', f), 'utf8'), cnt = {};
  (t.match(/^  (?:async )?function \w+\s*\(/gm) || []).concat(t.match(/^  (?:const|let) \w+ = /gm) || []).forEach((x) => { const n = x.replace(/^  (?:async )?(?:function|const|let) /, '').replace(/[\s(=].*$/, ''); cnt[n] = (cnt[n] || 0) + 1; });
  const dup = Object.keys(cnt).filter((k) => cnt[k] > 1 && /^(rp|rz|gd|dg|GD|RZ|RPL)/.test(k));
  const ids = {}; (t.match(/\bid="[A-Za-z][\w-]*"/g) || []).forEach((x) => { ids[x] = (ids[x] || 0) + 1; });
  const dupId = Object.keys(ids).filter((k) => ids[k] > 1 && /id="(gd|dg|rz|mGuide|v-guide)/.test(k));
  ok(!dup.length && !dupId.length, '15 ' + f + ': 배송 가이드 쪽 이름 · id 가 다른 기능과 겹치지 않음 ' + dup.concat(dupId).join(' '));
});
ok((fs.readFileSync(path.join(W, 'src/Admin.html'), 'utf8').match(/function rpList\b/g) || []).length === 1, '16 수행률 리포트의 rpList 는 하나뿐 (배송순서 쪽은 rpOutList)');
{ const adm = fs.readFileSync(path.join(W, 'src/Admin.html'), 'utf8'), gs = fs.readFileSync(path.join(W, 'src/RoutePlan.gs'), 'utf8');
  ok(!/구역 노선|rzRun|rpRun|adm_rtRoads|adm_rtDrive|adm_rtZone|id="gdTabs"|id="rpIn"/.test(adm) && !/function adm_rt(Roads|Drive|Zone)/.test(gs) && /function adm_rtGeocode/.test(gs) && /function rtLL_/.test(gs), '17 (S831) 「구역 노선 자동」 · 주소 순서 기능은 화면 · 서버에서 모두 없앰 (지도 열쇠 · 주소 찾기 · 좌표 확인은 남김)'); }
// (S835) 선 두께 · 색 · 번호 직접 넣기 · 노선
{ P.GD_LIST = '[]';
  let r = call('adm_gdSave', 'adm', { name: '서초1 204A', rk: 'R12', pub: true, lines: [[[37.48, 127.045], [37.481, 127.05]], [[37.48, 127.045]], [[37.47, 127.04], [37.471, 127.041]]], lstyle: [{ w: 10, c: '#D93025' }, { w: 3, c: '#0b7a45' }, { w: 99, c: 'red' }], pins: [{ k: 'num', lat: 37.48, lng: 127.045, n: ' 3-1 ' }, { k: 'park', lat: 37.48, lng: 127.045, n: '9' }, { k: 'num', lat: 37.48, lng: 127.045, n: '123456' }] });
  const g = r.list[0];
  ok(r.ok && g.lines.length === 2 && g.lstyle.length === 2 && g.lstyle[0].w === 10 && g.lstyle[0].c === '#d93025' && g.lstyle[1].w === 6 && g.lstyle[1].c === '#1b64da', '18 선마다 두께 · 색 저장 (점 하나짜리 선을 버려도 짝이 안 어긋남 · 이상한 값은 기본 6 · 파랑)');
  ok(g.pins[0].n === '3-1' && g.pins[1].n === '' && g.pins[2].n === '1234' && g.rk === 'R12', '19 번호 핀에 직접 넣은 번호(4자까지 · 번호 핀만) · 노선 id');
  r = call('api_gdList', 'drv');
  ok(r.list[0].lstyle.length === 2 && r.list[0].lines[0].length === 2 && r.list[0].pins[0].n === '3-1', '20 기사앱에도 두께 · 색 · 번호가 감 (선 자리는 예전 모양 그대로)');
  P.GD_LIST = JSON.stringify([{ id: 'Gold', name: '예전', pub: true, lines: [[[37.48, 127.045], [37.481, 127.05]]], pins: [{ k: 'num', lat: 37.48, lng: 127.045, title: '', tip: '', img: '' }] }]);
  r = call('api_gdList', 'drv'); ok(r.ok && Array.isArray(r.list[0].lstyle) && r.list[0].lstyle.length === 0, '21 예전에 저장한 가이드(두께 · 색 없음)도 그대로 읽힘'); }
{ const adm = fs.readFileSync(path.join(W, 'src/Admin.html'), 'utf8');
  ok(/maps\.js\?ncpKeyId=' \+ encodeURIComponent\(id\) \+ '&submodules=gl'/.test(adm) && /catch \(e\) \{ \$\('#rpMap'\)\.innerHTML = ''; RPL\.map = new nm\.Map\(\$\('#rpMap'\), o\); RPL\.gl = false; \}/.test(adm), '22 (S835) 관리자 지도: gl 묶음을 같이 불러옴 · gl 이 안 되는 기기는 기본 지도로'); }
{ const app = fs.readFileSync(path.join(W, 'src/Index.html'), 'utf8');
  ok(/encodeURIComponent\(GDV\.mapId\) \+ '&submodules=gl'/.test(app) && /catch \(e\) \{ box\.innerHTML = ''; GDV\.map = new nm\.Map\(box, o\); GDV\.gl = false; \}/.test(app), '23 (S836) 기사앱 지도: gl 묶음을 같이 불러옴 · gl 이 안 되는 폰은 기본 지도로'); }
// (S838) 선 모양: 곡선 · 화살표 · 점선 · 진하기
{ P.GD_LIST = '[]';
  const r = call('adm_gdSave', 'adm', { name: '모양', lines: [[[37.48, 127.045], [37.481, 127.05]], [[37.47, 127.04], [37.471, 127.041]]], lstyle: [{ w: 8, c: '#0b7a45', sm: 1, ar: 2, ds: 1, op: 0.4 }, { w: 8, c: '#0b7a45', sm: 'x', ar: 9, ds: 0, op: 7 }], pins: [] }), a = r.list[0].lstyle;
  ok(r.ok && a[0].sm === 1 && a[0].ar === 2 && a[0].ds === 1 && a[0].op === 0.4 && a[1].sm === 0 && a[1].ar === 0 && a[1].ds === 0 && a[1].op === 0.85, '24 선 모양 저장: 곡선 · 화살표(끝 / 양쪽) · 점선 · 진하기 (이상한 값은 기본으로)'); }
// (S868) 도형: 동그라미 · 사각형 · 다각형 저장 · 기사앱에 감 · 이상한 값은 막음
{ P.GD_LIST = '[]';
  const S = [{ t: 'circ', pts: [[37.48, 127.045]], r: 80, c: '#D93025', op: 0.3 }, { t: 'rect', pts: [[37.48, 127.04], [37.481, 127.041]], c: 'red', op: 5 }, { t: 'poly', pts: [[37.48, 127.04], [37.481, 127.041], [37.482, 127.04]] }];
  const r = call('adm_gdSave', 'adm', { name: '도형', pub: true, lines: [], pins: [], shapes: S }), g = r.list && r.list[0], x = g && g.shapes;
  ok(r.ok && x.length === 3 && x[0].t === 'circ' && x[0].r === 80 && x[0].c === '#d93025' && x[0].op === 0.3 && x[1].c === '#1b64da' && x[1].op === 0.25 && x[2].pts.length === 3, '26 (S868) 도형 저장: 동그라미(반지름) · 사각형 · 다각형 · 이상한 색 · 진하기는 기본값');
  const d = call('api_gdList', 'drv'); ok(d.ok && d.list[0].shapes.length === 3 && d.list[0].shapes[0].r === 80, '27 (S868) 기사앱에도 도형이 감');
  const b1 = call('adm_gdSave', 'adm', { name: 'x', lines: [], pins: [], shapes: [{ t: 'poly', pts: [[37.48, 127.04], [37.481, 127.041]] }] });
  const b2 = call('adm_gdSave', 'adm', { name: 'x', lines: [], pins: [], shapes: [{ t: 'circ', pts: [[37.48, 127.04]], r: 99999 }] });
  const b3 = call('adm_gdSave', 'adm', { name: 'x', lines: [], pins: [], shapes: [{ t: 'star', pts: [[37.48, 127.04]] }] });
  const b4 = call('adm_gdSave', 'adm', { name: 'x', lines: [], pins: [], shapes: Array.from({ length: 21 }, () => ({ t: 'circ', pts: [[37.48, 127.04]], r: 10 })) });
  ok(!b1.ok && !b2.ok && !b3.ok && !b4.ok, '28 (S868) 꼭짓점 2개 다각형 · 너무 큰 동그라미 · 모르는 도형 · 21개는 저장 안 됨');
  P.GD_LIST = JSON.stringify([{ id: 'Gold', name: '예전', pub: true, lines: [], pins: [] }]);
  const o = call('api_gdList', 'drv'); ok(o.ok && Array.isArray(o.list[0].shapes) && o.list[0].shapes.length === 0, '29 (S868) 도형 없던 예전 가이드도 그대로 읽힘'); }
// (S870) 선 개수 한도 없음 (예전 10)
{ P.GD_LIST = '[]';
  const L = (n) => Array.from({ length: n }, (_, i) => [[37.48 + i * 0.0001, 127.04], [37.48 + i * 0.0001, 127.041]]);
  const a = call('adm_gdSave', 'adm', { name: '선많음', lines: L(11), pins: [] }), b = call('adm_gdSave', 'adm', { name: '선많음2', lines: L(120), pins: [] });
  ok(a.ok && b.ok && b.list.find((g) => g.name === '선많음2').lines.length === 120, '30 (S870) 선 개수 한도 없음 (11개 · 120개 모두 저장)');
  const big = call('adm_gdSave', 'adm', { name: '너무큼', lines: Array.from({ length: 60 }, () => Array.from({ length: 400 }, (_, k) => [37.48 + k * 0.00001, 127.04 + k * 0.00001])), pins: [] });
  ok(!big.ok && /너무 큽니다/.test(big.msg || big.error || JSON.stringify(big)), '31 (S870) 전체 크기가 너무 크면 저장할 때 알려 줌'); }
// (S882) 노선 · 캠프 공통 · 구역 · 회전
{ P.GD_LIST = '[]';
  const a = call('adm_gdSave', 'adm', { name: '공통', camp: 'CAMP1', zone: 'A', rot: 2, pub: true, lines: [], pins: [] }), g1 = a.list[0];
  const b = call('adm_gdSave', 'adm', { name: '노선', rk: 'R12', camp: 'CAMP1', zone: 'b', rot: 3, pub: true, lines: [], pins: [] }), g2 = b.list[1];
  const c = call('adm_gdSave', 'adm', { name: '이상', rk: 'R12', zone: 'A1', rot: 9, lines: [], pins: [] }), g3 = c.list[2];
  ok(g1.camp === 'CAMP1' && g1.rk === '' && g1.rot === 2 && g2.camp === '' && g2.rk === 'R12' && g2.zone === 'B' && g2.rot === 3 && g3.zone === '' && g3.rot === 0, '32 (S882) 캠프 공통(camp) · 노선(rk) · 구역(A · B) · 회전(1~5) 저장 · 이상한 값은 비움');
  const d = call('api_gdList', 'drv'); ok(d.ok && d.list.find((x) => x.name === '노선').zone === 'B' && d.list.find((x) => x.name === '노선').rot === 3 && d.list.find((x) => x.name === '공통').camp === 'CAMP1', '33 (S882) 기사앱에도 노선 · 구역 · 회전이 감 (나중에 오늘 배차에 맞는 가이드를 먼저 열 수 있게)'); }
// (S884) 기사앱 내 캠프 → 노선 정보의 배송가이드
{ P.GD_LIST = JSON.stringify([
    { id: 'G1', name: '527B 1회전', pub: true, rk: 'R1', rot: 1, lines: [], pins: [] },
    { id: 'G2', name: '529 A구역', pub: true, rk: 'R2', zone: 'A', lines: [], pins: [] },
    { id: 'G3', name: '캠프 입구', pub: true, camp: 'C1', lines: [], pins: [] },
    { id: 'G4', name: '안 보임', pub: false, rk: 'R1', lines: [], pins: [] },
    { id: 'G5', name: '다른 캠프', pub: true, rk: 'R9', lines: [], pins: [] }]);
  const RT = [{ id: 'R1', campId: 'C1', code: '527B' }, { id: 'R2', campId: 'C1', code: '529AB', g1: '529', g2: 'A', g3: 'B' }, { id: 'R9', campId: 'C2', code: '700A' }];
  const m = JSON.parse(vm.runInContext('JSON.stringify(gdMaps_("C1", ' + JSON.stringify(RT) + '))', ctx));
  ok(m.map((x) => x.id).join() === 'G3,G1,G2' && m[1].units.join() === '527B' && m[2].units.join() === '529A' && m[0].units.length === 0 && m[1].rot === 1, '34 (S884) 노선 정보용 가이드: 이 캠프 · 보이게 한 것만 (캠프 공통 · 노선 · 구역이면 그 구역 단위만) ' + JSON.stringify(m.map((x) => [x.id, x.units]))); }
