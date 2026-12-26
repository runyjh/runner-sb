// (S1009) 기사앱 노선 정보 「남기기」 칸: 휴대폰은 입력 글자가 16px(줄 24px)라 안내 글(4줄)이 74px 칸에서 잘리던 것 — 휴대폰 너비에서 4줄이 다 보이는 높이
//  사용: node sbtest/ts1009.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const base = /\n  \.riw textarea \{([^}]*)\}/.exec(ix);
ok(base && /min-height: 74px/.test(base[1]) && /padding: 8px 10px/.test(base[1]) && /font-size: 14px/.test(base[1]), '1 PC 쪽 칸 모양은 그대로 (74px · 14px)');
ok(/@media \(max-width: 640px\) \{ input:not\(\[type=checkbox\]\):not\(\[type=radio\]\), select, textarea \{ font-size: 16px !important; \} \}/.test(ix), '2 휴대폰에서는 입력 글자가 16px (그대로)');
const m = /@media \(max-width: 640px\) \{ \.riw textarea \{ min-height: (\d+)px; \} \}/.exec(ix);
const need = Math.ceil(16 * 1.5 * 4) + 8 * 2 + 2; // 4줄 + 위아래 여백 + 테두리
ok(m && +m[1] >= need, '3 휴대폰 너비에서 칸 높이가 안내 글 4줄(' + need + 'px)을 다 보임 (지금 ' + (m ? m[1] : '없음') + ')');
const ph = /id="riTx"[^>]*placeholder="([^"]*)"/.exec(ix) || /placeholder="([^"]*)"[^>]*id="riTx"/.exec(ix);
ok(ph && ph[1].length <= 80, '4 안내 글이 4줄 안(80자 안)');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
