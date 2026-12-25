// (S490) 올인원 이슈 관리 › 기사별 요약 표(위험 점수)를 휴대폰 너비(760px 아래)로 볼 때:
//  내용 줄은 「캠프」 · 「미입차」 · 「결과·사유」 칸을 숨겨 네 칸(# · 기사 · 건수 · 위험 점수)인데, 제목 줄은 「미입차」만 숨겨 여섯 칸이 네 칸짜리 줄에 들어감
//  → 제목 줄이 두 줄로 밀리고 「캠프」가 건수 위에 · 「건수」가 점수 위에 놓여 칸이 어긋남 → 제목 줄의 「캠프」 · 「결과·사유」도 함께 숨김 (PC 는 그대로)
//  사용: node sbtest/ts490.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const media = (/@media \(max-width: 760px\) \{ \.is-sum\.list \.isr \{ grid-template-columns: ([^;]+);[^\n]*/.exec(A) || []);
ok(!!media[0], '0 휴대폰 너비 규칙을 찾음');
const cols = String(media[1] || '').replace(/,\s+/g, ',').trim().split(/\s+/).length;
const hide = {};
String(media[0] || '').replace(/([^{}]+)\{([^{}]*)\}/g, (m0, sel, body) => { if (/display:\s*none/.test(body)) sel.replace(/\.is-sum\.list \.isr \.([\w-]+)/g, (m1, c) => { hide[c] = 1; }); return m0; });
const hd = (/'<div class="isr hd">([^\n]*?)<\/div>'/.exec(A) || [])[1] || '';
const hdCells = []; hd.replace(/<span(?: class="([^"]*)")?[^>]*>([^<]*)<\/span>/g, (m0, c, t) => { hdCells.push({ c: (c || '').split(/\s+/).filter(Boolean), t: t }); return m0; });
ok(hdCells.length === 7, '0-1 제목 줄 일곱 칸 — ' + hdCells.map((x) => x.t).join(' | '));
const i0 = A.indexOf("sums.map((g, i) => '<button type=\"button\" class=\"isr'"), i1 = A.indexOf("</span></button>').join('')", i0);
const row = i0 > 0 && i1 > i0 ? A.slice(i0, i1) : '';
const rowCells = []; row.replace(/<span class="([\w-]+)/g, (m0, c) => { if (c !== 'ikc') rowCells.push(c); return m0; });
ok(rowCells.join(',') === 'rk,nm,cp,n,mi,k,sc', '0-2 내용 줄 일곱 칸 — ' + rowCells.join(','));
const hdVis = hdCells.filter((x) => !x.c.some((c) => hide[c])), rowVis = rowCells.filter((c) => !hide[c]);
ok(cols === 4 && rowVis.join(',') === 'rk,nm,n,sc', '1 휴대폰: 내용 줄은 네 칸(# · 기사 · 건수 · 점수) — ' + rowVis.join(','));
ok(hdVis.length === rowVis.length, '2 휴대폰: 제목 줄도 같은 칸 수 — 제목 ' + hdVis.length + '칸(' + hdVis.map((x) => x.t).join(' | ') + ') · 내용 ' + rowVis.length + '칸');
ok(hdVis.map((x) => x.t.replace(/\s*ⓘ/, '')).join('|') === '#|기사|건수|위험 점수', '3 휴대폰: 제목 줄은 # · 기사 · 건수 · 위험 점수');
// PC: 숨기는 규칙은 휴대폰 너비 규칙 안에만 있어야 함
const outside = A.replace(media[0] || '', '');
ok(!/\.isr \.hcp|\.isr \.hk/.test(outside), '4 PC: 제목 줄 칸을 숨기는 규칙이 휴대폰 너비 규칙 밖에는 없음');
ok.end();
