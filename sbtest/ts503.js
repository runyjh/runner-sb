// (S503) 용차업체 하루 보장: 보장 건수만 적고 보장 금액 · 지급 단가를 둘 다 비우면 보장이 말없이 0원 → 저장할 때 「보장 금액을 적어 주세요」로 막음 (대표 2026-12-03 「제안대로」)
//  사용: node sbtest/ts503.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const save = (r) => s.J("adm_stlTableSave(" + T + ", 'vendors', '', " + JSON.stringify([Object.assign({ name: '히어로용차', ids: 'hero1@df', ins: 'N', status: '사용' }, r)]) + ", '')");
const r1 = save({ price: '', guarQty: '200', guarAmt: '' });
ok(r1.ok === false && /보장 금액을 적어 주세요/.test(r1.msg || ''), '1 보장 건수만 있고 금액 · 단가가 없으면 막음 — ' + (r1.msg || JSON.stringify(r1).slice(0, 120)));
const r2 = save({ price: '', guarQty: '200', guarAmt: '264000' });
ok(r2.ok === true, '2 보장 금액을 적으면 저장 (' + (r2.msg || 'ok') + ')');
const r3 = save({ price: '1320', guarQty: '200', guarAmt: '' });
ok(r3.ok === true, '3 지급 단가가 있으면 보장 금액을 비워도 저장 (보장 건수 × 지급 단가)');
const r4 = save({ price: '', guarQty: '', guarAmt: '' });
ok(r4.ok === true, '4 보장을 안 쓰는 업체는 그대로 저장');
ok.end();
