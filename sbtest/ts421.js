// (S421) 어드민 업로드 기록: 어느 기간(주차)이 기록됐는지 알려 줌 — 한 주차만 받고 다른 주 칸을 바꾸면 알림이 없어 고장으로 보이던 것
//  사용: node sbtest/ts421.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ok(/표를 올린 기록으로 남겼습니다\. 이 기간\(이 주차\) 스케줄이 바뀌면 알려 드립니다 — 다른 주차는 그 주차 탭에서 따로 받아야 기록됩니다/.test(A), '1 복사 · 엑셀 뒤 안내에 기록된 기간과 「다른 주차는 따로」');
ok(/cpMd\(tg\) \+ ' ~ ' \+ cpMd\(ds\[6\]\)/.test(A), '2 안내에 기록된 날짜 범위');
// 주차 탭 표시를 실제 코드로 돌려 봄
const a0 = A.indexOf("    $$('#upTabs button[data-up^=\"w\"]')"), a1 = A.indexOf('\n', a0);
const mk = (k) => ({ dataset: { up: k }, add: '', insertAdjacentHTML(p, h) { this.add = h; } });
const bs = [mk('w1'), mk('w2'), mk('w3')];
new Function('$$', 'UPSD', 'upRes', A.slice(a0, a1))(() => bs, { r: { weeks: [{ week: '2026-11-29', changed: 0 }, { week: '2026-12-06', changed: 3 }] } }, { dates: Array.from({ length: 28 }, (_, i) => new Date(Date.UTC(2026, 10, 29 + i)).toISOString().slice(0, 10)) });
ok(/✓올림<\/small>$/.test(bs[0].add) && /✓올림 · 바뀜 3/.test(bs[1].add) && /기록 없음/.test(bs[2].add), '3 주차 탭: 올린 주 「✓올림」 · 바뀐 줄 수 · 안 올린 주 「기록 없음」');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
