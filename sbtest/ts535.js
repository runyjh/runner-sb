// S535: 두 앱의 「(토) 파랑 · (일) 빨강」 색칠 — 가로로 늘어놓는 상자(display: flex · grid) 바로 안의 글을 「앞 글 · (토) · 뒤 글」 세 토막으로 쪼개 넣으면
// 토막마다 따로 놓여, 기사앱 내 스케줄 › 내 캠프의 그날 제목(.wk h3 { display: flex; justify-content: space-between })이 토 · 일요일에만 「군포1 · 12/5      (토)      PDD」처럼 벌어지고
// 알림 목록 제목(.pmal b { display: flex; gap: 8px })도 벌어져 보이던 것 → 그런 상자에서는 한 덩어리(span.wkc-w)로 싸서 예전 자리 그대로 · 색만.
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ok = F.report();
// 아주 작은 가짜 화면(글 조각 · 요소 · 바꿔 끼우기만)
function mk() {
  const T = (v) => ({ nodeType: 3, nodeValue: v, parentNode: null, get isConnected() { return true; }, get textContent() { return this.nodeValue; } });
  const E = (tag, disp, bg, kids) => {
    const cls = [];
    const e = { nodeType: 1, tagName: tag.toUpperCase(), _disp: disp || 'block', _bg: bg || 'rgba(0, 0, 0, 0)', childNodes: [], parentNode: null, isContentEditable: false, isConnected: true,
      classList: { contains: (c) => cls.includes(c), add: (c) => { if (!cls.includes(c)) cls.push(c); } },
      get className() { return cls.join(' '); }, set className(v) { cls.length = 0; String(v).split(/\s+/).filter(Boolean).forEach((c) => cls.push(c)); },
      get parentElement() { return this.parentNode; },
      appendChild(n) { if (n.nodeType === 11) { n.childNodes.splice(0).forEach((c) => this.appendChild(c)); return n; } n.parentNode = this; this.childNodes.push(n); return n; },
      replaceChild(n, o) { const i = this.childNodes.indexOf(o); if (i < 0) throw new Error('not a child'); const add = n.nodeType === 11 ? n.childNodes.splice(0) : [n]; add.forEach((c) => { c.parentNode = this; }); this.childNodes.splice(i, 1, ...add); o.parentNode = null; return o; },
      get textContent() { return this.childNodes.map((c) => c.textContent).join(''); }, set textContent(v) { this.childNodes = []; this.appendChild(T(String(v))); } };
    (kids || []).forEach((k) => e.appendChild(typeof k === 'string' ? T(k) : k));
    return e;
  };
  const texts = (n, a) => { n.childNodes.forEach((c) => { if (c.nodeType === 3) a.push(c); else texts(c, a); }); return a; };
  const body = E('body', 'block', 'rgb(255, 255, 255)');
  const document = { head: E('head'), body, createElement: (t) => E(t, 'inline'), createTextNode: T,
    createDocumentFragment: () => ({ nodeType: 11, childNodes: [], appendChild(n) { this.childNodes.push(n); return n; } }),
    createTreeWalker: (r) => { const a = texts(r, []); let i = -1; return { currentNode: null, nextNode() { i++; this.currentNode = a[i] || null; return !!a[i]; } }; } };
  return { E, T, body, document };
}
['Index.html', 'Admin.html'].forEach((f) => {
  const s = fs.readFileSync(path.join(root, 'src', f), 'utf8'), who = f === 'Index.html' ? '기사앱' : '올인원';
  const a = s.indexOf('// ── 요일 색: 화면 어디서든'), b = s.indexOf('</script>', a);
  ok(a > 0 && b > a, who + ': 요일 색칠 코드가 있음');
  const src = s.slice(a, b);
  const D = mk(), E = D.E;
  const h3 = E('h3', 'flex', '', ['군포1 · 12/5 (토)', E('small', 'inline', '', ['확정'])]);       // 내 캠프 그날 제목
  const b1 = E('b', 'flex', '', ['12/6 (일) 일감 안내', E('small', 'inline', '', ['1분 전'])]);   // 알림 목록 제목
  const gr = E('div', 'grid', '', ['12/5 (토) 200AB']);
  const ifx = E('button', 'inline-flex', '', ['12/5 (토) 지원']);
  const pp = E('p', 'block', '', ['12/5 (토) 군포1 200AB 일감 · 12/6 (일) 도 확인']);            // 보통 글(줄 안)
  const th = E('th', 'table-cell', '', ['토']);
  const dk = E('button', 'flex', 'rgb(27, 100, 218)', ['12/5 (토) 지원']);                      // 진한 바탕
  const wd = E('h3', 'flex', '', ['군포1 · 12/4 (금)', E('small', 'inline', '', ['확정'])]);       // 평일
  [h3, b1, gr, ifx, pp, th, dk, wd].forEach((x) => D.body.appendChild(x));
  let obs = null;
  const env = { document: D.document, window: { requestAnimationFrame: (fn) => fn() }, getComputedStyle: (e) => ({ display: e._disp, backgroundColor: e._bg }),
    MutationObserver: function (cb) { obs = cb; this.observe = () => {}; }, NodeFilter: { SHOW_TEXT: 4 }, setTimeout: (fn) => fn() };
  try { new Function(...Object.keys(env), src)(...Object.values(env)); } catch (e) { ok(false, who + ': 색칠 코드가 돎 — ' + e.message); }
  const wrapOf = (p) => p.childNodes[0];
  ok(h3.childNodes.length === 2 && wrapOf(h3).nodeType === 1 && wrapOf(h3).className === 'wkc-w', who + ': 가로 상자(flex) 안 제목은 한 덩어리로 — 토막 3개로 벌어지지 않음 (지금 ' + h3.childNodes.length + '개)');
  ok(h3.textContent === '군포1 · 12/5 (토)확정' && wrapOf(h3).textContent === '군포1 · 12/5 (토)', who + ': 글자는 그대로');
  ok(!!(wrapOf(h3).childNodes || []).find((c) => c.nodeType === 1 && c.className === 'wkc-t' && c.textContent === '(토)'), who + ': 덩어리 안의 (토)는 파랑');
  ok(b1.childNodes.length === 2 && wrapOf(b1).className === 'wkc-w' && !!(wrapOf(b1).childNodes || []).find((c) => c.className === 'wkc-s' && c.textContent === '(일)'), who + ': 알림 제목도 한 덩어리 · (일)은 빨강');
  ok(gr.childNodes.length === 1 && wrapOf(gr).className === 'wkc-w', who + ': 격자 상자(grid)도 한 덩어리');
  ok(ifx.childNodes.length === 1 && wrapOf(ifx).className === 'wkc-w' && ifx.textContent === '12/5 (토) 지원', who + ': 줄 안 가로 상자(inline-flex)도 한 덩어리 · 띄어쓰기 그대로');
  ok(pp.childNodes.length === 5 && pp.childNodes[1].className === 'wkc-t' && pp.childNodes[3].className === 'wkc-s' && !pp.childNodes.find((c) => c.className === 'wkc-w'), who + ': 보통 글은 예전 그대로(싸지 않고 색 조각만)');
  ok(th.className === 'wkc-t' && th.childNodes.length === 1, who + ': 표 머리 칸은 그대로');
  ok(dk.childNodes.length === 1 && dk.childNodes[0].nodeType === 3, who + ': 진한 바탕 위 글은 건드리지 않음');
  ok(wd.childNodes.length === 2 && wd.childNodes[0].nodeType === 3, who + ': 평일 제목은 건드리지 않음');
  // 다시 칠해도 겹쳐 싸지 않음(화면이 바뀔 때마다 도는 길)
  if (obs) { try { obs([{ type: 'childList', addedNodes: [wrapOf(h3), h3] }]); } catch (e) { ok(false, who + ': 다시 칠하기 — ' + e.message); } }
  ok(h3.childNodes.length === 2 && wrapOf(h3).className === 'wkc-w' && wrapOf(h3).childNodes.length === 2 && wrapOf(h3).childNodes[1].childNodes.length === 1, who + ': 다시 칠해도 그대로(겹쳐 싸지 않음)');
  const m = /st\.textContent = '(\.wkc-s\{[^']*)';/.exec(s), css = m ? m[1] : '';
  const r = /span\.wkc-w\{([^}]*)\}/.exec(css), body = r ? r[1] : '';
  ok(/font:inherit !important/.test(body) && /color:inherit !important/.test(body) && /margin:0 !important/.test(body) && /padding:0 !important/.test(body) && /background:none !important/.test(body), who + ': 싼 덩어리는 그 자리 「… span { … }」 규칙의 글자 · 색 · 여백을 물려받지 않음');
  ok(/flex:0 1 auto !important/.test(body), who + ': 싼 덩어리는 예전 글 토막과 같은 자리 차지');
  if (f === 'Index.html') ok(/\.wk h3 \{[^}]*display: flex; justify-content: space-between/.test(s) && /\.pmal b \{ display: flex;/.test(s), '기사앱: 그날 제목 · 알림 제목이 가로 상자인 것은 그대로(이 시험이 지키는 까닭)');
});
ok.end();
