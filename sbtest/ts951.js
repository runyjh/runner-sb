// (S951) 서버가 546(계산 한도) · 502~504 로 답하면 읽기만 한 번 더 · 저장은 그대로 (app.js · boot.js)
const fs = require('fs'), path = require('path'); let bad = 0; const ok = (c, m) => { console.log((c ? '통과 ' : '문제 ') + m); if (!c) bad++; };
(async () => {
  for (const f of ['app.js', 'boot.js']) {
    const s = fs.readFileSync(path.join(__dirname, f), 'utf8'), a = s.indexOf('  function canRetry('), e = s.indexOf('  // (S951)'), z = s.indexOf('\n  }\n', e) + 5;
    let seq = [], n = 0; const realFetch = () => { n++; return Promise.resolve({ status: seq.length > 1 ? seq.shift() : seq[0] }); };
    const go = new Function('realFetch', 'FNR', 'FN', s.slice(a, z) + '\nreturn fnFetch;')(realFetch, 'a', 'b'), call = async (fn, st) => { seq = st; n = 0; return (await go({ body: JSON.stringify({ fn, args: [] }) })).status + '/' + n; };
    ok(await call('adm_batch', [546, 200]) === '200/2', f + ' 1 읽기 546 → 한 번 더'); ok(await call('adm_teamsReport', [503, 200]) === '200/2', f + ' 2 리포트 503 → 한 번 더');
    ok(await call('adm_memoSave', [546, 200]) === '546/1', f + ' 3 저장은 다시 안 보냄'); ok(await call('adm_pmList', [546]) === '546/2', f + ' 4 계속 멈추면 두 번까지만');
    ok(await call('adm_pmList', [200]) === '200/1', f + ' 5 정상은 한 번'); ok(await call('adm_pmList', [401, 200]) === '401/1', f + ' 6 로그인 만료는 그대로');
  }
  console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
