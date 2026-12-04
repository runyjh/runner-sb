// S553: 올인원 업무스케줄 첨부 — 올리는 사이 달을 다시 받으면(달 넘기기 · 새로고침 · 항상 보기 완료) 메모 목록이 새것으로 바뀌는데,
//   다 올린 첨부를 옛 메모에 붙여서 「📎 올렸습니다」가 뜨고도 달력 📎 수 · 그날 목록에 첨부가 안 보이던 것 → 지금 목록의 그 메모에 붙임
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const F = require('./_spinlib.js');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const up = F.fnSrc(ad, 'async function mfUpload(m, cmtId, files) {');
const curLine = (/\n\s*const mfCur = [^\n]+\n/.exec(ad) || [''])[0];
ok(!!up, '올리기 함수(mfUpload)를 찾음');
const run = async (reload, already) => {
  const m0 = { id: 'M1', content: '옛', files: [] }, fresh = { id: 'M1', content: '새', files: already ? [{ id: 'N1', name: 'a.pdf' }] : [] }, B = { painted: [], cal: 0, toasts: [] };
  const env = { MFUP: {}, MF_MAX: { '사진': 1e9 }, mfKind: () => '파일', mfShrink: () => Promise.resolve(null), DSB: {}, toast: (t) => B.toasts.push(t), renderCal: () => { B.cal++; }, mfLoad: () => Promise.resolve(), $: () => null,
    mfPaint: (m) => B.painted.push(m),
    api: (fn) => Promise.resolve(fn === 'adm_memoFileStart' ? { ok: true, items: [{ id: 'N1', up: 'U' }] } : { ok: true, files: [{ id: 'N1', name: 'a.pdf', kind: '파일' }] }),
    mfPut: () => { if (reload) B.set([fresh]); return Promise.resolve(); } };
  const keys = Object.keys(env);
  const fn = new Function('B', ...keys, 'let memos = B.init; B.set = (v) => { memos = v; }; B.get = () => memos;' + curLine + up + '\n return mfUpload;');
  B.init = [m0];
  await fn(B, ...keys.map((k) => env[k]))(m0, '', [{ name: 'a.pdf', type: 'application/pdf', size: 10 }]);
  return { B, m0, fresh, now: B.get()[0] };
};
(async () => {
  if (!up) { console.log('FAILED ' + (fails || 1)); process.exit(1); }
  let x = await run(false);
  ok(x.m0.files.length === 1 && x.B.painted[x.B.painted.length - 1] === x.m0 && x.B.toasts.some((t) => /1개 올렸습니다/.test(t)), '달을 다시 안 받았으면 예전 그대로 (그 메모에 붙고 그 메모를 다시 그림)');
  x = await run(true);
  ok(x.now === x.fresh && x.fresh.files.length === 1 && x.fresh.files[0].id === 'N1', '올리는 사이 달을 다시 받았으면: 다 올린 첨부가 지금 목록의 메모에 붙음 (달력 📎 수 · 그날 목록에 보임)');
  ok(x.B.painted[x.B.painted.length - 1] === x.fresh, '끝나고 다시 그릴 때도 지금 목록의 메모로 (옛 내용으로 되돌려 그리지 않음)');
  x = await run(true, true);
  ok(x.fresh.files.length === 1, '다시 받은 달에 그 첨부가 이미 들어 있으면 두 번 붙이지 않음');
  console.log(fails ? 'FAILED ' + fails : 'ts553 ok'); process.exit(fails ? 1 : 0);
})();
