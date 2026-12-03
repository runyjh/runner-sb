// (S489) 올인원 휴대폰 화면의 빈 목록 안내: 이슈 관리 「오른쪽 위 + 이슈 등록으로 기록하세요」 · 공지사항 「오른쪽 위 "+ 새 공지"로 …」
//  — 휴대폰 화면(html.m)에서는 그 단추가 오른쪽 위가 아니라 목록 위(제목 · 검색 칸 아래 왼쪽)에 있음 → 휴대폰에서는 「위의 …」 (PC 글은 그대로 · S474 의 pcTxt 를 그대로 씀)
//  사용: node sbtest/ts489.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const helper = (/\n {2}const pcTxt = [^\n]*/.exec(A) || [''])[0];
const line = (re) => { const m = re.exec(A); return m ? m[0] : ''; };
const L = {
  is: line(/\$\('#isEmpty'\)\.textContent = IS\.list\.length \? [^\n]*/),
  nt: line(/\$\('#ntEmpty'\)\.textContent = NT\.notices\.length \? [^\n]*/)
};
ok(helper && L.is && L.nt, '0 빈 목록 글을 넣는 두 줄과 pcTxt 를 찾음');
const run = (mob, has) => {
  const el = {}, $ = (q) => (el[q] = el[q] || { textContent: '' });
  const document = { documentElement: { classList: { contains: (c) => c === 'm' && mob } } };
  const f = new Function('document', '$', 'IS', 'NT', helper + '\n' + L.is + '\n' + L.nt + '\n');
  try { f(document, $, { list: has ? [1] : [] }, { notices: has ? [1] : [] }); } catch (e) { return { err: String(e) }; }
  return { is: el['#isEmpty'].textContent, nt: el['#ntEmpty'].textContent };
};
const pc = run(false, false), mo = run(true, false), flt = run(true, true);
ok(!pc.err && pc.is === '이 기간에 기록된 이슈가 없습니다. 오른쪽 위 + 이슈 등록으로 기록하세요.' && pc.nt === '아직 공지가 없습니다. 오른쪽 위 "+ 새 공지"로 기사님께 알릴 내용을 올려 보세요.', '1 PC: 예전 글 그대로 — ' + JSON.stringify(pc));
ok(!mo.err && !/오른쪽 위/.test(mo.is + mo.nt), '2 휴대폰: 「오른쪽 위」라고 하지 않음 — ' + JSON.stringify(mo));
ok(mo.is === '이 기간에 기록된 이슈가 없습니다. 위의 + 이슈 등록으로 기록하세요.' && mo.nt === '아직 공지가 없습니다. 위의 "+ 새 공지"로 기사님께 알릴 내용을 올려 보세요.', '3 휴대폰: 「위의 …」 안내');
ok(flt.is === '조건에 맞는 이슈가 없습니다.' && flt.nt === '해당하는 공지가 없습니다.', '4 걸러서 빈 목록일 때의 글은 그대로');
ok.end();
