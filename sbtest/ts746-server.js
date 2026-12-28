// S746 카페 모집광고 — 포스터 편집: 서버가 포스터 입력값(pst)을 검사해 광고에 같이 보관 · 올리는 내용은 화면이 만든 HTML 포스터(글자 · 표 · 칸 색 + 지도 그림)
//  준비: SB_OUT=<out> node sbtest/_uisrv746.js (또는 _uisrv.js) 를 띄운 뒤 실행
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
const MAP = 'https://x.supabase.co/storage/v1/object/public/cafeimg/cafe/map0000001.jpg';
const PST = { v: 1, badge: '배송기사 모집', camp: '강서1캠프 · 퀵플렉스', title: '목동5단지아파트\n배송 기사님을 모십니다', intro: '구역이 좁아요', regions: [{ name: '', facts: [{ l: '모집지역', v: '강서1캠프', s: '' }, { l: '배송지역', v: '목동5단지아파트', s: '서울 양천구 목동' }], mapTitle: '배송 구역 지도', mapNote: 'B01 / B02', advTitle: '장점', adv: '구역이 좁아요\n초보 환영', map: MAP }],
  telLabel: '문의전화', telSub: '', tels: '010-8841-9895\n010-9599-0808', main: '#0F2747', accent: '#FFB400', style: 'n' }; // (S755) 시안 값도 보관
const BODY = '<table border="0" cellpadding="0" cellspacing="0" style="width:100%"><tbody><tr><td style="background-color:#0F2747;padding:30px 18px;text-align:center;border-radius:14px;line-height:1.6"><span style="display:inline-block;background-color:#FFB400;color:#0F2747;font-size:14px;font-weight:bold;padding:4px 14px;border-radius:20px">배송기사 모집</span><br><span style="color:#FFFFFF;font-size:32px;font-weight:bold;line-height:1.4;letter-spacing:-0.5px">목동5단지아파트<br>배송 기사님을 모십니다</span></td></tr></tbody></table><br><table border="0" cellpadding="0" cellspacing="0" style="width:100%"><tbody><tr><td style="width:34%;padding:8px 0px;border-bottom:1px solid #E1E6EE"><span style="display:inline-block;width:100%;background-color:#0F2747;color:#FFB400;font-size:15px;font-weight:bold;text-align:center;padding:8px 0px;border-radius:8px">모집지역</span></td><td style="padding:8px 14px;border-bottom:1px solid #E1E6EE;text-align:left;line-height:1.4"><span style="color:#0F2747;font-size:19px;font-weight:bold">강서1캠프</span></td></tr></tbody></table><p><img src="' + MAP + '" style="width:100%;border-radius:12px;border:2px solid #0F2747"></p>';
const AD = { name: '강서1 목동5단지', subject: '🚚강서1캠프 기사님 모집', content: BODY, rich: true, pst: PST, open: false, boards: [{ url: 'https://cafe.naver.com/f-e/cafes/31828942/menus/2', label: '' }], times: ['07:00'], days: [1, 2, 3], on: true };
(async () => {
  const r = await ev(`var out = {};
var ad = ncAdClean_(${JSON.stringify(AD)}, null); out.ad = ad;
out.plain = ncAdClean_(Object.assign(${JSON.stringify(AD)}, { rich: false, content: '글자만' }), null).pst;
out.none = ncAdClean_(Object.assign(${JSON.stringify(AD)}, { pst: null }), null).pst;
out.bad = ncPst_({ title: 'ㄱ'.repeat(500), main: 'red', accent: '#12345', img: 'javascript:alert(1)', text: false, extra: 'x', regions: Array.from({ length: 14 }, function (_, i) { return { name: i + '<b>', map: 'http://x/a.jpg', hack: 1, facts: Array.from({ length: 20 }, function () { return { l: 'l'.repeat(50), v: 1, s: null, z: 9 }; }) }; }) });
out.junk = [ncPst_(null), ncPst_('x'), ncPst_(7)];
out.sty = ['y', 'n', 'e', 'h', 'x', '<b>', '', 7].map(function (v) { return ncPst_({ style: v }).style; });
out.a = ncAdBody_(ad, 'a').html; out.c = ncAdBody_(ad, 'c').html; out.d = ncAdBody_(ad, 'd');
out.lnk = ncRich_(${JSON.stringify('<p><a href="' + MAP + '" target="_blank"><img src="' + MAP + '" style="width:100%"></a></p>')});
out.old = ncRich_('<table><tr><td onclick="x" style="padding:6px;position:fixed;border:9px solid red;display:none;border-radius:8px">가</td></tr></table><table border="0" cellpadding="999">');
out.keep = ncAdClean_(Object.assign({}, ad, { boards: ${JSON.stringify(AD.boards)} }), ad);
out.mp = ncPst_({ regions: [{ map: 'https://x/a.jpg', maps: Array.from({ length: 14 }, function (_, i) { return { mapTitle: 'ㄱ'.repeat(90), map: i === 1 ? 'http://x/b.jpg' : i === 2 ? 'javascript:1' : 'https://x/' + i + '.jpg', hack: 1 }; }) }, { map: '', maps: 'x' }] }).regions;
JSON.stringify(out)`);
  const ad = r.ad;
  ok(JSON.stringify(ad.pst) === JSON.stringify(PST), '1 포스터 입력값(pst)을 광고에 그대로 보관 (지역 · 조건 · 지도 주소 · 색)');
  ok(ad.rich === true && !/"/.test(ad.content) && ad.content === BODY.replace(/"/g, "'").replace(/style='width:100%'><tbody>/g, "style='width:100%;border-collapse:collapse'><tbody>"), '2 올리는 내용 = HTML 포스터: 테두리 0 표 · 칸 색 · 여백 · 둥근 모서리 · 알약 표시 · 글자 꾸밈이 서버 정리 뒤에도 한 글자도 안 빠짐 (큰따옴표만 작은따옴표로)');
  ok(ad.content.indexOf("<table border='0' cellpadding='0' cellspacing='0'") === 0 && ad.content.indexOf("<img src='" + MAP + "' style='width:100%;border-radius:12px;border:2px solid #0F2747'>") > 0, '3 표 테두리 · 칸 여백 숫자는 적힌 그대로(0) · 지도 그림(폭 100% · 둥근 테두리)');
  ok(r.plain === null && r.none === null, '4 글자만 쓴 광고 · 포스터 없는 광고는 pst 없음');
  const b = r.bad;
  ok(b.title.length === 200 && b.main === '#0F2747' && b.accent === '#FFB400' && !('img' in b) && !('text' in b) && !('extra' in b), '5 검사: 제목 200자 · 틀린 색은 기본색 · 모르는 칸은 버림');
  ok(b.regions.length === 10 && b.regions[0].facts.length === 12 && b.regions[0].facts[0].l.length === 20 && b.regions[0].facts[0].v === '1' && b.regions[0].facts[0].s === '' && b.regions[0].map === '' && !('hack' in b.regions[0]) && !('z' in b.regions[0].facts[0]), '6 검사: 지역 10곳 · 조건 12줄까지 · 글자 길이 · https 아닌 지도 주소는 뺌');
  ok(r.junk.every((x) => x === null), '7 포스터 값이 아니면 null');
  ok(r.a.indexOf(MAP) > 0 && />강서1캠프</.test(r.a) && /background-color:#0F2747/.test(r.a), '8 올릴 본문(원본 그대로): 꾸밈 · 글자 · 지도');
  ok(r.c.indexOf('<img') < 0 && />강서1캠프</.test(r.c) && /<table/.test(r.c), '9 「그림 빼고」 방식: 지도만 빠지고 글자 · 표는 남음');
  ok(r.d.html.indexOf('<img') < 0 && !/<\/?(table|tr|td)/.test(r.d.html) && /모집지역.*강서1캠프/.test(r.d.html) && !/🚚/.test(r.d.subject), '10 「글자만」 방식: 표를 풀어도 글자는 남음 · 이모지 없음');
  ok(r.lnk === "<p><a href='" + MAP + "' target='_blank'><img src='" + MAP + "' style='width:100%'></a></p>", '13 (S747) 지도를 감싼 링크(누르면 크게 보기)가 서버 정리 뒤에도 남음');
  ok(r.old === "<table border='1' cellpadding='6' cellspacing='0' style='border-collapse:collapse'><tr><td style='padding:6px;border-radius:8px'>가</td></tr></table><table border='0' cellpadding='6' cellspacing='0' style='border-collapse:collapse'>", '12 꾸밈 검사: 숫자 없는 표는 예전처럼 테두리 1 · 여백 6 · 위치 고정/숨김/굵은 빨간 테두리/on… 은 뺌');
  ok(r.sty.join() === 'y,n,e,h,,,,', '14 (S755) 시안 값: y · n · e · h 만 보관 · 그 밖은 빈 값 (화면이 본문을 보고 정함)');
  ok(JSON.stringify(r.keep.pst) === JSON.stringify(PST) && r.keep.id === ad.id && r.keep.content === ad.content, '11 다시 저장해도 포스터 값 · 내용 그대로');
  ok(r.mp[0].maps.length === 7 && r.mp[0].maps[0].mapTitle.length === 40 && !('hack' in r.mp[0].maps[0]) && r.mp[0].maps.every((m) => /^https:/.test(m.map)) && !('maps' in r.mp[1]), '15 (S1029) 더 넣은 지도: 9장까지 · https 그림만 · 제목 40자 · 모르는 칸은 버림');
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
