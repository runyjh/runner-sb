// S512: 올인원 노선관리 › 수행률 — 허위배송 파일(주간 수행률과 표 모양이 같음)을 올리면 뜨는 목록 창에서 [자세히 ›]를 누르면
//   주간 수행률 미리보기 창이 열리고, 거기서 [저장]을 누르면 허위배송 값이 주간 수행률(adm_perfSave)로 저장되던 틈.
//   (S65 는 「허위배송 파일이 수행률을 덮지 않게」 종류를 나눴지만 이 길이 남아 있었음 · 의심 건 파일은 [자세히]가 오류 글만 띄움)
//   → 허위배송 · 의심 건 줄에는 [자세히]가 없고, 눌려도 안 열리며, 미리보기 창의 [저장]은 주간 수행률 파일만 저장.
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const items = () => [{ kind: 'fk', file: 'WK46_허위.xlsx', on: true, P: { year: 2026, wk: 46, rows: [] } }, { kind: 'fc', file: '의심.xlsx', on: true, n: 1 }, { kind: 'wk', file: 'WK46_수행율.xlsx', on: true, P: { year: 2026, wk: 46, rows: [] } }, { kind: 'pk', file: 'Peak.xlsx', on: true, P: {} }];
// 1) 목록 그리기
{
  const D = F.dom(), M = { items: items(), busy: false, fin: false, n: 0, total: 0 };
  F.run(F.fnSrc(ad, 'function rpMuPaint()') + '\n rpMuPaint();', { rpMu: M, $: D.$, esc: (s) => String(s), MU_KIND: { fc: '의심', fk: '허위', wk: '주간', pk: '피크' }, rpMuLine: () => '줄' });
  const rows = D.els['#rpMuList'].innerHTML.split('<div class="mu-f');
  ok(rows.length === 5, '목록 4줄');
  ok(rows[1].indexOf('data-mud') < 0, '허위배송 줄에는 [자세히]가 없음');
  ok(rows[2].indexOf('data-mud') < 0, '의심 건 줄에는 [자세히]가 없음');
  ok(rows[3].indexOf('data-mud="2"') > 0, '주간 수행률 줄에는 [자세히]가 그대로');
  ok(rows[4].indexOf('data-mud="3"') > 0, '피크 물량 줄에는 [자세히]가 그대로');
  ok(rows[1].indexOf('data-muc="0"') > 0 && rows[2].indexOf('data-muc="1"') > 0, '저장 체크 칸은 그대로');
}
// 2) [자세히]가 눌려도(옛 화면 · 손으로) 허위배송 · 의심 건은 창을 열지 않음
{
  const m = /\n  \$\('#rpMuList'\)\.addEventListener\('click', \(e\) => \{[\s\S]*?\n  \}\);\n/.exec(ad);
  ok(!!m, '목록 누름 코드');
  const D = F.dom(), M = { items: items(), busy: false }, opened = [];
  F.run(m[0], { rpMu: M, $: D.$, rpUpOpen: (U) => { opened.push(U.kind); return Promise.resolve(); }, toast: () => {} });
  const click = (i) => D.els['#rpMuList']._ls.click({ target: { closest: (s) => (s === '[data-mud]' ? { dataset: { mud: String(i) } } : null) } });
  click(0); click(1); ok(opened.length === 0, '허위배송 · 의심 건은 미리보기 창을 열지 않음 (지금 ' + opened.join(',') + ')');
  click(2); click(3); ok(opened.join(',') === 'wk,pk', '주간 수행률 · 피크는 그대로 열림 (지금 ' + opened.join(',') + ')');
}
// 3) 미리보기 창의 [저장]: 주간 수행률 파일만 adm_perfSave
{
  const m = /\n  \$\('#rpUpOk'\)\.addEventListener\('click', \(\) => \{[\s\S]*?\n  \}\);\n/.exec(ad);
  ok(!!m, '[저장] 코드');
  const go = (kind) => {
    const D = F.dom(), calls = [], toasts = [];
    D.$('#rpUpWk').value = '46'; D.$('#rpUpYear').value = '2026';
    const U = { kind, file: 'f.xlsx', P: { year: 2026, wk: 46, rows: [{ wk: 46, ago: 0, camp: '군포1', code: '200A', perf: '0', grade: '1', ret: '' }] } };
    F.run(m[0], { rpUp: U, $: D.$, toast: (t) => toasts.push(t), api: (fn) => { calls.push(fn); return new Promise(() => {}); }, rpWkBack: (y, w) => ({ year: y, wk: w }) });
    D.els['#rpUpOk']._ls.click();
    return { calls, toasts };
  };
  let r = go('fk'); ok(r.calls.length === 0 && r.toasts.length === 1, '허위배송 파일은 주간 수행률로 저장되지 않고 안내만 (부른 것: ' + r.calls.join(',') + ')');
  r = go('fc'); ok(r.calls.length === 0, '의심 건 파일도 저장되지 않음');
  r = go('wk'); ok(r.calls.join(',') === 'adm_perfSave', '주간 수행률 파일은 그대로 저장 (부른 것: ' + r.calls.join(',') + ')');
}
// 한 개만 올릴 때 허위배송은 목록 창으로 가는 옛 줄은 그대로
ok(ad.indexOf("if (U1.kind !== 'fk' && U1.kind !== 'fc') { await rpUpOpen(U1); return; }") > 0, '한 개 올릴 때의 갈림은 그대로');
ok.end();
