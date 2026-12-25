// (S989-30) 메일로 온 쿠팡 엑셀 읽기: 빈 줄 <row/> 이 다음 줄을 삼키지 않음 · 정산서 아이디 빈 줄 금액(noId)도 화면에서 올릴 때와 같게
//  사용: node sbtest/ts989-30.js [원본 폴더]
const fs = require('fs'), path = require('path');
const root = path.join(process.argv[2] || path.join(__dirname, '../runyjh/runner-allinone'), 'src/');
const m = fs.readFileSync(root + 'MailIn.gs', 'utf8'), i = m.indexOf('function mailXlsx_(');
const read = (files) => new Function('Utilities', 'fail_', m.slice(i, m.indexOf('\n}', i) + 2) + '\nreturn mailXlsx_([]);')(
  { newBlob: () => 0, unzip: () => Object.keys(files).map((n) => ({ getName: () => n, getDataAsString: () => files[n] })) }, (t) => { throw new Error(t); });
let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; };
const n = (r, v) => '<c r="' + r + '"><v>' + v + '</v></c>', book = (rows) => ({ 'xl/workbook.xml': '<workbook><sheets><sheet name="A" sheetId="1" r:id="rId1"/></sheets></workbook>', 'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/s.xml"/></Relationships>', 'xl/worksheets/s.xml': '<worksheet><sheetData>' + rows + '</sheetData></worksheet>' });
let r = read(book('<row r="1" spans="1:2">' + n('A1', 1) + '</row><row r="2" spans="1:2"/><row r="3">' + n('A3', 3) + '<c r="B3"/></row><row r="4"/><row r="6">' + n('B6', 6) + '</row><row>' + n('A7', 7) + '</row>'))[0].rows;
ok('빈 줄이 있어도 줄 번호 그대로', JSON.stringify(r) === '[[1],[],[3,""],[],[],[null,6],[7]]', r);
r = read(book('<row>' + n('A1', 1) + '</row><row>' + n('A2', 2) + '</row>'))[0].rows; ok('줄 번호 없는 파일도 그대로', JSON.stringify(r) === '[[1],[2]]', r);
const S = new Function('rpWkBack', 'pkFillCamp', fs.readFileSync(root + 'MailParse.gs', 'utf8') + '\nreturn MailParse_;')().coupang([{ name: '정산원천데이터', rows: [['구분', 'ID', '라우트', '배송일자', '배송건수', '총금액'], ['배송', 'a@x', '101A', '2026-12-01', 10, 9000], ['조정', '', '', '2026-12-01', 0, -5000], ['합계', '', '', '', 10, 4000]] }]);
ok('정산서 아이디 빈 줄 금액', S.raw.length === 1 && S.noId.length === 1 && S.noId[0] === -5000, S);
console.log(bad ? '\n실패 ' + bad : '\n모두 통과'); process.exit(bad ? 1 : 0);
