// S653 서버 함수를 서울(ap-northeast-2)에서 돌게 고정 + 서울 쪽이 안 닿으면 한 번은 고정 없이 다시 (기사앱 app.js · 관리자 boot.js)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'), boot = fs.readFileSync(path.join(__dirname, 'boot.js'), 'utf8');
for (const [n, s] of [['기사앱', app], ['관리자', boot]]) {
  ok(/forceFunctionRegion=ap-northeast-2/.test(s), n + ' 서울 고정 주소');
  ok(!/realFetch\(FN, \{ method: 'POST'/.test(s) && /return fnFetch\(\{ method: 'POST'/.test(s), n + ' 서버 호출은 모두 fnFetch 로');
}
// 동작: 주소 고르기 · 망 오류면 고정 없이 한 번 더 · 끊은(abort) 요청은 다시 안 함
const grab = (s) => s.match(/var FNR = [^\n]+\n[^\n]*fnFetch[^\n]+/)[0];
async function run(url, fail, aborted) {
  const calls = [];
  const ctx = { CFG: { url }, FN: url + '/functions/v1/api', realFetch: (u, o) => { calls.push(u); return calls.length === 1 && fail ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve('ok'); } };
  vm.runInNewContext(grab(app).replace(/^var /, 'var ') + '; this.fnFetch = fnFetch;', ctx);
  let r; try { r = await ctx.fnFetch({ signal: aborted ? { aborted: true } : undefined }); } catch (e) { r = 'ERR'; }
  return { calls, r };
}
(async () => {
  let a = await run('https://nlczahktyiwdbuakfncb.supabase.co');
  ok(a.calls.length === 1 && /\?forceFunctionRegion=ap-northeast-2$/.test(a.calls[0]), '1 수파베이스 주소면 서울 고정으로 부름');
  a = await run('https://nlczahktyiwdbuakfncb.supabase.co', true);
  ok(a.calls.length === 2 && !/force/.test(a.calls[1]) && a.r === 'ok', '2 서울 쪽 망 오류면 고정 없이 한 번 더');
  a = await run('https://nlczahktyiwdbuakfncb.supabase.co', true, true);
  ok(a.calls.length === 1 && a.r === 'ERR', '3 끊은 요청은 다시 안 함');
  a = await run('http://127.0.0.1:8765/sbfake');
  ok(a.calls.length === 1 && !/force/.test(a.calls[0]), '4 로컬 시험 서버는 그대로');
})();
