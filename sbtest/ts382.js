// S382 협상·수수료 기준 원청 = 단가표 원청단가 · 정산서 단가(부가세 빼고) × 1.1 · 10원 반올림 · 섞이면 수량 가장 많은 단가 (다를 때만 작은 글씨)
//  정적 + 계산 검사 · 브라우저 시험은 ts382-browser.js (로컬 시험 서버 10항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
const m = eng.match(/const vat = function \(p\) \{ return Math\.round\(p \* 1\.1 \/ 10\) \* 10; \};/);
ok(!!m, '1 서버: 부가세 포함 10원 반올림');
const vat = (p) => Math.round(p * 1.1 / 10) * 10;
// 실제 11월 정산서 63개 라우트에서 확인한 짝 (정산서 단가 → 단가표 원청단가)
const pairs = [[945, 1040], [991, 1090], [1064, 1170], [1000, 1100], [955, 1050], [818, 900], [836, 920], [873, 960], [882, 970], [827, 910], [864, 950], [1018, 1120], [773, 850], [800, 880], [855, 940], [845, 930], [964, 1060], [936, 1030], [927, 1020], [918, 1010], [1009, 1110]];
ok(pairs.every(([a, b]) => vat(a) === b), '2 정산서 단가 × 1.1 반올림 = 단가표 원청단가 (실제 21가지 단가 모두)');
ok(/sort\(function \(a, b\) \{ return x\[1\]\[b\] - x\[1\]\[a\] \|\| b - a; \}\)/.test(eng) && /o\[m\] = \[x\[0\], ps\.length \? vat\(ps\[0\]\) : null/.test(eng), '3 한 달에 단가가 섞이면 수량 가장 많은 단가 (예: 안양1 110A 873 · 일부 773)');
ok(/'stl:nego2:'/.test(eng) && !/'stl:nego1:'/.test(eng), '4 예전(부가세 빠진) 임시 기억은 안 씀');
ok(/섞임 /.test(adm) && /<b>기준<\/b> = 단가표 원청단가 · 그 해 정산서 수량/.test(adm), '5 화면: 기준 원청 = 단가표 원청단가 · 섞인 단가 안내');
ok(/const base = feNum\(pl\.base\) != null \? feNum\(pl\.base\) : p1c != null \? p1c : b\.base;/.test(adm) && /base: x\.base != null \? String\(Math\.round\(x\.base\)\)/.test(adm), '6 반영 뒤에도 기준은 저장해 둔 원청단가 (단가표가 새 단가로 바뀌어도 비교 유지)');
ok(/NEGOLOG: 'price_nego_log'/.test(eng) && /oldP1: '이전 원청단가'/.test(eng) && /function adm_negoLog\(/.test(eng) && /'adm_negoLog'/.test(eng), '7 협상 단가 이력 시트 · 읽기 함수');
ok(/if \(log\.length\) appendObjs_\(SH\.NEGOLOG, log\);/.test(eng) && /how: a\.loginId === 'system' \? '자동' : '지금'/.test(eng), '8 반영(지금 · 자동) 때 바뀐 라우트만 이력에 남김');
ok(/id="ngLogBtn"/.test(adm) && /단가 이력/.test(adm), '9 화면: 📜 단가 이력 버튼 · 표');
