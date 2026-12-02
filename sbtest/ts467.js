// (S467) 사진 올리기: 서버가 「종류 글자」를 image/ 로 시작하는지만 봐서 따옴표가 섞인 글자(image/x" onerror="…)나 svg 가 그대로 저장되고,
//  사진을 여는 화면(기사앱 노선 메모 사진 · 공지 사진 · 올인원 서류 보기)에 그 글자가 다시 나감 · 기사앱 「내 정보 수정」 서류는 종류를 아예 안 봄
//  → 정해진 사진 종류(jpeg · png · webp · gif) 글자만 통과 (두 앱은 늘 image/jpeg 로 보냄 — 운영에 저장된 사진도 jpeg · png 뿐)
//  사용: node sbtest/ts467.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const bad = ['image/x" onerror="alert(1)', 'image/svg+xml', 'image/svg+xml;x=pdf', 'text/html;x=pdf', 'image/', '', 'IMAGE/JPEG" x="'];
const good = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/gif'];
const msg = (src) => s.J("(function () { try { " + src + "; return 'PASS'; } catch (e) { return String(e.userMsg || e.message || e); } })()");
// 1) 노선 메모 사진 (기사가 올리고 같은 캠프 기사들이 봄)
bad.forEach((m) => ok(/사진\(이미지\)만/.test(msg("rnUpload_([{ mime: " + JSON.stringify(m) + ", data: 'AAAA' }], '군포1', '200A', '기사0')")), '노선 메모 사진: 거절 — ' + m));
good.forEach((m) => ok(!/사진\(이미지\)만/.test(msg("rnUpload_([{ mime: " + JSON.stringify(m) + ", data: 'AAAA' }], '군포1', '200A', '기사0')")), '노선 메모 사진: 통과 — ' + m));
// 2) 기사앱 내 정보 수정 서류 (예전: 종류를 안 봄)
const dt = JSON.stringify(s.J("createSession_('d1', false).token"));
let r = s.J("api_myProfileSave(" + dt + ", {}, { qual: { data: 'AAAA', mime: 'text/html;x=pdf' } }, '')");
ok(r.ok === false && /사진\(이미지\)만/.test(String(r.msg || '')), '내 정보 수정 서류: html 은 거절 — ' + JSON.stringify(r).slice(0, 120));
r = s.J("api_myProfileSave(" + dt + ", {}, { qual: { data: 'AAAA', mime: 'image/svg+xml' } }, '')");
ok(r.ok === false && /사진\(이미지\)만/.test(String(r.msg || '')), '내 정보 수정 서류: svg 는 거절');
r = s.J("api_myProfileSave(" + dt + ", {}, { qual: { data: 'AAAA', mime: 'image/jpeg' } }, '')");
ok(!/사진\(이미지\)만/.test(String(r.msg || '')), '내 정보 수정 서류: jpeg 는 이 검사를 지남 — ' + JSON.stringify(r).slice(0, 120));
// 3) 나머지 올리는 곳도 같은 검사를 씀 (가입 서류 · 공지 사진 · 캠프 사진 · 게시판 · 품앗이 첨부)
const fs = require('fs'), path = require('path'), src = (f) => fs.readFileSync(path.join(process.argv[2], 'src', f), 'utf8');
const all = ['Code.gs', 'Board.gs', 'Pumasi.gs', 'RouteInfo.gs'].map(src).join('\n');
ok(all.split('\n').filter((l) => l.indexOf('/^image\\//.test(') >= 0 && l.indexOf('이미지 파일이 아닙니다') < 0).length === 0, '올릴 때 「image/ 로 시작」만 보는 검사가 남아 있지 않음');
ok((all.match(/imgMimeOk_\(/g) || []).length >= 8, '올리는 곳 7군데가 같은 검사를 씀');
ok(s.J("imgMimeOk_('image/jpeg') && !imgMimeOk_('image/x\" onerror=\"1') && !imgMimeOk_(null)") === true, '검사 함수');
ok.end();
