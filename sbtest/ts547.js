// S547 첨부 사진 · 동영상이 안 보이던 것: 화면 보안 제한(CSP)의 img-src · media-src 에 저장소 서명 주소만 더 엶
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
['admin/index.html', 'index.html'].forEach((f) => {
  const s = fs.readFileSync(path.join(OUT, f), 'utf8'), c = (s.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  ok(/img-src 'self' data: blob: https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/sign\/( https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/cafeimg\/)?(;|$)/.test(c) && /media-src 'self' blob: https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/sign\/(;|$)/.test(c), f + ': 사진 · 동영상은 서명된 보기 주소만 (다른 저장소 주소 · 다른 사이트는 그대로 막힘)');
  ok(/default-src 'self'/.test(c) && /object-src 'none'/.test(c), f + ': 나머지 제한은 그대로');
});
