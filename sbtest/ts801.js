// S801 올인원 「자료 올리기」 → 수행률 · SLA · 가중요인 · 피크 [올리기]: 늘 숨은 #view-perf 를 보고 있어 언제나 「그 화면에 넘기지 못했습니다」
const F = require('./_fakedom.js'), ok = F.report();
const dir = process.argv[2] || require('path').join(__dirname, '..', 'runyjh', 'runner-allinone');
const src = F.read(dir, 'Admin.html');
const go = F.fnSrc(src, 'async function fhGo(k) {');
const rp = (go.split('\n').find((l) => /if \(k === 'rp'\)/.test(l)) || '').replace(/\/\*.*?\*\//g, '');
ok(!/#view-perf/.test(rp), '1 늘 숨은 #view-perf 로 판단하지 않음');
ok(/#rtvPerf/.test(rp), '2 노선관리의 수행률 칸(#rtvPerf)이 보이는지로 판단');
ok(/\$\('#rtvPerf'\)\.classList\.toggle\('hidden', !pf\)/.test(src), '3 #rtvPerf 는 수행률 · 가중요인 탭에서 보임 (그대로)');
ok(/if \(v === 'perf'\) \{ RTV\.want = [^}]*v = 'route'; \}/.test(src), '4 perf 는 노선관리로 바뀌어 #view-perf 는 숨김 (그래서 예전 판단이 늘 실패)');
ok.end();
