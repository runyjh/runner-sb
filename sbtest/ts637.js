// (S637) 기사앱 아래 탭(S634 · .htab)이 창보다 위에 그려지던 것:
//  .htab 의 z-index 가 50 이라 같은 50 인 창(.ihelp — 화면 앞쪽에 있는 「홈 화면에 추가하기」 · 사진 크게 보기 · 설치 안내)과
//  48 인 품앗이 「일감 정보」 창(#pmSheet) 위에 탭이 덮여, 아래에서 올라오는 창의 맨 아래 단추([확인] · [지원] · [맡기기])를 누를 수 없었음.
//  → 아래 탭은 모든 창 · 「불러오는 중」 가림(.loading 40)보다 아래에 그림.
//  사용: node sbtest/ts637.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const H = D.read(process.argv[2], 'Index.html');
const css = (H.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = []; css.replace(/([^{}]+)\{([^{}]*)\}/g, (m0, sel, body) => { rules.push({ sel: sel.trim(), body }); return m0; });
const z = (s) => { let v = null; rules.forEach((r) => { if (r.sel.split(',').some((x) => x.trim() === s)) { const m = /z-index:\s*(\d+)/.exec(r.body); if (m) v = +m[1]; } }); return v; };
const tab = z('.htab');
ok(tab != null, '1 아래 탭 .htab 에 z-index 가 있음 (' + tab + ')');
[['.ihelp', '창 (홈 화면에 추가하기 · 사진 · 공지 · 지시사항 …)'], ['#pmSheet', '품앗이 일감 정보 창'], ['.loading', '불러오는 중 가림'], ['.busy', '처리 중 가림'], ['.layer', '주소 검색 창']].forEach(([s, nm], i) => {
  const v = z(s); ok(v != null && tab < v, (i + 2) + ' 아래 탭(' + tab + ')이 ' + nm + '(' + s + ' ' + v + ')보다 아래');
});
ok(/<nav class="htab hidden" id="hTab"/.test(H) && H.indexOf('id="instHelp"') < H.indexOf('id="hTab"'), '7 「홈 화면에 추가하기」 창이 화면 코드에서 탭보다 앞에 있음 (z-index 가 같으면 탭이 위 — 이 수정이 필요한 까닭)');
ok.end();
