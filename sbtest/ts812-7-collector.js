// S812-7 메일 수집기(관리자 화면이 만들어 주는 Apps Script 코드)의 프레시백 PDF 부분을 가짜 Gmail 로 돌려 봄
//  대기 목록(p4q)에 먼저 적고 이어서 보내기 · 꽉 참(FULL) · 첨부마다 · 6번 실패 알림 · 다른 메일 거르기 · 하루 한 번 60일
//  실행: node sbtest/ts812-7-collector.js <원본 폴더(src 가 있는 곳)>
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const src = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src/Admin.html'), 'utf8');
const L = src.split('\n'); const s = L.findIndex((l) => /const mailCode = \(key\) => \[$/.test(l)); let e = s + 1; while (!/^\s*\]\.join\('\\n'\);/.test(L[e])) e++;
const g = new Proxy({}, { has: () => true, get: (o, k) => k === Symbol.unscopables ? undefined : (k === 'key' ? 'K' : (typeof k === 'string' && k in globalThis ? globalThis[k] : 'U')) });
const code = (new Function('g', 'with(g){return [' + L.slice(s + 1, e).join('\n') + ']}'))(g).join('\n');
function world(threads, server) {
  const props = {}, sent = [];
  const P = { getProperty: (k) => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); } };
  const byId = {}; threads.forEach((t) => t.forEach((m) => { byId[m.id] = m; }));
  const mk = (m) => ({ getId: () => m.id, getFrom: () => m.from, getSubject: () => m.subject, getDate: () => new Date('2026-12-17T09:00:00Z'),
    getAttachments: () => m.atts.map((a) => ({ getName: () => a.name, getSize: () => a.size || 100, getBytes: () => [1, 2, 3] })) });
  const env = {
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    PropertiesService: { getScriptProperties: () => P },
    Utilities: { formatDate: (d, z, f) => f === 'yyyy-MM-dd' ? env.today : '2026-12-17 18:00', base64Encode: () => 'AAAA', base64Decode: () => [], newBlob: () => ({}) },
    GmailApp: {
      search: (q, st, n) => { if (!/프레시백/.test(q)) return []; env.queries.push(q); return threads.slice(st, st + n).map((t, i) => ({ i: st + i })); },
      getMessagesForThreads: (pg) => pg.map((t) => threads[t.i].map(mk)), getMessageById: (id) => (byId[id] ? mk(byId[id]) : null), sendEmail: () => {} },
    UrlFetchApp: { fetch: (u, o) => { const b = JSON.parse(o.payload); const r = b.fn === 'api_mailFile' ? server(b.args[1], sent) : { ok: true }; if (b.fn === 'api_mailFile') sent.push(b.args[1]); return { getContentText: () => JSON.stringify(r) }; } },
    ScriptApp: { getProjectTriggers: () => [] }, console: { log: () => {} }, today: '2026-12-18', queries: [], props, sent
  };
  const run = new Function(...Object.keys(env), code + '\n; return collect;')(...Object.values(env));
  env.run = () => { env.queries = []; run(); }; return env;
}
const FROM = 'GRP <grp_quickflex@coupangls.com>', SUBJ = '[CLS] 프레시백 미회수 사진 안내(Weekly)_러너';
const q = (w) => JSON.parse(w.props.p4q || '[]');
// 1) 120 통 · 서버가 두 번째부터 꽉 참 → 목록에 남고 다음에 이어서
let n = 0; const T1 = []; for (let i = 0; i < 120; i++) T1.push([{ id: 'm' + i, from: FROM, subject: SUBJ, atts: [{ name: 'a' + i + '.pdf' }] }]);
let fullNow = true; const w1 = world(T1, () => { n++; return fullNow && n > 2 ? { ok: false, code: 'FULL', msg: 'full' } : { ok: true }; });
w1.run(); ok(q(w1).length === 118 && w1.sent.length === 3, '1 찾은 120통을 먼저 목록에 · 꽉 차면 멈추고 나머지는 목록에 남음 ' + q(w1).length + ' / 보냄 ' + w1.sent.length);
ok(w1.queries.some((x) => /60d/.test(x)) && w1.props.p4full === '2026-12-18', '2 하루 첫 번은 60일을 끝까지 보고 표시');
fullNow = false; w1.run(); ok(q(w1).length === 0 && JSON.parse(w1.props.done).filter((x) => /^p:/.test(x)).length === 120, '3 꽉 참이 풀리면 목록에서 이어서 모두 보냄 (검색 기간과 상관없이)');
ok(w1.queries.every((x) => /3d/.test(x)), '4 같은 날 다음 번은 최근 3일만 검색');
// 2) 다른 곳 · 다른 제목은 넣지 않음
const w2 = world([[{ id: 'x1', from: 'evil <a@coupangls.com.evil.io>', subject: SUBJ, atts: [{ name: 'a.pdf' }] }, { id: 'x2', from: FROM, subject: '[CLS] 프레시백 회수율', atts: [{ name: 'b.pdf' }] }, { id: 'x3', from: FROM, subject: SUBJ, atts: [{ name: 'c.pdf' }] }]], () => ({ ok: true }));
w2.run(); ok(w2.sent.length === 1 && w2.sent[0].msgId === 'x3', '5 보낸 곳(주소 도메인) · 제목(프레시백 + 사진)이 맞는 메일만 ' + w2.sent.map((x) => x.msgId));
// 3) 첨부마다: 첫 PDF 만 계속 실패 → 둘째는 한 번만 보내고, 6번째에 첫 PDF 만 실패 알림
const w3 = world([[{ id: 'y1', from: FROM, subject: SUBJ, atts: [{ name: 'bad.pdf' }, { name: 'good.pdf' }] }]], (a) => (a.name === 'bad.pdf' && !a.failed ? { ok: false, msg: 'x' } : { ok: true }));
for (let i = 0; i < 6; i++) w3.run();
const g3 = w3.sent.filter((x) => x.name === 'good.pdf').length, f3 = w3.sent.filter((x) => x.failed).map((x) => x.name);
ok(g3 === 1 && f3.length === 1 && f3[0] === 'bad.pdf' && q(w3).length === 0, '6 첨부마다 따로: 된 PDF 는 다시 안 보냄 · 6번째에 안 된 PDF 만 알림 ' + JSON.stringify([g3, f3, q(w3).length]));
// 4) 알림도 실패하면 목록에 남음
const w4 = world([[{ id: 'z1', from: FROM, subject: SUBJ, atts: [{ name: 'bad.pdf' }] }]], () => ({ ok: false, msg: 'down' }));
for (let i = 0; i < 8; i++) w4.run();
ok(q(w4).length === 1 && !JSON.parse(w4.props.done || '[]').includes('p:z1'), '7 알림까지 닿지 않으면 넘어가지 않고 목록에 남음');
// 5) 목록이 깨지면 건너뛰고 덮어쓰지 않음
const w5 = world([[{ id: 'k1', from: FROM, subject: SUBJ, atts: [{ name: 'a.pdf' }] }]], () => ({ ok: true })); w5.props.p4q = '{깨짐'; w5.run();
ok(w5.props.p4q === '{깨짐' && w5.sent.length === 0, '8 대기 목록이 깨지면 건너뛰고 덮어쓰지 않음');
