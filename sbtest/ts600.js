// S600: 올인원 기사앱 확인 기록 › 기사별 보기 — [시험 알림 보내기]를 누르면 단추가 「보내는 중…」으로 꺼지는데,
//   그 사이 30초 박자가 오면 #alBody 를 통째로 다시 그려 단추가 처음 모양(켜짐)으로 돌아갔음 → 안 보낸 줄 알고 또 눌러 시험 알림이 두 번 감
//   → 보내는 중(단추 꺼짐)에는 저절로 새로 그리기를 쉼 (S597 의 alPvHold 에 더함)
//  사용: node sbtest/ts600.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const m = ad.match(/\n  setInterval\(\(\) => \{ const v = \$\('#view-applog'\);[^\n]*\}, 30000\);/);
const h = ad.match(/\n  function alPvHold\(\) \{[^\n]*/);
ok(!!m && !!h, '코드 줄: 30초마다 새로 받기 · alPvHold');
// 화면 흉내: 선택자에 맞는 단추만 돌려줌
const run = (els) => {
  let calls = 0, tick = null;
  const body = { querySelectorAll: (sel) => { const want = String(sel).split(',').map((x) => x.trim()); return els.filter((e) => want.includes(e.sel)); } };
  const $ = (sel) => sel === '#view-applog' ? { classList: { contains: () => false } } : sel === '#alBody' ? body : null;
  try { new Function('$', 'AL', 'loadAppLog', 'setInterval', 'document', (h ? h[0] : '') + (m ? m[0] : ''))($, { d: {}, loading: null }, () => { calls++; }, (f) => { tick = f; }, { visibilityState: 'visible' }); if (tick) tick(); } catch (e) { return 'ERR ' + e.message; }
  return calls;
};
ok(run([{ sel: '[data-alptest]', disabled: true }]) === 0, '시험 알림을 보내는 중(단추 꺼짐)이면 저절로 새로 그리지 않음');
ok(run([{ sel: '[data-alptest]', disabled: false }]) === 1, '단추가 켜져 있으면 30초마다 새로 받음 (그대로)');
ok(run([{ sel: '[data-alpv]', disabled: true }]) === 0 && run([{ sel: '#alPvBtn', disabled: true }]) === 0, '미리 보기 열쇠를 받는 중이면 쉼 (S597 그대로)');
ok(run([]) === 1, '아무것도 없으면 새로 받음');
// 보내기가 끝나면(성공 · 실패 모두) 단추가 다시 켜짐 → 쉬는 것이 끝없이 이어지지 않음
ok(/\.finally\(\(\) => \{ ptb\.disabled = false; ptb\.textContent = '시험 알림 보내기'; \}\)/.test(ad), '보내기가 끝나면 단추를 다시 켬 (그대로)');
console.log(bad ? 'FAILED ' + bad + '/' + n : 'ok ' + n); process.exit(bad ? 1 : 0);
