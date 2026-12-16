// S745 원청단가 보호: 기사앱으로 원청단가가 나가거나 거꾸로 셀 수 있는 길 막기
//  ① 품앗이 단가 제안(api_pmPrice): 내 캠프만  ② (S745-5 로 풀림) 원청과 같은 기사 단가도 저장 · 그대로 보냄 (러너 결정 12-16)
//  ③ 수수료 % 그대로 (0% 도 됨)  ④ 정산 방식 「원청단가」는 대표만 · 대표 아닌 기사에게 원청 정산서 안 보냄  ⑤ 낮은 단가 안내에 노선 단가 숫자 없음
//  준비: SB_OUT=<out> node sbtest/_uisrv.js 를 띄운 뒤 실행
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_, ou = pmUser_, ow = pmWorkDays_;
var err = function (f) { try { f(); return ''; } catch (e) { return String(e && (e.userMsg || e.message) || e); } };
try {
  var AD = readAll_(SH.ADMINS).filter(function (x) { return x.id; }); var A1 = { name: '시험관리', id: String(AD[0] ? AD[0].id : 'a1'), loginId: 'adm1' };
  requireAdmin_ = function () { return A1; };
  var camps = master_().camps.filter(function (c) { return !c.parent && !isStaffCamp_(c.name); });
  var cA = camps[0], cB = camps.filter(function (c) { return c.id !== cA.id && c.parent !== cA.id; })[0];
  out.camps = [!!cA, !!cB];
  var drv = readAll_(SH.DRIVERS).filter(function (d) { return d.id && d.name && d.status === ST.ACTIVE; })[0];
  var keep = { schCampId: drv.schCampId || '', schCamp: drv.schCamp || '', title: drv.title || '', driverType: drv.driverType || '' };
  writeFields_(SH.DRIVERS, drv._row, { schCampId: cA.id, schCamp: cA.name, title: '', driverType: '고정' }); forgetDriver_(drv);
  var who = drv.id; pmUser_ = function () { return { id: String(who) }; }; pmWorkDays_ = function () { return {}; };
  // 단가 저장
  out.save1 = err(function () { priceSaveCore_(A1, cA.id, [{ num: '951', level: 2, value: 'A', p1: 1000, p2: 800, p3: 850, p4: 900, p5: 950 }]); });
  priceSaveCore_(A1, cB.id, [{ num: '951', level: 2, value: 'A', p1: 1100, p2: 880, p3: 870, p4: 990, p5: 1050 }]);
  out.same = err(function () { priceSaveCore_(A1, cA.id, [{ num: '951', level: 2, value: 'A', p1: 1000, p2: 800, p3: 850, p4: 1000, p5: 950 }]); });
  out.sameNew = err(function () { priceSaveCore_(A1, cA.id, [{ num: '952', level: 2, value: 'B', p1: 1000, p2: 1000 }]); });
  out.fee = err(function () { priceSaveCore_(A1, cA.id, [{ num: '951', level: 2, value: 'A', p1: 1000, p2: 800, p3: 850, p4: 900, p5: 950, fee: '10' }]); }); // (S745-3) 수수료 % 는 그대로 씀
  out.feeP2 = readAll_(SH.PRICES).filter(function (o) { return o.campId === cA.id && String(o.num) === '951'; }).map(function (o) { return [String(o.p2), String(o.fee)]; })[0];
  // (S745-4) 수수료 10% 줄을 전체 단가표처럼(수수료 안 보냄) 원청 900 으로 내리면 고정단가 810 으로 다시 계산 → 막히지 않음
  out.feeLower = err(function () { priceSaveCore_(A1, cA.id, [{ num: '951', level: 2, value: 'A', p1: 900, p2: 900, p3: 850, p4: 880, p5: 950 }]); });
  out.feeLowerP2 = readAll_(SH.PRICES).filter(function (o) { return o.campId === cA.id && String(o.num) === '951'; }).map(function (o) { return String(o.p2); })[0];
  // 다른 줄이 막혀도 앞 줄이 먼저 저장되지 않음
  var before = JSON.stringify(readAll_(SH.PRICES).filter(function (o) { return o.campId === cA.id; }).map(function (o) { return [o.num, o.p1, o.p2, o.p4]; }));
  out.partial = err(function () { priceSaveCore_(A1, cA.id, [{ num: '953', level: 2, value: 'C', p1: 1300, p2: 950 }, { num: '954', level: 2, value: 'D', p1: 1000, p4: 1000 }]); });
  out.partialSame = before === JSON.stringify(readAll_(SH.PRICES).filter(function (o) { return o.campId === cA.id; }).map(function (o) { return [o.num, o.p1, o.p2, o.p4]; }));
  priceSaveCore_(A1, cA.id, [{ num: '951', level: 2, value: 'A', p1: 1000, p2: 800, p3: 850, p4: 900, p5: 950, fee: '10' }]);
  out.fee0 = err(function () { priceSaveCore_(A1, cA.id, [{ num: '951', level: 2, value: 'A', p1: 1000, p2: 800, p3: 850, p4: 900, p5: 950, fee: '0' }]); });
  priceSaveCore_(A1, cA.id, [{ num: '951', level: 2, value: 'A', p1: 1000, p2: 800, p3: 850, p4: 900, p5: 950, fee: '' }]);
  out.fee0P2 = readAll_(SH.PRICES).filter(function (o) { return o.campId === cA.id && String(o.num) === '951'; }).map(function (o) { return String(o.p2); })[0];
  out.feeEmpty = err(function () { priceSaveCore_(A1, cA.id, [{ num: '951', level: 2, value: 'A', p1: 1000, p2: 800, p3: 850, p4: 900, p5: 950, fee: '' }]); });
  // 예전부터 품앗이단가 = 원청인 줄 (시트에 직접 있던 것처럼)
  var row = readAll_(SH.PRICES).filter(function (o) { return o.campId === cA.id && String(o.num) === '951'; })[0];
  writeFields_(SH.PRICES, row._row, { p4: '1000' }); bumpMaster_();
  out.p = api_pmPrice('t', cA.id, '951A', '');
  out.pOther = api_pmPrice('t', cB.id, '951A', '');
  out.keepOk = err(function () { priceSaveCore_(A1, cA.id, [{ num: '953', level: 2, value: 'C', p1: 1200, p2: 900 }]); }); // 그대로인 줄은 묻지 않음
  out.keepRow = err(function () { priceSaveCore_(A1, cA.id, [{ num: '951', level: 2, value: 'A', p1: 1000, p2: 800, p3: 850, p4: 1000, p5: 950 }]); }); // 안 바뀐 줄을 같이 보내도 통과
  writeFields_(SH.PRICES, row._row, { p4: '1000', p2: '1000' }); bumpMaster_();
  out.pBoth = api_pmPrice('t', cA.id, '951A', '');
  writeFields_(SH.PRICES, row._row, { p4: '900', p2: '800' }); bumpMaster_();
  out.pNormal = api_pmPrice('t', cA.id, '951A', '');
  // 직함자: 다른 캠프도
  writeFields_(SH.DRIVERS, drv._row, { title: '운영자' }); forgetDriver_(drv);
  out.pStaff = api_pmPrice('t', cB.id, '951A', '');
  writeFields_(SH.DRIVERS, drv._row, { title: '' }); forgetDriver_(drv);
  // 출근 캠프(스케줄)로 다른 캠프
  pmWorkDays_ = function () { return { '2026-12-20': { campId: cB.id, route: '951A', cell: '' } }; };
  out.pWork = api_pmPrice('t', cB.id, '951A', '');
  pmWorkDays_ = function () { return {}; };
  // 낮은 단가 안내: 숫자 없음
  out.low = pmLowPriceNote_(cA.id, '951A', 500);
  out.high = pmLowPriceNote_(cA.id, '951A', 5000);
  out.min = pmBelowMinMsg_(900); out.pmMin = PM_MIN;
  // 정산 방식 원청단가
  out.modeDrv = err(function () { driverFields_({ stlMode: '원청단가' }, { title: '', driverType: '고정' }); });
  out.modeCeo = err(function () { driverFields_({ stlMode: '원청단가' }, { title: '대표' }); });
  out.titleOff = err(function () { driverFields_({ title: '' }, { title: '대표', stlMode: '원청단가' }); });
  out.modeNone = err(function () { driverFields_({ stlMode: '' }, { title: '' }); });
  // 일시단가
  var D = stlDrivers_();
  out.tmpFn = typeof stlTmpP1Hit_ + typeof rpIsP1_ + typeof rpSameAsP1_; // (S745-5) 같은 값 검사 함수 없앰
  out.tmpSave = (function () { var r = adm_stlTableSave('t', 'tmp', '', stlRead_('stl_tmp').map(function (r) { return { name: r.name, driverId: r.driverId, from: r.from, to: r.to, price: r.price, routes: r.routes, memo: r.memo }; }).concat([{ name: drv.name, driverId: drv.id, from: '2026-12-01', to: '2026-12-31', price: '1000', routes: '951A' }])); return r && r.ok === false ? String(r.msg) : 'saved'; })();
  // 정산서
  out.slip = [stlHasP1_({ row: { ceo: true } }), stlHasP1_({ row: {}, routes: { a: { how: '고정' } } }), stlHasP1_({ row: {}, routes: { a: { how: '원청' } } }), stlHasP1_({ row: { mode: '원청단가' } })];
  writeFields_(SH.DRIVERS, drv._row, keep); forgetDriver_(drv);
} catch (e) { out.err = String(e && e.stack || e); }
requireAdmin_ = oa; pmUser_ = ou; pmWorkDays_ = ow;
JSON.stringify(out);`);
  if (a.err) { console.log(a.err); ok(false, '실행 오류'); return; }
  ok(a.camps[0] && a.camps[1], '캠프 둘');
  ok(a.save1 === '', '보통 단가 저장 ' + a.save1);
  ok(a.same === '', '(S745-5) 품앗이단가 = 원청이어도 저장됨: ' + a.same);
  ok(a.sameNew === '', '(S745-5) 새 줄 고정단가 = 원청이어도 저장됨: ' + a.sameNew);
  ok(a.fee === '' && a.feeP2[0] === '900' && a.feeP2[1] === '10', '(S745-3) 수수료 % 는 그대로: 고정단가 = 원청 × 90% ' + JSON.stringify(a.feeP2));
  ok(a.feeLower === '' && a.feeLowerP2 === '810', '(S745-4) 수수료 줄 원청을 옛 고정단가로 내려도 다시 계산된 값으로 검사: ' + a.feeLower + ' ' + a.feeLowerP2);
  ok(a.partial === '' && !a.partialSame, '(S745-5) 원청과 같은 줄이 섞여도 두 줄 모두 저장: ' + a.partial);
  ok(a.fee0 === '' && a.fee0P2 === '800', '(S745-5) 수수료 0% 도 막지 않음 (0% = 수수료 없음 · 보낸 고정단가 그대로, S745 이전과 같음): ' + a.fee0 + ' ' + a.fee0P2);
  ok(a.feeEmpty === '', '수수료 칸이 비어 있으면 그대로 저장');
  ok(a.p.ok && a.p.price === '1000', '(S745-5) 품앗이단가 = 원청이어도 품앗이단가 그대로: ' + JSON.stringify(a.p));
  ok(a.pOther.ok && a.pOther.price === '', '다른 캠프 단가는 안 줌: ' + JSON.stringify(a.pOther));
  ok(a.keepOk === '', '원청과 같은 줄이 있어도 다른 줄 저장은 됨 ' + a.keepOk);
  ok(a.keepRow === '', '안 바뀐 줄은 묻지 않음 ' + a.keepRow);
  ok(a.pBoth.price === '1000', '(S745-5) 둘 다 원청과 같아도 그대로: ' + a.pBoth.price);
  ok(a.pNormal.price === '900', '보통은 품앗이단가 900: ' + a.pNormal.price);
  ok(a.pStaff.price === '990', '직함자는 다른 캠프도: ' + a.pStaff.price);
  ok(a.pWork.price === '990', '스케줄 출근 캠프도: ' + a.pWork.price);
  ok(a.low === '', '(S745-6) 노선 단가와 견주는 낮은 단가 안내 없음: ' + a.low);
  ok(/너무 높습니다/.test(a.high) && !/850|800|1,100/.test(a.high), '(S745-6) 너무 높은 단가 확인만 · 노선 단가 숫자 없음: ' + a.high);
  ok(a.min === '건당 단가 900원: 1,000원보다 낮게 올릴 수 없어요.' && a.pmMin === 1000, '(S745-6) 최저 1,000원 안내: ' + a.min);
  ok(/대표/.test(a.modeDrv), '기사에게 원청단가 정산 방식 막음');
  ok(a.modeCeo === '', '대표는 됨');
  ok(/대표/.test(a.titleOff), '원청단가 정산인 대표의 직함을 빼면 막음');
  ok(a.modeNone === '', '기본 정산은 그대로');
  ok(a.tmpFn === 'undefinedundefinedundefined', '(S745-5) 같은 값 검사 함수 없음: ' + a.tmpFn);
  ok(a.tmpSave === 'saved', '(S745-5) 일시단가 = 원청이어도 표 저장됨: ' + a.tmpSave.slice(0, 80));
  ok(JSON.stringify(a.slip) === '[true,false,true,true]', '원청 정산서 판별 ' + JSON.stringify(a.slip));
})();
