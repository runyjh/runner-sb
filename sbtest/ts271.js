// (S271) 용어 통일 + 어색한 안내 문구 (대표 2026-11-29 "용어 통일해주고, 어색한 안내문구 수정해주고")
//  센터 → 캠프 · 라우트 → 노선 · (품앗이) 신청 → 지원 · 배차확정 → 배차 확정 · 홈 「스케줄」 → 「내 스케줄」 · 정산서 화면 제목 「정산서 보기」
//  「○○을(를)」 → 받침에 맞는 조사 · 내부용에서는 사실과 다른 안내 · 알림 글(품앗이)도 같은 말로
//  사용: node sbtest/ts271.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
const ix = rd("Index.html"), ad = rd("Admin.html"), pm = rd("Pumasi.gs");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
// 주석을 뺀 화면 글자만 본다 (줄 주석 · 묶음 주석 · HTML 주석)
const vis = (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.replace(/(^|[\s;{})])\/\/ .*$/, "$1")).join("\n");
const vix = vis(ix);
ok(!/센터/.test(vix), "1 기사앱 화면에 「센터」 없음 (캠프)");
ok(!/라우트/.test(vix), "2 기사앱 화면에 「라우트」 없음 (노선)");
const pmPart = vix.slice(vix.indexOf("pmQ"), vix.length), left = (pmPart.match(/.{0,12}신청.{0,8}/g) || []).filter((x) => !/허가|배번호|가입/.test(x));
ok(left.length === 0, "3 기사앱 품앗이 화면에 「신청」 없음 (지원) " + JSON.stringify(left.slice(0, 3)));
ok(/가입 신청/.test(ix) && /허가 신청/.test(ix), "4 가입 신청 · 허가 신청은 그대로 (다른 뜻)");
ok(!/배차확정/.test(vix) && /배차 확정 완료/.test(vix), "5 「배차 확정」 띄어쓰기");
ok(!/을\(를\) 입력해/.test(vix) && /을\(를\) 추가 물량/.test(vix) === false, "6 「○○을(를)」 없음");
const m = /const eulReul = [^\n]+/.exec(ix); const eulReul = m ? new Function(m[0] + "\nreturn eulReul;")() : () => "";
ok(eulReul("캠프") === "캠프를" && eulReul("노선") === "노선을" && eulReul("건당 단가") === "건당 단가를" && eulReul("평균 물량") === "평균 물량을" && eulReul("이름") === "이름을", "7 받침에 맞는 조사 (캠프를 · 노선을 · 건당 단가를 · 평균 물량을)");
ok(eulReul("529A") === "529A을(를)", "8 한글이 아니면 예전 그대로");
ok(/<b>내 스케줄<\/b>/.test(ix) && /<h2>정산서 보기<\/h2>/.test(ix), "9 홈 단추 「내 스케줄」 · 정산서 화면 제목 「정산서 보기」 (화면과 단추 이름이 같음)");
ok(/pmExt \? '없음 \(품앗이 지원 불가\)' : '없음'/.test(ix), "10 내부용에서는 자격증 번호가 없어도 「지원 불가」라고 하지 않음");
ok(/기사님이 지원하면 알림으로 알려 드립니다/.test(ix) && !/누가 맡으면/.test(vix), "11 맡긴 뒤 안내가 지금 규칙(맡긴 기사가 고름)과 같음");
ok(/누르면 해당 화면으로 갑니다/.test(ix), "12 알림 목록 안내 (일감이 아닌 알림도 있음)");
ok(!/사무실 일감 · 바로 확정\)/.test(vix) && /추가 물량은 사무실이 고릅니다/.test(ix), "13 사무실 일감 단추 · 안내가 추가 물량 규칙(S234)과 같음");
ok(!/단가코드/.test(vix) && /'기사 구분', i\.type/.test(ix), "14 내 정보 「단가코드」 → 「기사 구분」");
ok(/⚠ 출근입니다\. 추가물량 지원하시는 겁니까\?/.test(ix), "15 S197 문구는 그대로");
// 알림 글 · 관리자 품앗이 화면
const T = pm.slice(pm.indexOf("  apply: function (j, who)"), pm.indexOf("  admin: function (j, act)") + 600);
ok(T.length > 500 && !/신청/.test(T), "16 품앗이 알림 글에 「신청」 없음 (지원)");
ok(/품앗이를 지원할 수 없습니다/.test(pm), "17 출근일 안내도 같은 말");
ok(/const PA_APP_TXT = \{ '지원': '지원함', '지원 취소': '지원 취소' \};/.test(ad) && /'새 지원 ' \+ n\(T\.pmNew\)/.test(ad), "18 관리자 품앗이 화면 · 홈 칸도 같은 말");
ok(/새 신청서/.test(ad) && /허가 신청 현황 확인서/.test(ad), "19 배번호 신청서는 그대로");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
