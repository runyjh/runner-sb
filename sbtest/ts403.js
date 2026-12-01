// (S403) 세무자료 엑셀: 역발행 세금계산서 그림을 따로 폴더 · 묶음 파일 없이 엑셀 안 시트에 넣음 (엑셀 만들기에 그림 넣기)
//  사용: node sbtest/ts403.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const i = A.indexOf('const ZIPW = (function () {'), end = A.indexOf('})();', A.indexOf('return { zip, xlsx };', i)) + 5;
const ZIPW = new Function(A.slice(i, end) + '; return ZIPW;')();
// 묶음 파일(zip · 저장만) 풀기: 이름 → 내용
async function unzip(blob) {
  const b = Buffer.from(await blob.arrayBuffer()), out = {}; let p = 0;
  while (b.readUInt32LE(p) === 0x04034b50) { const m = b.readUInt16LE(p + 8), cs = b.readUInt32LE(p + 18), nl = b.readUInt16LE(p + 26), el = b.readUInt16LE(p + 28), name = b.slice(p + 30, p + 30 + nl).toString('utf8'), d = b.slice(p + 30 + nl + el, p + 30 + nl + el + cs); out[name] = m === 8 ? zlib.inflateRawSync(d) : d; p += 30 + nl + el + cs; }
  return out;
}
const png = (w, h) => { const u = new Uint8Array(40); u.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]); new DataView(u.buffer).setUint32(16, w); new DataView(u.buffer).setUint32(20, h); return u; };
(async () => {
  const p1 = png(1600, 1100), p2 = png(1600, 1100);
  const z = await unzip(ZIPW.xlsx([{ name: '요약', rows: [['가', '나'], ['x', 1]] }, { name: '역발행 세금계산서 그림', rows: [['제목'], [], [], []], imgs: [{ data: p1, row: 1, col: 0, w: 820, h: 564 }, { data: p2, row: 30, col: 0, w: 820, h: 564 }], filter: false }]));
  const names = Object.keys(z), T = (n) => (z[n] || Buffer.alloc(0)).toString('utf8');
  ok(names.includes('xl/media/image1.png') && names.includes('xl/media/image2.png') && Buffer.compare(z['xl/media/image1.png'], Buffer.from(p1)) === 0, '1 그림 2장이 엑셀 안에 그대로 들어감');
  ok(/<drawing r:id="rId1"\/><\/worksheet>$/.test(T('xl/worksheets/sheet2.xml')) && !/<drawing/.test(T('xl/worksheets/sheet1.xml')) && /drawings\/drawing1\.xml/.test(T('xl/worksheets/_rels/sheet2.xml.rels')) && !names.includes('xl/worksheets/_rels/sheet1.xml.rels'), '2 그림이 있는 시트에만 그림 연결');
  const d = T('xl/drawings/drawing1.xml');
  ok((d.match(/<xdr:oneCellAnchor>/g) || []).length === 2 && /<xdr:row>1<\/xdr:row>/.test(d) && /<xdr:row>30<\/xdr:row>/.test(d) && d.includes('cx="' + 820 * 9525 + '" cy="' + 564 * 9525 + '"'), '3 그림마다 놓일 줄 · 크기(820 × 564)');
  ok(/image1\.png/.test(T('xl/drawings/_rels/drawing1.xml.rels')) && /image2\.png/.test(T('xl/drawings/_rels/drawing1.xml.rels')) && /Extension="png" ContentType="image\/png"/.test(T('[Content_Types].xml')) && /drawings\/drawing1\.xml" ContentType="application\/vnd\.openxmlformats-officedocument\.drawing\+xml"/.test(T('[Content_Types].xml')), '4 그림 파일 연결 · 종류 선언');
  const z0 = await unzip(ZIPW.xlsx([{ name: '요약', rows: [['가', '나'], ['x', 1]] }])), n0 = Object.keys(z0);
  ok(!n0.some((n) => /drawing|media/.test(n)) && !/png/.test(z0['[Content_Types].xml'].toString('utf8')) && n0.length === 6, '5 그림이 없는 엑셀은 예전과 같은 파일 구성 (6개)');
  ok(/name: '역발행 세금계산서 그림', rows: rows, imgs: imgs/.test(A) && /Math\.round\(W \* x\.ph \/ x\.pw\)/.test(A) && /dv\.getUint32\(16\)/.test(A), '6 세무자료: 계산서 그림을 가로 820 에 맞춰 비율대로 · 한 장씩 차례로 시트에');
  ok(/a\.download = fbase \+ '\.xlsx'/.test(A) && !/fbase \+ '\.zip'/.test(A), '7 내려받는 파일은 엑셀 하나 (묶음 파일 · 폴더 없음)');
  console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
})();
