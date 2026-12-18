// (S792) 품앗이 시점별 단가: 다음 주 · 이번 주 · N일 전 · 당일 (가까운 단계 먼저) · 다시 올려도 처음 단계 · 기사 단가 올리기 막기
//  사용: node sbtest/ts792.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
const at = (d, t) => KDate.__setClock(() => Date.parse(d + 'T' + t + ':00+09:00'));
at('2026-12-14', '09:00'); fresh().ensureColumns_();
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ev("appendObj_(SH.DRIVERS, { id: 'D1', name: '기사1', status: ST.ACTIVE }); 1");
const put = (o) => ev("(function(){" + Object.keys(o).map((k) => "appSetPut_('" + k + "', '" + o[k] + "', '');").join('') + "_props = null; return 1; })()");
put({ pmUrgOn: 'ON', pmUrgCut: '19:00', pmUrgAdd: '400', pmPrice: '1100', pmUrgDays: '1', pmUrgBy: '맡긴 쪽' }); // 운영과 같은 설정 · 시점별 값은 기본 (이번 주 +100 · 2일 전 +200)
const st = (d) => { const u = J("pmUrgOf_('" + d + "')"); return u ? u.st + ' ' + u.add : '없음'; };
// 12-14 (월) 09:00 · 쿠팡 주 12/13(일)~12/19(토)
ok(st('2026-12-14') === '당일 400', '1 오늘 일감 = 당일 +400 (' + st('2026-12-14') + ')');
ok(st('2026-12-15') === '2일 전 200' && st('2026-12-16') === '2일 전 200', '2 내일 · 모레 = 2일 전 +200 (19시 전) (' + st('2026-12-15') + ' / ' + st('2026-12-16') + ')');
ok(st('2026-12-17') === '이번 주 100' && st('2026-12-19') === '이번 주 100', '3 같은 주(목 · 토) = 이번 주 +100');
ok(st('2026-12-20') === '없음' && st('2026-12-28') === '없음', '4 다음 주(일)부터 = 기본 단가');
ok(st('2026-12-13') === '없음', '5 지난 날짜(다음 날 07:00 지남) = 없음');
at('2026-12-14', '19:00'); ok(st('2026-12-15') === '당일 400', '6 전날 19:00 부터 내일 일감 = 당일');
at('2026-12-19', '10:00'); ok(st('2026-12-21') === '2일 전 200' && st('2026-12-20') === '2일 전 200' && st('2026-12-22') === '없음', '7 토요일에 다음 주 일 · 월 = 2일 전 (PDD 기준) · 화 = 기본 (' + st('2026-12-21') + ')');
at('2026-12-14', '09:00');
const tt = J('pmTierTable_()'); ok(tt && tt.rows.map((x) => x.n + x.p).join(',') === '다음 주1100,이번 주1200,2일 전1300,당일1500', '8 안내표 1,100 · 1,200 · 1,300 · 1,500 (' + JSON.stringify(tt) + ')');
const a = J("pmUrgAsk_('2026-12-17', 1100)"); ok(a && a.code === 'URG' && a.st === '이번 주' && a.total === 1200 && /이번 주 일감/.test(a.msg) && !/배차가 어려울/.test(a.msg), '9 이번 주 확인 문구 (' + (a && a.msg) + ')');
const m = {}, mp = J("(function(){ const s = {}; const m = pmUrgMap_(undefined, s); return [m, s]; })()");
ok(mp[0]['2026-12-17'] === 100 && mp[1]['2026-12-17'] === '이번 주' && mp[1]['2026-12-14'] === '당일' && !mp[0]['2026-12-20'], '10 날짜별 미리 보기에 단계 이름');
// 다시 올려도 처음 단계 (취소 후 늦게 다시 올려 단가 올리기 막음)
ev("appendObj_(SH.PJOB, { id: 'J1', status: PST.CANCEL, posterId: 'D1', date: '2026-12-15', route: '527A', urg: 100, urgSt: '이번 주' }); appendObj_(SH.PJOB, { id: 'J2', status: PST.CANCEL, posterId: 'D1', date: '2026-12-16', route: '527B', urg: '' }); 1");
at('2026-12-14', '20:00');
const k1 = J("pmUrgKeep_(pmUrgOf_('2026-12-15'), 'D1', '2026-12-15', '527A')"); ok(k1 && k1.add === 100 && k1.st === '이번 주', '11 먼저 올린 일감(이번 주 +100)이 있으면 당일이 돼도 +100 (' + JSON.stringify(k1) + ')');
{ let m = ''; try { J("pmUrgKeep_(pmUrgOf_('2026-12-15'), 'D1', '2026-12-15', '527AB')"); } catch (e) { m = String(e && e.message || e); } ok(/노선을 나눠서 따로 올려/.test(m), '11b (S792-8 · Codex) 단가가 다른 글자(527A 이번 주 · 527B 당일)를 묶으면 막음 (' + m.slice(0, 60) + ')'); }
ok(J("pmUrgKeep_(pmUrgOf_('2026-12-16'), 'D1', '2026-12-16', '527B')") === null, '12 먼저 올린 일감이 기본 단가였으면 다시 올려도 기본');
ok(J("pmUrgKeep_(pmUrgOf_('2026-12-16'), 'D1', '2026-12-16', '528A')").add === 200 && J("pmUrgKeep_(pmUrgOf_('2026-12-16'), 'D2', '2026-12-16', '527B')").add === 200, '13 다른 노선 · 다른 기사는 그대로');
// 단가 직접 올리기 막기
const blk = (p, o) => ev("(function(){ try { pmPriceUpBlock_(" + p + (o !== undefined ? ", " + o : '') + "); return 'ok'; } catch (e) { return 'X ' + e.message; } })()");
ok(blk(1300) === 'ok', '14 기본(허용)이면 올려도 됨');
put({ pmPriceUp: 'OFF' });
ok(/^X 단가는 기본 1,100원/.test(blk(1200)) && blk(1100) === 'ok' && blk(1000) === 'ok', '15 막으면 기본 단가보다 높게 못 올림 (' + blk(1200) + ')');
ok(blk(1300, "'1300'") === 'ok' && /^X/.test(blk(1400, "'1300'")), '16 고칠 때는 예전 단가까지 그대로');
put({ pmPriceUp: 'ON', pmTierWk: '0', pmTier2: '0' }); at('2026-12-14', '09:00');
ok(st('2026-12-17') === '없음' && st('2026-12-15') === '없음' && st('2026-12-14') === '당일 400', '17 시점별 단계를 비우면(0) 예전처럼 당일 할증만');
put({ pmUrgOn: 'OFF' }); ok(J('pmTierTable_()') === null && st('2026-12-14') === '없음', '18 모두 끄면 안내표도 없음');
put({ pmUrgOn: 'ON', pmTierWk: '100', pmTier2: '300', pmTier2Days: '3' });
ok(st('2026-12-17') === '3일 전 300' && J('pmTierTable_()').rows[2].n === '3일 전', '19 N일 전 일수 · 금액 설정대로');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
