// S579: 올인원 기사 정보 창 [전체 보기](주민번호 · 계좌 · 면허) — 답을 기다리는 사이 다른 기사를 열면 앞 기사의 값이 지금 기사 창의 칸에 들어가던 것 · 거절되면 단추가 꺼진 채 남던 것
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const a = ad.indexOf('    } else if (rv && cur) {'), z = ad.indexOf('    } else if (ed && cur) {', a);
ok(a > 0 && z > a, '코드 조각: [전체 보기]');
const frag = 'scope.go = (rv) => { if (false) {\n' + ad.slice(a + 4, z) + '    }\n};';
const mk = () => {
  const B = { calls: [], toasts: [], cur: { id: 'd1', rrn: '900101-1******' }, toast: (t) => B.toasts.push(t), setTimeout: () => 0 };
  B.inp = { value: '900101-1******', isConnected: true, readOnly: true };
  B.$ = (sel) => (/data-s=/.test(sel) ? B.inp : {});
  B.api = (fn, id, key) => new Promise((res, rej) => { B.calls.push({ fn, id, key, res, rej }); });
  F.run(frag, B);
  const rv = { dataset: { reveal: 'rrn' }, disabled: false, textContent: '전체 보기', isConnected: true };
  return { B, rv };
};
(async () => {
  let t = mk();
  t.B.go(t.rv); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].id === 'd1' && t.rv.disabled, '누르면 그 기사 것을 묻고 단추를 잠금');
  t.B.calls[0].res({ ok: true, value: '900101-1234567' }); await F.tick(10);
  ok(t.B.inp.value === '900101-1234567' && t.rv.textContent === '30초 후 가림', '보통 때: 값이 보임');
  t = mk();
  t.B.go(t.rv); await F.tick(5);
  t.B.cur = { id: 'd2', rrn: '850505-2******' }; t.B.inp = { value: '850505-2******', isConnected: true, readOnly: true }; t.rv.isConnected = false;
  t.B.calls[0].res({ ok: true, value: '900101-1234567' }); await F.tick(10);
  ok(t.B.inp.value === '850505-2******', '그 사이 다른 기사를 열었으면 앞 기사의 값을 넣지 않음 (지금 칸 ' + t.B.inp.value + ')');
  t = mk();
  t.B.go(t.rv); await F.tick(5); t.B.cur = null;
  let err = ''; process.once('unhandledRejection', (e) => { err = String(e); });
  t.B.calls[0].res({ ok: true, value: '900101-1234567' }); await F.tick(10);
  ok(t.B.inp.value === '900101-1******' && !err, '그 사이 창을 닫았으면 아무것도 안 함');
  ok.end();
})();
