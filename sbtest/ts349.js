// (S349) 공지 「다시 알리기」: 예전에 그 공지를 본 기기는 '보냄' 표시(notice:<id>)가 남아, 다시 읽어도 확인 기록이 서버에 안 올라감 → 확인 기록에 계속 「안 봄」 · 확인 요청 알림이 계속 감
//  사용: node sbtest/ts349.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const I = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const line = (re) => { const m = I.split('\n').find((l) => re.test(l)); if (!m) throw new Error('줄 없음 ' + re); return m; };
const a = I.indexOf('  function seenSend(kind, key) {'), b = I.indexOf('\n  }', a);
const src = I.slice(a, b + 4) + '\n' + line(/^  function markSeen\(n\)/) + '\nreturn { markSeen, seenSend };';
const mem = {}, SEEN = { q: [], t: 0 }, sent = [];
const env = { store: { get: () => 'tok' }, TOKEN: 'T', SEEN, ntGet: (k) => (mem[k] || []).slice(), ntPut: (k, v) => { mem[k] = v.slice(); }, ntKey: (n) => n.id + '|' + (n.updatedAt || ''), NT_SEEN: 'seen', seenDoneKey: () => 'done', seenFlush: () => {}, setTimeout: () => 0, clearTimeout: () => {} };
const M = new Function(...Object.keys(env), src)(...Object.values(env));
// 1) 처음 본 공지 → 보냄
M.markSeen({ id: 'N1', updatedAt: 'a' });
ok(SEEN.q.length === 1 && SEEN.q[0].key === 'N1', '1 처음 읽으면 확인 기록을 보냄');
// 서버가 받았다고 치고 '보냄' 표시
SEEN.q.length = 0; mem.done = ['notice:N1', 'notice:N2'];
// 2) 같은 판을 다시 열면 안 보냄
M.markSeen({ id: 'N1', updatedAt: 'a' });
ok(SEEN.q.length === 0, '2 같은 판을 다시 열면 다시 안 보냄');
// 3) 다시 알리기(판이 바뀜 · 서버 본 기록 지워짐) → 다시 읽으면 보냄
M.markSeen({ id: 'N1', updatedAt: 'b' });
ok(SEEN.q.length === 1 && SEEN.q[0].key === 'N1', '3 다시 알린 공지를 다시 읽으면 확인 기록을 다시 보냄 (' + SEEN.q.length + ')');
ok(!mem.done.includes('notice:N1') && mem.done.includes('notice:N2'), '4 그 공지의 보냄 표시만 지움 (다른 공지는 그대로)');
ok(mem.seen.includes('N1|b'), '5 새 판을 본 것으로 적음');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
