// S381 노선관리 › 협상·수수료: 매년 본사 원청단가 협상 — 기준 연도 정산서(마지막 달 단가 · 수량, 라우트 코드별)와 새 단가 비교 · 수수료 % · 협상안 저장 · 지금 반영 / 적용 시작일 새벽 자동 반영
//  정적 검사 · 브라우저 시험은 ts381-browser.js (로컬 시험 서버 9항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
ok(/NEGO: 'price_nego'/.test(eng) && /newP1: '새 원청단가'/.test(eng) && /baseMonth: '기준 정산월'/.test(eng), '1 협상안 시트 (연도 · 라우트 · 기준 단가 · 기준 정산월 · 새 원청단가 · 수수료)');
ok(/function adm_priceSave\(token, campId, rows\) \{\s*return run_\(function \(\) \{ return priceSaveCore_\(requireAdmin_\(token\), campId, rows\); \}\);/.test(eng) && /function priceSaveCore_\(a, campId, rows\)/.test(eng), '2 단가 저장은 한 본체 (관리자 저장 · 협상안 반영 같은 검사 · 잠금)');
ok(/function adm_negoBase\(/.test(eng) && /function adm_negoGet\(/.test(eng) && /function adm_negoSave\(/.test(eng) && /function adm_negoApply\(/.test(eng), '3 서버 함수 4개 (기준 · 협상안 읽기 · 저장 · 반영)');
ok(/negoAutoApply_\(\); \} catch \(e\) \{ softFail_\('원청단가 협상안 자동 반영 실패'/.test(eng), '4 새벽 정리 때 적용 시작일 된 협상안 자동 반영 (실패해도 정리는 계속)');
ok(/'adm_negoBase', 'adm_negoGet'/.test(eng) || (/'adm_negoBase'/.test(eng) && /'adm_negoGet'/.test(eng)), '5 읽기 함수는 빠른 읽기 목록');
ok(/data-rtv="fee"><i>💹<\/i>협상·수수료</.test(adm) && /id="rtvFee"/.test(adm), '6 단가·물량 옆 「협상·수수료」 탭');
ok(/id="ngStart"/.test(adm) && /id="ngAuto"/.test(adm) && /id="ngSave"/.test(adm) && /id="feApply"/.test(adm) && /id="ngBulkGo"/.test(adm), '7 적용 시작일 · 자동 반영 · 협상안 저장 · 지금 반영하기 · 일괄');
ok(/저장하지 않은 협상안이 있습니다/.test(adm), '8 저장 안 한 협상안이 있으면 탭 옮길 때 확인');
ok(!/adm_feeVolumes/.test(eng + adm), '9 예전 수수료 탭 함수 없음');
