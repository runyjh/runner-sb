// (S947) 똑같은 저장이 1초 안에 두 번 오면 서버에는 한 번만 (app.js · boot.js) · 읽기 · 다른 내용 · 1초 뒤는 그대로 보냄
const fs = require('fs'), path = require('path'); let bad = 0; const ok = (c, m) => { console.log((c ? '통과 ' : '문제 ') + m); if (!c) bad++; };
(async () => {
  for (const f of ['app.js', 'boot.js']) {
    const s = fs.readFileSync(path.join(__dirname, f), 'utf8'), a = s.indexOf('  function canRetry('), b = s.indexOf(f === 'app.js' ? '  var fnFetch1 = ' : '  function fnFetch1(', a), once = new Function(s.slice(a, b) + '\nreturn once;')();
    let n = 0; const send = (fn, args, ms, err) => once(JSON.stringify({ fn, args }), () => { n++; const k = n; return new Promise((y, x) => setTimeout(() => (err ? x(new Error('끊김')) : y(k)), ms || 30)); });
    let r = await Promise.all([send('adm_lineageSave', ['t', 1]), send('adm_lineageSave', ['t', 1])]); ok(n === 1 && r[0] === r[1], f + ' 1 같은 저장 두 번 = 한 번');
    n = 0; await Promise.all([send('adm_lineageSave', ['t', 1]), send('adm_lineageSave', ['t', 2])]); ok(n === 2, f + ' 2 내용이 다르면 둘 다');
    n = 0; await Promise.all([send('adm_pmList', ['t']), send('adm_pmList', ['t'])]); ok(n === 2, f + ' 3 읽기는 그대로');
    n = 0; await send('adm_memoSave', ['t']); await send('adm_memoSave', ['t']); ok(n === 2, f + ' 4 답을 받은 뒤 다시 누르면 보냄');
    n = 0; const p = send('adm_memoSave', ['t'], 1300); await new Promise((y) => setTimeout(y, 1050)); await send('adm_memoSave', ['t']); await p; ok(n === 2, f + ' 5 1초 넘게 지나면 보냄');
    n = 0; r = await Promise.allSettled([send('adm_memoSave', ['u'], 30, 1), send('adm_memoSave', ['u'], 30, 1)]); ok(n === 1 && r.every((x) => x.status === 'rejected'), f + ' 6 끊기면 둘 다 실패로 앎'); await send('adm_memoSave', ['u']); ok(n === 2, f + ' 7 실패 뒤 다시 보냄');
    n = 0; await Promise.all([send('adm_wkDone', ['t', 1]), send('adm_wkDone', ['t', 0]), send('adm_wkDone', ['t', 1])]); ok(n === 3, f + ' 8 켬 → 끔 → 켬은 셋 다 보냄');
  }
  console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
