// S583: 올인원 — 처음 여는 화면을 못 받았을 때(끊김 · 서버 거절) 「불러오는 중…」 · 빙글빙글 표시가 그대로 남던 8곳 (홈 오늘 현황 · 기사스케줄 표 · 노선관리 목록 · 물량 줄 · 어드민 업로드 표(빈 창) · 정산 통장 잔액 · 조정 카드 · 확인 기록의 휴대폰 알림 기록)
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
(async () => {
  // 1) 홈 오늘 현황
  const dl = F.fnSrc(ad, 'function dhLoad(fresh) {'), dh = F.fnSrc(ad, 'function dhHtml() {');
  ok(!!dl && !!dh, '코드 조각: 홈 오늘 현황');
  for (const mode of ['cut', 'no', 'ok']) {
    const B = { DHD: { a: null, s: null, more: false, at: 0 }, paints: 0, keepP: { get: () => null, set: () => {} }, setTimeout: () => 0, dhPaint: () => { B.paints++; } };
    B.api = () => (mode === 'cut' ? Promise.reject(new Error('x')) : Promise.resolve(mode === 'no' ? { ok: false } : { ok: true, tiles: {}, todo: [] }));
    F.run(dl + '\n' + dh + '\nscope.dhLoad = dhLoad; scope.dhHtml = dhHtml;', B);
    ok(/불러오는 중/.test(B.dhHtml()), mode + ': 받기 전에는 「불러오는 중…」');
    B.dhLoad(false); await F.tick(15);
    if (mode === 'ok') ok(!!B.DHD.a && B.paints === 1, '보통 때: 받아서 그림');
    else ok(B.paints === 1 && /불러오지 못했습니다/.test(B.dhHtml()) && !/불러오는 중/.test(B.dhHtml()), (mode === 'cut' ? '끊김' : '서버 거절') + ': 「오늘 현황을 불러오지 못했습니다」');
  }
  { const B = { DHD: { a: { tiles: {}, todo: [] }, s: null, more: false, at: 0 }, paints: 0, keepP: { get: () => null, set: () => {} }, setTimeout: () => 0, dhPaint: () => { B.paints++; }, api: () => Promise.reject(new Error('x')) };
    F.run(dl + '\nscope.dhLoad = dhLoad;', B); B.dhLoad(true); await F.tick(15);
    ok(B.paints === 0 && !B.DHD.fail, '받아 둔 현황이 있으면 못 받아도 그대로 둠'); }
  // 2) 노선관리 물량 줄
  const i0 = ad.indexOf('  let RVOL = null'), i1 = ad.indexOf('    if (!RVOL.pm) return');
  const vol = i0 > 0 && i1 > i0 ? ad.slice(i0, i1) + '    return "OK"; }' : '';
  ok(!!vol, '코드 조각: 물량 줄');
  for (const mode of ['cut', 'no', 'ok']) {
    const D = F.dom(); D.els['#rVolNote'] = D.$('#rVolNote');
    const B = { $: (s) => D.els[s] || null, xpOn: false, renderRoutes: () => {} };
    B.api = () => (mode === 'cut' ? Promise.reject(new Error('x')) : Promise.resolve(mode === 'no' ? { ok: false } : { ok: true, pm: '2026-11' }));
    F.run(vol + '\nscope.loadVolumes = loadVolumes; scope.volNote = volNote;', B);
    ok(/불러오는 중/.test(B.volNote()), mode + ': 받기 전 물량 줄은 「불러오는 중…」');
    B.loadVolumes(); await F.tick(15);
    if (mode === 'ok') ok(D.els['#rVolNote'].innerHTML === 'OK', '보통 때: 물량 줄을 그림');
    else ok(/불러오지 못했습니다/.test(D.els['#rVolNote'].innerHTML), (mode === 'cut' ? '끊김' : '서버 거절') + ': 물량 줄 「불러오지 못했습니다」');
  }
  // 3) 「불러오는 중…」 글만 바꾸는 도우미
  const wf = F.line(ad, /function waitFail\(sel, msg\) \{[^\n]*\n/);
  ok(!!wf, '코드 조각: waitFail');
  if (wf) {
    const mkEl = (t, n) => ({ textContent: t, children: { length: n || 0 } });
    const els = [mkEl('통장 잔액'), mkEl('불러오는 중…'), mkEl('x 불러오는 중…', 2), mkEl('1,000원')];
    const B = { $: () => ({}), $$: () => els }; F.run(wf + '\nscope.waitFail = waitFail;', B);
    B.waitFail('#a', '불러오지 못함');
    ok(els[1].textContent === '불러오지 못함' && els[0].textContent === '통장 잔액' && els[3].textContent === '1,000원' && /불러오는 중/.test(els[2].textContent), '기다리는 글만 바꾸고 그려진 값 · 묶음 요소는 그대로');
    els[1].textContent = '불러오는 중…'; B.waitFail('#a'); ok(/불러오지 못했습니다/.test(els[1].textContent), '글을 안 주면 기본 안내');
  }
  // 4) 나머지 자리: 못 받았을 때의 처리가 붙어 있는지 (줄 모양)
  const ls = F.fnSrc(ad, 'function loadSched(start) {');
  ok(/if \(!r\.ok\) \{ sStale = false; schFail\(\); return toast\(r\.msg\); \}/.test(ls) && /fetchSched\(start\)\)\.catch\(\(e\) => \{ if \(seq === sLoadSeq\) schFail\(\); throw e; \}\)\.then\(/.test(ls), '기사스케줄: 거절 · 끊김 모두 빙글빙글을 안내로');
  ok(/function schFail\(\) \{ spinFail\('#sWrap'\); spinFail\('#sMobBox'\); \}/.test(ad), '기사스케줄: 표와 휴대폰 홈 둘 다');
  const lr = F.fnSrc(ad, 'function loadRoutes() {');
  ok(/if \(!r\.ok\) \{ spinFail\('#campMain'\); return toast\(r\.msg\); \}/.test(lr) && /\.catch\(\(\) => \{ spinFail\('#campMain'\); \}\);/.test(lr), '노선관리: 거절 · 끊김 모두');
  const um = F.fnSrc(ad, 'function upMake() {');
  ok((um.match(/\$\('#upWrap'\)\.innerHTML = UP_FAIL/g) || []).length === 2 && !/\$\('#upWrap'\)\.innerHTML = ''/.test(um) && /const UP_FAIL = '<div class="empty">표를 만들지 못했습니다/.test(ad), '어드민 업로드 표: 빈 창 대신 안내');
  ok(/else if \(!r \|\| !r\.ok\) waitFail\('#stBanks', '불러오지 못함'\); \}\)\.catch\(\(\) => \{ STX\.fundLoading = false; waitFail\('#stBanks', '불러오지 못함'\); \}\);/.test(ad), '정산 통장 잔액');
  ok(/if \(!r\.ok\) return waitFail\('#stAdjCards', '불러오지 못함'\);/.test(ad) && /\.catch\(\(\) => \{ if \(STX\.month === m\) waitFail\('#stAdjCards', '불러오지 못함'\); \}\);/.test(ad), '정산 조정 카드 (그 달일 때만)');
  ok(/\} else alPushFail\(id\); \}\)\.catch\(\(\) => alPushFail\(id\)\)/.test(ad) && /function alPushFail\(id\) \{ const pc = \$\('#alPush'\); if \(pc && pc\.dataset\.d === id && !PL\.by\[id\]\) waitFail\('#alPush'\); \}/.test(ad), '확인 기록의 휴대폰 알림 기록 (그 기사 · 받아 둔 것이 없을 때만)');
  ok.end();
})();
