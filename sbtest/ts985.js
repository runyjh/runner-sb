// (S985) 마감 뒤 쿠팡 아이디를 바꿔도 지난 정산서 · 입금체크가 그대로 · 아이디를 물려받은 기사에게 남의 정산서가 보이지 않음
//  사용: node sbtest/ts985.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ca, ev, raw } = await require('./sim-h.js')(); let bad = 0; const M = '2026-11';
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  const L = await ev("stlResult_('" + M + "',false).summary.drivers.filter(function(d){return d.ownerId&&!d.ceo&&d.net>0}).map(function(d){return {k:d.id,o:d.ownerId,n:d.name,net:d.net}})");
  const a = L[3], b = L[9];
  const slip = async (id) => { const t = await ev("createSession_('" + id + "',true).token"), r = await raw('api_mySlip', [t, M]); return r.ok ? r.slips.map((x) => x.row.name + ' ' + x.row.net).join() : r.msg; };
  ok('0 마감', (await ca('adm_stlClose', M, true)).ok);
  const A = a.n + ' ' + a.net, B = b.n + ' ' + b.net; let r;
  r = [await slip(a.o), await slip(b.o)]; ok('1 처음', r.join('|') === A + '|' + B, r);
  await ca('adm_updateDriver', a.o, { loginId: 'newid77' }, null);
  r = await slip(a.o); ok('2 아이디를 바꿔도 지난 정산서가 보임', r === A, r);
  r = await ca('adm_stlPaySet', M, [{ id: a.k, checked: true }]); ok('3 마감한 달 입금체크도 됨', r.ok, r);
  r = await ev("stlRead_('stl_pay').filter(function(p){return p.month==='" + M + "'&&p.acct==='" + a.k + "'}).map(function(p){return p.checked+' '+p.name}).join()"); ok('4 입금 기록에 이름', /^TRUE /.test(r) && r.includes(a.n), r);
  await ca('adm_updateDriver', b.o, { loginId: a.k }, null);
  r = await slip(b.o); ok('5 옛 아이디를 물려받은 기사는 자기 것만', r === B, r);
  r = await ca('adm_stlPaySet', M, [{ id: '없는아이디', checked: true }]); ok('6 없는 아이디는 그대로 막음', !r.ok, r);
  process.exit(bad ? 1 : 0);
})();
