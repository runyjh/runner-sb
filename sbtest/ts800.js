// S800 기사앱 품앗이 「내 일감 고치기」: 서버의 raw 에는 확정 방법(pick)이 없어 고치기 창이 늘 「내가 골라서」로 열리고 저장하면 선착순 · 둘 다가 풀리던 것
const F = require('./_fakedom.js'), ok = F.report();
const dir = process.argv[2] || require('path').join(__dirname, '..', 'runyjh', 'runner-allinone');
const src = F.read(dir, 'Index.html');
const line = (src.split('\n').find((l) => l.includes("$('#pmDet').dataset.raw = j.mine")) || '');
const m = /dataset\.raw = (j\.mine \? .*? : '');/.exec(line);
ok(!!m, '1 상세 화면이 고치기용 값을 넣는 줄');
const raw = m ? new Function('j', 'return ' + m[1])({ mine: true, pick: '선착순', applicants: 2, office: false, raw: { date: '2026-12-20', price: 1500 } }) : '';
let o = {}; try { o = JSON.parse(raw); } catch (e) { /* */ }
ok(o.pick === '선착순', '2 고치기 창에 넘기는 값에 확정 방법이 들어감: ' + o.pick);
ok(o.applicants === 2 && o.price === 1500 && o.date === '2026-12-20', '3 지원자 수 · 예전 값(단가 · 날짜)도 그대로');
const ps = F.fnSrc(src, 'function pfPickSet(f, raw) {');
ok(/raw\.pick/.test(ps), '4 고치기 창은 raw.pick 으로 체크를 정함 (그대로)');
ok.end();
