// (S613) 올인원 기사스케줄 「오늘 PDD」 칸(미입차 노선 · 확인 필요 …)의 줄 단추(.tc):
//  띄어쓰기 없이 쉼표로 이어진 노선 묶음(「군포1 200AB,201AB,202AB,203AB」)은 끊을 자리가 없어(word-break: keep-all)
//  노트북(1366 — 칸 너비 170px)에서 단추가 칸 밖으로 나가 옆 칸(중복) 위에 겹쳤음 → 쉼표 뒤에서 줄을 넘기고, 그래도 길면 칸 너비에서 끊음
//  사용: node sbtest/ts613.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const ad = F.read(process.argv[2], 'Admin.html');
const css = ad.slice(0, ad.indexOf('</style>'));
const re = /\n\s*\.schk \.tcard \.tc \{([^}]*)\}/g; let m, rule = ''; while ((m = re.exec(css))) rule += m[1];
ok(/max-width:\s*100%/.test(rule), '1 줄 단추는 칸 너비를 넘지 않음');
ok(/overflow-wrap:\s*anywhere/.test(rule), '2 끊을 자리가 없는 긴 글자는 칸 너비에서 줄을 넘김');
ok(/word-break:\s*keep-all/.test(rule) && /white-space:\s*normal/.test(rule), '3 한글 낱말은 예전처럼 중간에서 안 끊음(옛 규칙 그대로)');
const ln = ad.split('\n').find((l) => /^\s*const tChip = /.test(l)) || '';
ok(!!ln, '4 줄 단추를 만드는 줄이 있음');
let tChip = null; try { tChip = new Function('esc', ln.replace(/^\s*const tChip = /, 'return ')); tChip = tChip((s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')); } catch (e) { tChip = null; }
ok(typeof tChip === 'function', '5 줄 단추 함수를 떼어 돌림');
const h = tChip ? tChip({ t: '군포1 200AB,201AB,202AB,203AB', i: 2 }, '담당 기사 없음') : '';
ok(/200AB,<wbr>201AB,<wbr>202AB,<wbr>203AB/.test(h), '6 쉼표 뒤에 줄 넘길 자리(<wbr>)가 들어감 (' + h.slice(60, 130) + ')');
ok(h.replace(/<wbr>/g, '').includes('>군포1 200AB,201AB,202AB,203AB <small>담당 기사 없음</small></button>'), '7 보이는 글자는 그대로');
const h2 = tChip ? tChip({ t: '기사1 · 빈 칸 <b>', row: 'D1', done: true }, '') : '';
ok(/class="tc dn"/.test(h2) && h2.includes('기사1 · 빈 칸 &lt;b&gt;</button>') && !/<wbr>/.test(h2), '8 쉼표 없는 줄 · 특수 글자는 예전 그대로');
ok.end();
