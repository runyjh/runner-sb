// S532: 올인원 정산관리 › 설정 — 프레시백 차감 · 명의자 사업자 정보 [저장], 아이디 연결 · 용차업체 지정 뒤 요약(STX.sum)을 비워만 두어, 설정 안에서 다른 탭으로 가면 위 단계 줄(가져오기 「1차 반영」 · 확인 「경고 N건」 · 마감 「N명 · 마감 전」)이 모두 「—」로 비어 보이던 것 → 요약을 다시 받음(표 편집 저장은 S448 이 이미 그렇게 함)
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const a0 = ad.indexOf('\n  function stSumBack() {'), z0 = a0 > 0 ? ad.indexOf('\n  function stRenderSteps() {', a0) : -1;
ok(a0 > 0 && z0 > a0, '요약을 다시 받는 도우미가 있음');
const mk = () => {
  const B = { calls: [], painted: 0, steps: 0, STX: { month: '2026-11', seq: 3, sum: null, pnl: null }, Date: { now: () => 777 } };
  B.api = (fn, m, fresh) => new Promise((res, rej) => { B.calls.push({ fn, m, fresh, res, rej }); });
  B.paintStInfo = () => { B.painted++; }; B.stRenderSteps = () => { B.steps++; };
  if (a0 > 0 && z0 > a0) F.run(ad.slice(a0, z0) + '\n scope.stSumBack = stSumBack;', B);
  return B;
};
(async () => {
  if (a0 > 0 && z0 > a0) {
    let B = mk();
    B.stSumBack(); await F.tick(5);
    ok(B.calls.length === 1 && B.calls[0].fn === 'adm_stlMonth' && B.calls[0].m === '2026-11' && B.calls[0].fresh === false, '지금 보는 달의 요약을 다시 받음(억지로 다시 계산시키지 않음)');
    B.calls[0].res({ ok: true, summary: { month: '2026-11', round: 1 }, pnl: { varN: 2 } }); await F.tick(5);
    ok(B.STX.sum && B.STX.sum.round === 1 && B.STX.pnl.varN === 2 && B.STX.sumAt === 777, '받은 요약을 넣음');
    ok(B.steps === 1 && B.painted === 1, '단계 줄 · 정산 기간 줄을 다시 그림');
    B = mk(); B.stSumBack(); await F.tick(5); B.STX.month = '2026-10'; B.calls[0].res({ ok: true, summary: { month: '2026-11' } }); await F.tick(5);
    ok(B.STX.sum === null && B.steps === 0, '그 사이 다른 달로 바꿨으면 버림');
    B = mk(); B.stSumBack(); await F.tick(5); B.STX.seq = 4; B.calls[0].res({ ok: true, summary: { month: '2026-11' } }); await F.tick(5);
    ok(B.STX.sum === null && B.steps === 0, '그 사이 정산을 새로 받기 시작했으면 버림(새로 받는 쪽이 그림)');
    B = mk(); B.stSumBack(); await F.tick(5); B.stSumBack(); await F.tick(5);
    B.calls[1].res({ ok: true, summary: { month: '2026-11', tag: 'new' } }); await F.tick(5); B.calls[0].res({ ok: true, summary: { month: '2026-11', tag: 'old' } }); await F.tick(5);
    ok(B.STX.sum && B.STX.sum.tag === 'new' && B.steps === 1, '잇달아 저장했으면 마지막에 받은 것만 씀');
    B = mk(); B.stSumBack(); await F.tick(5); B.calls[0].res({ ok: false, msg: 'x' }); await F.tick(5);
    ok(B.STX.sum === null && B.steps === 0, '못 받았으면 그대로 둠');
    B = mk(); B.stSumBack(); await F.tick(5); B.calls[0].rej(new Error('끊김')); await F.tick(5);
    ok(B.STX.sum === null, '끊겨도 오류 없이 그대로');
    B = mk(); B.STX.month = ''; B.stSumBack(); await F.tick(5);
    ok(B.calls.length === 0, '달을 아직 모르면 부르지 않음');
  }
  // 요약을 비우기만 하던 네 곳이 모두 다시 받는지 (줄 단위)
  const lines = ad.split('\n').filter((l) => /STX\.sum = null;/.test(l));
  const has = (re) => lines.filter((l) => re.test(l));
  const fbL = has(/toast\(done\); STX\.sum = null;/), sdL = has(/명은 아직 저장 전입니다\.' : ''\)\); STX\.sum = null;/), lkL = has(/연결했습니다\. 정산을 다시 계산합니다\.'\); STX\.sum = null;/), vdL = has(/아이디로 지정했습니다\.'\); STX\.sum = null;/);
  ok(fbL.length === 1 && /STX\.sum = null; stSumBack\(\);/.test(fbL[0]), '프레시백 차감 저장 뒤 요약을 다시 받음');
  ok(sdL.length === 1 && /STX\.sum = null; stSumBack\(\);/.test(sdL[0]), '명의자 사업자 정보 저장 뒤 요약을 다시 받음');
  ok(lkL.length === 1 && /STX\.sum = null; stSumBack\(\);/.test(lkL[0]), '아이디를 기사에 연결한 뒤 요약을 다시 받음');
  ok(vdL.length === 1 && /STX\.sum = null; stSumBack\(\);/.test(vdL[0]), '용차업체 아이디로 지정한 뒤 요약을 다시 받음');
  // 프레시백 차감 조각을 실제로 돌려: 저장이 되면 한 번 · 거절이면 안 부름
  const a = ad.indexOf('\n  const FB = { rows: []'), z = ad.indexOf('\n  // ── 표 편집 ──', a + 1);
  const run = async (answer) => {
    const D = F.dom();
    const B = { $: D.$, $$: () => [], calls: [], back: 0, esc: (x) => String(x == null ? '' : x), toast: () => {}, koSort: () => 0, ymTitle: (m) => m, confirm: () => true, STX: { month: '2026-11', cfg: 'fbcut', paneSeq: 1, sum: 1, table: 'T' } };
    B.api = (fn, arg) => new Promise((res, rej) => { B.calls.push({ fn, res, rej }); }); B.stSumBack = () => { B.back++; };
    F.run(ad.slice(a, z) + '\n scope.FB = FB; scope.loadFbView = loadFbView;', B);
    const ed = D.$('#stEditor'); B.loadFbView(); await F.tick(5);
    B.calls[0].res({ ok: true, rows: [{ id: 'A', name: 'A', cids: ['a'], raw: 1, keep: 0, cut: 0, pay: 1, runner: 0, rate: 0, cutTxt: '' }], closed: false }); await F.tick(10);
    const inp = { dataset: { fbin: 'A' }, value: '5000' }; ed._ls.change({ target: { id: '', closest: (s) => (s === '[data-fbin]' ? inp : null) } });
    ed._ls.click({ target: { id: 'fbSave', closest: () => null, disabled: false } }); await F.tick(5);
    B.calls.filter((c) => c.fn === 'adm_stlFbSave')[0].res(answer); await F.tick(10);
    return B;
  };
  let R = await run({ ok: true });
  ok(R.STX.sum === null && R.back === 1, '프레시백 차감: 저장되면 요약을 한 번 다시 받음 (지금 ' + R.back + '번)');
  R = await run({ ok: false, msg: '마감된 달' });
  ok(R.back === 0 && R.STX.sum === 1, '프레시백 차감: 거절이면 요약을 그대로 둠');
  ok.end();
})();
