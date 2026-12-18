// S802 기사앱 로그아웃: 노선 정보(RI)의 앞 기사 글 목록 · 내 글 표시 · 쓰던 글 · 고른 사진이 공용 폰의 다음 기사에게 남던 것 + 받는 중인 스케줄 답
const F = require('./_fakedom.js'), ok = F.report();
const dir = process.argv[2] || require('path').join(__dirname, '..', 'runyjh', 'runner-allinone');
const src = F.read(dir, 'Index.html');
const ln = src.split('\n').find((l) => /window\.scReset = \(\) =>/.test(l)) || '';
const body = (/window\.scReset = (\(\) => \{.*\});\s*(?:\/\*|\/\/)/.exec(ln) || [])[1] || '';
const B = { scSeq: 5, RI: { cache: { c1: { at: 1, list: [{ mine: true }] } }, campId: 'c1', camp: '군포1', mine: ['x'], f: 'a', edit: 'n1', big: { a: 1 }, ph: [{ name: 'p.jpg' }], draftFor: { v: '쓰던 글' }, seq: 3 } };
try { new Function('B', 'with (B) { (' + body + ')(); }')(B); } catch (e) { ok(false, '0 실행 ' + e.message); }
ok(B.scSeq === 6, '1 받는 중인 스케줄 답은 버림 (scSeq 올림)');
ok(Object.keys(B.RI.cache).length === 0 && B.RI.campId === '', '2 앞 기사의 노선 정보 목록 · 캠프를 비움');
ok(B.RI.edit === '' && B.RI.ph.length === 0 && B.RI.draftFor === null, '3 쓰던 글 · 고른 사진을 비움');
ok(B.RI.seq === 4, '4 받는 중인 노선 정보 답도 버림');
ok(/scReset\(\)/.test(F.fnSrc(src, 'function clearSession() {')), '5 로그아웃(clearSession)이 scReset 을 부름 (그대로)');
ok.end();
