// S629 배번호: 쿠팡 진행 현황 메일 읽기 · 쿠팡에 후속 서류 메일 보내기(수집기가 가져가 보냄) · 기사앱 진행현황 (TZ=UTC)
//  사용: node sbtest/ts629.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas, __sbPako: { inflateRaw: (u) => new Uint8Array(require('zlib').inflateRawSync(Buffer.from(u))) } });
const ROOT = process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), SRC = path.join(ROOT, 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const FILES = new Map([['DOCSxxxxxxxxxxxxxxxxxxxxxxxxxx', { id: 'DOCSxxxxxxxxxxxxxxxxxxxxxxxxxx', name: '기사 서류', folder: true, parent: null }]]), BYTES = new Map(); let fseq = 0;
const FS = { get: (id) => FILES.get(id), put: (r) => { FILES.set(r.id, r); }, children: (pid) => [...FILES.values()].filter((f) => f.parent === pid), content: (id) => BYTES.get(id) || null, setContent: (id, b) => { BYTES.set(id, b); }, newId: () => 'FILE' + String(++fseq).padStart(26, 'x') };
const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate, files: FS });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DOCS_FOLDER_ID: 'DOCSxxxxxxxxxxxxxxxxxxxxxxxxxx', DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
let now = Date.parse('2026-12-08T08:00:00+09:00'); KDate.__setClock(() => now);
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); 1");
const tok = fresh().__sbLogin('boss', true).token;
ev("appendObj_(SH.DRIVERS, { id: 'D1', loginId: 'd1', name: '홍길동', birthDate: '1990-03-03', status: ST.ACTIVE, createdAt: nowText_() }); appendObj_(SH.DRIVERS, { id: 'D2', loginId: 'd2', name: '김다른', status: ST.ACTIVE, createdAt: nowText_() }); 1");
const T1 = ev("createSession_('D1', true).token"), T2 = ev("createSession_('D2', true).token");
ev("appendObj_(SH.BIB, { id: 'B1', driverId: 'D1', name: '홍길동', status: BST.SUBMITTED, kind: '신규', createdAt: '2026-11-22 10:00:00', printedAt: '2026-11-22 10:05:00', submittedAt: '2026-11-22', mailNotiAt: '2026-11-22 10:06:00' }); 1");
const key = call('adm_mailKeyNew', [tok]).key; call('adm_mailSet', [tok, true]);
const b64 = fs.readFileSync(path.join(__dirname, 'fixtures', 'bib-cp.xlsx')).toString('base64');
const SUBJ = '[확인필수★필독][배번호 신청자 허가승인 필요 안내]2026년 7월~12월 2일 허가신청 이첩분 진행 현황 확인 요청 건_러너';
// 1. 받기
let m = call('api_mailFile', [key, { name: '러너.xlsx', b64, from: 'CLSContract <grp_CLSContract@coupangls.com>', subject: SUBJ, date: '2026-12-04 16:32', msgId: 'M1' }]);
ok(m.ok && m.status === '저장' && m.kind === '배번호 현황' && /2명/.test(m.detail) && /신청서 없는 이름: 없는사람/.test(m.detail), '1 쿠팡 배번호 현황 엑셀을 알아보고 저장 · 신청서 없는 이름 알림 ' + JSON.stringify(m));
let d = call('adm_bibGet', [tok, 'B1']);
ok(d.ok && d.cp && d.cp.stage === '관청미방문' && d.cp.mailAt === '2026-12-04 16:32' && d.cp.moved === '11/12(목)' && d.mailOut === null, '2 신청서 창: 쿠팡 쪽 현황 ' + JSON.stringify(d.cp));
m = call('api_mailFile', [key, { name: '러너.xlsx', b64, from: 'CLSContract <grp_CLSContract@coupangls.com>', subject: SUBJ, date: '2026-11-27 04:05', msgId: 'M0' }]);
ok(m.ok && /그대로 둠/.test(m.detail) && call('adm_bibGet', [tok, 'B1']).cp.mailAt === '2026-12-04 16:32', '3 더 오래된 메일이 늦게 와도 최신 현황을 덮지 않음');
// 2. 기사앱 진행현황
let p = call('api_bibMine', [T1]);
ok(p.ok && p.prog.length === 1 && p.prog[0].stage === '허가 대기' && p.prog[0].steps.length === 6 && p.prog[0].steps[2].s === 'done' && p.prog[0].steps[3].s === 'cur' && /허가를 기다리는 중/.test(p.prog[0].todo) && p.prog[0].cp.stage === '관청미방문' && p.prog[0].cp.at === '12/4', '4 기사앱: 단계 · 지금 할 일 · 쿠팡 확인 ' + JSON.stringify(p.prog[0]));
ok(!/상세|발급 절차|reason/.test(JSON.stringify(p)), '5 기사앱에는 쿠팡 상세사유를 안 보냄');
ok(call('api_bibMine', [T2]).prog.length === 0, '6 신청 안 한 기사는 진행현황 없음');
// 3. 보내기: 서류 3종이 모이기 전에는 못 보냄
ok(/허가가 난 신청서/.test(call('adm_bibMailDraft', [tok, 'B1']).msg || ''), '7 허가 전에는 메일을 못 보냄');
let r = call('adm_bibStatus', [tok, 'B1', 'approve', '서울82배1234']);
ok(r.ok && r.app.status === '최종서류', '8 허가 → 최종서류 단계 ' + (r.msg || ''));
ok(/3종이 아직/.test(call('adm_bibMailSend', [tok, 'B1', '']).msg || ''), '9 서류 3종이 다 없으면 못 보냄');
p = call('api_bibMine', [T1]).prog[0];
ok(p.act && /자료 제출」에서 서류 3개를/.test(p.todo) && p.cp === null, '10 기사앱: 허가 뒤에는 서류 올리기 안내 (S698 자료 제출) · 지난 쿠팡 현황은 안 보임');
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
['permit', 'car', 'qual'].forEach((k) => { const u = call('adm_bibDocUp', [tok, 'B1', k, { data: png, mime: 'image/png' }, true]); /* (S698) 바로 확인 완료 */ if (!u.ok) console.log('docUp', k, u.msg); });
let dr = call('adm_bibMailDraft', [tok, 'B1']);
ok(dr.ok && dr.to === 'grp_CLSContract@coupangls.com' && dr.subject === 'RE: ' + SUBJ && dr.body === '안녕하세요 러너입니다.\n홍길동 배번호 허가완료되어 후속서류 회신드립니다.\n첨부서류 화물운송자격증,화물운송허가증,자동차등록증' && dr.files.length === 3 && dr.collector === false, '11 미리보기: 받는 곳 · 제목 · 내용 · 첨부 3종 · 수집기 교체 전 안내 ' + JSON.stringify(dr.msg || dr.to));
ok(call('api_mailOut', ['wrong']).code === 'KEY', '12 수집 키가 틀리면 메일을 안 내줌');
r = call('adm_bibMailSend', [tok, 'B1', dr.body]);
ok(r.ok && r.mailOut.st === '대기' && r.app.status === '최종서류', '13 보내기 → 대기 (아직 허가완료 아님)');
ok(/이미 보내는 중/.test(call('adm_bibMailSend', [tok, 'B1', dr.body]).msg || ''), '14 같은 신청서를 두 번 줄 세우지 않음');
let o = call('api_mailOut', [key]);
ok(o.ok && o.mail && o.mail.to === 'grp_CLSContract@coupangls.com' && o.mail.replyId === 'M1' && o.mail.files.length === 3 && o.mail.files[0].name === '홍길동_화물운송허가증.png' && o.mail.files[0].b64 === png, '15 수집기가 가져감: 답장할 메일 · 첨부 3종 ' + JSON.stringify(o.mail && o.mail.files.map((f) => f.name)));
ok(call('api_mailOut', [key]).mail === null, '16 같은 메일을 두 번 내주지 않음');
ok(call('adm_bibMailDraft', [tok, 'B1']).collector === true && call('adm_bibGet', [tok, 'B1']).mailOut.st === '보내는 중', '17 수집기 확인됨 · 보내는 중');
ok(call('api_mailSent', [key, o.mail.id, true, '']).ok, '18 보낸 결과 받음');
d = call('adm_bibGet', [tok, 'B1']);
ok(d.app.status === '허가' && d.app.sentAt === '2026-12-08' && d.app.cpMailAt && d.mailOut.st === '보냄', '19 보냈으면 허가완료 · 쿠팡 전달일 · 메일 보낸 때 ' + JSON.stringify([d.app.status, d.app.sentAt, d.mailOut]));
p = call('api_bibMine', [T1]).prog[0];
ok(p.done && p.stage === '허가완료' && p.steps.every((s) => s.s === 'done') && /배 번호 서울82배1234/.test(p.todo), '20 기사앱: 완료');
// 4. 실패 · 멈춤
r = call('adm_bibMailSend', [tok, 'B1', '다시 보냅니다']);
o = call('api_mailOut', [key]); call('api_mailSent', [key, o.mail.id, false, 'Service invoked too many times']);
d = call('adm_bibGet', [tok, 'B1']);
ok(o.mail.body === '다시 보냅니다' && d.mailOut.st === '실패' && /too many/.test(d.mailOut.err) && d.app.status === '허가', '21 허가완료 뒤에도 다시 보낼 수 있음 · 실패하면 사유가 보임');
call('adm_bibMailSend', [tok, 'B1', 'x']); o = call('api_mailOut', [key]);
now += 31 * 60000;
d = call('adm_bibGet', [tok, 'B1']);
ok(d.mailOut.st === '보내는 중' && d.mailOut.stale === true && call('adm_bibMailSend', [tok, 'B1', 'y']).ok, '22 결과가 30분 넘게 안 오면 「확인 필요」 · 다시 보낼 수 있음');
now += 31 * 86400000;
ok(call('api_bibMine', [ev("createSession_('D1', true).token")]).prog.length === 0, '23 끝난 지 30일이 지나면 기사앱 진행현황에서 내려감');
// 5. 화면 · 서버 함수
const adm = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8'), idx = fs.readFileSync(path.join(SRC, 'Index.html'), 'utf8');
ok(/data-bact="cpmail"/.test(adm) && /id="bmModal"/.test(adm) && /fn: 'api_mailOut'/.test(adm) && /fn: 'api_mailSent'/.test(adm) && /th\.reply\(o\.mail\.body/.test(adm), '24 관리자: 메일 보내기 단추 · 미리보기 창 · 수집기 코드에 보내기');
ok(/id="myBib"/.test(idx) && /function bibProgPaint/.test(idx) && /data-bibgo/.test(idx), '25 기사앱: 마이페이지 진행현황');
['index.ts', 'api-handler.js'].forEach((f) => ok(/'api_mailBody', 'api_mailOut', 'api_mailSent'(, 'api_[A-Za-z]+')*\]/.test(fs.readFileSync(path.join(__dirname, f), 'utf8')), '26 서버 함수(' + f + '): 수집기가 보내기 함수를 부를 수 있음'));
