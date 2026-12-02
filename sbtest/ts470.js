// (S470) 올인원 서류 보기 창(기사 서류 · 회사 서류): 종류 글자에 「pdf」가 들어 있기만 하면 창 안의 창(iframe)으로, 받은 종류 그대로 열었음
//  → 기사앱에서 종류를 「text/html;x=pdf」로 꾸민 파일을 서류로 올리면(S467 전에는 서버가 안 막음) 사무실이 그 서류를 여는 순간 올인원 화면 안에서 그 파일이 실행될 수 있었음
//  → 정확히 application/pdf 일 때만 iframe · 그 밖에는 사진(<img>)으로만 · 사진도 PDF 도 아닌 종류는 실행되지 않는 종류로 바꿔 엶
//  사용: node sbtest/ts470.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ad = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const cut = (head) => { const i = ad.indexOf(head); if (i < 0) return ''; const j = ad.indexOf('\n  }\n', i); return ad.slice(i, j + 4); };
const kindLn = ad.split('\n').filter((l) => /^\s*const docKind = /.test(l))[0] || '';
const run = async (fnHead, call, mime) => {
  const els = {}, $ = (q) => els[q] || (els[q] = { innerHTML: '', textContent: '', href: '', download: '', classList: { add() {}, remove() {} } });
  const blobs = [];
  const env = { $, esc: (x) => String(x), cur: { id: 'd1', name: '기사' }, DOCS: { qual: '자격증' }, atob: (x) => Buffer.from(x, 'base64').toString('binary'),
    api: () => Promise.resolve({ ok: true, mime: mime, data: 'QUJD', name: 'a' }), Blob: function (parts, o) { blobs.push(o && o.type); }, URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} } };
  const body = 'let docUrl = null, docSeq = 0;\n' + kindLn + '\n' + cut(fnHead) + '\n' + call + ';';
  new Function(...Object.keys(env), body)(...Object.values(env));
  await new Promise((r) => setTimeout(r, 5));
  return { html: els['#docView'] ? els['#docView'].innerHTML : '', type: blobs[0] };
};
(async () => {
  for (const [head, call, nm] of [['  function openDoc(kind) {', "openDoc('qual')", '기사 서류'], ['  function coDocView(d, f) {', "coDocView({ id: 'c1', name: '회사 서류' }, { id: 'f1', name: 'a' })", '회사 서류']]) {
    let r = await run(head, call, 'application/pdf');
    ok(/<iframe/.test(r.html) && r.type === 'application/pdf', nm + ': PDF 는 예전처럼 창 안에서 열림');
    r = await run(head, call, 'image/jpeg');
    ok(/<img/.test(r.html) && !/<iframe/.test(r.html) && r.type === 'image/jpeg', nm + ': 사진은 예전처럼 사진으로');
    r = await run(head, call, 'image/png');
    ok(/<img/.test(r.html) && r.type === 'image/png', nm + ': png 도 그대로');
    for (const m of ['text/html;x=pdf', 'image/svg+xml;pdf', 'text/html; charset=utf-8; a=pdf', 'application/pdf+html']) {
      r = await run(head, call, m);
      ok(!/<iframe/.test(r.html) && /<img/.test(r.html) && r.type === 'application/octet-stream', nm + ': 꾸민 종류는 iframe 으로 안 열고 실행 안 되는 종류로 — ' + m + ' → ' + r.type);
    }
  }
  console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
})();
