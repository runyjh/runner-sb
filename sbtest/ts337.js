// (S337) 서버 함수: 오류를 DB 에 적는 것까지 실패해도(서버가 막 뜬 직후 등) 원인이 서버 함수 기록에 남게 한 줄
//  사용: node sbtest/ts337.js <아무 폴더>
const fs = require('fs'), path = require('path');
const H = fs.readFileSync(path.join(__dirname, 'api-handler.js'), 'utf8'), X = fs.readFileSync(path.join(__dirname, 'index.ts'), 'utf8');
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const i = H.indexOf("console.error('[api 500] '"), j = H.indexOf("await deps.db.errLog(String(body && (body.fn || body.op)");
t(i > 0 && j > i, '1 오류 잡는 자리: DB 기록보다 먼저 서버 함수 기록에 남김');
t(/try \{ console\.error\('\[api 500\] '[^\n]*\} catch \(e0\)/.test(H), '2 남기다 실패해도 응답은 그대로');
t(X.indexOf("console.error('[api 500] '") > 0, '3 올리는 서버 함수(index.ts)에도 들어 있음');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
