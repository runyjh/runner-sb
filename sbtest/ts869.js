// S869 본사 메일: Gmail 원본을 크롬으로 엶 (안드로이드는 크롬을 직접 부름 · PC 크롬은 새 탭 · 다른 PC 브라우저는 이름 그대로)
const fs = require('fs'), path = require('path');
const adm = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src', 'Admin.html'), 'utf8');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const m = adm.match(/function hqGm\(\) \{[\s\S]*?\n  \}/);
ok(!!m, '1 hqGm 있음');
const mk = (ua) => new Function('navigator', (m ? m[0] : 'function hqGm(){return {t:"",href:(u)=>u}}') + '; return hqGm();')({ userAgent: ua });
const U = 'https://mail.google.com/mail/u/0/#inbox/18c0ffee';
const A = mk('Mozilla/5.0 (Linux; Android 14; SM-S911N) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36 RunnerAdmin/1.3');
ok(A.and === true && A.t === '크롬으로 열기' && A.href(U) === 'intent://mail.google.com/mail/u/0/#inbox/18c0ffee#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(U) + ';end', '2 안드로이드(관리자 앱): 크롬을 직접 부름 · 없으면 기본 브라우저 ' + A.href(U).slice(0, 60));
const S = mk('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 SamsungBrowser/25.0 Chrome/121.0 Mobile Safari/537.36');
ok(S.t === '크롬으로 열기' && /package=com\.android\.chrome/.test(S.href(U)), '3 안드로이드 삼성인터넷에서도 크롬으로');
const C = mk('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36');
ok(C.and === false && C.t === '크롬으로 열기' && C.href(U) === U, '4 PC 크롬: 「크롬으로 열기」 · 주소 그대로 새 탭');
const E = mk('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0');
ok(E.t === 'Gmail 원본 열기' && E.href(U) === U, '5 PC 엣지: 크롬이라고 거짓으로 쓰지 않음');
ok(/hqGm\(\)\.and \? '' : ' target="_blank"'/.test(adm) && /esc\(hqGm\(\)\.href\(m\.link\)\)/.test(adm) && /첨부는 <b>' \+ hqGm\(\)\.t/.test(adm) && !/>Gmail 원본 열기 ↗<\/a>/.test(adm), '6 단추 · 안내 글이 같은 이름을 씀 · 안드로이드는 같은 창에서 넘김');
