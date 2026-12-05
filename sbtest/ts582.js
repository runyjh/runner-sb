// S582: 올인원 휴대폰 홈 「자동 점검」 칸 — 보고를 못 받으면(끊김 · 서버 거절) 그릴 때마다 곧바로 다시 요청해 끝없이 되풀이되던 것(8초에 700번) · 「불러오는 중…」이 그대로 남던 것
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const i0 = ad.indexOf('  const CKR = { rows: null'), i1 = ad.indexOf('  function chkBody(K) {');
const head = i0 > 0 && i1 > i0 ? ad.slice(i0, i1) : '';
const line = F.line(ad, /CKR\.mob = paintMob; if \([^\n]*?\) chkLoad\(\(\) => \{ if \(document\.querySelector\('#mChk'\)\) paintMob\(\); \}(, true)?\);/);
const html = F.line(ad, /\(CKR\.rows \? chkBody\(chkSum\(CKR\.rows\[0\]\)\) : [^\n]*?\) \+ '<\/div>'; \/\/ \(S225\)/);
ok(!!head && !!line && !!html, '코드 조각: 보고 받기 · 휴대폰 홈 줄');
const mk = (mode) => {
  const B = { n: 0, paints: 0, now: 1000000, out: '', document: { querySelector: () => ({}) }, chkBody: () => 'BODY', chkSum: (x) => x };
  B.Date = { now: () => B.now };
  B.api = () => { B.n++; return mode === 'cut' ? Promise.reject(new Error('x')) : Promise.resolve(mode === 'no' ? { ok: false, msg: '거절' } : { ok: true, rows: [{ d: '2026-12-06' }] }); };
  F.run(head + '\nfunction paintMob() { paints++; if (paints > 60) return; out = ' + html.replace(/ \+ '<\/div>'; \/\/ \(S225\)$/, ';') + '\n' + line + ' }\nscope.paintMob = paintMob; scope.CKR = CKR;', B);
  return B;
};
(async () => {
  for (const mode of ['cut', 'no']) {
    const B = mk(mode); B.paintMob(); await F.tick(60);
    ok(B.n === 1, (mode === 'cut' ? '끊김' : '서버 거절') + ': 한 번만 요청 (요청 ' + B.n + '번)');
    ok(/불러오지 못했습니다/.test(B.out) && !/불러오는 중/.test(B.out), (mode === 'cut' ? '끊김' : '서버 거절') + ': 「불러오지 못했습니다」로 바뀜');
    B.now += 30000; B.paints = 0; B.paintMob(); await F.tick(30); ok(B.n === 1, '30초 뒤 다시 그려도 아직 안 물음');
    B.now += 40000; B.paints = 0; B.paintMob(); await F.tick(30); ok(B.n === 2, '1분이 지나 다시 그리면 한 번 더 물음');
  }
  const B = mk('ok'); B.paintMob(); await F.tick(40);
  ok(B.n === 1 && B.out === 'BODY', '보통 때: 한 번 받아 그림');
  B.now += 300000; B.paints = 0; B.paintMob(); await F.tick(20); ok(B.n === 1, '받은 뒤 5분: 다시 안 받음');
  B.now += 400000; B.paints = 0; B.paintMob(); await F.tick(20); ok(B.n === 2, '받은 지 10분이 넘으면 다시 받음 (S459 그대로)');
  ok.end();
})();
