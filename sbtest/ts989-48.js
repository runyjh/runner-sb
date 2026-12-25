// (S989-48) 저장 답을 기다리는 사이 다른 사람이 로그인해 끊긴 저장 목록이 새로 비워져도: 저장된 것이 실패로 보이지 않고 · 끊긴 번호가 뒷사람에게 넘어가지 않음
//  사용: node sbtest/ts989-48.js [원본 폴더]
const fs = require('fs'), S = process.argv[2] || require('path').join(__dirname, '../runyjh/runner-allinone'); let bad = 0;
const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
(async () => {
  for (const [f, fn] of [['Admin.html', 'adm_memoSave'], ['Index.html', 'api_memoSave']]) {
    const h = fs.readFileSync(S + '/src/' + f, 'utf8'), a = h.indexOf('  const RID = {'), z = h.indexOf('\n  }\n', a) + 4, M = new Function(h.slice(a, z) + '; return { RID, ridCall };')();
    const wait = () => { let y, n; const p = new Promise((a, b) => { y = a; n = b; }); return { p, y, n }; };
    let w = wait(), seen = []; const go = (x) => { seen.push(x[1].rid); return w.p; };
    let r = M.ridCall(fn, ['t', { t: 'ㄱ' }], go).then((x) => x, (e) => ({ err: String(e) })); M.RID.lost = {}; w.y({ ok: true }); r = await r; ok(f + ' 저장된 답은 그대로', r.ok === true, r);
    w = wait(); r = M.ridCall(fn, ['t', { t: 'ㄴ' }], go).then((x) => x, (e) => ({ err: String(e.message || e) })); M.RID.lost = {}; w.n(new Error('끊김')); r = await r; ok(f + ' 끊긴 까닭도 그대로', r.err === '끊김', r);
    w = wait(); r = M.ridCall(fn, ['t2', { t: 'ㄴ' }], go); w.y({ ok: true }); await r; ok(f + ' 뒷사람이 같은 글을 써도 새 번호', seen[1] !== seen[2], seen);
    w = wait(); r = M.ridCall(fn, ['t', { t: 'ㄷ' }], go).catch(() => 0); w.n(new Error('끊김')); await r; w = wait(); r = M.ridCall(fn, ['t', { t: 'ㄷ' }], go); w.y({ ok: true }); await r; ok(f + ' 같은 사람이 다시 보내면 같은 번호', seen[3] === seen[4], seen);
  }
  console.log(bad ? '■ 실패 ' + bad : '■ 모두 통과'); process.exit(bad ? 1 : 0);
})();
