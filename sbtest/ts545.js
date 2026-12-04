// S545 업무스케줄 첨부 (사진 · 동영상 · 파일): 정적 검사 · 브라우저 시험은 ts532-browser.js (로컬 시험 서버 server2.js 13항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
const idx = fs.readFileSync(path.join(__dirname, 'index.ts'), 'utf8'), tpl = fs.readFileSync(path.join(__dirname, 'index.template.ts'), 'utf8');
ok(/MFILE: 'work_memo_files'/.test(eng) && /'work_memo_files'/.test(eng.match(/const AUTO_CREATE = [^\n]*/)[0]), '1 첨부 시트 (자동 생성)');
ok(/동영상: 50 \* 1024 \* 1024/.test(eng) && /const MFILE_VIDEO_KEEP_DAYS = 92;/.test(eng), '2 동영상 50MB · 완료 3개월(92일) 뒤 정리');
ok(['adm_memoFileStart', 'adm_memoFileDone', 'adm_memoFileDel', 'adm_memoFileUrls'].every((f) => new RegExp('function ' + f + '\\(').test(eng)), '3 서버 함수 4개 (시작 · 완료 · 지우기 · 보기 주소)');
ok(/memoFileClean_\(\); \} catch \(e\) \{ softFail_\('업무스케줄 첨부 정리 실패'/.test(eng), '4 새벽 정리에 걸림 (실패해도 정리는 계속)');
ok(/UrlFetchApp\.sbStore = function \(op, req\)/.test(eng) && /if \(kind === 'store'\)/.test(eng), '5 엔진: 파일 저장소 서명 주소 (UrlFetchApp.sbStore → ext store)');
[['index.ts', idx], ['index.template.ts', tpl]].forEach(([n, s]) => ok(/const STORE_PATH = \/\^memo\\\/\[A-Za-z0-9_-\]\{6,80\}/.test(s) && /m\.sbMakeExt\(\{ fetch, store \}\)/.test(s) && /\/object\/upload\/sign\/files\//.test(s) && /\/object\/sign\/files'/.test(s), '6 ' + n + ': 서명 주소는 memo/… 길만 · 서비스 키는 서버 함수 안에서만'));
ok(/data-act="fpick"/.test(adm) && /data-act="cfpick"/.test(adm) && /function mfShrink\(/.test(adm) && /mfShrink\(f, 1600, 0\.82\)/.test(adm) && /mfShrink\(f, 320, 0\.7\)/.test(adm), '7 화면: 메모 · 댓글 📎 첨부 · 사진은 줄여서(1600) + 작은 그림(320)');
ok(/x\.upload\.onprogress/.test(adm) && /id = 'mfView'/.test(adm), '8 올리는 중 % · 크게 보기 (사진 · 동영상 재생)');
