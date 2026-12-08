// S643 직원 급여 (로컬 시험 서버 _uisrv.js · /__eval): 지난달 복사 초안 · 저장/확정 · 특수관계자 경고 · 지급 완료 · 손익 · 통장 분류 · 대장 파일
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  if (!props_().ROOT_FOLDER_ID) { PropertiesService.getScriptProperties().setProperty('ROOT_FOLDER_ID', DriveApp.createFolder('root').getId()); _props = null; }
  var L = stlRead_('stl_staff'); stlWriteAll_('stl_staff', L.concat([
    { name: '가족직원', kind: '근로소득', related: 'Y', pay: '2300000', bank: '우리', account: '1002-123-456789', from: '2026-11' },
    { name: '일반직원', kind: '근로소득', pay: '2000000', bank: '국민', account: '123-45-6789', from: '2026-11' }]));
  var S = function (m) { return adm_payList('x', m).stamp; };
  out.d0 = adm_payList('x', '2026-11');
  var row = function (n, base, free, pen, hea, care, emp, inc, loc) { return { name: n, base: base, free: free, pension: pen, health: hea, care: care, employ: emp, incTax: inc, locTax: loc }; };
  out.s1 = adm_paySave('x', '2026-11', [row('가족직원', 2300000, 200000, 0, 82680, 10860, 0, 33520, 3350), row('일반직원', 2000000, 0, 0, 71900, 9440, 0, 20000, 2000)], '작성', S('2026-11'));
  out.d1 = adm_payList('x', '2026-11');
  out.s2 = adm_paySave('x', '2026-11', out.d1.rows.map(function (x) { return x; }), '확정', S('2026-11'));
  out.p0 = adm_paySave('x', '2026-11', out.d1.rows, '작성', S('2026-11')).ok;
  adm_paySave('x', '2026-11', out.d1.rows, '확정', S('2026-11'));
  out.paid = adm_payPaid('x', '2026-11', ['가족직원', '일반직원'], true, '2026-12-10', S('2026-11'));
  out.again = adm_paySave('x', '2026-11', out.d1.rows, '작성', S('2026-11'));
  out.d2 = adm_payList('x', '2026-11');
  out.d3 = adm_payList('x', '2026-12');
  try { var P = stlPnl_('2026-11', { drivers: [], company: {} }); out.pnl = [P.staff, P.staffWht, P.staffNet, P.staffN]; } catch (e) { out.pnlErr = String(e.message || e); }
  var ctx = bkContext_([{ date: '2026-12-10' }]);
  out.cls = bkClassify_({ io: '출금', amt: '-2369590', memo: '가족직원', kind: '' }, ctx);
  out.cls2 = bkClassify_({ io: '출금', amt: '-2369000', memo: '가족직원', kind: '' }, ctx);
  out.up = adm_payFileUp('x', '2026-11', { name: '대장.pdf', mime: 'application/pdf', data: Utilities.base64Encode('%PDF-1.4 test') });
  out.fl = adm_payList('x', '2026-11').files;
  out.get = out.fl.length ? adm_payFile('x', '2026-11', out.fl[0].id) : null;
  out.bad = adm_payFileUp('x', '2026-11', { name: 'x.exe', mime: 'application/x-msdownload', data: 'AAAA' });
} catch (e) { out.err = String(e.stack || e); }
requireAdmin_ = oa; JSON.stringify(out);`);
  if (a.err) console.log(a.err);
  const fam = (d) => d.rows.find((x) => x.name === '가족직원'), gen = (d) => d.rows.find((x) => x.name === '일반직원');
  ok(a.d0 && !a.d0.saved && a.d0.draft === 'staff' && fam(a.d0).base === 2300000, '1 처음 달은 직원 탭 월 급여로 초안');
  ok(a.s1.ok && fam(a.d1).net === 2369590 && fam(a.d1).ded === 130410, '2 실지급 = 지급 − 공제 (대장 2,369,590원과 같음)');
  ok(!fam(a.d1).warn.length && gen(a.d1).warn.join().includes('국민연금') && gen(a.d1).warn.join().includes('고용보험'), '3 특수관계자는 국민연금·고용보험 0원이 정상 · 일반 직원은 경고');
  ok(a.s2.ok && a.paid.ok && a.paid.n === 2, '4 확정 → 지급 완료 체크');
  ok(a.again && a.again.ok === false && /지급 완료/.test(a.again.msg), '5 지급 완료된 달은 고치지 못하게 막음');
  ok(a.d2.rows.every((x) => x.status === '지급완료' && x.paidAt === '2026-12-10'), '6 지급일 기록');
  ok(a.d3 && a.d3.draft === '2026-11' && fam(a.d3).net === 2369590 && fam(a.d3).status === '작성', '7 다음 달은 지난달 급여를 복사한 초안');
  ok(a.cls && a.cls.cat === '직원 급여' && a.cls.status === '자동', '8 통장 출금이 실지급과 같으면 「직원 급여」 자동 분류 (예전: 3.3%로 계산해 「확인」)');
  ok(a.cls2 && a.cls2.status !== '자동', '9 금액이 다르면 자동으로 보지 않음');
  ok(a.pnl && a.pnl[0] === 4500000 && a.pnl[1] === 33520 + 3350 + 20000 + 2000 && a.pnl[2] === 2369590 + 1896660 && a.pnl[3] === 2, '10-0 손익: 직원 인건비 = 급여 메뉴 금액 (예전: 3.3%로 계산) ' + JSON.stringify(a.pnl || a.pnlErr));
  ok(a.up && a.up.ok && a.fl.length === 1 && a.get && a.get.ok && a.get.mime === 'application/pdf', '10 급여대장 PDF 보관 · 열기');
  ok(a.bad && a.bad.ok === false, '11 PDF · 사진 · 엑셀 말고는 못 올림');
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
