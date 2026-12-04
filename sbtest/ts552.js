// S552: 올인원 업무스케줄 첨부 — 보기 주소는 1시간짜리인데(서버 sec: 3600) 날짜를 다시 열 때만 새로 받아서,
//   화면을 1시간 넘게 열어 두면 사진 · 동영상을 눌러도 만료된 주소로 열고(깨진 그림) · 파일도 만료된 주소로 열리던 것
//   → 누를 때 오래된(50분) 주소면 새로 받은 뒤 엶 · 댓글을 단 뒤 · 화면이 다시 보일 때도 새로 받음
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const F = require('./_spinlib.js');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const mo = F.fnSrc(ad, 'function mfOpen(m, fid) {');
const oldLine = (/\n\s*const mfOld = [^\n]+\n/.exec(ad) || [''])[0];
ok(!!oldLine, '오래된 주소인지 보는 도우미(mfOld)가 있음');
ok(/const mfKeep = \(\) => \{ if \(document\.visibilityState === 'visible' && !\$\('#view-memo'\)\.classList\.contains\('hidden'\) && selDate\) mfLoad\(\); \};/.test(ad) && /document\.addEventListener\('visibilitychange', mfKeep\)/.test(ad), '화면이 다시 보일 때(업무스케줄을 보고 있으면) 오래된 주소를 새로 받음');
ok(/mfUpload\((m|cm), r\.cmt\.id, files\);[^\n]*else mfLoad\(\);/.test(ad), '댓글을 단 뒤(댓글 칸을 다시 그림) 오래된 주소를 새로 받음');
const mkBox = () => { const cls = new Set(['hidden']); return { _html: '', set innerHTML(v) { this._html = v; }, get innerHTML() { return this._html; }, classList: { contains: (c) => cls.has(c), remove: (c) => cls.delete(c), add: (c) => cls.add(c) }, addEventListener() {}, dataset: {} }; };
const run = async (age, kind, loadOk) => {
  let now = 1e12; const MFU = { F1: { f: 'URL-OLD', t: 'T-OLD', at: now - age } }, log = [], box = mkBox();
  const mfLoad = () => { log.push('load'); return Promise.resolve().then(() => { if (loadOk) MFU.F1 = { f: 'URL-NEW', t: 'T-NEW', at: now }; }); };
  const env = { $: (s) => (s === '#mfView' ? box : null), document: { createElement: () => box, body: { appendChild() {} }, addEventListener() {} }, MFU, mfLoad, Date: { now: () => now },
    window: { open: (u) => { log.push('open ' + u); return {}; } }, toast: (t) => log.push('toast ' + t), esc: (x) => String(x), mfSize: () => '1KB', history: { pushState() {} }, admSyncBack() {}, setTimeout: (f) => f() };
  const keys = Object.keys(env);
  const fn = new Function(...keys, 'let admGuard = true;' + oldLine + mo + '\n return mfOpen;')(...keys.map((k) => env[k]));
  fn({ id: 'M1', files: [{ id: 'F1', kind: kind, name: 'a', size: 1 }] }, 'F1');
  const first = box.innerHTML; await new Promise((r) => setTimeout(r, 20));
  return { log, first, last: box.innerHTML };
};
(async () => {
  if (!mo) { console.log('FAILED ' + (fails || 1)); process.exit(1); }
  let x = await run(10 * 60000, '사진', true);
  ok(/src="URL-OLD"/.test(x.first) && x.log.indexOf('load') < 0, '받은 지 10분 된 주소는 그대로 씀 (새로 안 받음)');
  x = await run(61 * 60000, '사진', true);
  ok(!/URL-OLD/.test(x.first) && /불러오는 중/.test(x.first), '61분 지난 사진: 만료된 주소로 그리지 않고 「불러오는 중…」');
  ok(x.log.filter((l) => l === 'load').length === 1 && /src="URL-NEW"/.test(x.last), '새 주소를 한 번 받아 그 주소로 그림');
  x = await run(61 * 60000, '동영상', true);
  ok(/<video src="URL-NEW"/.test(x.last) && !/URL-OLD/.test(x.first + x.last), '61분 지난 동영상도 새 주소로');
  x = await run(61 * 60000, '사진', false);
  ok(x.log.filter((l) => l === 'load').length === 1 && /불러오지 못했습니다/.test(x.last) && !/URL-OLD/.test(x.last), '새로 못 받았으면 한 번만 해 보고 「불러오지 못했습니다」 (끝없이 되풀이 · 「불러오는 중…」으로 남지 않음)');
  x = await run(10 * 60000, '파일', true);
  ok(x.log.join('|') === 'open URL-OLD', '받은 지 10분 된 파일 주소는 바로 엶');
  x = await run(61 * 60000, '파일', true);
  ok(x.log.join('|') === 'load|open URL-NEW', '61분 지난 파일: 새로 받은 주소로 엶 (만료된 주소로 안 엶)');
  x = await run(61 * 60000, '파일', false);
  ok(x.log[0] === 'load' && /^toast 파일 주소를 받지 못했습니다/.test(x.log[1] || '') && !x.log.some((l) => /^open/.test(l)), '새로 못 받았으면 안 열고 안내');
  console.log(fails ? 'FAILED ' + fails : 'ts552 ok'); process.exit(fails ? 1 : 0);
})();
