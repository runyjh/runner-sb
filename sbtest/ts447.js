// (S447) 올인원 세금계산서 역발행 화면 안내 글: 「공급자 옆 '앱 공개/앱 비공개' 표시」라고 하는데 실제 딱지 · 고르기 · 단추는 모두 「앱 숨김」 → 안내 글을 화면의 말로
//  사용: node sbtest/ts447.js <runner-allinone 폴더>
const { read, report } = require('./_fakedom.js');
const ad = read(process.argv[2], 'Admin.html'), ok = report();
ok(/공급자 옆 '앱 공개\/앱 숨김' 표시/.test(ad) && !/앱 비공개/.test(ad), '1 안내 글이 「앱 공개/앱 숨김」 (예전: 앱 비공개 — 화면 어디에도 없는 말)');
ok(/>앱 숨김<\/span>'\) : ''\)/.test(ad) && /data-tapp="off"[^>]*>앱 숨김<\/button>/.test(ad) && /data-tb="pub:N">기사 앱 숨김<\/button>/.test(ad), '2 딱지 · 고르기 · 단추는 그대로 「앱 숨김」');
ok.end();
