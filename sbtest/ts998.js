// (S998) 노선 계보: 번호를 차례로 미는 이관(562→563 · 561→562 — S973)에서 561 이 563 까지 두 칸 따라가던 것 (수행률 · 프레시백 · 피크 · 협상안이 남의 노선 자료를 집음)
//  → 앞 날짜의 변경 · 같은 날 함께 적용된 이관은 한 칸 더 잇지 않음 (날짜 순서대로 이어진 개명 · 이관은 예전 그대로)
//  사용: node sbtest/ts998.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), s = M.start(process.argv[2]);
const F = require('./_fakedom.js');
const bad = [], rep = (good, m) => { if (!good) bad.push(m); console.log((good ? '정상 ' : '문제 ') + m); };
const e = (date, f, t, src, at) => ({ id: f + t, date, kind: '이관', fromCamp: '가나1', fromCode: f, toCamp: '가나1', toCode: t, src: src || 'move', at });
const head = (E, c) => s.J('rlnHead_(' + JSON.stringify(E) + ", '가나1', '" + c + "').code");
const chain = (E, c) => s.J('rlnChain_(' + JSON.stringify(E) + ", '가나1', '" + c + "').map(function (x) { return x.code; })").join();
const ali = (E, c) => s.J('pkAliases_(' + JSON.stringify(E) + ", '가나1', '" + c + "').map(function (x) { return x.split('|')[1]; })").sort().join();
// 1 같은 날 함께 적용된 차례로 미는 이관
const A = [e('2026-12-25', '562A', '563A', 'move', '2026-12-25 00:02:00'), e('2026-12-25', '561A', '562A', 'move', '2026-12-25 00:02:00')];
rep(head(A, '561A') === '562A', '1a 561A 의 지금 번호 = 562A (예전: 563A) ' + head(A, '561A'));
rep(head(A, '562A') === '563A', '1b 562A 의 지금 번호 = 563A');
rep(chain(A, '563A') === '562A', '1c 563A 의 옛 번호 = 562A 만 (예전: 562A,561A) ' + chain(A, '563A'));
rep(chain(A, '562A') === '561A', '1d 562A 의 옛 번호 = 561A');
rep(ali(A, '561A') === '562A' && ali(A, '563A') === '562A', '1e 피크 · 물량 이어 붙이기도 한 칸씩 ' + ali(A, '561A') + ' / ' + ali(A, '563A'));
// 2 예약(적용 전 · 시각 없음)끼리 같은 날도 한 칸씩
const B = [e('2026-12-30', '562A', '563A'), e('2026-12-30', '561A', '562A')];
rep(head(B, '561A') === '562A' && chain(B, '563A') === '562A', '2 예약끼리 같은 날도 한 칸씩');
// 3 다른 날짜로 미는 이관 (562→563 이 먼저 · 561→562 가 나중)
const C = [e('2026-12-25', '562A', '563A', 'move', '2026-12-25 00:02:00'), e('2026-12-27', '561A', '562A', 'move', '2026-12-27 00:02:00')];
rep(head(C, '561A') === '562A' && chain(C, '563A') === '562A', '3 앞 날짜에 이미 옮겨 간 번호는 안 따라감 ' + head(C, '561A') + ' ' + chain(C, '563A'));
// 4 예전 그대로: 날짜 순서대로 이어진 개명 → 이관 · 같은 날 바로 적용을 차례로 · 손으로 적은 변경이력
const D = [e('2026-01-25', '605A', '723A', 'saved'), e('2026-12-24', '723A', '209A', 'move', '2026-12-24 00:02:16')];
rep(head(D, '605A') === '209A' && chain(D, '209A') === '723A,605A' && ali(D, '723A').split(',').sort().join() === '209A,605A', '4a 날짜 순서대로면 끝까지 이음 ' + head(D, '605A') + ' ' + chain(D, '209A'));
const G = [e('2026-12-24', '723A', '209A', 'move', '2026-12-24 10:00:00'), e('2026-12-24', '209A', '210A', 'move', '2026-12-24 10:05:00')];
rep(head(G, '723A') === '210A' && chain(G, '210A') === '209A,723A', '4b 같은 날 차례로 바로 적용한 이관은 이음 ' + head(G, '723A'));
const H = [e('2026-12-24', '723A', '209A', 'saved'), e('2026-12-24', '209A', '210A', 'saved')];
rep(head(H, '723A') === '210A', '4c 손으로 적은 같은 날 변경이력은 예전대로 이음');
const I = [e('', '723A', '209A', 'saved'), e('2026-12-24', '209A', '210A', 'move', 'x')];
rep(head(I, '723A') === '210A', '4d 날짜를 모르면 예전대로 이음');
// 5 올인원 화면(lnSet)도 같은 규칙
const src = F.read(process.argv[2], 'Admin.html');
const frag = F.fnSrc(src, 'function lnSet(edges)') + '\nreturn lnSet;';
const hd = (E) => { const Bx = { LN: { edges: [], head: new Map(), prev: new Map(), other: new Map(), ended: new Map(), loaded: false }, rpKey: (c, x) => c + '|' + x, Map, Set }; F.run(frag, Bx)(E); return (k) => Bx.LN.head.get('가나1|' + k); };
rep(hd(A)('561A') === '가나1|562A' && hd(A)('562A') === '가나1|563A', '5a 올인원: 차례로 미는 이관 한 칸씩 ' + hd(A)('561A'));
rep(hd(D)('605A') === '가나1|209A' && hd(G)('723A') === '가나1|210A', '5b 올인원: 날짜 순서대로면 끝까지');
s.report && 0; console.log(bad.length ? '문제 ' + bad.length + '가지' : '모두 정상 (13)'); process.exit(bad.length ? 1 : 0);
