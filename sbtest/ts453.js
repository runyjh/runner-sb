// (S453) 정산관리 › 지출 기록 표 위 요약: 「세금 납부 (손익 제외)」·「산재·고용 납부 (손익 제외)」 줄까지 「손익 반영 (공급가)」·「부가세 공제」에 더해져 월별 손익의 「지출 기록」(서버는 뺌 — STL_NOPNL_CATS)과 다르던 것 → 요약도 뺌
//  사용: node sbtest/ts453.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const G = require('fs').readFileSync(require('path').join(process.argv[2], 'src', 'Settle.gs'), 'utf8');
const src = D.fnSrc(A, '  function renderEditor(');
const helpers = ['  const pnlNum = ', '  const pnlSplit = ', '  const pnlActive = '].map((h) => { const i = A.indexOf(h); return A.slice(i, A.indexOf('\n', i)); }).join('\n');
const nopnl = (/const STL_NOPNL_CATS = \[(.*?)\];/.exec(G) || ['', ''])[1].split(',').map((x) => x.trim().replace(/^'|'$/g, ''));
ok(nopnl.length === 2, '0 서버의 손익 제외 분류 2개: ' + nopnl.join(' / '));
const draw = (name, rows) => {
  const ed = { innerHTML: '' };
  const T = { name, month: '2026-11', closed: false, cols: [{ k: 'cat', label: '분류', t: 'text' }, { k: 'amt', label: '금액', t: 'num' }], rows: [] };
  const base = { STX: { table: T, edRows: rows, month: '2026-11', edQ: '' }, $: (s) => (s === '#stEditor' ? ed : null), $$: () => [],
    esc: (v) => String(v == null ? '' : v), wn: (n) => String(n), wnz: (n) => String(n), ymTitle: (m) => m, edFilter: () => {} };
  try { D.run(helpers + '\n' + src + '; renderEditor();', base); } catch (e) { console.log('오류 ' + e.message); }
  const m = /<div class="inssum">.*?<\/div>/.exec(ed.innerHTML); return m ? m[0] : '';
};
const rows = [{ cat: '소모품', amt: '110000', proof: '카드', month: '2026-11' }, { cat: nopnl[0], amt: '3000000', proof: '', month: '2026-11' }, { cat: nopnl[1], amt: '500000', proof: '카드', month: '2026-11' }];
const e = draw('expense', rows);
ok(/나가는 돈 <em>3610000원/.test(e), '1 나가는 돈은 모두 더함(3,610,000)');
ok(/손익 반영 \(공급가\) <em>100000원/.test(e), '2 손익 반영은 손익 제외 분류를 뺀 100,000 — ' + (/손익 반영 \(공급가\) <em>(\d+)/.exec(e) || [])[1]);
ok(/부가세 공제 <em>10000원/.test(e), '3 부가세 공제도 10,000 — ' + (/부가세 공제 <em>(\d+)/.exec(e) || [])[1]);
ok(/손익 제외[^<]*<em>3500000원/.test(e), '4 손익 제외 금액 3,500,000 을 따로 보여 줌');
const e2 = draw('expense', rows.slice(0, 1));
ok(/손익 반영 \(공급가\) <em>100000원/.test(e2) && !/손익 제외/.test(e2), '5 손익 제외 줄이 없으면 예전 글 그대로');
const c = draw('cost', [{ cat: '사무실', amt: '110000', proof: '카드' }]);
ok(/고정 운영비/.test(c) && /손익 반영 \(공급가\) <em>100000원/.test(c) && !/손익 제외/.test(c), '6 고정 운영비 요약은 그대로');
ok.end();
