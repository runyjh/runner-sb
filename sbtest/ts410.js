// (S410) 세무자료 엑셀: 역발행 세금계산서 그림을 따로 시트가 아니라 「종이 세금계산서」 시트의 목록 바로 아래에 (한 시트에서 다 보이게)
//  사용: node sbtest/ts410.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const i = A.indexOf('const ZIPW = (function () {'), end = A.indexOf('})();', A.indexOf('return { zip, xlsx };', i)) + 5;
const ZIPW = new Function(A.slice(i, end) + '; return ZIPW;')();
async function unzip(blob) {
  const b = Buffer.from(await blob.arrayBuffer()), out = {}; let p = 0;
  while (b.readUInt32LE(p) === 0x04034b50) { const m = b.readUInt16LE(p + 8), cs = b.readUInt32LE(p + 18), nl = b.readUInt16LE(p + 26), el = b.readUInt16LE(p + 28), name = b.slice(p + 30, p + 30 + nl).toString('utf8'), d = b.slice(p + 30 + nl + el, p + 30 + nl + el + cs); out[name] = m === 8 ? zlib.inflateRawSync(d) : d; p += 30 + nl + el + cs; }
  return out;
}
const png = (w, h) => { const u = new Uint8Array(40); u.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]); new DataView(u.buffer).setUint32(16, w); new DataView(u.buffer).setUint32(20, h); return u; };
// 화면의 「그림 넣기」 부분을 그대로 떼어 돌림
const b0 = A.indexOf('      if (tiFiles.length) {', A.indexOf('const all = tpSheets(r), sh = ')), b1 = A.indexOf('      const xlsx = ZIPW.xlsx(sh);', b0);
const put = new Function('sh', 'tiFiles', A.slice(b0, b1) + '\nreturn sh;');
// 종이 세금계산서 시트 (실제 함수로)
const t0 = A.indexOf('  const TP_SHEETS = '), tpS = A.slice(t0, A.indexOf("  $('#tpCancel')", t0));
const f0 = A.indexOf('  function tpSheets(r) {'), fnS = A.slice(f0, A.indexOf("  $('#stCloseBtn')", f0));
const env = { ymTitle: (m) => m.slice(0, 4) + '년 ' + Number(m.slice(5)) + '월', ymdLocal: () => '2026-11-20' };
const mod = new Function(...Object.keys(env), tpS + fnS + '\nreturn { tpSheets };')(...Object.values(env));
const T = (id, nm) => ({ id: id, month: '2026-10', date: '2026-10-31', sup: { name: nm, no: '1' }, items: [{ name: '10월 용역비' }], supply: 1000, tax: 100, total: 1100, nts: '미등록', _file: '아래 1번 그림' });
const r = { company: {}, summary: [], invoices: [], pays: [], dedNames: [], staff: [], ins: [], costs: [], deposits: [], advances: [], losses: [], files: [], bankRows: [], noBiz: [], tis: [T('a', '가'), T('b', '나')] };
(async () => {
  const paper = mod.tpSheets(r).find((x) => x.k === 'paper'), listN = paper.rows.length;
  const none = paper.rows.find((x) => /지출이 없습니다/.test(String(x[0])));
  ok(none && none.n, '1 「지출이 없습니다」 줄은 설명 줄 (가운데 맞춤이 아니라 앞 글자가 잘리지 않음)');
  ok(paper.rows.some((x) => /그림은 아래/.test(String(x[0]))) && paper.rows.some((x) => x[9] === '아래 1번 그림'), '2 목록의 그림 칸 · 제목이 「아래」를 가리킴');
  const sh = put([{ k: 'pay', name: '기사 급여정산서', rows: [['가'], ['x']] }, paper], [{ t: r.tis[0], data: png(1600, 1100), pw: 1600, ph: 1100 }, { t: r.tis[1], data: png(1600, 800), pw: 1600, ph: 800 }]);
  ok(sh.length === 2 && !sh.some((x) => /그림$/.test(x.name)), '3 그림용 시트를 따로 만들지 않음 (시트 수 그대로)');
  ok(paper.imgs.length === 2 && paper.imgs[0].row > listN && paper.imgs[1].row >= paper.imgs[0].row + Math.ceil(564 / 24) + 1 && paper.imgs[0].h === 564 && paper.imgs[1].h === 410, '4 그림 2장이 목록 아래에 · 서로 겹치지 않게 차례로 · 비율대로');
  ok(/^1번 그림 · 가 · /.test(paper.rows[paper.imgs[0].row - 1][0]) && /^2번 그림 · 나 · /.test(paper.rows[paper.imgs[1].row - 1][0]), '5 그림마다 바로 위에 「N번 그림 · 공급자 …」 제목 줄');
  const z = await unzip(ZIPW.xlsx(sh)), wb = z['xl/workbook.xml'].toString('utf8'), s2 = z['xl/worksheets/sheet2.xml'].toString('utf8');
  ok((wb.match(/<sheet /g) || []).length === 2 && /<drawing r:id="rId1"\/>/.test(s2) && !/<drawing/.test(z['xl/worksheets/sheet1.xml'].toString('utf8')), '6 엑셀: 시트 2장 · 그림은 종이 세금계산서 시트에만');
  const dr = Object.keys(z).filter((n) => /xl\/drawings\/drawing\d+\.xml$/.test(n)), dx = z[dr[0]].toString('utf8');
  ok(dr.length === 1 && (dx.match(/<xdr:oneCellAnchor>/g) || []).length === 2 && Object.keys(z).filter((n) => /xl\/media\//.test(n)).length === 2, '7 엑셀: 그림 2장이 들어 있음');
  ok(!/역발행 세금계산서 그림」 시트/.test(A), '8 안내 문구에 「그림 시트」가 남아 있지 않음');
  console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
})();
