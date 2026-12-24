// (S994) 노선 이관 창에서 예약을 취소하면 서버가 새 노선을 정지 · 복사한 단가를 지우는데 화면의 노선 · 단가 목록은 다시 받지 않던 것 (예약 때는 다시 받음)
//  사용: node sbtest/ts994.js <runner-allinone 폴더>
const F = require('./_fakedom.js');
const L = F.read(process.argv[2], 'Admin.html').split('\n');
const i = L.findIndex((l) => l.indexOf("$('#rcBody').addEventListener('click', (e) => {") >= 0);
const j = L.findIndex((l, k) => k > i && l.indexOf('function rcAfter(master) {') >= 0);
let e2 = j; while (L[e2] !== '  }') e2++;
const frag = L.slice(i, e2 + 1).join('\n');
const run = async (kind) => {
  const D = F.dom(), B = { $: D.$, calls: [], loads: 0, RT: { camps: [{ id: 'c1' }], routes: [{ id: 'r209', code: '209AB', status: '사용' }], prices: [{ id: 'p1', num: '209' }] }, RC: { tab: 'list', plan: { from: {}, to: {}, applyNow: false }, planKey: '', form: {} }, currentView: 'route', confirm: () => true, alert: () => {}, toast: () => {}, SD: {}, driversLoaded: true };
  B.loadRoutes = () => { B.loads++; }; B.openRc = () => {}; B.loadSched = () => {};
  B.rcReadForm = () => ({}); B.rcFormKey = () => ''; B.mdOf = (d) => d;
  B.api = (fn) => { B.calls.push(fn); return Promise.resolve(fn === 'adm_rcCancel' ? { ok: true, cancelled: 2, stopped: 1 } : { ok: true, applyNow: false, made: [] }); };
  F.run(frag, B);
  const btn = { dataset: { rccancel: 'RC1' }, disabled: false };
  const ev = kind === 'cancel' ? { target: { id: '', closest: (s) => (s === '[data-rccancel]' ? btn : null) } } : { target: { id: 'rcDo', closest: () => null, disabled: false, textContent: '' } };
  D.$('#rcBody')._ls.click(ev); await F.tick(20);
  return { calls: B.calls.join(','), reloaded: B.loads, campsLeft: B.RT.camps.length };
};
(async () => {
  const a = await run('do'), b = await run('cancel');
  const bad = [];
  if (a.reloaded !== 1 || a.campsLeft !== 0) bad.push('1 이관 예약 뒤 노선 목록 다시 받음 ' + JSON.stringify(a));
  if (b.reloaded !== 1 || b.campsLeft !== 0) bad.push('2 예약 취소 뒤에도 노선 목록 다시 받음 ' + JSON.stringify(b));
  if (b.calls !== 'adm_rcCancel') bad.push('3 취소는 한 번만 보냄 ' + b.calls);
  bad.forEach((m) => console.log('문제 ' + m)); console.log(bad.length ? '문제 ' + bad.length + '가지' : '모두 정상 (3)'); process.exit(bad.length ? 1 : 0);
})();
