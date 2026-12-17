// S775 캠프 운영 종료일: 마지막 운영일 다음 날부터 지금 고르는 목록(품앗이 등록 · 지원 가능 · 공지 · 계정)에서 빠지고, 새 품앗이는 막힘 · 지난 기록은 그대로
//  준비: SB_OUT=<out> node sbtest/_uisrv.js 를 띄운 뒤 실행
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_, op = pmUser_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var tk = 't';
  var drv = readAll_(SH.DRIVERS).filter(function (o) { return o.id && o.status === ST.ACTIVE; });
  var who = drv[0].id; pmUser_ = function () { return { id: String(who) }; };
  var mk = adm_campSave(tk, { name: '끝남9캠프', address: '', memo: '', rot: 'D1,D2,F3' }).camp, cid = mk.id;
  var names = function (l) { return (l || []).map(function (c) { return c.name || c; }); };
  var has = function (l) { return names(l).some(function (n) { return String(n).indexOf('끝남9') >= 0; }); };
  out.before = { form: has(api_pmForm(tk).camps), notice: has(adm_noticeList(tk).camps) };
  // 종료일 = 어제 → 오늘부터 빠짐
  var y = ymd_(new Date(Date.now() - 86400000)), t2 = ymd_(new Date(Date.now() + 86400000));
  var cc = readAll_(SH.CAMPS).filter(function (c) { return c.id === cid; })[0];
  var sv = adm_campSave(tk, { id: cid, name: cc.name, address: '', memo: '', endDate: y });
  out.saved = sv.camp.endDate === y;
  out.after = { form: has(api_pmForm(tk).camps), notice: has(adm_noticeList(tk).camps), acc: has(adm_accList(tk).camps) };
  out.master = master_().camps.some(function (c) { return c.id === cid && c.endDate === y; }); // 지난 기록용 마스터에는 남음
  try { api_pmSave(tk, { campId: cid, date: t2, kind: '주간', route: '901A', price: '1100' }); out.pmNew = 'no-fail'; } catch (e) { out.pmNew = String(e.userMsg || e.message); }
  var r1 = api_pmSave(tk, { campId: cid, date: t2, kind: '주간', route: '901A', price: '1100' }); out.pmNewR = r1 && r1.ok === false ? r1.msg : JSON.stringify(r1).slice(0, 80);
  // 종료일 = 오늘 → 오늘까지는 운영 중
  adm_campSave(tk, { id: cid, name: cc.name, address: '', memo: '', endDate: ymd_(new Date()) });
  out.today = has(api_pmForm(tk).camps);
  // 잘못된 날짜 · 비우면 운영 중
  out.bad = adm_campSave(tk, { id: cid, name: cc.name, address: '', memo: '', endDate: '11/23' });
  adm_campSave(tk, { id: cid, name: cc.name, address: '', memo: '', endDate: '' });
  out.cleared = has(api_pmForm(tk).camps) && readAll_(SH.CAMPS).filter(function (c) { return c.id === cid; })[0].endDate === '';
  // endDate 를 안 보내면 그대로 둠
  adm_campSave(tk, { id: cid, name: cc.name, address: '', memo: '', endDate: y });
  adm_campSave(tk, { id: cid, name: cc.name, address: '', memo: '' });
  out.keep = campEndOf_(readAll_(SH.CAMPS).filter(function (c) { return c.id === cid; })[0]) === y;
  // 지원 가능 정보에 종료 캠프는 저장 안 함
  try { var av = api_pmAvailSave(tk, [], '', { campId: cid, crew: '1인', price: '1100', pay: '당일지급' }); out.avail = av; } catch (e) { out.avail = String(e.userMsg || e.message); }
  out.availMine = has(api_pmAvailMine(tk).camps);
  // (S775-2) 배차일 기준: 내일 끝나는 캠프 → 모레 일감은 막힘 · 성과 목록에 종료 캠프 이름
  var t3 = ymd_(new Date(Date.now() + 2 * 86400000));
  adm_campSave(tk, { id: cid, name: cc.name, address: '', memo: '', endDate: t2 });
  out.formTmr = has(api_pmForm(tk).camps);
  var r2 = api_pmSave(tk, { campId: cid, date: t3, kind: '주간', route: '901A', price: '1100' }); out.pmAfter = r2 && r2.ok === false ? r2.msg : 'saved';
  adm_campSave(tk, { id: cid, name: cc.name, address: '', memo: '', endDate: y });
  out.ce = { sla: adm_slaList(tk, 24).campEnded, fb: adm_fbList(tk).campEnded, rp: adm_perfList(tk, 16).campEnded };
} catch (e) { out.err = String(e && e.stack || e); }
requireAdmin_ = oa; pmUser_ = op;
JSON.stringify(out);`);
  console.log(JSON.stringify(a).slice(0, 1500));
  ok(!a.err, '오류 없음 ' + (a.err || ''));
  ok(a.before && a.before.form && a.before.notice, '종료 전: 품앗이 · 공지 목록에 있음');
  ok(a.saved, '종료일 저장');
  ok(a.after && !a.after.form && !a.after.notice && !a.after.acc, '종료 다음 날부터: 품앗이 · 공지 · 계정 목록에서 빠짐');
  ok(a.master, '마스터(지난 기록)에는 그대로 남음');
  ok(/운영 종료일/.test(a.pmNew + ' ' + a.pmNewR), '종료 캠프로 새 품앗이 막힘');
  ok(a.today === true, '종료일 당일까지는 운영 중');
  ok(a.bad && a.bad.ok === false && /운영 종료일/.test(a.bad.msg), '잘못된 날짜 막음');
  ok(a.cleared, '비우면 다시 운영 중');
  ok(a.keep, 'endDate 를 안 보내면 그대로');
  ok(a.availMine === false, '지원 가능 캠프 목록에서도 빠짐');
  ok(!a.avail || a.avail.ok !== false || !/캠프/.test(a.avail.msg || ''), '지원 가능 저장은 종료 캠프만 빼고 진행 ' + JSON.stringify(a.avail).slice(0, 120));
  ok(a.formTmr === true, '내일 끝나는 캠프는 오늘 품앗이 목록에 있음');
  ok(/운영 종료일/.test(a.pmAfter || ''), '종료일 뒤 배차일 품앗이는 막힘 ' + a.pmAfter);
  ok(a.ce && ['sla', 'fb', 'rp'].every((k) => (a.ce[k] || []).includes('끝남9')), '수행률 · SLA · 가중요인 목록에 종료 캠프 이름 ' + JSON.stringify(a.ce));
})();
