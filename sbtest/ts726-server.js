// (S726) 「자료 올리기」 올린 기록 한 곳: 통장 내역 · 급여대장 · 홈택스 대조도 수집 · 업로드 기록(mail_log)에 「직접 올림」 한 줄씩 남는다
//  준비: SEED=./seed-big.js SB_OUT=<out> node sbtest/_uisrv.js 를 띄운 뒤 실행
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1', role: 'owner' }; };
try {
  if (!props_().ROOT_FOLDER_ID) { PropertiesService.getScriptProperties().setProperty('ROOT_FOLDER_ID', DriveApp.createFolder('root').getId()); _props = null; }
  var logs = function () { return readAll_(SH.MAILLOG).filter(function (o) { return String(o.from).indexOf('직접 올림') === 0; }).map(function (o) { return o.file + '|' + o.detail + '|' + o.status + '|' + o.from; }); };
  out.n0 = logs().length;
  var month = '2026-11';
  out.month = month;
  var r1 = adm_bankSave('t', { rows: [{ key: 'k726a', date: month + '-10', acct: '1234', memo: '시험 입금', inAmt: 1000, outAmt: 0, bal: 1000, cat: '', ref: '' }, { key: 'k726b', date: month + '-11', acct: '1234', memo: '시험 출금', inAmt: 0, outAmt: 500, bal: 500, cat: '', ref: '' }] });
  out.bank = r1 && r1.ok; out.bankMsg = r1 && r1.msg; out.l1 = logs();
  var r0 = null; try { r0 = adm_bankSave('t', { rows: [] }); } catch (e) { r0 = { ok: false }; }
  out.bankEmpty = r0 && r0.ok; out.n1b = logs().length;
  var r2 = adm_payFileUp('t', month, { name: '급여대장.pdf', mime: 'application/pdf', data: Utilities.base64Encode('%PDF-1.4 test') });
  out.pay = r2 && r2.ok; out.payMsg = r2 && r2.msg; out.l2 = logs();
  var r2b = adm_payFileUp('t', month, { name: 'x.txt', mime: 'text/plain', data: 'eA==' });
  out.payBad = r2b && r2b.ok; out.n2b = logs().length;
  var TR = [{ biz: '1234567890', name: '시험상회', ceo: '시험', amt: 110000, supply: 100000, tax: 10000, date: month + '-28', no: 'N1' }];
  var r3 = adm_stlTaxCheck('t', month, TR, true); out.dry = r3 && r3.ok; out.dryMsg = r3 && r3.msg; out.n3 = logs().length;
  var r4 = adm_stlTaxCheck('t', month, TR, false); out.tax = r4 && r4.ok; out.taxMsg = r4 && r4.msg; out.l4 = logs();
} catch (e) { out.err = String(e && e.stack || e); }
requireAdmin_ = oa; JSON.stringify(out);`);
  if (a.err) console.log(a.err);
  const has = (L, re) => (L || []).some((x) => re.test(x));
  ok(a.bank === true && has(a.l1, /^통장 내역 올림\|2줄\|.*직접 올림 · 시험$/) && a.l1.length === a.n0 + 1, '1 통장 내역 저장 → 기록 한 줄 (' + (a.l1 || []).slice(-1) + ' · ' + a.bankMsg + ')');
  ok(a.bankEmpty !== true && a.n1b === a.n0 + 1, '2 저장할 줄이 없으면 기록도 없음');
  ok(a.pay === true && has(a.l2, /^11월 급여대장 올림\|급상여대장_2026-11_1\.pdf\|/) && a.l2.length === a.n0 + 2, '3 급여대장 올림 → 기록 한 줄 (' + (a.l2 || []).slice(-1) + ' · ' + a.payMsg + ')');
  ok(a.payBad !== true && a.n2b === a.n0 + 2, '4 받지 않는 파일은 기록 없음');
  ok(a.dry === true && a.n3 === a.n0 + 2, '5 홈택스 미리 보기(저장 전)는 기록 없음 (' + a.dry + ' · ' + a.dryMsg + ')');
  ok(a.tax === true && has(a.l4, /^11월 홈택스 계산서 대조\|1줄\|/) && a.l4.length === a.n0 + 3, '6 홈택스 대조 저장 → 기록 한 줄 (' + a.tax + ' · ' + a.taxMsg + ' · ' + (a.l4 || []).slice(-1) + ')');
})();
