// S585: 올인원 공지 — 저장(사진을 올리면 몇 초) · 삭제 답을 기다리는 사이 창을 닫고 다른 공지(또는 새 공지)를 열면,
//   늦게 온 답이 지금 쓰던 창을 닫고 안내도 지금 창 기준으로 나오던 것 → 창을 연 번호가 같을 때만 닫고, 안내는 저장한 공지 기준
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const sub = F.fnSrc(ad, "$('#ntForm').addEventListener('submit', (e) => {"), del = F.fnSrc(ad, "$('#ntDel').addEventListener('click', () => {");
ok(!!sub && !!del, '코드 조각: 공지 저장 · 삭제');
ok(/function openNotice\(n\) \{\n\s+ntEdit = n \|\| null; ntSeq\+\+;/.test(ad), '공지 창을 열 때마다 번호를 올림');
const mk = (edit) => {
  const D = F.dom();
  const B = { $: D.$, $$: () => [], ntPh: [], ntPhBusy: 0, ntEdit: edit, ntSeq: 3, ntDrv: [], toasts: [], closed: 0, loads: 0, calls: [],
    toast: (t) => B.toasts.push(t), ntClose: () => { B.closed++; }, loadNotices: () => { B.loads++; }, confirm: () => true, ymdLocal: () => '2026-12-06' };
  B.api = (fn, a) => new Promise((res, rej) => { B.calls.push({ fn, a, res, rej }); });
  D.$('#ntTitle').value = '제목'; D.$('#ntBody').value = '글'; D.$('#ntStatus [data-st].on').dataset.st = '게시';
  F.run(sub + ');\n' + del + ');', B);
  return { B, save: () => D.$('#ntForm')._ls.submit({ preventDefault() {} }), del: () => D.$('#ntDel')._ls.click({}) };
};
(async () => {
  let t = mk({ id: 'N1', title: '첫째' });
  t.save(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_noticeSave' && t.B.calls[0].a.id === 'N1', '저장: 연 공지로 보냄');
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 1 && /고쳤습니다/.test(t.B.toasts.join()) && t.B.loads === 1, '저장: 보통 때는 창을 닫고 「고쳤습니다」');
  t = mk({ id: 'N1', title: '첫째' });
  t.save(); await F.tick(5); t.B.ntEdit = null; t.B.ntSeq++; /* 그 사이 [취소] → [새 공지] */
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 0, '저장: 그 사이 새 공지 창을 열었으면 그 창을 닫지 않음');
  ok(/고쳤습니다/.test(t.B.toasts.join()) && !/올렸습니다/.test(t.B.toasts.join()), '저장: 안내는 저장한 공지 기준(고침) — ' + t.B.toasts.join());
  ok(t.B.loads === 1, '저장: 목록은 새로 받음');
  t = mk(null);
  t.save(); await F.tick(5); t.B.ntEdit = { id: 'N2', title: '둘째' }; t.B.ntSeq++;
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 0 && !/고쳤습니다/.test(t.B.toasts.join()) && t.B.toasts.length === 1, '새 공지를 저장하는 사이 다른 공지를 열었으면: 닫지 않고 「고쳤습니다」라고 하지 않음 — ' + t.B.toasts.join());
  t = mk(null);
  t.save(); await F.tick(5); t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 1 && /올렸습니다\. 기사 앱에 바로 보입니다/.test(t.B.toasts.join()), '새 공지: 보통 때 안내는 그대로');
  t = mk({ id: 'N1', title: '첫째' });
  t.save(); await F.tick(5); t.B.calls[0].res({ ok: false, msg: '거절' }); await F.tick(10);
  ok(t.B.closed === 0 && t.B.toasts.join() === '거절', '서버가 거절하면 창은 그대로');
  t = mk({ id: 'N1', title: '첫째' });
  t.del(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_noticeDelete' && t.B.calls[0].a === 'N1', '삭제: 연 공지로 보냄');
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 1 && /삭제했습니다/.test(t.B.toasts.join()), '삭제: 보통 때는 창을 닫음');
  t = mk({ id: 'N1', title: '첫째' });
  t.del(); await F.tick(5); t.B.ntEdit = { id: 'N2', title: '둘째' }; t.B.ntSeq++;
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 0 && /삭제했습니다/.test(t.B.toasts.join()) && t.B.loads === 1, '삭제: 그 사이 다른 공지를 열었으면 그 창을 닫지 않음');
  ok.end();
})();
