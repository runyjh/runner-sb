// (S760-13) 마감 보고 단추 둘(다른 아이디로 협업 · 물량조율 요청): 글씨가 커도(글씨를 크게 쓰는 폰 · 러너 앱) 칸 밖으로 안 나감 — 사용: node sbtest/ts760-13-browser.js <index.html>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const f of process.argv.slice(2)) {
    const q = await (await b.newContext({ viewport: { width: 360, height: 400 }, deviceScaleFactor: 2 })).newPage();
    const html = require('fs').readFileSync(f, 'utf8');
    const css = (html.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).join('\n');
    const i = html.indexOf('function eoFit(root) {'), j = html.indexOf('\n  }\n', i) + 5;
    await q.setContent('<!doctype html><html><head>' + css + '<style>.eo-add button{font-size:' + (process.env.PX || 21) + 'px!important}</style></head><body><div id="v-eod" style="padding:12px"><div class="card" style="padding:12px"><div class="eo-add"><button type="button" class="p"><i>＋</i><span class="eo-bl"><span class="eo-fit">다른 아이디로</span><span class="eo-fit">협업했어요</span></span></button><button type="button" class="m"><i>－</i><span class="eo-bl"><span class="eo-fit">캠프에</span><span class="eo-fit">물량조율 요청했어요</span></span></button></div></div></div><script>const eoCv = document.createElement("canvas").getContext("2d");' + html.slice(i, j) + ';eoFit();</script></body></html>');
    await q.waitForTimeout(300);
    const r = await q.evaluate(() => ({ sw: document.documentElement.scrollWidth, card: Math.round(document.querySelector('.card').getBoundingClientRect().right), btn: [...document.querySelectorAll('.eo-add button')].map((e) => Math.round(e.getBoundingClientRect().right)), f: [...document.querySelectorAll('.eo-fit')].map((e) => [e.style.fontSize, e.scrollWidth > e.clientWidth + 1]) }));
    const ok = r.sw <= 360 && r.btn.every((x) => x <= r.card) && r.f.every((x) => !x[1]);
    console.log((ok ? 'OK  ' : 'FAIL') + ' 1 단추가 칸 안 · 글자 안 잘림 ' + JSON.stringify(r)); if (!ok) process.exitCode = 1;
    if (process.env.SHOT) await q.screenshot({ path: process.env.SHOT });
  }
  await b.close();
})();
