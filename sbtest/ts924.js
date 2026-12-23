// (S924) 올인원 자료제출 보기 창: [다음 장]으로 넘긴 뒤 늦게 온 앞 장의 「못 받음」이 지금 장 그림을 「불러오지 못했습니다」로 덮지 않게
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const L = F.read(root, 'Admin.html').split('\n');
const ok = F.report();
const i = L.findIndex((l) => l.indexOf("$('#dqVPrev').classList.toggle('hidden', r.n < 2); $('#dqVNext').classList.toggle('hidden', r.n < 2);") >= 0);
ok(i > 0 && /^\s*\}\)\.catch\(/.test(L[i + 1]), '코드 줄: 서류 한 장 받기의 실패 처리');
const frag = 'scope.go = (want, box) => { Promise.reject(new Error("net")).then(() => {\n' + L[i + 1] + '\n};';
(async () => {
  const run = async (cur, idx, want) => { const B = { DQ: { cur, idx }, Promise, Error }; F.run(frag, B); const box = { innerHTML: 'IMG' }; B.go(want, box); await F.tick(10); return box.innerHTML; };
  ok(/불러오지 못했습니다/.test(await run({ id: 'q1' }, 0, 'q1|0')), '보고 있는 장을 못 받으면 「불러오지 못했습니다」 (예전과 같음)');
  let h = await run({ id: 'q1' }, 1, 'q1|0');
  ok(h === 'IMG', '다음 장으로 넘긴 뒤 온 앞 장의 실패는 지금 장을 안 덮음 (지금 ' + h.slice(0, 30) + ')');
  h = await run({ id: 'q2' }, 0, 'q1|0');
  ok(h === 'IMG', '다른 제출을 연 뒤 온 실패도 안 덮음');
  h = await run(null, 0, 'q1|0');
  ok(h === 'IMG', '창을 닫은 뒤 온 실패: 오류 없이 지나감');
  ok.end();
})();
