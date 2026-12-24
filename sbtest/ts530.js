// S530: 올인원 정산관리 › 설정 › 프레시백 차감 — [저장]을 누르고 답을 기다리는 사이 다른 칸을 고치면 표를 다시 그리며 단추가 다시 켜지고(두 번 보냄), 답이 오면 고친 것을 모두 비워 그 사이 고친 칸이 「N명을 저장했습니다」와 함께 말없이 사라지던 것 · 그 사이 다른 탭으로 가면 그 탭의 표를 「받는 중」으로 덮던 것 (S524~S529 와 같은 모양).
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const a = ad.indexOf('\n  const FB = { rows: []'), z = ad.indexOf('\n  // ── 표 편집 ──', a + 1);
ok(a > 0 && z > a, '코드 조각: 프레시백 차감 표');
const frag = ad.slice(a, z);
const row = (id, cutTxt) => ({ id, name: '기사' + id, cids: [id + '@df'], raw: 100000, keep: 0, cut: 0, pay: 100000, runner: 0, rate: 0, cutTxt: cutTxt || '' });
const mk = () => {
  const D = F.dom();
  const B = { $: D.$, $$: () => [], calls: [], toasts: [], esc: (x) => String(x == null ? '' : x), toast: (t) => B.toasts.push(t), koSort: (x, y) => (x < y ? -1 : x > y ? 1 : 0), ymTitle: (m) => m, confirm: () => true,
    STX: { month: '2026-11', cfg: 'fbcut', paneSeq: 1, sum: 1, table: 'T' } };
  B.api = (fn, arg) => new Promise((res, rej) => { B.calls.push({ fn, arg: JSON.parse(JSON.stringify(arg)), res, rej }); });
  B.setTimeout = (f, ms) => (ms ? setTimeout(f, ms) : f()); // (S989-18) 칸을 고친 뒤 다시 그리기는 한 박자 늦음
  F.run(frag + '\n scope.FB = FB; scope.loadFbView = loadFbView;', B);
  const ed = D.$('#stEditor');
  const of = (fn) => B.calls.filter((c) => c.fn === fn);
  const set = (id, v) => { const inp = { dataset: { fbin: id }, value: v }; ed._ls.change({ target: { id: '', closest: (s) => (s === '[data-fbin]' ? inp : null) } }); };
  const click = (id) => ed._ls.click({ target: { id, closest: () => null, disabled: false } });
  const locked = () => / id="fbSave" disabled/.test(ed.innerHTML);
  const load = async (rows) => { B.loadFbView(); await F.tick(5); of('adm_stlFbView').slice(-1)[0].res({ ok: true, rows, closed: false }); await F.tick(10); };
  const reload = async (rows) => { const v = of('adm_stlFbView').slice(-1)[0]; v.res({ ok: true, rows, closed: false }); await F.tick(10); };
  return { B, ed, of, set, click, locked, load, reload, edit: () => JSON.stringify(B.FB.edit), saves: () => of('adm_stlFbSave') };
};
(async () => {
  let t = mk();
  await t.load([row('A'), row('B'), row('C', '5000')]);
  ok(t.locked(), '고친 것이 없으면 [저장]은 꺼져 있음');
  t.set('A', '13%'); ok(!t.locked() && />저장 \(1\)</.test(t.ed.innerHTML), '한 칸 고치면 「저장 (1)」 · 단추 켜짐');
  t.click('fbSave'); await F.tick(5);
  ok(t.saves().length === 1 && JSON.stringify(t.saves()[0].arg) === '[{"id":"A","cut":"13%"}]', '고친 명의자를 보냄');
  t.set('B', '30000');
  ok(t.locked(), '저장 중에 다른 칸을 고쳐도(표를 다시 그려도) [저장]은 잠겨 있음');
  t.click('fbSave'); await F.tick(5); ok(t.saves().length === 1, '저장 중에 다시 눌러도 두 번 보내지 않음 (지금 ' + t.saves().length + '번)');
  t.saves()[0].res({ ok: true }); await F.tick(10);
  ok(t.of('adm_stlFbView').length === 2, '저장 뒤 표를 새로 받음');
  await t.reload([row('A', '13%'), row('B'), row('C', '5000')]);
  ok(t.edit() === '{"B":"30000"}', '답이 온 뒤 그 사이 고친 명의자는 남음 (지금 ' + t.edit() + ')');
  ok(!t.locked() && />저장 \(1\)</.test(t.ed.innerHTML) && /1명을 저장했습니다/.test(t.B.toasts.slice(-1)[0]) && /아직 저장 전/.test(t.B.toasts.slice(-1)[0]), '단추가 다시 켜지고 「아직 저장 전」 안내 (지금 「' + t.B.toasts.slice(-1)[0] + '」)');
  t.click('fbSave'); await F.tick(5);
  ok(t.saves().length === 2 && JSON.stringify(t.saves()[1].arg) === '[{"id":"B","cut":"30000"}]', '다시 누르면 남은 명의자만 보냄');
  /* 보낸 칸을 그 사이 다른 값으로 */
  t = mk(); await t.load([row('A'), row('B')]);
  t.set('A', '13%'); t.click('fbSave'); await F.tick(5); t.set('A', '15%');
  t.saves()[0].res({ ok: true }); await F.tick(10); await t.reload([row('A', '13%'), row('B')]);
  ok(t.edit() === '{"A":"15%"}' && !t.locked(), '보낸 칸을 그 사이 다른 값으로 고치면 그 값이 저장 전으로 남음 (지금 ' + t.edit() + ')');
  /* 보낸 칸을 그 사이 되돌림 */
  t = mk(); await t.load([row('A'), row('C', '5000')]);
  t.set('C', '7000'); t.click('fbSave'); await F.tick(5); t.set('C', '5000');
  t.saves()[0].res({ ok: true }); await F.tick(10); await t.reload([row('A'), row('C', '7000')]);
  ok(t.edit() === '{"C":"5000"}' && !t.locked(), '보낸 칸을 그 사이 되돌렸으면 「되돌림」이 저장 전으로 남음 (지금 ' + t.edit() + ')');
  /* 그 사이 안 고침 */
  t = mk(); await t.load([row('A'), row('B')]);
  t.set('A', '13%'); t.set('B', '13%'); t.click('fbSave'); await F.tick(5);
  t.saves()[0].res({ ok: true }); await F.tick(10); await t.reload([row('A', '13%'), row('B', '13%')]);
  ok(t.edit() === '{}' && t.locked() && t.B.toasts.join('|') === '프레시백 차감 2명을 저장했습니다. (정산 다시 계산)' && t.B.STX.sum === null, '그 사이 안 고쳤으면 예전 그대로');
  t.set('A', '14%'); ok(!t.locked(), '저장이 끝난 뒤에는 고치면 단추가 켜짐');
  /* 거절 · 끊김 */
  t = mk(); await t.load([row('A'), row('B')]);
  t.set('A', '13%'); t.click('fbSave'); await F.tick(5); t.set('B', '13%');
  t.saves()[0].res({ ok: false, msg: '마감된 달' }); await F.tick(10);
  ok(t.edit() === '{"A":"13%","B":"13%"}' && t.B.toasts.join() === '마감된 달' && t.of('adm_stlFbView').length === 1 && t.B.$('#fbSave').disabled === false, '거절이면 모두 남고 단추가 다시 눌림');
  t.click('fbSave'); await F.tick(5); ok(t.saves().length === 2 && t.saves()[1].arg.length === 2, '거절 뒤 다시 누르면 둘 다 보냄');
  t = mk(); await t.load([row('A'), row('B')]);
  t.set('A', '13%'); t.click('fbSave'); await F.tick(5); t.set('B', '13%');
  t.saves()[0].rej(new Error('끊김')); await F.tick(10);
  ok(t.edit() === '{"A":"13%","B":"13%"}' && t.B.$('#fbSave').disabled === false, '끊기면 남고 단추가 다시 눌림');
  t.click('fbSave'); await F.tick(5); ok(t.saves().length === 2, '끊긴 뒤 다시 누르면 보냄');
  /* 그 사이 다른 탭으로 감 */
  t = mk(); await t.load([row('A'), row('B')]);
  t.set('A', '13%'); t.click('fbSave'); await F.tick(5);
  t.B.STX.paneSeq++; t.B.STX.cfg = 'leave'; t.B.STX.table = 'OTHER'; t.ed.innerHTML = '다른 탭의 표';
  t.saves()[0].res({ ok: true }); await F.tick(10);
  ok(t.ed.innerHTML === '다른 탭의 표' && t.B.STX.table === 'OTHER' && t.of('adm_stlFbView').length === 1, '그 사이 다른 탭으로 갔으면 그 탭의 표를 건드리지 않음 (지금 「' + String(t.ed.innerHTML).slice(0, 30) + '」)');
  ok(/1명을 저장했습니다/.test(t.B.toasts.join()) && t.B.STX.sum === null, '그래도 저장 안내는 뜨고 정산 요약은 새로 받게 함');
  t.B.STX.cfg = 'fbcut'; await t.load([row('A', '13%'), row('B')]); t.set('B', '1%'); ok(!t.locked(), '다시 돌아오면 [저장]이 정상으로 켜짐');
  /* 도우미 */
  { const B = {}; F.run(F.fnSrc(ad, 'function fbLate(') + '\n scope.fbLate = fbLate;', B);
    ok(typeof B.fbLate === 'function' && JSON.stringify(B.fbLate({ A: '1' }, { A: '1' }, { A: '' })) === '{}', '도우미: 보낸 그대로면 남는 것 없음');
    ok(typeof B.fbLate === 'function' && JSON.stringify(B.fbLate({ A: '1' }, { A: '2', B: '3' }, { A: '' })) === '{"A":"2","B":"3"}', '도우미: 다른 값 · 새로 고친 것');
    ok(typeof B.fbLate === 'function' && JSON.stringify(B.fbLate({ A: '1' }, {}, { A: '9' })) === '{"A":"9"}', '도우미: 되돌린 것은 저장 전 값'); }
  ok.end();
})();
