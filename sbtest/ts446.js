// (S446) 올인원 정산서(용차업체): 「일한 기사」 표 제목이 「정산은 메인 아이디 ○○용차 으로」(업체 이름을 아이디처럼 · 조사 어긋남) ·
//  업체 줄이 늘 「(서브)」로 보임(용차업체 아이디는 모두 메인) → 「정산은 용차업체 ○○용차 앞으로」 · 업체 정산서에서는 메인/서브 딱지 없음. 기사 정산서는 그대로
//  사용: node sbtest/ts446.js <runner-allinone 폴더>
const { read, report } = require('./_fakedom.js');
const ad = read(process.argv[2], 'Admin.html'), ok = report();
const a0 = ad.indexOf("((s.workers || []).some((w) => !w.owner) ? '<h4>일한 기사"), a1 = ad.indexOf("</tbody></table>' : '')", a0) + "</tbody></table>' : '')".length;
const f = new Function('s', 'd', 'esc', 'wn', 'return ' + ad.slice(a0, a1) + ';');
const esc = (x) => String(x), wn = (n) => String(n);
const W = (name, cids, owner) => ({ name, cids, days: 2, qty: 390, amt: 514800, owner: !!owner });
const v = f({ workers: [W('히어로용차 (용차업체)', ['hero1@df', 'hero2@df'])] }, { vendor: '히어로용차', cid: '히어로용차' }, esc, wn);
ok(a0 > 0 && /정산은 용차업체 히어로용차 앞으로\)/.test(v) && !/메인 아이디/.test(v) && !/ 으로\)/.test(v), '1 용차업체 정산서: 「정산은 용차업체 ○○ 앞으로」 (예전: 메인 아이디 히어로용차 으로)');
ok(!/\(서브\)/.test(v) && !/\(메인\)/.test(v) && /<td>히어로용차 \(용차업체\)<\/td><td>hero1, hero2<\/td>/.test(v), '2 용차업체 줄에 「(서브)」 딱지 없음');
const g = f({ workers: [W('기사A', ['adrv01@df'], true), W('기사B', ['asub01@df'])] }, { vendor: '', cid: 'adrv01@df' }, esc, wn);
ok(/정산은 메인 아이디 adrv01 으로\)/.test(g) && /기사A <small class="sub">\(메인\)<\/small>/.test(g) && /기사B <small class="sub">\(서브\)<\/small>/.test(g), '3 기사 정산서는 예전 그대로 (메인 아이디 · 메인/서브 딱지)');
ok.end();
