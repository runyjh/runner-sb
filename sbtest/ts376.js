// S376 노선관리 구분별 단가: 원청단가 옆 수수료 % 칸 (0~99.9 · 소수 첫째 자리) → 고정단가 = 원청 × (100 − %) ÷ 100 (원 단위 내림) · 단가 오른쪽 같은 줄에 % 표시
//  정적 + 계산 검사 · 브라우저 시험은 ts376-browser.js (로컬 시험 서버 8항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
const pick = (src, n) => { const m = src.match(new RegExp('function ' + n + '\\([^)]*\\) \\{[^\\n]*\\}')); return m ? m[0] : ''; };
const S = new Function('str_', pick(eng, 'rpFee_') + pick(eng, 'rpFeePrice_') + 'return { f: rpFee_, p: rpFeePrice_ };')((v) => String(v == null ? '' : v).trim());
ok(S.f('8') === '8' && S.f('8.5') === '8.5' && S.f('8.0') === '8' && S.f(' 10 % ') === '10' && S.f('') === '' && S.f('100') === null && S.f('8.55') === null && S.f('-1') === null, '1 서버: 수수료 0~99.9 · 소수 첫째 자리까지');
ok(S.p('915', '8') === '841' && S.p('915', '8.5') === '837' && S.p('1000', '8.5') === '915' && S.p('900', '0') === '900' && S.p('1100', '10.1') === '988', '2 서버: 고정단가 = 원청 × (100 − %) ÷ 100 · 원 단위 내림 (소수 오차 없음)');
const C = new Function(pick(adm, 'feeP2') + 'return feeP2;')();
ok(C('915', '8') === '841' && C('915', '8.5') === '837' && C('1100', '10.1') === '988' && C('', '8') === null && C('915', '') === null, '3 화면 계산 = 서버 계산');
ok(/fee: '수수료\(%\)'/.test(eng) && /if \(x\.fee === undefined\) x\.fee = ''; \/\/ \(S745\) 수수료 자동 계산 끔/.test(eng), '4 (S745) 수수료 자동 계산 끔 — 저장하는 줄의 수수료는 비움 (원청단가 보호 · ts745-server)');
ok(/data-pk="fee"/.test(adm) && /class="pin auto" readonly tabindex="-1" data-pa="1"/.test(adm) && /data-xpa="1"/.test(adm), '5 수수료 칸 · 수수료 있으면 고정단가 자동(읽기 전용) — 캠프별 · 전체 단가표 모두');
ok(/\.pt \.xp-fee \{ display: inline-block; width: 46px; margin-left: 4px;/.test(adm), '6 % 표시는 단가 칸 오른쪽 같은 줄 · 열마다 폭 고정');
