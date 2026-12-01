// (S443) 자동 작업 경고: 아침 작업(매일 7시 · pushQuietFlush)이 한 번 실패하면 대시보드 「자동 작업이 멈췄습니다」에 「pushQuietFlush 실패」가 영어 이름 그대로 뜨고,
//  다음 날 잘 돌아도 48시간 남던 것 (새벽 작업 · 처음 가는 노선 알림은 그 뒤에 성공하면 사라짐 — S38) → 아침 작업도 돌 때마다 표시를 남기고 같은 규칙으로
//  사용: node sbtest/ts443.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-02T07:01:00+09:00');
const J = (x) => { try { return s.J(x); } catch (e) { return { err: String(e.message) }; } };
// 1) 어제 아침 실패 기록이 있는 상태
let r = J("(function () { var sp = PropertiesService.getScriptProperties(); sp.setProperty('HB', JSON.stringify({ night: Date.now(), first: Date.now(), fail: { pushQuietFlush: { at: Date.now() - 20 * 3600000, msg: '시험 실패' } } })); _props = null; var h = hbItems_(true); return { list: (h.items[0] || { list: [] }).list, rows: h.rows }; })()");
ok(r.list && r.list.length === 1 && /^아침 작업/.test(r.list[0]) && !/pushQuietFlush/.test(r.list[0]), '실패 경고가 우리말 이름으로 — ' + JSON.stringify(r.list || r));
// 2) 오늘 아침 작업이 잘 돎 (보낼 것이 없는 날)
r = J("(function () { var out = pushQuietFlush(); _props = null; var o = JSON.parse(PropertiesService.getScriptProperties().getProperty('HB') || '{}'); var h = hbItems_(true); return { out: out, morning: !!o.morning, items: h.items.length, rows: h.rows }; })()");
ok(r.morning === true, '아침 작업이 돌면 표시가 남음 — ' + JSON.stringify(r.out || r));
ok(r.items === 0, '그 뒤에 성공했으면 실패 경고가 사라짐 — 남은 경고 ' + r.items);
ok((r.rows || []).some((t) => /^아침 작업\(/.test(t)), '마지막 실행 시각 줄에 아침 작업이 보임');
// 3) 보낼 것이 있는 날도 표시
r = J("(function () { var sp = PropertiesService.getScriptProperties(); sp.setProperty('HB', '{}'); sp.setProperty(PUSH_QUIET.PROP, JSON.stringify([{ t: '제목', b: '내용', to: ['d1'], k: 'newjob' }])); _props = null; pmPushSend_ = function (l) { return l.length; }; var out = pushQuietFlush(); _props = null; var o = JSON.parse(sp.getProperty('HB') || '{}'); return { out: out, morning: !!o.morning }; })()");
ok(r.morning === true && r.out && r.out.sent === 1, '밤사이 알림을 보낸 날도 표시 — ' + JSON.stringify(r));
// 4) 그 뒤에 또 실패하면 다시 경고
r = J("(function () { hbFail_('pushQuietFlush', '또 실패'); _props = null; var h = hbItems_(true); return (h.items[0] || { list: [] }).list; })()");
ok(r.length === 1 && /아침 작업.*또 실패/.test(r[0]), '나중 실패는 다시 경고 — ' + JSON.stringify(r));
ok.end();
