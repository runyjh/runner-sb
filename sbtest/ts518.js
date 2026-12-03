// S518: 올인원 노선관리 — [+ 캠프 추가]로 새 캠프를 만들거나 캠프를 지워 다른 캠프로 넘어갈 때, 앞 캠프에서 고치던 단가(저장 전) · 고른 사진 · 열린 노선 창이 그대로 따라오던 것.
//   캠프 목록에서 캠프를 고를 때는 「저장하지 않은 단가가 있습니다」를 묻고 셋 다 비우는데(8093줄), 이 두 길만 빠져 있었음
//   → 새 캠프 화면에 「1줄 바뀜 · 단가 저장」이 켜져 있고(단가 열쇠는 번호|구분|글자라 캠프가 달라도 같음 — 같은 번호 노선을 넣으면 앞 캠프 단가가 새 캠프에 저장될 수 있음) 앞 캠프 노선 창이 남음.
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const m = /\n  \$\('#campForm'\)\.addEventListener\('submit', \(e\) => \{[\s\S]*?\n  \}\);\n/.exec(ad);
ok(!!m, '캠프 저장 코드');
const del = F.fnSrc(ad, 'function deleteCamp(c)');
ok(!!del, '캠프 삭제 코드');
const mkBase = (D, o) => Object.assign({ $: D.$, $$: (sel) => (sel === '[data-cmrot]' ? [{ checked: true, dataset: { cmrot: 'D1' } }] : []), toast: () => {}, renderCampList: () => {}, renderCampMain: () => {}, resetFilters: () => {},
  rsel: new Set(), curCamp: 'C1', RT: { camps: [{ id: 'C1', name: '군포1캠프' }], images: [], addresses: [], imgSel: new Set(['I1', 'I2']) }, pdirty: { '200|2|A': { p1: '1000' } }, det: [], asked: 0, calls: 0 }, o);
const submit = async (edit, leaveOk) => {
  const D = F.dom(); D.$('#cmName').value = '안양1캠프';
  const B = mkBase(D, { cmEdit: edit ? { id: 'C1', updatedAt: 't' } : null });
  B.rtDetOpen = (id) => B.det.push(id);
  B.pricesLeaveOk = () => { B.asked++; if (!Object.keys(B.pdirty).length) return true; if (!leaveOk) return false; B.pdirty = {}; return true; };
  B.api = async () => { B.calls++; return { ok: true, camp: { id: edit ? 'C1' : 'C2', name: '안양1캠프' }, addresses: [] }; };
  F.run(m[0], B);
  await D.els['#campForm']._ls.submit({ preventDefault() {} });
  await F.tick(20);
  return B;
};
(async () => {
  let B = await submit(false, true);
  ok(B.curCamp === 'C2', '새 캠프를 만들면 그 캠프로 넘어감');
  ok(B.asked === 1 && Object.keys(B.pdirty).length === 0, '넘어가기 전에 저장 안 한 단가를 묻고 비움 (물음 ' + B.asked + '번 · 남은 줄 ' + Object.keys(B.pdirty).length + ')');
  ok(B.RT.imgSel === null, '앞 캠프에서 고른 사진을 끌고 오지 않음');
  ok(B.det.join('|') === '', '앞 캠프의 노선 창을 닫음 (rtDetOpen("") ' + B.det.length + '번)'); ok(B.det.length === 1, '노선 창 닫기 한 번');
  B = await submit(false, false);
  ok(B.calls === 0 && B.curCamp === 'C1' && Object.keys(B.pdirty).length === 1, '「넘어가지 않음」을 고르면 캠프를 만들지 않고 고치던 단가도 그대로 (요청 ' + B.calls + '번)');
  B = await submit(true, false);
  ok(B.calls === 1 && B.asked === 0 && Object.keys(B.pdirty).length === 1 && B.RT.imgSel && B.det.length === 0, '캠프 정보 수정은 같은 캠프에 머무니 묻지 않고 그대로 둠');
  // 캠프 삭제
  const D = F.dom();
  B = mkBase(D, { routesOf: () => [], imagesOf: () => [], confirm: () => true, sortedCamps: () => [{ id: 'C9' }] });
  B.rtDetOpen = (id) => B.det.push(id);
  B.api = async () => ({ ok: true });
  B.RT.camps = [{ id: 'C1' }, { id: 'C9' }];
  F.run(del + '\n scope.deleteCamp = deleteCamp;', B);
  B.deleteCamp({ id: 'C1', name: '군포1캠프' }); await F.tick(20);
  ok(B.curCamp === 'C9', '캠프를 지우면 남은 첫 캠프로');
  ok(Object.keys(B.pdirty).length === 0 && B.RT.imgSel === null && B.det.length === 1 && B.det[0] === '', '지운 캠프의 고치던 단가 · 고른 사진 · 노선 창을 끌고 오지 않음');
  ok.end();
})();
