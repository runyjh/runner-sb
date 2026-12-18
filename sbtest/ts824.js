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
// 구역 · 골목 목록 · 네이버 길찾기
mode = 'ok';
r = call('adm_rtZoneSave', 't', ' 개포4동 519AB ', [[37.48, 127.045], [37.481, 127.05], [37.476, 127.052]], [37.4801, 127.0451]);
ok(r.ok && r.zones.length === 1 && r.zones[0].name === '개포4동 519AB' && r.zones[0].poly.length === 3 && r.zones[0].start[0] === 37.4801, '14 구역 저장 (이름 · 모서리 · 출발지)');
ok(call('adm_rtZoneSave', 't', '', [[37.48, 127.045], [37.481, 127.05], [37.476, 127.052]]).ok === false && call('adm_rtZoneSave', 't', 'x', [[37.48, 127.045], [37.481, 127.05]]).ok === false && call('adm_rtZoneSave', 't', 'x', [[1, 2], [3, 4], [5, 6]]).ok === false, '15 이름 없음 · 모서리 2개 · 이상한 좌표는 저장 안 함');
ok(call('adm_rtZones', 't').zones.length === 1 && call('adm_rtZoneDel', 't', '개포4동 519AB').zones.length === 0 && call('adm_rtZoneDel', 't', '없음').ok === false, '16 구역 목록 · 지우기');
let c0 = calls.length; r = call('adm_rtRoads', 't', [37.47, 127.04, 37.485, 127.06]);
ok(r.ok && r.ways.length === 3 && r.ways[0].o === 0 && r.ways[1].o === 1 && r.ways[2].o === -1 && r.ways[0].g[0][0] === 37.477123, '17 골목 목록: 찻길만 (주차장 통로 · 차량 금지 빼고) · 일방통행 표시 · 좌표 6자리');
ok(/overpass\.openstreetmap\.fr\/api\/interpreter\?data=/.test(calls[c0].u) && /37\.47,127\.04,37\.485,127\.06/.test(decodeURIComponent(calls[c0].u)) && !calls[c0].h['x-ncp-apigw-api-key'], '18 골목 목록 요청에는 네이버 열쇠를 보내지 않음');
mode = 'osm1'; c0 = calls.length; r = call('adm_rtRoads', 't', [37.47, 127.04, 37.485, 127.06]);
ok(r.ok && calls.length === c0 + 3 && /kumi/.test(calls[c0 + 2].u), '19 첫 서버가 고장(200 인데 오류 글) · 둘째가 504 면 셋째 서버로');
mode = 'osmall'; r = call('adm_rtRoads', 't', [37.47, 127.04, 37.485, 127.06]); ok(r.ok === false && /4곳이 모두/.test(r.msg), '19-2 네 곳 모두 안 되면 알아볼 수 있게');
ok(call('adm_rtRoads', 't', [37.4, 127.0, 37.5, 127.1]).ok === false, '20 너무 넓은 구역은 거절');
mode = 'ok'; c0 = calls.length; r = call('adm_rtDrive', 't', [[37.477, 127.05], [37.4775, 127.0505], [37.478, 127.051]]);
ok(r.ok && r.dist === 1234 && r.dur === 321 && r.path[0][0] === 37.477 && r.path[0][1] === 127.05, '21 네이버 길찾기: 길 위 선(위도, 경도) · 거리 · 시간(초)');
ok(/map-direction-15\/v1\/driving\?start=127\.05,37\.477&goal=127\.051,37\.478&option=traoptimal&waypoints=127\.0505%2C37\.4775$/.test(calls[c0].u) && calls[c0].h['x-ncp-apigw-api-key'] === 'sec', '22 Directions 15 주소 (경도,위도 순서 · 경유지) · 열쇠 머리글');
ok(call('adm_rtDrive', 't', [[37.477, 127.05]]).ok === false && call('adm_rtDrive', 't', Array.from({ length: 18 }, () => [37.477, 127.05])).ok === false, '23 한 번에 2~17곳만');
mode = 'd403'; r = call('adm_rtDrive', 't', [[37.477, 127.05], [37.478, 127.051]]); ok(r.ok === false && /Directions 15/.test(r.msg), '24 Directions 15 를 안 켰으면 알아볼 수 있게');
mode = 'dnone'; r = call('adm_rtDrive', 't', [[37.477, 127.05], [37.478, 127.051]]); ok(r.ok && r.none && /찾지 못/.test(r.why), '25 길이 없으면 「없음」으로 답함 (화면이 직선으로 이음)');
// 정적: 서버 열쇠 이름 · 외부 주소 허용 · 관리자 화면 CSP · 기사앱 CSP 그대로
const S = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
ok(/'NMAP_ID', 'NMAP_SECRET'/.test(S('index.ts')) && /'NMAP_ID', 'NMAP_SECRET'/.test(S('index.template.ts')), '10 서버 함수가 RUNNER_NMAP_ID · RUNNER_NMAP_SECRET 을 읽음');
ok(/'maps\.apigw\.ntruss\.com'/.test(S('ext.js')), '11 바깥 연결 허용 목록에 maps.apigw.ntruss.com');
ok(/'overpass-api\.de', 'overpass\.kumi\.systems', 'overpass\.openstreetmap\.fr', 'overpass\.private\.coffee'/.test(S('ext.js')) && /AbortSignal\.timeout\(12000\)/.test(S('ext.js')), '11-2 골목 목록 서버 4곳 허용 · 12초만 기다림');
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
