// (S633) 기사앱 품앗이 「일감 상세」 아래 상태 칸 · 단추(.pmacts .btn):
//  .btn 은 높이가 52px 로 고정이라, 큰 글씨 폰(130% · 150%)에서 「지원함 · 맡긴 기사님이 고르면 알림이 옵니다」가 세 줄이 되면
//  글자가 칸 위아래로 넘쳐 바로 위 「기본 정보」 카드 테두리 위에 겹침 → .pmacts 안에서는 높이를 글에 맞추고 최소 52px 은 지킴 (보통 글씨는 그대로)
//  사용: node sbtest/ts633.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const H = D.read(process.argv[2], 'Index.html');
const css = (H.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).join('\n');
const rules = []; css.replace(/([^{}]+)\{([^{}]*)\}/g, (m0, sel, body) => { rules.push({ sel: sel.replace(/\/\*[\s\S]*?\*\//g, '').trim(), body }); return m0; });
const pm = rules.filter((r) => r.sel.split(',').some((x) => x.trim() === '.pmacts .btn'));
const last = (prop) => { let v = ''; pm.forEach((r) => { const m = new RegExp('(?:^|;)\\s*' + prop + '\\s*:\\s*([^;]+)').exec(r.body); if (m) v = m[1].trim(); }); return v; };
const base = rules.filter((r) => r.sel === '.btn').map((r) => r.body).join(';');
ok(/height:\s*52px/.test(base), '0 .btn 은 높이 52px 로 고정 (이 수정이 필요한 까닭)');
ok(pm.length >= 1, '1 .pmacts .btn 규칙이 있음');
ok(last('height') === 'auto', '2 .pmacts 안 단추는 글 길이에 맞춰 높이가 늘어남 — height: ' + (last('height') || '(52px 고정)'));
ok(last('min-height') === '52px', '3 보통 글씨에서는 그대로 52px — min-height: ' + last('min-height'));
const pt = parseFloat(last('padding-top') || '0'), pb = parseFloat(last('padding-bottom') || '0');
ok(pt > 0 && pb > 0 && pt + pb <= 4, '4 위아래 여백이 조금 있어 글자가 칸 가장자리에 붙지 않음 (보통 글씨 두 줄은 52px 안) — ' + pt + ' / ' + pb);
ok(/<div class="pmacts"><div class="btn gray"[^>]*>' \+ \(j\.myApp === '지원'/.test(H), '5 상태 칸(「지원함 · …」)이 .pmacts 안의 .btn 임');
ok.end();
