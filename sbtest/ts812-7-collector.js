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
  const P = { getProperty: (k) => (k in props ? props[k] : null), setProperty: (k, v) => { if (String(v).length > 9000) throw new Error('9KB'); props[k] = String(v); }, deleteProperty: (k) => { delete props[k]; } };
  const byId = {}; threads.forEach((t) => t.forEach((m) => { byId[m.id] = m; }));
  const mk = (m) => ({ getId: () => m.id, getFrom: () => { if (m.fromBoom) throw new Error('from'); return m.from; }, getSubject: () => m.subject, getDate: () => new Date(m.at || '2026-12-17T09:00:00Z'),
    getAttachments: () => { if (m.listBoom) throw new Error('list'); return m.atts.map((a) => ({ getName: () => a.name, getSize: () => a.size || 100, getBytes: () => { if (a.boom) throw new Error('boom'); return [1, 2, 3]; } })); } });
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
// 1) 120 통 · 서버가 두 번째부터 꽉 참 → 목록에 남고 다음에 이어서 (S812-8: 목록 크기 제한 → 60일 검색은 멈춘 자리부터 이어서)
let n = 0; const T1 = []; for (let i = 0; i < 120; i++) T1.push([{ id: 'm' + i, from: FROM, subject: SUBJ, atts: [{ name: 'a' + i + '.pdf' }] }]);
let fullNow = true; const w1 = world(T1, () => { n++; return fullNow && n > 2 ? { ok: false, code: 'FULL', msg: 'full' } : { ok: true }; });
w1.run(); const q1 = q(w1).length; ok(q1 > 50 && q1 < 118 && w1.sent.length === 3 && (w1.props.p4q || '').length < 7500, '1 찾은 메일을 먼저 목록에 (9KB 안) · 꽉 차면 멈추고 나머지는 목록에 남음 ' + q1 + ' / 보냄 ' + w1.sent.length + ' / ' + (w1.props.p4q || '').length + 'B');
ok(w1.queries.some((x) => /60d/.test(x)) && !w1.props.p4full && Number(w1.props.p4s) > 0, '2 목록이 차서 60일을 다 못 보면 날짜 표시 안 하고 멈춘 자리 저장 ' + w1.props.p4s);
fullNow = false; for (let i = 0; i < 4 && !w1.props.p4full; i++) w1.run(); w1.run();
ok(q(w1).length === 0 && JSON.parse(w1.props.done).filter((x) => /^p:/.test(x)).length === 120 && w1.props.p4full === '2026-12-18', '3 꽉 참이 풀리면 이어서 120통 모두 보내고 60일 끝까지 본 뒤 날짜 표시');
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
// 6) (S812-8) 메일 열기가 잠깐 실패해도 넘기지 않음 · 12번 넘으면 알림이 닿아야 뺌
const w6 = world([[{ id: 'e1', from: FROM, subject: SUBJ, atts: [{ name: 'a.pdf' }] }]], () => ({ ok: true }));
w6.run(); const keep6 = w6.GmailApp.getMessageById; w6.props.p4q = JSON.stringify([{ id: 'p:e2', fr: 'grp_quickflex@coupangls.com', d: '2026-12-17 18:00' }]);
w6.GmailApp.getMessageById = () => { throw new Error('Service error'); };
for (let i = 0; i < 5; i++) w6.run();
ok(q(w6).length === 1 && JSON.parse(w6.props['p4m:p:e2']).g === 5 && !JSON.parse(w6.props.done).includes('p:e2'), '9 메일 열기 오류는 완료로 치지 않고 목록에 남음');
for (let i = 0; i < 7; i++) w6.run(); const n6 = w6.sent.filter((x) => x.failed && x.msgId === 'e2');
ok(q(w6).length === 0 && n6.length === 1 && /coupangls/.test(n6[0].from) && n6[0].date === '2026-12-17 18:00', '10 12번 넘게 못 열면 적어 둔 보낸 곳 · 날짜로 알림 보내고 닿은 뒤 뺌');
w6.GmailApp.getMessageById = keep6;
// 7) 첨부 읽기 오류가 난 메일이 있어도 뒤 메일은 보냄 · 오류는 그 첨부의 실패로 셈
const w7 = world([[{ id: 'b1', from: FROM, subject: SUBJ, atts: [{ name: 'boom.pdf', boom: 1 }] }], [{ id: 'b2', from: FROM, subject: SUBJ, atts: [{ name: 'fine.pdf' }] }]], () => ({ ok: true }));
w7.run();
ok(w7.sent.some((x) => x.name === 'fine.pdf') && q(w7).length === 1 && JSON.parse(w7.props['p4m:p:b1']).f[0] === 1, '11 앞 메일 첨부가 터져도 뒤 메일은 보내고 그 첨부 실패 1번만 셈');
// 8) 검색이 터져도 이미 있는 목록은 보냄
const w8 = world([[{ id: 'c1', from: FROM, subject: SUBJ, atts: [{ name: 'a.pdf' }] }]], () => ({ ok: true }));
w8.props.p4q = JSON.stringify([{ id: 'p:c1', fr: 'a@coupangls.com', d: 'x' }]); const ks = w8.GmailApp.search; w8.GmailApp.search = (qq) => { if (/프레시백/.test(qq)) throw new Error('quota'); return []; };
w8.run(); ok(w8.sent.length === 1 && q(w8).length === 0, '12 검색이 실패해도 대기 목록은 보냄');
// 9) (S812-9) 첨부 목록 읽기 실패는 따로 세고 그 사유로 알림 · 메일 열기 횟수와 섞이지 않음
const w9 = world([[{ id: 'l1', from: FROM, subject: SUBJ, listBoom: 1, atts: [{ name: 'a.pdf' }] }]], () => ({ ok: true }));
for (let i = 0; i < 11; i++) w9.run(); const s9 = JSON.parse(w9.props['p4m:p:l1']);
ok(s9.a === 11 && s9.g === 0 && w9.sent.length === 0, '13 첨부 목록 오류는 따로 셈 (a=' + s9.a + ', g=' + s9.g + ')');
w9.run(); ok(q(w9).length === 0 && w9.sent.length === 1 && /첨부를_읽지_못함/.test(w9.sent[0].name) && !w9.props['p4m:p:l1'], '14 12번째에 「첨부를 읽지 못함」 알림이 닿으면 빼고 진행 상태도 지움');
// 10) 첨부가 많아도 목록 크기는 그대로 · 진행 상태는 메일마다 따로
const many = []; for (let i = 0; i < 300; i++) many.push({ name: 'p' + i + '.pdf' });
const w10 = world([[{ id: 'h1', from: FROM, subject: SUBJ, atts: many }]], (a) => (a.name === 'p299.pdf' ? { ok: false, msg: 'x' } : { ok: true }));
w10.run(); ok((w10.props.p4q || '').length < 200 && JSON.parse(w10.props['p4m:p:h1']).ok.length === 299, '15 첨부 299개 보낸 진행은 메일마다 따로 저장 · 목록은 작게 ' + (w10.props.p4q || '').length + 'B');
// 11) 검색 중 대화 하나가 터져도 뒤 메일은 목록에 넣고, 그날 60일 표시는 하지 않음
const T11 = [[{ id: 'g1', from: FROM, subject: SUBJ, atts: [{ name: 'a.pdf' }] }], [{ id: 'g2', fromBoom: 1, from: FROM, subject: SUBJ, atts: [] }], [{ id: 'g3', from: FROM, subject: SUBJ, atts: [{ name: 'c.pdf' }] }]];
const w11 = world(T11, () => ({ ok: true })); w11.run();
ok(w11.sent.map((x) => x.msgId).join() === 'g1,g3' && !w11.props.p4full && w11.props.p4s === '0', '16 대화 하나 오류에도 뒤 메일은 보내고, 날짜 표시 없이 그 페이지부터 다시');
// 12) (S812-10) 한글 주소여도 목록은 9KB 안 (바이트로 셈) · 대화 안 60일 지난 메일 제외 · 예전 모양 진행 상태 이어받기
const T12 = []; for (let i = 0; i < 80; i++) T12.push([{ id: '1234567890abcd' + String(i).padStart(2, '0'), from: '가'.repeat(20) + ' <' + '가'.repeat(20) + '@' + 'a'.repeat(22) + '.coupangls.com>', subject: SUBJ, atts: [{ name: 'a.pdf' }] }]);
const w12 = world(T12, () => ({ ok: false, code: 'FULL', msg: 'f' })); w12.run();
ok(Buffer.byteLength(w12.props.p4q, 'utf8') <= 7100, '17 한글 보낸 곳이어도 목록은 바이트로 7KB 안 ' + Buffer.byteLength(w12.props.p4q, 'utf8') + 'B · ' + q(w12).length + '통');
const w13 = world([[{ id: 'old1', at: '2026-09-01T00:00:00Z', from: FROM, subject: SUBJ, atts: [{ name: 'o.pdf' }] }, { id: 'new1', from: FROM, subject: SUBJ, atts: [{ name: 'n.pdf' }] }]], () => ({ ok: true }));
w13.run(); ok(w13.sent.map((x) => x.msgId).join() === 'new1', '18 같은 대화의 60일 지난 메일은 넣지 않음');
const w14 = world([[{ id: 'v1', from: FROM, subject: SUBJ, atts: [{ name: 'a.pdf' }, { name: 'b.pdf' }] }]], () => ({ ok: true }));
w14.props.p4q = JSON.stringify([{ id: 'p:v1', fr: 'a@coupangls.com', d: 'x', g: 0, ok: [0], f: {} }]); w14.props.p4full = '2026-12-18'; w14.run();
ok(w14.sent.map((x) => x.name).join() === 'b.pdf' && q(w14).length === 0, '19 예전 모양(목록 안 ok)이면 보낸 첨부는 다시 안 보냄');

