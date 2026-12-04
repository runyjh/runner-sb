// S554: 올인원 업무스케줄 댓글 — 등록하는 사이 그 메모 칸이 다시 그려지면(다른 메모 완료 · 추가 · 첨부 올리기 끝 · 보기 주소 도착)
//   화면에서 떨어진 옛 칸에 댓글을 그려, 등록한 댓글이 화면에 안 보이던 것(다시 쓰면 두 번 등록) → 지금 화면의 칸 · 지금 목록의 메모에 그림
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const a = ad.indexOf("  $('#memoList').addEventListener('submit', (e) => {"), b = ad.indexOf('  // 완료 / 수정 / 삭제', a);
ok(a > 0 && b > a, '댓글 등록 코드를 찾음');
const curLine = (/\n\s*const mfCur = [^\n]+\n/.exec(ad) || [''])[0];
const mkBox = (id) => { const mcm = { outerHTML: '' }; return { id, dataset: { id: 'M1' }, mcm, querySelector: (s) => (s === '.mcm' ? mcm : null) }; };
const run = async (swap, reload, edit) => {
  const m0 = { id: 'M1', cmts: [] }, fresh = { id: 'M1', cmts: [] }, box0 = mkBox('old'), box1 = mkBox('new'), B = { cal: 0, up: [], loads: 0 };
  if (edit) box1.querySelector = () => null;
  let cur = box0, h = null, done;
  const inp = { value: '댓글 글' }, btn = { disabled: false };
  const form = { _mf: null, closest: (s) => (s === '[data-cform]' ? form : s === '.memo' ? box0 : null) };
  const env = { $: (s, r) => (s === '#memoList' ? { addEventListener: (ev, fn) => { h = fn; } } : r === form ? (s === 'input' ? inp : btn) : /^#memoList \.memo\[data-id=/.test(s) ? cur : null), CSS: { escape: (x) => x }, MF_ONLY: '📎', toast() {}, DSB: {}, renderCal: () => { B.cal++; },
    memoCmtHtml: (m) => 'CMT:' + (m === fresh ? 'fresh' : 'old') + ':' + (m.cmts || []).map((c) => c.id).join(','), mfUpload: (m, c) => B.up.push([m, c]), mfLoad: () => { B.loads++; return Promise.resolve(); },
    api: () => new Promise((res) => { done = () => res({ ok: true, cmt: { id: 'C9', content: '댓글 글' } }); }) };
  const keys = Object.keys(env);
  new Function('B', ...keys, 'let memos = B.init; B.set = (v) => { memos = v; };' + curLine + ad.slice(a, b))(Object.assign(B, { init: [m0] }), ...keys.map((k) => env[k]));
  h({ target: form, preventDefault() {} });
  if (swap) cur = box1; if (reload) B.set([fresh]);
  done(); await new Promise((r) => setTimeout(r, 20));
  return { B, m0, fresh, box0, box1, btn };
};
(async () => {
  if (!(a > 0 && b > a)) { console.log('FAILED ' + (fails || 1)); process.exit(1); }
  let x = await run(false, false);
  ok(x.box0.mcm.outerHTML === 'CMT:old:C9' && x.m0.cmts.length === 1 && !x.btn.disabled, '칸이 그대로면 예전 그대로 (그 칸에 댓글이 그려짐)');
  x = await run(true, false);
  ok(x.box1.mcm.outerHTML === 'CMT:old:C9', '등록하는 사이 칸이 다시 그려졌으면: 지금 화면의 칸에 댓글이 그려짐');
  x = await run(true, true);
  ok(x.fresh.cmts.length === 1 && x.box1.mcm.outerHTML === 'CMT:fresh:C9', '그 사이 달을 다시 받았으면: 지금 목록의 메모에 댓글이 붙고 그 메모로 그림');
  x = await run(true, false, true);
  ok(x.m0.cmts.length === 1 && x.B.cal === 1 && !x.btn.disabled, '그 사이 메모를 [수정]으로 열었으면(댓글 칸 없음) 오류 없이 넘어감 · 달력 💬 수는 맞음');
  console.log(fails ? 'FAILED ' + fails : 'ts554 ok'); process.exit(fails ? 1 : 0);
})();
