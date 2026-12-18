// S824 배송순서 (네이버 지도) — 서버: 열쇠 · 주소 → 좌표 · 기억 · 오류 / 서버 열쇠 이름 · 외부 주소 · 화면 보안(CSP) 정적 검사
//  사용: node sbtest/ts822.js <runner-allinone 폴더(패치 적용)>
const fs = require('fs'), path = require('path'), vm = require('vm');
const W = process.argv[2] || '/home/claude/w51';
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const src = fs.readFileSync(path.join(W, 'src/RoutePlan.gs'), 'utf8');
const P = {}, calls = [];
let mode = 'ok';
const ctx = {
  JSON, Math, String, Number, Object, Array, Date, isFinite, encodeURIComponent,
  run_: (f) => { try { return f(); } catch (e) { return { ok: false, msg: e.message }; } },
  requireAdmin_: () => ({ name: '시험' }), fail_: (m) => { throw new Error(m); }, ncRe_: () => {},
  str_: (v) => String(v == null ? '' : v).trim(),
  PropertiesService: { getScriptProperties: () => ({ setProperty: (k, v) => { P[k] = String(v); } }) },
  UrlFetchApp: { fetch: (u, o) => {
    calls.push({ u, h: o.headers });
    if (/overpass/.test(u)) { if (mode === 'osmall') return { getResponseCode: () => 504, getContentText: () => 'x' }; if (mode === 'osm1' && /openstreetmap\.fr/.test(u)) return { getResponseCode: () => 200, getContentText: () => '<html>Error</html>' }; if (mode === 'osm1' && /overpass-api\.de/.test(u)) return { getResponseCode: () => 504, getContentText: () => 'busy' }; return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ elements: [
      { type: 'way', tags: { highway: 'residential' }, geometry: [{ lat: 37.4771234567, lon: 127.05 }, { lat: 37.478, lon: 127.051 }] },
      { type: 'way', tags: { highway: 'residential', oneway: 'yes' }, geometry: [{ lat: 37.477, lon: 127.05 }, { lat: 37.477, lon: 127.051 }] },
      { type: 'way', tags: { highway: 'service', service: 'parking_aisle' }, geometry: [{ lat: 37.477, lon: 127.05 }, { lat: 37.4771, lon: 127.05 }] },
      { type: 'way', tags: { highway: 'residential', motor_vehicle: 'no' }, geometry: [{ lat: 37.477, lon: 127.05 }, { lat: 37.4772, lon: 127.05 }] },
      { type: 'way', tags: { highway: 'tertiary', oneway: '-1' }, geometry: [{ lat: 37.4775, lon: 127.05 }, { lat: 37.4776, lon: 127.05 }] }] }) }; }
    if (/map-direction-15/.test(u)) { if (mode === 'd403') return { getResponseCode: () => 403, getContentText: () => '{}' }; if (mode === 'dnone') return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ code: 3, message: '경로를 찾지 못했습니다' }) }; return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ code: 0, route: { traoptimal: [{ summary: { distance: 1234, duration: 321000 }, path: [[127.05, 37.477], [127.051, 37.478]] }] } }) }; }
    const q = decodeURIComponent(u.split('query=')[1]);
    if (mode === '401') return { getResponseCode: () => 401, getContentText: () => '{"error":{}}' };
    if (/없는주소/.test(q)) return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ status: 'OK', addresses: [] }) };
    return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ status: 'OK', addresses: [{ roadAddress: '서울 양천구 ' + q, jibunAddress: '목동 1', x: '126.87' + q.length, y: '37.53' + q.length }] }) };
  } }
};
vm.createContext(ctx);
vm.runInContext(src + '\n;var _props = null; function props_() { return __P; }', Object.assign(ctx, { __P: P }));
const call = (fn, ...a) => vm.runInContext(fn + '(' + a.map((x) => JSON.stringify(x)).join(',') + ')', ctx);
let r = call('adm_rtConfig', 't');
ok(r.ok && r.geo === false && r.mapId === '', '1 열쇠 없으면 「연결 안 됨」');
r = call('adm_rtGeocode', 't', ['서울 양천구 목동서로 280']);
ok(r.ok === false && /RUNNER_NMAP_ID/.test(r.msg), '2 열쇠 없으면 주소 찾기는 안내하고 멈춤');
P.NMAP_ID = 'cid'; P.NMAP_SECRET = 'sec';
r = call('adm_rtConfig', 't');
ok(r.ok && r.geo && r.mapId === 'cid' && !JSON.stringify(r).includes('sec'), '3 화면에는 Client ID 만 (Secret 은 안 감)');
r = call('adm_rtGeocode', 't', ['목동서로  280', '목동서로 280', '없는주소 1']);
ok(r.ok && r.rows.length === 3 && r.rows[0].ok && r.rows[0].lat > 37 && r.rows[0].lng > 126 && !r.rows[2].ok && /찾지 못/.test(r.rows[2].err), '4 주소 → 좌표 · 못 찾은 주소는 따로');
ok(calls[0].u.indexOf('https://maps.apigw.ntruss.com/map-geocode/v2/geocode?query=') === 0 && calls[0].h['x-ncp-apigw-api-key-id'] === 'cid' && calls[0].h['x-ncp-apigw-api-key'] === 'sec', '5 네이버 클라우드 Geocoding 주소 · 열쇠 머리글');
ok(calls.length === 2, '6 띄어쓰기만 다른 같은 주소는 한 번만 물음 (' + calls.length + ')');
const n0 = calls.length; r = call('adm_rtGeocode', 't', ['목동서로 280']);
ok(calls.length === n0 && r.rows[0].ok && r.rows[0].cached, '7 한 번 찾은 주소는 기억 (네이버에 다시 안 물음)');
mode = '401'; r = call('adm_rtGeocode', 't', ['새주소 9']);
ok(r.ok && !r.rows[0].ok && /열쇠가 맞지 않거나/.test(r.rows[0].err), '8 열쇠가 틀리면 알아볼 수 있게');
r = call('adm_rtGeocode', 't', Array.from({ length: 81 }, (_, i) => '주소 ' + i));
ok(r.ok === false && /80개/.test(r.msg), '9 한 번에 80개까지');
// 정적: 서버 열쇠 이름 · 외부 주소 허용 · 관리자 화면 CSP · 기사앱 CSP 그대로
const S = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
ok(/'NMAP_ID', 'NMAP_SECRET'/.test(S('index.ts')) && /'NMAP_ID', 'NMAP_SECRET'/.test(S('index.template.ts')), '10 서버 함수가 RUNNER_NMAP_ID · RUNNER_NMAP_SECRET 을 읽음');
ok(/'maps\.apigw\.ntruss\.com'/.test(S('ext.js')), '11 바깥 연결 허용 목록에 maps.apigw.ntruss.com');
ok(!/overpass/.test(S('ext.js')) && !/adm_rtRoads|adm_rtDrive|adm_rtZone/.test(src), '11-2 (S831) 구역 노선 자동은 없앰: 골목 목록 서버 허용 · 서버 기능 지움');
const out = process.env.SB_OUT;
if (out) {
  const adm = fs.readFileSync(path.join(out, 'admin/index.html'), 'utf8'), drv = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  ok(/script-src[^;]*https:\/\/oapi\.map\.naver\.com/.test(adm) && /img-src[^;]*\*\.pstatic\.net/.test(adm), '12 관리자 화면만 네이버 지도 스크립트 · 지도 그림 허용');
  ok(/oapi\.map\.naver\.com/.test(drv.split('</head>')[0].match(/Content-Security-Policy[^>]*/)[0]), '13 (S830) 기사앱도 배송 가이드 지도 때문에 네이버 지도 허용');
}
// (S825) 관리자 화면만 referrer origin (네이버 지도 인증) · 기사앱은 no-referrer 그대로 · 지도 안 나올 때 안내
if (out) {
  const adm = fs.readFileSync(path.join(out, 'admin/index.html'), 'utf8'), drv = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  ok(/<meta name="referrer" content="origin">/.test(adm) && !/content="no-referrer"/.test(adm.split('</head>')[0]), '26 관리자 화면은 사이트 주소(origin)만 실어 보냄 → 네이버 지도 인증');
  ok(/<meta name="referrer" content="origin">/.test(drv), '27 (S830) 기사앱도 origin (배송 가이드 지도)');
  ok(/navermap_authFailure/.test(adm) && /securitypolicyviolation/.test(adm), '28 지도가 안 나오면 까닭(인증 실패 · 막힌 주소)을 화면에 알려 줌');
}
if (out) { const adm = fs.readFileSync(path.join(out, 'admin/index.html'), 'utf8'), drv = fs.readFileSync(path.join(out, 'index.html'), 'utf8'); const sc = (x) => (x.match(/script-src[^;]*/) || [''])[0];
  ok(/https:\/\/\*\.pstatic\.net/.test(sc(adm)) && /pstatic/.test(sc(drv)), '29 (S826 · S830) 관리자 화면 · 기사앱: 네이버 지도 프로그램 조각(nrbe.pstatic.net) 허용'); }
