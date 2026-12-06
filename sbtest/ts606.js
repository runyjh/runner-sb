// (S606) 기사앱 내 스케줄 · 그날 카드: 노선마다 회전을 따로 적은 칸(「205C(D1),205D」 — 한 노선을 두 기사가 나눠 뛰는 날)은
//   카드에 「205C · 205D」만 나와 205C 를 D1 만 뛰는 날인지 알 수 없었음 (달력 칸 · 내 캠프 목록에는 「205C(D1) 205D」로 나옴 · 「205C (D2,F3)」 쪽 기사 카드에는 「회전 D2,F3」이 나옴)
//   → 그 노선 뒤에 회전을 붙임 「205C(D1) · 205D」 · 캠프가 둘인 날(「출근, 강서1 527B (F3)」)도 회전을 보임
//  사용: node sbtest/ts606.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const line = (re) => { const m = re.exec(X); return m ? m[0] : ''; };
const src = [D.fnSrc(X, 'function schParts(v, baseRoute) {'), D.fnSrc(X, 'function schParse(v, baseRoute, homeCamp) {'), line(/\n  const dselCodes = [^\n]*/), line(/\n  const dselRot = [^\n]*/), D.fnSrc(X, 'function dselCard(o) {')].join('\n');
const CAMP_ROTS = { '군포1': 'D1,D2' };
const base = { ROT_FULL: 'D1,D2,F3', SCH_OFFV: /휴무|휴가|병가|퇴사|미입차|노쇼|용차/, fullRot: (c) => CAMP_ROTS[String(c || '').replace(/\s+/g, '')] || 'D1,D2,F3', escH: (t) => String(t == null ? '' : t), schOwn: (v) => v, schRegId: () => '', schKind: () => '', DOWK: '일월화수목금토', PMI: '' };
let card = null;
try { card = D.run(src + '\nreturn dselCard;', base); } catch (e) { card = null; }
const txt = (cell, camp, baseRoute) => { try { return String(card({ d: '2026-12-08', cell: cell, camp: camp, baseRoute: baseRoute || '', ids: [] })).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); } catch (e) { return 'ERR ' + e.message; } };
ok(typeof card === 'function', '0 그날 카드 코드를 떼어 돌림');
const a = txt('205C(D1),205D', '수원1', '205CD');
ok(/205C\(D1\) · 205D/.test(a), '1 노선마다 회전이 다른 칸: 「205C(D1) · 205D」 (' + a.slice(a.indexOf('수원1 캠프')) + ')');
const b = txt('408A(D1),408B', '일산5', '408AB');
ok(/408A\(D1\) · 408B/.test(b) && !/회전/.test(b), '2 「408A(D1) · 408B」 · 「회전 …」 꼬리표는 붙지 않음');
const c = txt('205C (D2,F3)', '수원1', '205CD');
ok(/205C /.test(c) && /회전 D2,F3/.test(c) && !/205C\(/.test(c), '3 칸 전체 회전은 예전 그대로 「회전 D2,F3」 (' + c.slice(c.indexOf('수원1 캠프')) + ')');
const d = txt('200A(D1,D2),200B (F3)', '군포1', '200AB');
ok(/200A · 200B\(F3\)/.test(d), '4 그 캠프의 기본 회전(군포1 = D1,D2)과 같으면 안 붙임 · 다르면 붙임 (' + d.slice(d.indexOf('군포1 캠프')) + ')');
const e = txt('205CD', '수원1', '205CD'), f = txt('출근', '수원1', '205CD');
ok(/205C · 205D/.test(e) && !/\(/.test(e.slice(e.indexOf('수원1 캠프'))) && /205C · 205D/.test(f) && /출근/.test(f), '5 보통 칸 · 「출근」 칸은 예전 그대로');
const g = txt('출근, 강서1 527B (F3)', '수원1', '205CD');
ok(/205C · 205D/.test(g) && /강서1 캠프 527B 회전 F3/.test(g), '6 캠프가 둘인 날도 회전을 보임 (' + g.slice(g.indexOf('수원1 캠프')) + ')');
const h = txt('출근, 강서1 527A(D1),527B', '수원1', '205CD');
ok(/527A\(D1\) · 527B/.test(h), '7 캠프가 둘인 날의 노선별 회전');
ok.end();
