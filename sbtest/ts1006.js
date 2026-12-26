// (S1006) 기사앱 프레시백 소명: 서버가 거절해도(다른 기사가 이미 소명 · 그날 탄 기사만 등 — { ok: false, msg }) 「사무실에 소명을 보냈어요」가 뜨고 적은 글이 사라지던 것
//  사용: node sbtest/ts1006.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const a = ix.indexOf('  function fbpSend() {'); let d = 0, b = ix.indexOf('{', a);
for (; b < ix.length; b++) { if (ix[b] === '{') d++; else if (ix[b] === '}') { d--; if (!d) break; } }
const src = a < 0 ? '' : ix.slice(a, b + 1);
ok(!!src, '1 소명 보내기 함수가 있음');
async function world(answer) {
  const W = { toasts: [], paints: 0 };
  const btn = { disabled: false, textContent: '소명 보내기', isConnected: true }, note = { value: '사진과 다르게 회수했습니다' };
  const FBP = { ck: 'K1', fbusy: 0, busy: 0, tok: 7, fseq: 1, files: [{ data: 'AA', mime: 'image/jpeg' }], list: { rows: [{ key: 'K1' }] } };
  const $ = (q) => (q === '#fbpNote' ? note : q === '#fbpSend' ? btn : null);
  const api = () => (answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer));
  const fn = new Function('FBP', '$', 'toast', 'api', 'fbpRoutePaint', src + '; return fbpSend;')(FBP, $, (t) => W.toasts.push(t), api, () => { W.paints++; });
  fn(); await new Promise((r) => setTimeout(r, 20));
  return Object.assign(W, { btn, FBP });
}
(async () => {
  if (src) {
    let w = await world({ ok: false, msg: '이 건은 다른 기사가 이미 소명했습니다. 사무실 확인을 기다려 주세요.' });
    ok(w.toasts.length === 1 && /다른 기사가 이미 소명/.test(w.toasts[0]), '2 거절되면 서버가 준 안내가 뜸 (' + w.toasts.join(' / ') + ')');
    ok(!w.toasts.some((t) => /보냈어요/.test(t)), '3 거절됐는데 「보냈어요」라고 하지 않음');
    ok(w.FBP.files.length === 1 && w.paints === 0 && !w.FBP.list.rows[0].claim, '4 적던 글 · 사진은 그대로 (화면을 다시 그리지 않음 · 「확인 중」 표시 없음)');
    ok(w.btn.disabled === false && w.btn.textContent === '소명 보내기' && w.FBP.busy === 0, '5 단추가 다시 눌림');
    w = await world(null);
    ok(w.toasts.length === 1 && /보내지 못했어요/.test(w.toasts[0]) && w.paints === 0, '6 답이 비어도 실패 안내');
    w = await world({ ok: true, claim: { status: '확인 중', reMsg: '', at: 't' } });
    ok(w.toasts.length === 1 && /사무실에 소명을 보냈어요/.test(w.toasts[0]), '7 접수되면 예전처럼 「보냈어요」');
    ok(w.FBP.list.rows[0].claim && w.FBP.list.rows[0].claim.status === '확인 중' && w.paints === 1 && w.FBP.files.length === 0, '8 접수되면 「확인 중」 표시 · 화면 다시 그림(그대로)');
    w = await world(new Error('연결이 끊겼습니다'));
    ok(w.toasts[0] === '연결이 끊겼습니다' && w.btn.disabled === false, '9 끊겼을 때는 예전 그대로');
  }
  console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
})();
