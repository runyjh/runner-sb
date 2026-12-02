// (S460) 올인원 홈 「자동 점검」 칸 글자: 「12/2 새벽」 · 「매일 새벽 3시쯤 스스로 점검합니다」 — 11-30 부터 점검은 2시간마다 돌고 같은 날 보고를 이어 채움
//  (저녁에 채운 보고에도 「새벽」이라고 나옴) → 날짜만 · 「2시간마다 스스로 점검합니다」
//  사용: node sbtest/ts460.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const lineOf = (sig) => { const a = A.indexOf(sig); return a < 0 ? '' : A.slice(a, A.indexOf('\n', a)); };
const pc = lineOf("const chkBox = box('자동 점검'"), mob = lineOf('<div class="smb-card" id="mChk">'), none = lineOf("if (!K) return '<div class=\"db-empty\">아직 점검 보고가 없습니다");
ok(pc && mob && none, '0 세 줄을 찾음');
ok(!/새벽/.test(pc), '1 PC 홈 칸 제목에 「새벽」 없음');
ok(!/새벽/.test(mob), '2 휴대폰 홈 칸 제목에 「새벽」 없음');
ok(/dhMd\(K\.d\)/.test(pc) && /dhMd\(CKR\.rows\[0\]\.d\)/.test(mob), '3 날짜는 그대로 보여 줌');
ok(/2시간마다 스스로 점검합니다/.test(none) && !/새벽 3시/.test(none), '4 보고가 없을 때 글: 2시간마다');
// 실제로 그려 봄: 제목 조각을 떼어 12/2 보고로
const dhMd = (d) => +d.slice(5, 7) + '/' + +d.slice(8, 10);
const m = /'자동 점검' \+ \(K \? (.+?) : ''\)/.exec(pc);
const t = m ? new Function('K', 'dhMd', 'return ' + m[1])({ d: '2026-12-02' }, dhMd) : '';
ok(/>12\/2<\/small>$/.test(t), '5 그리면 「12/2」 — ' + t.replace(/<[^>]+>/g, ''));
ok.end();
