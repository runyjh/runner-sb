// S630 기사앱 마이페이지: 배번호 진행현황을 마이페이지를 열 때마다 새로 받아 그림 (홈에서 한 번 받은 것에만 기대지 않음)
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src', 'Index.html'), 'utf8');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const a = ix.indexOf('function openMyPage() {'), b = ix.indexOf("api('api_myInfo', token)", a);
const head = a >= 0 && b > a ? ix.slice(a, b) : '';
ok(/bibProgPaint\(\);\s*api\('api_bibMine', token\)\.then\(\(q\) => \{ if \(q && q\.ok && store\.get\(TOKEN\) === token\) \{ (BIBA\.items = q\.items \|\| \[\]; BIBA\.labels = q\.labels \|\| BIBA\.labels \|\| \[\]; )?BIBA\.prog = q\.prog \|\| \[\]; bibProgPaint\(\); \} \}\)/  /* (S642) items · labels 도 같이 */.test(head), '1 마이페이지를 열면 진행현황을 새로 받아 그림');
// 실제로 돌려 봄: 홈에서 받은 적이 없어도 마이페이지를 열면 카드가 그려짐
const fnSrc = (sig) => { const s = ix.indexOf(sig); let d = 0, e = ix.indexOf('{', s + sig.length - 1); for (; e < ix.length; e++) { if (ix[e] === '{') d++; else if (ix[e] === '}') { d--; if (!d) break; } } return ix.slice(s, e + 1); };
const box = { innerHTML: '' }, BIBA = { items: [], prog: undefined };
const paint = new Function('$', 'store', 'TOKEN', 'BIBA', 'escH', fnSrc('function bibProgPaint() {') + '; return bibProgPaint;')((q) => (q === '#myBib' ? box : null), { get: () => 'T' }, 'T', BIBA, (t) => String(t == null ? '' : t));
let done; const wait = new Promise((r) => { done = r; });
const open = new Function('menuBlocked', 'show', 'paintAlertBadges', 'pmTok', 'api', 'store', 'TOKEN', 'BIBA', 'bibProgPaint', 'pmOk', 'myCardFail',
  fnSrc('function openMyPage() {') + '; return openMyPage;')(() => false, () => {}, () => {}, () => 'T',
  (fn) => (fn === 'api_bibMine' ? Promise.resolve({ ok: true, prog: [{ id: 'B1', kind: '신규', stage: '허가 대기', steps: [{ t: '신청서 작성', d: '11/22', s: 'done' }], todo: '허가를 기다리는 중입니다.' }] }).then((r) => { setTimeout(done, 0); return r; }) : new Promise(() => {})),
  { get: () => 'T' }, 'T', BIBA, paint, () => false, () => {});
try { open(); } catch (e) { /* 뒤쪽(수행률 등)은 이 시험과 무관 */ }
wait.then(() => { ok(/배번호 진행현황/.test(box.innerHTML) && /허가 대기/.test(box.innerHTML), '2 홈에서 받은 적이 없어도 마이페이지에 카드가 보임'); });
