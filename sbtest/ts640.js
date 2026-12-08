// S640 정산 마감 때 역발행 세금계산서 자동 만들기 · 다시 마감으로 금액이 바뀌면 고치고 기사에게 알림 (정적 검사)
const fs = require('fs'), path = require('path');
const W = process.env.W51 || '/home/claude/w51';
const tax = fs.readFileSync(path.join(W, 'src/Tax.gs'), 'utf8'), stl = fs.readFileSync(path.join(W, 'src/Settle.gs'), 'utf8'), adm = fs.readFileSync(path.join(W, 'src/Admin.html'), 'utf8');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
ok(/function tiAutoClose_\(a, month, res\)/.test(tax), '1 tiAutoClose_ 있음');
ok(/tiAutoClose_\(a, month, res\)/.test(stl) && /stlPrevNotify_\(month, res, tiSkip\)/.test(stl), '2 마감(adm_stlClose)에서 부르고 · 고친 기사는 금액 바뀜 알림에서 뺌');
ok(/str_\(o\.nts\) === '등록'[^\n]{0,90}\{ out\.held/.test(tax), '3 국세청 등록된 계산서는 고치지 않음');
ok(/pub: oo\.pub, note: oo\.note/.test(tax), '4 고칠 때 앱 숨김 · 비고 그대로');
ok(/tiAuto: \(typeof tiAuto/.test(stl) && /역발행 세금계산서 \(자동\)/.test(adm), '5 관리자 화면에 결과 안내');
