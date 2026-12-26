// (S1007) 기사앱 업무스케줄(직함자): 📌 항상 보기 메모를 고치면 그날 목록만 바뀌고 맨 위 📌 상자는 옛 글 그대로이던 것 (완료 · 삭제는 📌 를 새로 받음)
// (S1008) 고치던 반복 · 📌 메모를 [삭제]해도 「고치는 중」 · [저장]이 남아, 누르면 「메모를 찾을 수 없습니다」가 뜨던 것 (보통 메모는 고치기를 끝냄)
//  사용: node sbtest/ts1007.js <runner-allinone 폴더>   (ts1008 이 이 파일을 그대로 부름)
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src', 'Index.html'), 'utf8');
const ONLY = process.env.TS_ONLY || '1007';
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const cut = (sig) => { const a = ix.indexOf(sig); if (a < 0) return ''; let d = 0, b = ix.indexOf('{', a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === '{') d++; else if (ix[b] === '}') { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const goSrc0 = cut("$('#mmGo').addEventListener('click', () => {"), goSrc = goSrc0 ? goSrc0 + ');' : '';
const delSrc = (/return api\('api_memoDelete', store\.get\(TOKEN\), x\.id\)\.then\(\(r\) => \{[^\n]*?toast\('지웠습니다\.'\); \}\);/.exec(ix) || [''])[0];
ok(!!goSrc && !!delSrc, '1 저장 · 삭제 코드를 찾음');
function world(memos) {
  const W = { loads: 0, puts: 0, paints: 0, resets: 0, toasts: [] };
  const MM = { edit: '', day: '2026-12-01', months: { '2026-12': { memos: memos.slice() } }, pinned: [] };
  const els = {}; const $ = (q) => els[q] || (els[q] = { value: '', dataset: {}, disabled: false, focus() {}, addEventListener(ev, f) { this['on' + ev] = f; } });
  const base = { MM, $, toast: (t) => W.toasts.push(t), pmOk: (r) => !!(r && r.ok), netErr() {}, store: { get: () => 'T' }, TOKEN: 'k',
    mmFind: (id) => MM.months['2026-12'].memos.find((x) => x.id === id) || null, mmReset: () => { W.resets++; MM.edit = ''; }, mmLoad: () => { W.loads++; }, mmPut: () => { W.puts++; }, mmPaint: () => { W.paints++; } };
  return Object.assign(W, { MM, $, base });
}
const run = (src, base, extra) => { const o = Object.assign({}, base, extra || {}); return new Function(...Object.keys(o), src)(...Object.values(o)); };
const tick = () => new Promise((r) => setTimeout(r, 20));
(async () => {
  if (goSrc && ONLY === '1007') {
    const save = async (memo, id) => { const w = world([memo]); w.MM.edit = id; run(goSrc, w.base, { api: () => Promise.resolve({ ok: true, memo: Object.assign({}, memo, { content: '고친 글' }) }) }); w.$('#mmTx').value = '고친 글'; w.$('#mmGo').onclick(); await tick(); return w; };
    let w = await save({ id: 'M1', date: '2026-12-01', content: '옛 글', pin: true }, 'M1');
    ok(w.loads === 1, '2 📌 메모를 고치면 📌 상자까지 새로 받음 (받은 횟수 ' + w.loads + ')');
    ok(w.toasts[0] === '고쳤습니다.' && w.resets === 1, '3 안내 · 고치기 끝냄은 그대로');
    w = await save({ id: 'M2', date: '2026-12-01', content: '옛 글' }, 'M2');
    ok(w.loads === 0 && w.puts === 1 && w.paints === 1, '4 보통 메모는 예전처럼 그 자리만 바꿈');
    w = await save({ id: 'M3@2026-12-01', base: 'M3', date: '2026-12-01', content: '옛 글' }, 'M3@2026-12-01');
    ok(w.loads === 1 && w.puts === 0, '5 반복 메모는 예전처럼 새로 받음');
    w = world([]); run(goSrc, w.base, { api: () => Promise.resolve({ ok: true, memo: { id: 'N', date: '2026-12-01', content: '새 글' } }) }); w.$('#mmTx').value = '새 글'; w.$('#mmGo').onclick(); await tick();
    ok(w.loads === 0 && w.puts === 1 && w.toasts[0] === '추가했습니다.', '6 새 메모 추가는 그대로');
  }
  if (delSrc && ONLY === '1008') {
    const del = async (x, edit) => { const w = world([x]); w.MM.edit = edit; await run('return (function () { ' + delSrc + ' })();', w.base, { x, api: () => Promise.resolve({ ok: true }) }); await tick(); return w; };
    let w = await del({ id: 'M1', date: '2026-12-01', content: 'a', pin: true }, 'M1');
    ok(w.resets === 1 && w.MM.edit === '', '2 고치던 📌 메모를 지우면 「고치는 중」도 끝남');
    ok(w.loads === 1 && w.toasts[0] === '지웠습니다.', '3 안내 · 새로 받기는 그대로');
    w = await del({ id: 'M3@2026-12-01', base: 'M3', date: '2026-12-01', content: 'a' }, 'M3@2026-12-01');
    ok(w.resets === 1 && w.loads === 1, '4 고치던 반복 메모를 지워도 끝남');
    w = await del({ id: 'M3@2026-12-02', base: 'M3', date: '2026-12-02', content: 'a' }, 'M3@2026-12-01');
    ok(w.resets === 1, '5 다른 날 칸에서 같은 반복 메모를 지워도 끝남');
    w = await del({ id: 'M1', date: '2026-12-01', content: 'a', pin: true }, 'M9');
    ok(w.resets === 0 && w.MM.edit === 'M9', '6 다른 메모를 고치는 중이면 건드리지 않음');
    w = await del({ id: 'M1', date: '2026-12-01', content: 'a', pin: true }, '');
    ok(w.resets === 0 && w.loads === 1, '7 고치는 중이 아니면 예전 그대로');
    w = await del({ id: 'M5', date: '2026-12-01', content: 'a' }, 'M5');
    ok(w.resets === 1 && w.loads === 0 && w.paints === 1, '8 보통 메모는 예전 그대로');
  }
  console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
})();
