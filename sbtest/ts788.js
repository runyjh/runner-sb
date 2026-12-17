// S788 카페 모집광고 자동 올리기: 광고끼리 10분 띄우기 (한 번에 하나 · 겹친 광고는 다음 차례 · 정한 시각 이른 것 먼저 · 같으면 등록 순서 · 지금 올리기 뒤에도 10분)
//  사용: node sbtest/ts788.js <runner-allinone 폴더(패치 적용)>
const fs = require('fs'), path = require('path'), vm = require('vm');
const W = process.argv[2] || '/home/claude/w51';
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const src = fs.readFileSync(path.join(W, 'src/NaverCafe.gs'), 'utf8');
let clock = Date.parse('2026-12-18T07:00:30+09:00');
const P = {}, posted = [];
const RealDate = Date;
class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [clock])); } static now() { return clock; } }
const pad = (n) => String(n).padStart(2, '0');
const kst = (t) => new RealDate(t + 9 * 3600000);
const ctx = {
  Date: FakeDate, JSON, Math, String, Number, Object, Array, console,
  PropertiesService: { getScriptProperties: () => ({ setProperty: (k, v) => { P[k] = String(v); }, deleteProperty: (k) => { delete P[k]; }, getProperty: (k) => P[k] }) },
  CFG: { TZ: 'Asia/Seoul' },
  Utilities: { formatDate: (d, tz, f) => { const x = kst(d.getTime()); if (f === 'HH:mm') return pad(x.getUTCHours()) + ':' + pad(x.getUTCMinutes()); if (f === 'E') return '금'; return ''; } },
  softFail_: () => {}, hbFail_: () => {}, ncRe_: (e) => { throw e; },
};
vm.createContext(ctx);
vm.runInContext(src + `
;var _props = null; props_ = function () { return Object.assign({}, PropertiesService.getScriptProperties().__all || {}); };`, ctx);
// 바꿔 끼움: 저장소 · 오늘 · 올리기
vm.runInContext(`
props_ = function () { return __P; };
todayText_ = function () { return '2026-12-18'; };
nowText_ = function () { return 'now'; };
ncAdPost_ = function (ad, by, why) { __posted.push(ad.name + '@' + Math.floor((Date.now() - __t0) / 60000) + '분 ' + why); return [{ ok: true }, { ok: true }, { ok: true }]; };
`, Object.assign(ctx, { __P: P, __posted: posted, __t0: clock - 30000 }));
P.NC_RT = 'x';
P.NC_ADS = JSON.stringify([
  { id: 'a1', name: '강서', on: true, days: [5], times: ['07:00'] },
  { id: 'a2', name: '삼성', on: true, days: [5], times: ['07:02'] },
  { id: 'a3', name: '송파', on: true, days: [5], times: ['07:02'] },
  { id: 'a4', name: '나중', on: true, days: [5], times: ['07:40'] }]);
const tick = () => vm.runInContext('cafeAdTick()', ctx);
const r1 = tick();
ok(posted.length === 1 && /^강서@0분/.test(posted[0]) && r1.later === 0, '1 07:00 강서 혼자 올라감');
clock += 5 * 60000; tick();
ok(posted.length === 1, '2 07:05 삼성 · 송파는 강서 뒤 10분이 안 돼 기다림');
clock += 5 * 60000; const r3 = tick();
ok(posted.length === 2 && /^삼성@10분/.test(posted[1]) && r3.later === 1, '3 07:10 삼성 하나만 (같은 시각이면 등록 순서) · 송파는 다음');
clock += 5 * 60000; tick();
ok(posted.length === 2, '4 07:15 송파는 삼성 뒤 10분 기다림');
clock += 5 * 60000; tick();
ok(posted.length === 3 && /^송파@20분/.test(posted[2]), '5 07:20 송파 올라감 (늦어져도 건너뛰지 않음)');
clock += 5 * 60000; tick(); clock += 5 * 60000; tick();
ok(posted.length === 3, '6 같은 칸은 두 번 올리지 않음');
// 지금 올리기 뒤 10분
clock = Date.parse('2026-12-18T07:38:00+09:00'); P.NC_LASTAT = String(clock);
clock = Date.parse('2026-12-18T07:40:30+09:00'); tick();
ok(posted.length === 3, '7 지금 올리기(07:38) 뒤 07:40 광고는 기다림');
clock = Date.parse('2026-12-18T07:50:30+09:00'); tick();
ok(posted.length === 4 && /^나중/.test(posted[3]), '8 10분 지나 07:50 에 올라감');
// 60분 넘게 늦으면 건너뜀
P.NC_ADS = JSON.stringify([{ id: 'b1', name: '옛', on: true, days: [5], times: ['06:00'] }]); delete P.NC_LASTAT;
clock = Date.parse('2026-12-18T07:05:30+09:00'); tick();
ok(posted.length === 4, '9 60분 넘게 늦은 칸은 건너뜀');
ok(/NC_LASTAT: String\(Date.now\(\)\)/.test(src.split('function adm_ncAdNow')[1].split('function cafeAdTick')[0]), '10 [지금 올리기]도 시각을 남김');
