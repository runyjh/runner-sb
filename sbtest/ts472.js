// (S472) 「단가코드」 뒤 조사: 「단가코드을 입력하세요 / 먼저 골라 주세요 / (…)을 골라 주세요」(올인원 기사 등록 창) · 「단가코드은 … 중에서 골라 주세요」(서버) → 를 · 는
//  사용: node sbtest/ts472.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
const bad = A.split('\n').filter((l) => /단가코드(을|은|과)[^가-힣]|외부용차\)을/.test(l) && !/^\s*(\/\/|\*|\/\*)/.test(l));
ok(bad.length === 0, '올인원 화면에 「단가코드을 · 단가코드은」 글자가 없음 — ' + bad.length + '줄');
ok(A.indexOf("'이름과 단가코드를 입력하세요.'") > 0 && A.indexOf("'단가코드를 먼저 골라 주세요.'") > 0 && A.indexOf('외부용차)를 골라 주세요.') > 0, '세 곳 모두 「를」');
const d = s.J("(function () { var o = readAll_(SH.DRIVERS).filter(function (x) { return x.id; })[0]; var r = adm_updateDriver(" + JSON.stringify(s.tok) + ", o.id, { driverType: '없는구분' }, null); return r; })()");
ok(d.ok === false && /^단가코드는 /.test(String(d.msg || '')), '서버: 없는 단가코드를 보내면 「단가코드는 … 중에서 골라 주세요.」 — ' + JSON.stringify(d.msg));
ok.end();
