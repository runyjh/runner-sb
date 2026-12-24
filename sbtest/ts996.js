// (S996) 노선관리 줄을 눌러 연 「노선 한 창」(#rtDet): 물량 · 수행률 · SLA · 프레시백이 늦게 도착하면 표의 줄만 다시 그리고 열린 창은 「-」 로 남던 것
//  사용: node sbtest/ts996.js <runner-allinone 폴더>
const F = require('./_fakedom.js');
const src = F.read(process.argv[2], 'Admin.html');
const frag = F.fnSrc(src, 'function loadRoutes()') + '\n' + F.fnSrc(src, 'function rtDetOpen(id)') + '\nreturn { loadRoutes, rtDetOpen };';
(async () => {
  const D = F.dom(), pend = {}, B = { $: D.$, $$: () => [], RT: { camps: [], routes: [], images: [], addresses: [], prices: [] }, RTD: { id: '' }, RP: { loaded: false, loading: null }, SL: { loaded: false }, FW: { loaded: false }, DSB: { drv: null }, RVOL: null, currentView: 'route', curCamp: 'c1', rows: 0,
    keepP: { get: () => null, set: () => {} }, PKEYS: [], PLABEL: {}, WDS: [], esc: (s) => String(s), shortCamp: (s) => s, campById: () => ({ name: '가나1캠프' }), sortedCamps: () => [{ id: 'c1' }], routesOf: () => [], ORPHAN: '-' };
  D.$('#rRows').children = [1]; D.$('#campMain').children = [];
  B.rtCtx = () => ({}); B.rtInfo = () => ({ cs: '가나1', who: [], L: [{ L: 'A', c: '209A', p: B.RP.loaded ? { grade: 4, perf: 91, wk: 'WK52' } : null }] });
  B.grBadge = (g) => '[' + g + '등급]'; B.rpTrend = () => ''; B.renderRoutes = () => { B.rows++; }; B.renderCampList = () => {}; B.renderCampMain = () => {};
  B.api = () => Promise.resolve({ ok: true, camps: [{ id: 'c1' }], routes: [{ id: 'r1', code: '209A', campId: 'c1', status: '사용' }], images: [], prices: [] });
  B.loadPerf = () => { B.RP.loading = new Promise((res) => { pend.perf = () => { B.RP.loaded = true; B.RP.loading = null; res(); }; }); };
  B.loadVolumes = () => {}; B.dsNeed = () => Promise.resolve(); B.loadSla = () => Promise.resolve(); B.loadFb = () => Promise.resolve();
  const f = F.run(frag, B);
  f.loadRoutes(); await F.tick(10);            // 노선 목록 도착 · 수행률은 아직 오는 중
  f.rtDetOpen('r1'); const before = D.$('#rtDet').innerHTML;
  const n0 = B.rows; pend.perf(); await F.tick(30);   // 수행률 도착
  const after = D.$('#rtDet').innerHTML;
  const bad = [], rep = (good, m) => { if (!good) bad.push(m); console.log((good ? '정상 ' : '문제 ') + m); };
  rep(!/4등급/.test(before), '1 수행률이 오기 전에는 창에 등급 없음');
  rep(B.rows > n0, '2 수행률이 오면 표를 다시 그림');
  rep(/4등급/.test(after), '3 열린 창에도 등급이 채워짐');
  rep(B.RTD.id === 'r1', '4 창은 그 노선 그대로 열려 있음');
  console.log(bad.length ? '문제 ' + bad.length + '가지' : '모두 정상 (4)'); process.exit(bad.length ? 1 : 0);
})();
