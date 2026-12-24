// 협상안 ↔ 노선 이관 무작위 시험: 저장 → 이관(1~3번 · 구분 섞임) → 반영 · 반영 뒤 단가마다 제 값인지 · node sbtest/sim-nego.js <runner-allinone 폴더> <씨앗> <초>
const M = require('./_srvmini.js'); let sd = +process.argv[3] || 1; const R = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; }, pk = (a) => a[R() * a.length | 0];
const t0 = Date.now(); let n = 0, bad = 0, base = 300;
const w0 = console.log; const out = (...a) => w0(...a); console.warn = console.error = () => {};
let s, T, C, used = 0;
const boot = () => { s = M.start(process.argv[2]); T = JSON.stringify(s.tok); C = s.J("(function () { adm_campSave(" + T + ", { name: '안양1캠프' }); return adm_routeAll(" + T + ").camps.filter(function (c) { return c.name.indexOf('안양1') === 0; })[0].id; })()"); used = 0; base = 300; };
boot();
const prices = (num) => s.J("readAll_(SH.PRICES).filter(function (o) { return o.campId === '" + C + "' && String(o.num) === '" + num + "'; }).map(function (o) { return [o.value, normLevel_(o.level), String(o.p1)]; })");
while (Date.now() - t0 < (+process.argv[4] || 60) * 1000) {
  if (used++ > 25) boot(); n++;
  const log = [], hop = 1 + (R() * 3 | 0), nums = []; for (let i = 0; i <= hop; i++) nums.push(String(base++));
  const lv = () => pk([[2], [3], [2], [3], [2, 3]]); let val = 1000;
  s.J("adm_routeSave(" + T + ", { campId: '" + C + "', code: '" + nums[0] + "A' })");
  const setP = (num, L) => { s.ev("(function () { readAll_(SH.PRICES).filter(function (o) { return o.campId === '" + C + "' && String(o.num) === '" + num + "'; }).sort(function (a, b) { return b._row - a._row; }).forEach(function (o) { sheet_(SH.PRICES).deleteRow(o._row); }); })(); 1"); s.J("adm_priceSave(" + T + ", '" + C + "', " + JSON.stringify(L.map((l) => ({ num, level: l, value: 'A', p1: String(++val), p2: '900' }))) + ")"); };
  const LV = [lv()]; setP(nums[0], LV[0]);
  for (let i = 0; i < hop; i++) { const r = s.J("adm_rcMove(" + T + ", { fromCampId: '" + C + "', fromNum: '" + nums[i] + "', toCampId: '" + C + "', toNum: '" + nums[i + 1] + "', date: todayText_() }, false)"); s.ev("try { rcTick_(); } catch (e) {} 1"); if (!r.ok) log.push('이관 ' + r.msg); if (R() < .6) { LV.push(lv()); setP(nums[i + 1], LV[i + 1]); } else LV.push(LV[i]); }
  if (R() < .4) nums.slice(0, hop).forEach((x) => { if (R() < .6) setP(x, R() < .5 ? [] : [pk([2, 3])]); }); // 옛 번호 단가 지움
  const N = []; nums.forEach((num, i) => LV[i].forEach((l) => { if (R() < .5) N.push({ campId: C, num, level: l, value: 'A', newP1: String(5000 + i * 10 + l), fee: '' }); }));
  if (!N.length) continue;
  const last = nums[hop], b0 = prices(last); s.J("adm_negoSave(" + T + ", '2027', " + JSON.stringify(N) + ", { start: '', auto: false })"); const r = s.J("adm_negoApply(" + T + ", '2027')"), b1 = prices(last);
  const cur = N.filter((x) => x.num === last), msg = [];
  b1.forEach(([, l, p]) => { const was = (b0.find((x) => x[1] === l) || [])[2], own = N.filter((x) => String(x.level) === String(l)).map((x) => x.newP1), c = cur.find((x) => String(x.level) === String(l));
    if (c && p !== c.newP1) msg.push('지금 번호에 적은 값이 안 들어감 구분' + l + ' ' + p);
    if (was === undefined && !b0.length) return; if (was === undefined && !c) msg.push('없던 구분 줄이 생김 구분' + l);
    if (p === was) { if (own.length) msg.push('제 구분 값이 안 들어감 구분' + l); return; }
    if (own.includes(p)) return;
    msg.push('다른 구분 값이 들어감 구분' + l + ' ' + was + '→' + p); });
  if (!r.ok && !/구분이 .*바뀜/.test(r.msg)) msg.push('반영 실패 ' + r.msg);
  if (msg.length) { bad++; if (bad < 6) out('■', msg.join(' / '), JSON.stringify({ nums, LV, N: N.map((x) => x.num + 'A' + x.level + '=' + x.newP1), b0, b1, log })); }
}
out('n', n, 'bad', bad); process.exit();
