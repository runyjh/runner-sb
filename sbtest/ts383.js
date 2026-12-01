// (S383) 세무자료 내보내기: 세금계산서 메뉴의 역발행 세금계산서(앱 공개분) 목록 · 그림을 자동으로 같이
//  사용: node sbtest/ts383.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ad = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
const t0 = ad.indexOf('  const TP_SHEETS = '), tpS = ad.slice(t0, ad.indexOf("  $('#tpCancel')", t0));
const f0 = ad.indexOf('  function tpSheets(r) {'), fnS = ad.slice(f0, ad.indexOf("  $('#stCloseBtn')", f0));
const env = { ymTitle: (m) => m.slice(0, 4) + '년 ' + Number(m.slice(5)) + '월', ymdLocal: () => '2026-11-20' };
const mod = new Function(...Object.keys(env), tpS + fnS + '\nreturn { TP_SHEETS, tpSheets };')(...Object.values(env));
const need = mod.TP_SHEETS.filter((x) => x[2]).map((x) => x[1]);
ok(need.join('|') === '기사 급여정산서|사업용 계좌내역|종이 세금계산서|고용산재보험료 내역서 (실고지 납부고지서)', '2 기본으로 체크되는 것 = 세무사 요청 4가지 (S93: 원본 링크는 골라서) ' + need.join(', '));
const r = { company: {}, summary: [{ month: '2026-10', closed: true }], invoices: [], pays: [], dedNames: [], staff: [{ month: '2026-10', name: '직원', pay: 2500000, rate: '3.3%', wht: 82500, net: 2417500 }], ins: [{ month: '2026-10', name: '가', base: 1, bosu: 1, san: 1, goy: 1, runner: 1, total: 3 }],
  costs: [{ month: '2026-10', date: '2026-10-05', kind: '지출 기록', name: '사무실 임대', vendor: '김건물', amt: 1100000, supply: 1000000, vat: 100000, proof: '종이 세금계산서', cat: '임대료' }, { month: '2026-10', date: '2026-10-06', kind: '지출 기록', name: '주유', amt: 55000, supply: 50000, vat: 5000, proof: '카드' }],
  deposits: [], advances: [], losses: [], files: [], bankRows: [], noBiz: [] };
const paper = (rr) => mod.tpSheets(rr).find((x) => x.k === 'paper').rows;
const flat = (rows) => rows.map((x) => x.join('|')).join('\n');
const p0 = flat(paper(r));
ok(/사무실 임대/.test(p0) && !/역발행 세금계산서 \d+장/.test(p0), '1 역발행이 없으면 종이 세금계산서 시트는 예전 그대로');
r.tis = [{ id: 'T1', month: '2026-10', date: '2026-10-31', sup: { name: '기사가', no: '123-45-67890' }, items: [{ name: '10월 용역비' }], supply: 1000000, tax: 100000, total: 1100000, nts: '미등록', _file: '그림 시트 1번' },
  { id: 'T2', month: '2026-10', date: '2026-10-31', sup: { name: '기사나', no: '222-33-44444' }, items: [], supply: 500000, tax: 50000, total: 550000, nts: '등록', _file: '' }];
const rows = paper(r), p1 = flat(rows);
ok(/역발행 세금계산서 2장/.test(p1) && /기사가\|10월 용역비\|123-45-67890\|1000000\|100000\|1100000\|미등록\|그림 시트 1번/.test(p1) && /기사나/.test(p1), '2 역발행 2장이 목록으로 (공급자 · 품목 · 사업자번호 · 공급가 · 부가세 · 합계 · 국세청 · 그림 파일)');
ok(/합계\|\|\|\|\|1500000\|150000\|1650000/.test(p1) && /이미 들어 있습니다/.test(p1), '3 역발행 합계 줄 + 「기사 급여정산서에 이미 포함 · 두 번 잡지 말 것」 안내');
ok(/사무실 임대/.test(p1) && /합계\|\|\|\|\|1000000\|100000\|1100000/.test(p1), '4 지출 쪽 종이 계산서 목록 · 합계는 그대로 (역발행 금액이 섞이지 않음)');
ok(/months\.indexOf\(t\.month\) >= 0 && t\.appOn && t\.pub/.test(ad), '5 넣는 대상: 고른 정산월 · 앱 공개(역발행 기사) · 숨김 아님');
ok(/TAXDOC\.png\(t, 'buy', 2\)/.test(ad) && /ps\.imgs = \[\]/.test(ad) && !/name: '역발행 세금계산서 그림'/.test(ad) && /a\.download = fbase \+ '\.xlsx'/.test(ad) && !/fbase \+ '\.zip'|역발행 세금계산서\/' \+ nm/.test(ad), '6 그림 = 공급받는자 보관용 · (S410) 묶음 파일 · 폴더 · 따로 시트 없이 「종이 세금계산서」 시트 목록 아래 · 내려받는 파일은 늘 엑셀 하나');
ok(/catch \(e\) \{ tiErr = /.test(ad) && /따로 내려받아 주세요/.test(ad), '7 그림을 못 만들어도 엑셀은 그대로 내려받고 안내');
