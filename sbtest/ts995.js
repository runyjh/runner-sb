// (S995) 협상·수수료 [협상안 저장]: 저장이 도는 사이(입력 칸은 안 잠김) 다른 줄에 넣은 새 단가가 서버에 안 갔는데 화면에서도 말없이 지워지던 것
//  → 보낸 그대로인 줄만 비우고 그 사이 고친 줄은 「저장 안 함 N줄」로 남김 (전체 단가표 S525 와 같게)
//  사용: node sbtest/ts995.js <runner-allinone 폴더>
const F = require('./_fakedom.js');
const src = F.read(process.argv[2], 'Admin.html');
const frag = F.fnSrc(src, 'function ngSave()') + '\nreturn ngSave;';
const mk = () => { const pend = [], B = { NG: { ed: { 'c1|101A': { p1: '930' }, 'c1|103C': { fee: '5' } }, busy: false, meta: {}, metaDirty: true, plan: { 2027: { rows: {}, meta: {} } }, bd: {}, base: '2026', err: {} }, RTV: { tab: 'fee' }, toasts: [], pend };
  B.ngTarget = () => '2027'; B.ngRows = () => Object.keys(B.NG.ed).map((k) => ({ campId: 'c1', num: k.slice(3, 6), level: 2, value: k.slice(6), newP1: B.NG.ed[k].p1 || '', fee: B.NG.ed[k].fee || '' }));
  B.feKpi = () => {}; B.feList = () => []; B.feRender = () => {}; B.toast = (m) => B.toasts.push(m);
  B.ngSetPlan = (g) => { B.NG.plan[g.year] = { rows: g.rowsByKey, meta: {} }; };
  B.api = (fn, t, rows) => new Promise((res) => pend.push({ fn, rows, res }));
  B.ngSave = F.run(frag, B); return B; };
const bad = [], rep = (good, m) => { if (!good) bad.push(m); console.log((good ? '정상 ' : '문제 ') + m); };
(async () => {
  { const B = mk(), p = B.ngSave(); await F.tick(5);
    B.NG.ed['c1|102B'] = { p1: '880' };          /* 저장이 도는 사이 다른 줄에 새 단가 */
    B.NG.ed['c1|103C'] = { fee: '7' };           /* 보낸 줄을 그 사이 또 고침 */
    B.pend[0].res({ ok: true, n: 2 }); await F.tick(5); B.pend[1].res({ ok: true, year: '2027', rowsByKey: {} }); await p; await F.tick(5);
    rep(!!B.NG.ed['c1|102B'] && B.NG.ed['c1|102B'].p1 === '880', '1 저장 사이 넣은 줄이 남음 ' + JSON.stringify(B.NG.ed));
    rep(!!B.NG.ed['c1|103C'] && B.NG.ed['c1|103C'].fee === '7', '2 보낸 뒤 또 고친 줄도 남음');
    rep(!B.NG.ed['c1|101A'], '3 보낸 그대로인 줄은 비움');
    rep(B.NG.metaDirty === false && /저장했습니다/.test(B.toasts.join()), '4 저장 안내 · 시작일 표시는 예전대로'); }
  { const B = mk(), p = B.ngSave(); await F.tick(5); B.pend[0].res({ ok: true, n: 2 }); await F.tick(5); B.pend[1].res({ ok: true, year: '2027', rowsByKey: {} }); await p; await F.tick(5);
    rep(Object.keys(B.NG.ed).length === 0, '5 그 사이 안 고쳤으면 예전처럼 모두 비움'); }
  { const B = mk(), p = B.ngSave(); await F.tick(5); B.pend[0].res({ ok: false, msg: 'x' }); await p; await F.tick(5);
    rep(Object.keys(B.NG.ed).length === 2, '6 저장 실패면 고친 줄 그대로'); }
  console.log(bad.length ? '문제 ' + bad.length + '가지' : '모두 정상 (6)'); process.exit(bad.length ? 1 : 0);
})();
