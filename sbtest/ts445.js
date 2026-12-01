// (S445) 올인원 기사스케줄 › 어드민 업로드 테이블: 휴대폰에서 탭 6개(주차 2 · 미입차 · 중복 · 올린 뒤 바뀜 · 올린 기록)가 한 줄에 안 들어가
//  글씨를 9px 까지 줄여도 「12/3(목) ~ 12/…」「미입차…」「올…」처럼 잘려 건수 · ✓올림 · 바뀜이 안 보임 → 그래도 넘치면 여러 줄로
//  사용: node sbtest/ts445.js <runner-allinone 폴더>
const { read, fnSrc, report } = require('./_fakedom.js');
const ad = read(process.argv[2], 'Admin.html'), ok = report();
const src = fnSrc(ad, 'function upTabsFit()');
const mkBar = (fits) => { // fits(글씨 크기, 여러 줄?) → 한 줄에 들어가나
  const cls = new Set(); const bar = { clientWidth: 360, classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) } };
  const bs = [0, 1, 2].map(() => ({ style: {}, clientWidth: 100 }));
  const fsNow = () => parseFloat(bs[0].style.fontSize);
  Object.defineProperty(bar, 'scrollWidth', { get: () => (fits(fsNow(), cls.has('up-wrapd')) ? 360 : 500) });
  bs.forEach((b) => Object.defineProperty(b, 'scrollWidth', { get: () => (fits(fsNow(), cls.has('up-wrapd')) ? 100 : 150) }));
  return { bar, bs, cls };
};
const run = (B) => new Function('$', '$$', src + '\nupTabsFit();')((s) => B.bar, (s) => B.bs);
const A = mkBar((fs) => fs <= 14); run(A);
ok(!A.cls.has('up-wrapd') && A.bs[0].style.fontSize === '14px', '1 넓은 화면(한 줄에 들어감): 예전 그대로 14px · 한 줄');
const B = mkBar((fs) => fs <= 11); run(B);
ok(!B.cls.has('up-wrapd') && A.bs && B.bs[0].style.fontSize === '11px', '2 조금 좁으면 예전처럼 글씨만 줄임 (' + B.bs[0].style.fontSize + ')');
const C = mkBar((fs, wrap) => wrap); run(C);
ok(C.cls.has('up-wrapd') && parseFloat(C.bs[0].style.fontSize) >= 12, '3 9px 로도 안 들어가면 여러 줄 + 읽을 수 있는 글씨 (' + C.bs[0].style.fontSize + ')');
C.cls.add('up-wrapd'); const D = mkBar((fs) => fs <= 14); D.cls.add('up-wrapd'); run(D);
ok(!D.cls.has('up-wrapd'), '4 다시 넓어지면 한 줄로 돌아감');
ok(/#upTabs\.up-wrapd \{ flex-wrap: wrap; \}/.test(ad) && /#upTabs\.up-wrapd button \{ overflow: visible; text-overflow: clip;/.test(ad), '5 여러 줄일 때는 글자를 자르지 않음');
ok.end();
