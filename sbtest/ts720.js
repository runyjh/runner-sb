// S720 본사 메일: 수집기(SEARCH3) → api_mailNote → 게시판관리 › 본사 메일 (분류 · 우리 전용 · 회신 기한 · 상태 · 메모 · 공지로 옮기기 · 대시보드)
//  사용: TZ=UTC node sbtest/ts720.js <runner-allinone 폴더>
const path = require('path'), fs = require('fs');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() });");
const tok = fresh().__sbLogin('boss', true).token;
const today = ev('todayText_()'), add = (n) => ev("ymd_(addDays_(parseYmd_(todayText_()), " + n + "))");
const md = (d) => +d.slice(5, 7) + '/' + +d.slice(8, 10);
const key = call('adm_mailKeyNew', [tok]).key;
const T0 = today + ' 09:00';

// 1. 쿠팡LS 메일 → 저장 · 묶음 · 우리 전용 · 제목 다듬기
const CX = { msgId: 'm1', from: 'GRP_Quickflex_CX <Quickflex_CX@coupangls.com>', subject: '[CLS] 업무 중 불법 행위 재발 방지 협조 요청', date: T0, text: '안녕하세요\n쿠팡 로지스틱스 서비스입니다.\n\n\n\n사례1) 벽\n사례2) 화단\n\n감사합니다.\n담당자 홍길동 / hong@coupangls.com', files: [], link: 'https://mail.google.com/mail/u/0/#inbox/abc' };
const r1 = call('api_mailNote', [key, CX]);
ok(r1.ok && r1.status === '저장', '1 쿠팡LS 메일 저장 ' + JSON.stringify(r1));
const due2 = add(2), due9 = add(9);
call('api_mailNote', [key, { msgId: 'm2', from: 'grp_CLSContract@coupangls.com', subject: '★재발송★[CLS] 26년 11월 배넘버 관리비 명단 1차 회신 요청(~' + md(due9) + '(화)) 입니다_러너', date: T0, text: '회신 부탁드립니다.', files: ['명단.xlsx'], link: '' }]);
call('api_mailNote', [key, { msgId: 'm3', from: 'grp_cls_quick_pay@coupangls.com', subject: '26.12 2차 분실파손 차감 예정 리스트 안내의 건_러너', date: T0, text: '이의 신청은 ' + +due2.slice(5, 7) + '월 ' + +due2.slice(8, 10) + '일 18시까지 회신 바랍니다.', files: ['a.xlsx', 'b.xlsx'], link: 'javascript:alert(1)' }]);
call('api_mailNote', [key, { msgId: 'm4', from: 'GRP_Quickflex <grp_quickflex@coupangls.com>', subject: '[CLS]12월 3주차_수행률 안내_러너', date: T0, text: '수행률 안내드립니다. 지난 기한 ~12/1 은 무시', files: [] }]);
call('api_mailNote', [key, { msgId: 'm5', from: 'grp_qf_tactical@coupangls.com', subject: '러너_202701월 Peak 물량 공유의 件', date: T0, text: '', files: [] }]);
const L = call('adm_clsList', [tok]);
const by = {}; (L.rows || []).forEach((m) => { by[m.id] = m; });
ok(L.ok && L.rows.length === 5 && L.fresh === 5, '2 목록 5건 · 새 메일 5');
ok(by.m1.grp === 'w' && by.m2.grp === 'c' && by.m3.grp === 'm' && by.m4.grp === 'o' && by.m5.grp === 'o', '3 묶음: CX=주의·협조 · 계약=계약·차량 · 정산=정산·차감 · 퀵플렉스/Tactical=운영·물량');
ok(!by.m1.mine && by.m2.mine && by.m3.mine && by.m5.mine, '4 제목에 러너 = 우리 전용');
ok(by.m1.title === '업무 중 불법 행위 재발 방지 협조 요청' && by.m4.title === '12월 3주차_수행률 안내', '5 제목 앞 [CLS] · 끝 _러너 뗌 (' + by.m4.title + ')');
ok(by.m2.due === due9 && by.m3.due === due2 && !by.m1.due && !by.m4.due, '6 회신 기한 찾기: ~M/D · M월 D일 18시까지 · 지난 날짜는 버림 (' + [by.m2.due, by.m3.due, by.m4.due].join(',') + ')');
ok(by.m3.link === '' && by.m1.link.indexOf('https://mail.google.com/') === 0, '7 Gmail 주소만 링크로 (javascript: 막음)');
ok(by.m3.files.length === 2 && !('body' in by.m1) && /사례1/.test(by.m1.snip), '8 첨부는 이름만 · 목록엔 본문 대신 앞부분');
// 9. 같은 메일 · 쿠팡이 아닌 메일 · 키
ok(call('api_mailNote', [key, CX]).dup && call('adm_clsList', [tok]).rows.length === 5, '9 같은 메일은 한 번만');
const nr = call('api_mailNote', [key, { msgId: 'x1', from: '러너 <runner@gmail.com>', subject: 'RE: [CLS] 회신', date: T0, text: '...' }]);
const fake = call('api_mailNote', [key, { msgId: 'x2', from: 'evil <x@coupangls.com.evil.net>', subject: '[CLS] 가짜', date: T0, text: '...' }]);
ok(nr.ok && nr.status === '쿠팡 파일 아님' && fake.status === '쿠팡 파일 아님' && call('adm_clsList', [tok]).rows.length === 5, '10 쿠팡LS가 아닌 메일(우리 답장 · 비슷한 주소)은 넣지 않음');
ok(call('api_mailNote', ['wrong', CX]).code === 'KEY', '11 수집 키가 틀리면 거절');
ok(/api_mailNote/.test(fs.readFileSync(path.join(__dirname, 'api-handler.js'), 'utf8').match(/var MAIL_FNS = [^\n]*/)[0]), '12 서버 함수: 수집기 모양 그대로 · 요청 제한 없음 (MAIL_FNS)');
// 13. 열면 확인 (누가) · 상태 · 기한 · 메모 · 묶음
const g = call('adm_clsGet', [tok, 'm1']);
ok(g.ok && g.mail.status === '확인' && g.mail.seenBy === '대표' && /사례2/.test(g.mail.body) && !/\n{3,}/.test(g.mail.body), '13 열면 확인 · 누가 · 본문 (빈 줄 정리)');
ok(call('adm_clsList', [tok, true]).fresh === 4, '14 메뉴 숫자(새 메일) 4');
const s1 = call('adm_clsSave', [tok, 'm1', { due: add(1), memo: '아침 조회 때 전달' }]);
ok(s1.ok && s1.mail.due === add(1) && s1.mail.memo === '아침 조회 때 전달', '15 회신 기한 · 메모 저장');
const s2 = call('adm_clsSave', [tok, 'm1', { status: '처리 끝' }]);
ok(s2.mail.status === '처리 끝' && s2.mail.doneBy === '대표', '16 처리 끝 (누가)');
ok(call('adm_clsSave', [tok, 'm2', { due: '없음' }]).mail.noDue && call('adm_clsSave', [tok, 'm2', { due: '2026-02-30' }]).ok === false, '17 기한 없음 · 틀린 날짜 막음');
ok(call('adm_clsSave', [tok, 'm4', { grp: 'w' }]).mail.grp === 'w' && call('adm_clsSave', [tok, 'm4', { grp: 'zz' }]).ok === false, '18 묶음 바꾸기');
ok(call('adm_clsSave', [tok, 'm1', { status: '새 메일' }]).mail.seenBy === '' && call('adm_clsSave', [tok, 'm1', { status: '이상' }]).ok === false, '19 새 메일로 되돌리기 · 없는 상태 막음');
// 20. 관리자만
ok(call('adm_clsList', ['bad-token']).ok === false && call('adm_clsGet', ['bad-token', 'm1']).ok === false, '20 관리자 로그인 없으면 못 봄');
// 21. 공지로 옮기기: 새 공지에 clsId → 메일에 공지ID
const ns = call('adm_noticeSave', [tok, { title: '노상방뇨 금지 (본사 안내)', body: '기사님들 ...', status: '게시', clsId: 'm1' }]);
ok(ns.ok && call('adm_clsGet', [tok, 'm1']).mail.noticeId === ns.notice.id, '21 공지로 올리면 메일에 「공지로 올림」 표시');
const ns2 = call('adm_noticeSave', [tok, { id: ns.notice.id, title: '고침', body: 'x', status: '게시', clsId: 'm4' }]);
ok(ns2.ok && !call('adm_clsGet', [tok, 'm4']).mail.noticeId, '22 공지 고칠 때는 메일 표시 안 바꿈');
// 23. 대시보드: 기한 2일 안 = 할 일(빨강) · 새 메일 = 파랑 · 그 뒤 기한 = 다가오는 일정
call('adm_clsSave', [tok, 'm1', { status: '확인' }]);
const h = call('adm_home', [tok, true]);
const td = (k) => (h.todo || []).find((x) => x.k === k);
ok(td('clsDue') && td('clsDue').lv === 'r' && td('clsDue').n === 2 && td('clsDue').go === 'clsmail', '23 대시보드 할 일: 회신 기한 2일 안 2건 ' + JSON.stringify(td('clsDue')));
ok(td('clsNew') && td('clsNew').n === 3, '24 대시보드: 새 메일 3건 (m2 · m3 · m5) ' + JSON.stringify(td('clsNew')));
call('adm_clsSave', [tok, 'm2', { due: due9 }]);
const h2 = call('adm_home', [tok, true]);
ok((h2.soon || []).some((x) => x.date === due9 && /본사 메일/.test(x.label)), '25 기한이 그 뒤면 다가오는 일정');
call('adm_clsSave', [tok, 'm3', { status: '처리 끝' }]);
ok(!((call('adm_home', [tok, true]).todo || []).find((x) => x.k === 'clsDue' && x.n === 2)), '26 처리 끝은 기한 할 일에서 빠짐');
// 27. 기한 찾기 규칙
const due = (s, b, at) => ev('clsDue_(' + JSON.stringify(s) + ',' + JSON.stringify(b) + ',' + JSON.stringify(at) + ')');
ok(due('', '1/5(화)까지 회신', '2026-12-20 10:00') === '2027-01-05', '27 12월 메일의 1/5 = 다음 해');
ok(due('', '회신 기한: 12.22', '2026-12-15 10:00') === '2026-12-22' && due('', '12/1 실적 공유', '2026-12-15 10:00') === '', '28 「기한: 12.22」 · 기한 말이 없으면 안 찾음');
ok(due('회신 요청', '~12/22 · ~12/18까지 회신', '2026-12-15 10:00') === '2026-12-18', '29 여러 날짜면 가장 빠른 날');
// 30. 화면: 메뉴 · 수집기 코드 · 공지 창 연결
const adm = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
ok(/data-view="clsmail"/.test(adm) && /data-mmv="clsmail"/.test(adm) && /id="view-clsmail"/.test(adm), '30 게시판관리 › 본사 메일 메뉴 (PC · 휴대폰)');
ok(/SEARCH3 = 'from:coupangls\.com newer_than:30d'/.test(adm) && /fn: 'api_mailNote'/.test(adm) && /getPermalink\(\)/.test(adm), '31 수집기 코드에 본사 메일 묶음');
ok(/clsId: ntEdit \? '' : ntCls/.test(adm), '32 공지 저장에 본사 메일 ID');

// (S720-2) 검토 반영
ok(due('', '마감: 2027.01.08', '2026-12-16 10:00') === '2027-01-08' && due('', '마감: 2025.12.22', '2026-12-16 10:00') === '', '33 적힌 연도는 그대로 (지난 해면 버림)');
ok(due('', '11/1~11/30 정산 11/30까지', '2026-12-16 10:00') === '' && due('', '5월 31일까지 제출', '2026-06-10 10:00') === '', '34 지난 달을 다음 해로 넘기지 않음');
ok(due('', '12/18까지 운행합니다. 회신 기한: 12/22', '2026-12-16 10:00') === '2026-12-22', '35 「회신 기한」 날짜가 일반 「까지」보다 먼저');
ok(due('공지', '12/16~12/18 폭설 예보', '2026-12-16 10:00') === '' && due('회신 요청', '~12/20 회신', '2026-12-16 10:00') === '2026-12-20', '36 「~날짜」는 제목에 회신·제출·요청이 있을 때만');
ok(due('', '12/18 내용 · 12/20 한파 · 12.5% 한도 · 3.5톤', '2026-12-16 10:00') === '', '37 내용 · 한파 · 소수점은 기한 아님');
ok(due('', '기한: 2026-12-22', '2026-12-16 10:00') === '2026-12-22', '38 2026-12-22 모양도 찾음');
const longFrom = '"' + 'G'.repeat(190) + '" <grp_quickflex@coupangls.com>';
ok(call('api_mailNote', [key, { msgId: 'm6', from: longFrom, subject: '[CLS] 긴 이름', date: T0, text: 'x' }]).status === '저장', '39 보낸 사람 이름이 길어도 저장 (자르기 전에 주소 확인)');
ok(call('api_mailNote', [key, { msgId: 'm7', from: '이름 <evil@other.com> x@coupangls.com', subject: '[CLS] 가짜', date: T0, text: 'x' }]).status === '쿠팡 파일 아님', '40 꺾쇠 밖 주소로 속이면 건너뜀');
ok(call('api_mailNote', [key, { msgId: 'm8', from: 'a@coupangls.com', subject: '[CLS] 날짜 이상', date: 'abc', text: 'x' }]).status === '저장' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(call('adm_clsGet', [tok, 'm8']).mail.mailAt), '41 메일 시각 모양이 이상하면 받은 시각으로');
const nsBad = call('adm_noticeSave', [tok, { title: '정산 공지', body: 'x', status: '게시', clsId: 'm3' }]);
ok(nsBad.ok === false && /주의·협조/.test(nsBad.msg) && !ev("readAll_(SH.NOTICE)").some((n) => n.title === '정산 공지'), '42 정산·차감 메일은 서버도 공지로 못 옮김 (공지도 안 생김)');
ok(call('adm_noticeSave', [tok, { title: '없는 메일', body: 'x', status: '게시', clsId: 'zzz' }]).ok === false, '43 없는 메일 ID 로는 공지 안 만듦');
ok(ev("readAll_(SH.CLSM)").every((o) => !('body' in o) || !o.body) && /사례2/.test(ev("readAll_(SH.CLSB)").find((o) => o.id === 'm1').body), '44 본문은 따로 탭 (목록 탭엔 앞부분만)');
ok(call('adm_clsSave', [tok, '', { status: '확인' }]).ok === false && call('adm_clsGet', [tok, '']).ok === false, '45 빈 ID 막음');
// 46. 수집기 코드가 올바른 JS 이고 done3 를 9KB 아래로
{ const m = adm.match(/const mailCode = \(key\) => (\[[\s\S]*?\n  \])\.join\('\\n'\);/);
  let code = ''; try { const RUNNER_API = 'https://x'; code = eval(m[1]).join('\n'); new Function(code); } catch (e) { code = 'ERR ' + e.message; }
  ok(/function collectNotes/.test(code) && /done3/.test(code) && /slice\(-400\)/.test(code) && /slice\(-350\)/.test(code) && /includeInlineImages: false/.test(code), '46 수집기 코드: 문법 OK · 본사 메일 기록 따로(400개) · 예전 기록 350개 ' + code.slice(0, 40));
  ok(JSON.stringify(Array(400).fill('1a2791feafa1c492')).length < 9000, '47 done3 400개 = ' + JSON.stringify(Array(400).fill('1a2791feafa1c492')).length + '바이트 (< 9KB)'); }
// (S720-3) 2차 검토 반영
ok(due('', '12/18까지 정상 운행합니다', '2026-12-16 10:00') === '' && due('', '12/22(월)까지 회신 부탁드립니다', '2026-12-16 10:00') === '2026-12-22' && due('', '명단을 12월 22일 18시까지 보내 주세요', '2026-12-16 10:00') === '2026-12-22', '48 「까지」 날짜는 회신·제출·보내 같은 말이 가까이 있을 때만');
ok(call('api_mailNote', [key, { msgId: 'm9', from: 'a@coupangls.com', subject: '[CLS] 시각 이상', date: '2026-12-16 99:99', text: 'x' }]).status === '저장' && call('adm_clsGet', [tok, 'm9']).mail.mailAt !== '2026-12-16 99:99', '49 메일 시각 99:99 막음');
ev("appendObj_(SH.CLSB, { id: 'm10', body: '옛 본문' })"); // 지난번 본문만 쓰고 끊긴 경우
const r10 = call('api_mailNote', [key, { msgId: 'm10', from: 'a@coupangls.com', subject: '[CLS] 끊겼던 메일', date: T0, text: '새 본문' }]);
ok(r10.status === '저장' && ev("readAll_(SH.CLSB)").filter((o) => o.id === 'm10').length === 1 && call('adm_clsGet', [tok, 'm10']).mail.body === '새 본문', '50 본문 줄만 남은 메일: 다시 받으면 목록 줄만 새로 (본문 줄 두 개 안 생김)');
const nBlank = call('adm_noticeSave', [tok, { title: '빈 ID', body: 'x', status: '게시', clsId: '   ' }]);
ok(nBlank.ok === false && !ev("readAll_(SH.NOTICE)").some((n) => n.title === '빈 ID'), '51 빈칸 메일 ID 로는 공지 안 만듦');
{ const cg = fs.readFileSync(path.join(SRC, 'Code.gs'), 'utf8');
  ok(/try \{ clsNoticed_\(clsRow, nid\); \} catch \(e\) \{ softFail_/.test(cg), '52 공지를 만든 뒤 메일 표시가 실패해도 공지 저장은 성공'); }
ok(!/\(\?<[=!]/.test(adm.slice(adm.indexOf('<script'))), '53 관리자 화면 스크립트에 뒤돌아보기 정규식 없음 (옛 사파리)');
{ const m = adm.match(/const mailCode = \(key\) => (\[[\s\S]*?\n  \])\.join\('\\n'\);/);
  const RUNNER_API = 'https://x', code = eval(m[1]).join('\n');
  const mk = (id) => ({ getId: () => id, getDate: () => new Date(), getFrom: () => 'X <q@coupangls.com>', getSubject: () => 's', getPlainBody: () => 'b', getAttachments: () => [] });
  const th = { getMessages: () => [mk('a'), mk('b'), mk('c'), mk('d')], getPermalink: () => 'https://mail.google.com/x' };
  let sent = 0; const P = { v: {}, getProperty(k) { return this.v[k] || null; }, setProperty(k, v) { this.v[k] = v; } };
  const run = (reply) => new Function('GmailApp', 'UrlFetchApp', 'Utilities', 'console', 'P', code + '\nreturn collectNotes(P, Date.now());')(
    { search: () => [th] }, { fetch: () => { sent++; return { getContentText: () => reply }; } }, { formatDate: () => '2026-12-16 10:00' }, { log() {} }, P);
  ok(run('oops') === true && sent === 3, '54 수집기: 올인원이 3번 연속 답하지 않으면 멈추고 답장 보내기도 다음 번에 (보낸 수 ' + sent + ')');
  sent = 0; ok(run('{"ok":true}') === false && sent === 4 && JSON.parse(P.v.done3).length === 4, '55 수집기: 잘 받으면 계속 · 기록 4개');
  ok(/n < 3 && !stop && Date\.now\(\) - t0 < 280000/.test(code), '56 답장 보내기도 한 통마다 시간 확인'); }
// (S720-4) 3차 검토 반영
ok(due('회신 요청', '아래 명단을 확인해 주시기 바랍니다. 이번 달 안내 사항입니다. 운영 기간 ~12/18까지', '2026-12-16 10:00') === '' && due('회신 요청', '~12/20 회신', '2026-12-16 10:00') === '2026-12-20', '57 「~날짜」도 가까이에 회신 같은 말이 있어야 기한');
{ const a = adm.indexOf('  const HQ_LAB'), b = adm.indexOf("  $('#hqToNt').addEventListener"); let nb = null;
  try { nb = new Function(adm.slice(a, b) + '; return hqNtBody;')(); } catch (e) { nb = () => 'ERR ' + e.message; }
  const cs = [['연락처 010 - 1234 - 5678', ''], ['(02) 1234-5678 로 문의', '로 문의'], ['차감 1500-2000원 사이', '차감 1500-2000원 사이'], ['1990-2026 기간', '1990-2026 기간'], ['1500 2000 건', '1500 2000 건'], ['이메일: <a@coupangls.com>', ''], ['대표 1588-1234', ''], ['+82 10 1234 5678 담당', ''], ['안내\n--\n아래 본문', '안내\n아래 본문'], ['010-1234-5678, a@b.com', ','], ['홍길동 (010-1234-5678)', '홍길동'], ['고객센터 1522-1234', ''], ['1800-2200 사이 배송 · 1600-1800건', '1800-2200 사이 배송 · 1600-1800건'], ['01. 2025-2026 계약', '01. 2025-2026 계약'], ['차량번호 (  )', '차량번호 (  )'], ['전화 주세요', '전화 주세요'], ['문의: 0507-123-4567', ''], ['상담 수당 1600-2000원', '상담 수당 1600-2000원'], ['(02) 123-4567원', '(02) 123-4567원']];
  const bad = cs.filter(([i, o]) => nb(i) !== o).map(([i]) => i + '→' + JSON.stringify(nb(i)));
  ok(!bad.length, '58 공지 초안: 전화번호(공백 · 괄호 · +82 · 대표번호)만 지우고 금액 · 연도 · 구분선 아래 본문은 남김 ' + bad.join(' | ')); }
ok(!/hqPut\(r\.mail\); return; \}/.test(adm) && /dirty = mi\._id === m\.id && mi\._dirty;/.test(adm) && /sq === HQ\.oseq && HQ\.cur && HQ\.cur\.id === m\.id\) hqClose\(\)/.test(adm) && /addEventListener\('input', \(e\) => \{ e\.target\._dirty = true; \}\)/.test(adm) && !/const typed = \$\('#hqMemo'\)/.test(adm), '59 메모: 적던 글만 지키고 아니면 서버 값 · 늦은 조회 답은 목록에 안 넣음');
