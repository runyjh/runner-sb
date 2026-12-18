// S809-2 쿠팡 소명 서베이(구글 폼): 본사 메일에서 링크 찾기 · forms.gle 따라가 질문 칸 맞추기 · 인정한 소명만 미리 채운 주소 · 서베이 냄 표시
//  ts809-server.js 를 먼저 (같은 서버에서) 돌린 뒤 실행 — 인정된 소명 1건이 있어야 함
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
const Q = (id, t, type, entry, ops) => [id, t, null, type, [[entry, ops ? ops.map((o) => [o]) : null, 1]]];
const DATA = [null, ['대상: 프레시백 미회수 비정상 사진 리스트를 받은 영업점\n접수기한 : 2026.12.31(목) 24:00', [
  Q(1, '업체명이 어떻게 되십니까?', 0, 160551998), Q(2, '대표님 연락처가 어떻게 되십니까?', 0, 623961048), Q(3, '주, 야간 중 선택해주세요.', 3, 1535116500, ['WAVE 1', 'WAVE 2']),
  Q(4, '소명일자를 선택해주세요', 9, 78170444), Q(5, '캠프를 입력해주세요.', 0, 1538485245), Q(6, '서브라우트를 입력해주세요.', 0, 1739537601),
  Q(7, '구체적인 소명 내용을 입력해주세요.', 1, 782545880), Q(8, '소명 접수가 완료되었습니다.', 4, 1292713886, ['확인'])], null, null, null, null, null, null, '[CLS] 프레시백 인센티브 소명 접수(12월)'], '/forms', '[CLS] 프레시백 인센티브 소명 접수(12월)'];
const HTML = '<html><script>var FB_PUBLIC_LOAD_DATA_ = ' + JSON.stringify(DATA) + ';</script></html>';
(async () => {
  const a = await ev(`var out = {}, calls = [];
try {
  var AD = readAll_(SH.ADMINS).filter(function (x) { return x.id && x.status === AST.ACTIVE; });
  requireAdmin_ = function () { return { name: '시험관리', id: String(AD[0].id), loginId: 'adm1' }; };
  docCanView_ = function () { return true; };
  UrlFetchApp.fetch = function (u, o) { calls.push(u);
    var r = function (code, text, h) { return { getResponseCode: function () { return code; }, getContentText: function () { return text; }, getHeaders: function () { return h || {}; } }; };
    if (/^https:\\/\\/forms\\.gle\\/rwur9XQ5ecep16Wt8$/.test(u)) return r(302, '', { location: 'https://docs.google.com/forms/d/e/1FAIpQLSdXIS84stD8yEKt9ZpklKZndaz0G-jAsDljFIaHzNSYtwUw6w/viewform?usp=send_form' });
    if (/^https:\\/\\/forms\\.gle\\/evil$/.test(u)) return r(302, '', { location: 'https://evil.example/x' });
    if (/docs\\.google\\.com\\/forms\\/d\\/e\\/1FAIp/.test(u)) return r(200, ${JSON.stringify(HTML)});
    return r(404, ''); };
  // 1) 메일에 링크가 없을 때
  var m0 = adm_fbpForm('x', { mail: true }); out.noMail = [m0.ok, /찾지 못/.test(m0.msg || '')];
  // 2) 본사 메일 (지메일 google.com/url 껍데기 링크)
  var mid = 'M809'; appendObj_(SH.CLSM, { id: mid, at: nowText_(), mailAt: nowText_(), from: 'Quickflex_CX@coupangls.com', subject: '[CLS] 프레시백 비정상 사진 리스트 및 소명 접수 안내_러너', grp: '정산', mine: 'Y', snip: '' });
  appendObj_(SH.CLSB, { id: mid, body: '프레시백 미회수 비정상 사진을 확인하시고 소명은 아래 서베이로\\nhttps://www.google.com/url?q=https://forms.gle/rwur9XQ5ecep16Wt8&source=gmail&ust=1797647586746000&usg=AOvVaw1v' });
  var L = adm_fbpList('x'); out.list = [!!L.mailLink, L.mailLink && L.mailLink.link, L.form.got];
  var m1 = adm_fbpForm('x', { mail: true, co: '러너', tel: '010-1234-5678 ' }); out.read = [m1.ok, m1.form.title, m1.form.got, m1.form.miss.join(','), m1.form.due, m1.form.tel, /본사 메일/.test(m1.msg), calls.length];
  // 3) 붙여 넣은 링크 (껍데기째) · 다른 주소로 넘기면 막힘 · 폼 아닌 링크
  out.paste = [adm_fbpForm('x', { link: 'google.com/url?q=https://forms.gle/rwur9XQ5ecep16Wt8&source=gmail' }).ok];
  var ev1 = adm_fbpForm('x', { link: 'https://forms.gle/evil' }); out.evil = [ev1.ok, /따라가지 못/.test(ev1.msg || '')];
  out.notForm = [adm_fbpForm('x', { link: 'https://example.com/a' }).ok];
  // 4) 인정한 소명 → 미리 채운 주소
  var it = docRows_().filter(function (o) { return o.typeId === 'fbp' && o.status === DOC_ST.OK; })[0];
  var sv = adm_fbpSurvey('x', it.id); var U = sv.url, P = {}; U.split('?')[1].split('&').forEach(function (kv) { var p = kv.split('='); P[p[0]] = decodeURIComponent(p[1] || ''); });
  var row = fbpDocRow_(it);
  out.sv = [sv.ok, U.indexOf('https://docs.google.com/forms/d/e/1FAIpQLSdXIS84stD8yEKt9ZpklKZndaz0G-jAsDljFIaHzNSYtwUw6w/viewform?usp=pp_url') === 0, P['entry.160551998'], P['entry.623961048'], P['entry.1535116500'], P['entry.78170444'] === row.date, P['entry.1538485245'] === row.camp, P['entry.1739537601'] === row.route, P['entry.782545880'] === it.note, P['entry.1292713886'], sv.telMissing];
  // 5) 인정 안 된 소명은 못 엶
  var other = docRows_().filter(function (o) { return o.typeId !== 'fbp' || o.status !== DOC_ST.OK; })[0];
  out.notOk = [other ? adm_fbpSurvey('x', other.id).ok : false];
  // 6) 냄 표시 · 목록에 보임 · 지우기
  var mk = adm_fbpSurveyMark('x', it.id, true); var li = adm_docList('x').items.filter(function (x) { return x.id === it.id; })[0];
  out.mark = [mk.ok, !!mk.svAt, !!(li && li.svAt)];
  var un = adm_fbpSurveyMark('x', it.id, false); out.unmark = [un.ok, un.svAt];
} catch (e) { out.err = String(e.stack || e).slice(0, 600); }
JSON.stringify(out);`);
  if (a.err) { console.log('ERR', a.err); process.exitCode = 1; return; }
  ok(a.noMail[0] === false && a.noMail[1], '1 메일에 링크가 없으면 찾지 못했다고 ' + JSON.stringify(a.noMail));
  ok(a.list[0] && a.list[1] === 'https://forms.gle/rwur9XQ5ecep16Wt8' && a.list[2] === 0, '2 본사 메일에서 링크 찾음 (지메일 껍데기 벗김) ' + JSON.stringify(a.list));
  ok(a.read[0] && /12월/.test(a.read[1]) && a.read[2] === 8 && a.read[3] === '' && a.read[4] === '2026-12-31' && a.read[5] === '010-1234-5678' && a.read[6], '3 forms.gle 따라가 8칸 모두 연결 · 기한 · 연락처 ' + JSON.stringify(a.read));
  ok(a.paste[0], '4 붙여 넣은 껍데기 링크도 읽음');
  ok(a.evil[0] === false && a.evil[1], '5 구글 폼이 아닌 곳으로 넘기면 막음');
  ok(a.notForm[0] === false, '6 구글 폼 링크가 아니면 안 받음');
  ok(a.sv[0] && a.sv[1] && a.sv[2] === '러너' && a.sv[3] === '010-1234-5678' && /^WAVE [12]$/.test(a.sv[4]) && a.sv[5] && a.sv[6] && a.sv[7] && a.sv[8] && a.sv[9] === '확인' && a.sv[10] === false, '7 미리 채운 주소: 업체 · 연락처 · 주야 · 날짜 · 캠프 · 노선 · 소명 내용 · 확인 ' + JSON.stringify(a.sv));
  ok(a.notOk[0] === false, '8 인정 안 된 건은 서베이를 못 엶');
  ok(a.mark[0] && a.mark[1] && a.mark[2] && a.unmark[0] && a.unmark[1] === '', '9 서베이 냄 표시 · 목록에 보임 · 지우기');
})();
