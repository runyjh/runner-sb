// S821 올인원 직원 급여: 쳐 두고 저장하지 않은 금액이 달 바꾸기 · 새로고침 때 묻지 않고 지워지고, 급여대장 보관/지움 · 직원 설정 저장 뒤에도 지워지던 것
//  → 달 바꾸기 · 새로고침은 「저장하지 않은 금액이 있습니다」 확인 · 보관/지움/직원 설정 뒤에는 친 금액을 다시 넣어 줌 (금액 계산은 그대로)
const F = require('./_fakedom.js'), ok = F.report();
const dir = process.argv[2] || require('path').join(__dirname, '..', 'runyjh', 'runner-allinone');
const src = F.read(dir, 'Admin.html');
const i0 = src.indexOf("  const PR = { month: '', d: null, seq: 0, busy: false };"), i1 = src.indexOf('  function prPaint() {', i0);
const frag = i0 > 0 && i1 > i0 ? src.slice(i0, i1) : '';
ok(!!frag, '0 직원 급여 조각을 찾음');
function mk() {
  const st = { confirms: 0, yes: true, calls: 0, events: 0, server: [{ name: '직원0', status: '작성', base: 3000000, free: 0, pension: 0, health: 0, care: 0, employ: 0, incTax: 0, locTax: 0, other: 0 }, { name: '직원1', status: '작성', base: 2000000, free: 0, pension: 0, health: 0, care: 0, employ: 0, incTax: 0, locTax: 0, other: 0 }] };
  const month = { value: '2026-11' }; let trs = [];
  const paint = (rows) => { trs = rows.map((x) => { const ins = {}; ['base', 'free', 'pension', 'health', 'care', 'employ', 'incTax', 'locTax', 'other'].forEach((k) => { ins[k] = { value: Math.round(Number(x[k]) || 0).toLocaleString('ko-KR'), style: {}, dispatchEvent: () => { st.events++; } }; }); return { ins, querySelector: (q) => { const m = /data-prk="(\w+)"/.exec(q); return m ? ins[m[1]] || null : null; } }; }); };
  const blank = { innerHTML: '', textContent: '' };
  const B = { $: (q) => { if (q === '#prMonth') return month; const m = /^#prTbl \[data-pri="(\d+)"\]$/.exec(q); if (m) return trs[+m[1]] || null; return blank; },
    api: () => { st.calls++; return Promise.resolve({ ok: true, rows: JSON.parse(JSON.stringify(st.server)), files: [], saved: true }); },
    confirm: () => { st.confirms++; return st.yes; }, esc: (v) => String(v), Event: function (t) { this.type = t; }, prPaint: null };
  const api = F.run(frag + '\nprPaint = function () { __paint(PR.d.rows); };\nreturn { prLoad: prLoad, PR: PR };', Object.assign(B, { __paint: paint }));
  return { st, month, api, tr: (i) => trs[i] };
}
(async () => {
  if (!frag) return ok.end();
  // 1) 달 바꾸기: 고친 칸이 있으면 묻고, 「취소」면 달도 금액도 그대로
  let x = mk(); x.api.prLoad(); await F.tick(15);
  x.tr(0).ins.base.value = '3,300,000'; x.month.value = '2026-10'; x.st.yes = false;
  x.api.prLoad({ type: 'change' }); await F.tick(15);
  ok(x.st.confirms === 1, '1 고친 금액이 있는데 달을 바꾸면 한 번 물음 (물은 횟수 ' + x.st.confirms + ')');
  ok(x.month.value === '2026-11' && x.st.calls === 1 && x.tr(0).ins.base.value === '3,300,000', '2 「취소」면 달 · 친 금액 그대로 (다시 받지 않음)');
  x.st.yes = true; x.month.value = '2026-10'; x.api.prLoad({ type: 'change' }); await F.tick(15);
  ok(x.st.calls === 2 && x.api.PR.month === '2026-10', '3 「확인」이면 그 달을 불러옴');
  // 2) 고친 칸이 없으면 묻지 않음
  x = mk(); x.api.prLoad(); await F.tick(15); x.api.prLoad({ type: 'click' }); await F.tick(15);
  ok(x.st.confirms === 0 && x.st.calls === 2, '4 고친 금액이 없으면 묻지 않고 새로고침');
  // 3) 급여대장 보관 · 지움 · 직원 설정 저장 뒤: 친 금액을 다시 넣어 줌
  x = mk(); x.api.prLoad(); await F.tick(15);
  x.tr(1).ins.incTax.value = '50000'; x.tr(1).ins.other.value = '5-1';
  x.api.prLoad('keep'); await F.tick(15);
  ok(x.st.confirms === 0 && x.st.calls === 2, '5 보관 · 직원 설정 뒤 다시 받을 때는 묻지 않음');
  ok(x.tr(1).ins.incTax.value === '50000' && x.tr(1).ins.other.value === '5-1' && x.tr(0).ins.base.value === '3,000,000', '6 친 금액(잘못 친 칸 포함)이 그대로 남음 · 안 고친 칸은 서버 값 (' + x.tr(1).ins.incTax.value + ')');
  ok(x.tr(1).ins.other.style.borderColor === '#c0392b' && x.st.events >= 1, '7 잘못 친 칸은 빨간 테두리 · 합계 다시 셈');
  // 4) 저장 뒤 다시 받기(인자 없음)는 예전 그대로
  x = mk(); x.api.prLoad(); await F.tick(15); x.tr(0).ins.base.value = '1'; x.api.prLoad(); await F.tick(15);
  ok(x.st.confirms === 0 && x.tr(0).ins.base.value === '3,000,000', '8 저장 뒤 다시 받기는 서버 값으로 (예전 그대로)');
  ok(/ov\.remove\(\); prLoad\('keep'\)/.test(src) && /급여대장을 보관했습니다\.'\); prLoad\('keep'\)/.test(src) && /toast\('지웠습니다\.'\); prLoad\('keep'\)/.test(src), '9 직원 설정 저장 · 급여대장 보관 · 지움이 친 금액을 지키며 다시 받음');
  ok.end();
})();
