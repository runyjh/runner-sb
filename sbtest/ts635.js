// S635 카페 모집광고: 상자 너비 고정을 풀어 화면 너비에 맞춤 · 긴 기록은 상자 안에서 줄바꿈 (실제 크롬으로 잼)
const fs = require('fs'), path = require('path');
const adm = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src', 'Admin.html'), 'utf8');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const css = adm.match(/<style>[\s\S]*?<\/style>/)[0];
ok(!/\.nc-box \{[^}]*max-width: 760px/.test(css), '1 상자 너비 760px 고정이 없음');
const long = '원본 글을 읽지 못했습니다 (삭제되었거나 존재하지 않는 게시글입니다.) — 전체 공개 글인지 확인해 주세요.';
const html = '<!doctype html><meta charset="utf-8">' + css + '<body style="margin:0"><div id="w" style="padding:16px"><div class="nc-box" id="b"><h4>최근 기록</h4><table class="nc-t"><tbody>' +
  [1, 2, 3].map(() => '<tr><td>12-07 15:38</td><td>❌</td><td>F_삼성1캠프 <small>· 카페 31828942 / 게시판 2 · 지금</small></td><td><span>' + long + '</span></td></tr>').join('') + '</tbody></table></div></div>';
(async () => {
  let pw; try { pw = require('/opt/npm-tools/node_modules/playwright'); } catch (e) { console.log('SKIP 크롬 없음'); return; }
  const tmp = path.join(require('os').tmpdir(), 'ts635.html'); fs.writeFileSync(tmp, html);
  const b = await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  try {
    for (const w of [1400, 1000, 700, 380]) {
      const p = await b.newPage({ viewport: { width: w, height: 700 } }); await p.goto('file://' + tmp);
      const r = await p.evaluate(() => { const b = document.querySelector('#b').getBoundingClientRect(), t = document.querySelector('.nc-t'); let mx = 0; document.querySelectorAll('.nc-t td, .nc-t span').forEach((x) => { mx = Math.max(mx, x.getBoundingClientRect().right); }); return { bw: Math.round(b.width), right: Math.round(b.right), mx: Math.round(mx), sw: document.documentElement.scrollWidth, vw: innerWidth }; });
      ok(r.mx <= r.right + 1 && r.sw <= r.vw && r.bw >= r.vw - 40, '2 너비 ' + w + ': 상자가 화면에 맞고(' + r.bw + ') 글이 상자 안에 있음 (글 끝 ' + r.mx + ' ≤ 상자 끝 ' + r.right + ')');
      await p.close();
    }
  } finally { await b.close(); }
})();
