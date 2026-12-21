// (S865) 기사앱 근무 가능일 [저장]: 저장하는 동안 화면을 막음
//   예전: 답이 오기 전에 날을 더 고르거나 빼면, 「N일을 저장했습니다」와 함께 그 바꿈이 말없이 사라짐 (답이 오면 서버 값으로 통째로 다시 그림)
//  사용: node sbtest/ts865.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const idx = F.read(process.argv[2] || 'runyjh/runner-allinone', 'Index.html');
const a = idx.indexOf("    if (e.target.id === 'gvSave') {"), b = idx.indexOf('\n    }\n', a);
ok(a > 0 && b > a && b - a < 2500, '근무 가능일 저장 코드를 찾음');
const body = idx.slice(a, b + 6);
function world(fail) {
  const log = []; let res, rej;
  const B = { e: { target: { id: 'gvSave' } }, gvMine: { busy: [], ext: true }, gvSel: { '2026-12-25': '야간' }, gvMemo: '', gvInfo: {}, pmTok: () => 'T', pmOk: (r) => !!(r && r.ok), Object, Set, Promise,
    loading: (on) => log.push(on ? 'on' : 'off'), toast: () => log.push('toast'), netErr: () => log.push('neterr'), openGive: () => log.push('reload'),
    api: () => new Promise((r1, r2) => { res = r1; rej = r2; }) };
  F.run('scope.go = function () {' + body + '};', B); B.go();
  return { log, res: (v) => res(v), rej: () => rej(new Error('x')) };
}
(async () => {
  let w = world();
  ok(w.log.join(',') === 'on', '1a 저장을 누르면 답이 올 때까지 화면을 막음 (' + w.log.join(',') + ')');
  w.res({ ok: true, count: 1 }); await F.tick(5);
  ok(w.log.indexOf('reload') > 0 && w.log[w.log.length - 1] === 'off', '1b 저장이 끝나면 다시 그리고 막음을 품 (' + w.log.join(',') + ')');
  w = world(); w.rej(); await F.tick(5);
  ok(w.log[0] === 'on' && w.log.indexOf('neterr') > 0 && w.log[w.log.length - 1] === 'off', '2 연결이 끊겨도 막음을 품 (' + w.log.join(',') + ')');
  w = world(); w.res({ ok: false, msg: 'x' }); await F.tick(5);
  ok(w.log[0] === 'on' && w.log[w.log.length - 1] === 'off', '3 서버가 거절해도 막음을 품 (' + w.log.join(',') + ')');
  ok.end();
})();
