// S906: 올인원 기사 정보 창 [전체 보기](주민번호 · 계좌 · 면허) — 30초 안에 창을 닫으면 다시 가리는 줄이 오류로 멈추고(운영 기록 12-22 「Cannot read properties of null (reading 'account')」) 전체 번호가 닫힌 창에 남던 것
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const a = ad.indexOf('    } else if (rv && cur) {'), z = ad.indexOf('    } else if (ed && cur) {', a);
ok(a > 0 && z > a, '코드 조각: [전체 보기]');
const frag = 'scope.go = (rv) => { if (false) {\n' + ad.slice(a + 4, z) + '    }\n};';
const mk = () => {
  const B = { calls: [], timers: [], toasts: [], cur: { id: 'd1', account: '123-***-***' }, toast: (t) => B.toasts.push(t) };
  B.setTimeout = (f) => { B.timers.push(f); return 0; };
  B.inp = { value: '123-***-***', isConnected: true, readOnly: true };
  B.$ = (sel) => (/data-s=/.test(sel) ? B.inp : {});
  B.api = (fn, id, key) => new Promise((res, rej) => { B.calls.push({ fn, id, key, res, rej }); });
  F.run(frag, B);
  const rv = { dataset: { reveal: 'account' }, disabled: false, textContent: '전체 보기', isConnected: true };
  return { B, rv };
};
const fire = (t) => { let e = ''; try { t.B.timers.forEach((f) => f()); } catch (x) { e = String(x); } return e; };
(async () => {
  let t = mk();
  t.B.go(t.rv); await F.tick(5); t.B.calls[0].res({ ok: true, value: '123-456-789' }); await F.tick(10);
  ok(t.B.inp.value === '123-456-789' && t.B.timers.length === 1, '보통 때: 값이 보이고 30초 뒤 가리기를 걸어 둠');
  let e = fire(t);
  ok(!e && t.B.inp.value === '123-***-***' && t.rv.textContent === '전체 보기' && !t.rv.disabled, '창을 연 채 30초: 가린 값으로 되돌림');
  t = mk();
  t.B.go(t.rv); await F.tick(5); t.B.calls[0].res({ ok: true, value: '123-456-789' }); await F.tick(10);
  t.B.cur = null; e = fire(t);
  ok(!e, '30초 안에 창을 닫았어도 오류 없음 (' + e.slice(0, 60) + ')');
  ok(t.B.inp.value === '123-***-***', '닫힌 창에 전체 번호가 남지 않음 (지금 ' + t.B.inp.value + ')');
  t = mk();
  t.B.go(t.rv); await F.tick(5); t.B.calls[0].res({ ok: true, value: '123-456-789' }); await F.tick(10);
  t.B.cur = { id: 'd2', account: '999-***-***' }; e = fire(t);
  ok(!e && t.B.inp.value === '123-***-***', '다른 기사가 열려 있으면 그 기사 값을 이 칸에 넣지 않음 (지금 ' + t.B.inp.value + ')');
  ok.end();
})();
