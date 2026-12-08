// (S638) 기사앱 「스케줄이 바뀌었습니다 / 품앗이가 바뀌었습니다 [새로 보기]」 안내(.rf-note)가 아래 탭(S634) 위에 겹쳐
//  탭 가운데 세 단추(스케줄 · 품앗이 · 정산)를 가리던 것 → 알림 글(.toast)과 같은 규칙으로, 탭이 있을 때는 탭 위로 올림.
//  사용: node sbtest/ts638.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const H = D.read(process.argv[2], 'Index.html');
const css = (H.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = []; css.replace(/([^{}]+)\{([^{}]*)\}/g, (m0, sel, body) => { rules.push({ sel: sel.trim(), body }); return m0; });
const bot = (s) => { let v = ''; rules.forEach((r) => { if (r.sel.split(',').some((x) => x.trim() === s)) { const m = /(?:^|;)\s*bottom:\s*([^;]+)/.exec(r.body); if (m) v = m[1].replace(/!important/, '').trim(); } }); return v; };
const px = (v) => { const m = /(\d+(?:\.\d+)?)px/.exec(v || ''); return m ? +m[1] : 0; };
const toast = bot('body.has-htab .toast'), rf = bot('body.has-htab .rf-note');
ok(px(toast) >= 70, '1 탭이 있으면 알림 글은 탭 위로 (' + toast + ')');
ok(/RF_SCH = \['sched'\], RF_PM = \['pumasi'/.test(H) && /sched: 'sched', pumasi: 'pumasi'/.test(H), '2 「바뀌었습니다」 안내가 뜨는 화면(스케줄 · 품앗이)에 아래 탭이 보임');
ok(px(rf) >= 70, '3 탭이 있으면 「바뀌었습니다 [새로 보기]」도 탭 위로 — bottom: ' + (rf || '(18px — 탭에 겹침)'));
ok(px(rf) === px(toast), '4 알림 글과 같은 높이');
ok.end();
