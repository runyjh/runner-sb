// (S610) 올인원 휴대폰 기사스케줄 달력: 큰 글씨(360 폰 150% · 320 폰 130%)에서 「미입차」 글자 폭이 칸을 밀어(1fr = 내용만큼은 넓어짐) 7칸이 달력 상자보다 넓어지고 토요일 줄이 상자 밖으로 나가던 것
//  → 칸 너비는 늘 7등분(minmax(0, 1fr)) · 칸은 줄어들 수 있게(min-width: 0) · 「미입차 N」은 칸 안에서 줄을 넘김. 보통 글씨 화면은 한 점도 안 달라짐(그림으로 확인)
//  사용: node sbtest/ts610.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const ad = F.read(process.argv[2], 'Admin.html');
const rule = (sel) => { const m = new RegExp('\\n\\s*' + sel.replace(/[.\s]/g, (c) => (c === '.' ? '\\.' : '\\s')) + '\\s*\\{([^}]*)\\}').exec(ad); return m ? m[1] : ''; };
const g = rule('.smb-grid'), c = rule('.smb-c'), mi = (/\.smb-c \.mi \{([^}]*)\}/.exec(ad) || [])[1] || '';
ok(/grid-template-columns:\s*repeat\(7,\s*minmax\(0,\s*1fr\)\)/.test(g), '1 달력 7칸은 내용과 상관없이 늘 7등분 (' + g.trim().slice(0, 80) + ')');
ok(/display:\s*grid/.test(g) && /gap:\s*3px/.test(g), '2 나머지 모양은 그대로');
ok(/min-width:\s*0/.test(c) && /min-height:\s*54px/.test(c), '3 칸은 줄어들 수 있음');
ok(/overflow-wrap:\s*anywhere/.test(mi) && /background:\s*#dc2626/.test(mi), '4 「미입차 N」은 칸 안에서 줄을 넘김');
ok.end();
