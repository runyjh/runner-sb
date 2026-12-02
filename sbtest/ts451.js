// (S451) 정산관리 › 입금확인 「대량이체용 복사」: 계좌가 없는 미입금 기사도 은행 · 계좌가 빈 줄로 복사되고 「N명 복사했습니다」에 함께 세어짐
//  (바로 옆 [고른 N명 대량이체 복사](S85)는 계좌 없는 사람을 빼고 「뺌」이라고 알려 줌) → 같은 규칙: 빼고 「계좌 없음 N명은 뺐습니다」
//  사용: node sbtest/ts451.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const m = /\$\('#payCopy'\)\.addEventListener\('click', \(\) => \{[\s\S]*?\n  \}\);/.exec(A);
ok(!!m, '0 「대량이체용 복사」 단추 조각을 찾음');
const run = async (list) => {
  const dom = D.dom(), out = { clip: null, toast: '' };
  const base = { $: dom.$, STX: { pay: { list } }, toast: (t) => { out.toast = t; }, navigator: { clipboard: { writeText: (t) => { out.clip = t; return Promise.resolve(); } } } };
  D.run(m ? m[0] : '', base);
  dom.els['#payCopy']._ls.click(); await D.tick(20);
  return out;
};
(async () => {
  const a = { id: 'a', name: '기사가', bank: '카카오뱅크', account: '3333-01-1234567', holder: '기사가', net: 1000000, checked: false };
  const b = { id: 'b', name: '기사나', bank: '', account: '', holder: '기사나', net: 2000000, checked: false };
  const c = { id: 'c', name: '기사다', bank: '국민', account: '123456-78-901234', holder: '기사다', net: 500000, checked: true };
  const d = { id: 'd', name: '기사라', bank: '국민', account: '111', holder: '기사라', net: -3000, checked: false };
  let r = await run([a, b, c, d]);
  ok(r.clip === '카카오뱅크\t3333011234567\t기사가\t1000000', '1 계좌 없는 사람 · 입금 완료 · 0원 이하는 복사에 안 들어감 — ' + JSON.stringify(r.clip));
  ok(/^1명 복사했습니다/.test(r.toast) && /계좌 없음 1명/.test(r.toast), '2 알림: 복사한 사람 수 + 계좌 없음 1명 — ' + r.toast);
  r = await run([a, c]);
  ok(r.clip === '카카오뱅크\t3333011234567\t기사가\t1000000' && r.toast === '1명 복사했습니다 (은행, 계좌번호, 예금주, 금액).', '3 계좌가 다 있으면 알림은 예전 그대로 — ' + r.toast);
  r = await run([b]);
  ok(r.clip === null && /계좌 없음 1명/.test(r.toast), '4 계좌 있는 미입금 기사가 없으면 빈 줄을 복사하지 않고 알림 — ' + r.toast);
  ok.end();
})();
