// (S1044) 산재 · 고용 공단 엑셀 대조: 「자료 올리기」와 산재/고용 화면에서 바로 · 확인 뒤에만 저장 (설정에는 직종부호 · 관리번호만)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행 · SHOT=<길> 이면 사진
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), zlib = require('zlib');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (p, src) => { const t = await p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src); try { return JSON.parse(JSON.parse(t)); } catch (e) { throw new Error(t.slice(0, 300)); } };
/** 줄(글자) → 작은 xlsx (압축 없음) */
function xlsx(rows) {
  const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), col = (i) => String.fromCharCode(65 + i);
  const F = { '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels': '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': '<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' + rows.map((r, i) => '<row r="' + (i + 1) + '">' + r.map((v, j) => (v === '' ? '' : '<c r="' + col(j) + (i + 1) + '" t="inlineStr"><is><t>' + x(v) + '</t></is></c>')).join('') + '</row>').join('') + '</sheetData></worksheet>' };
  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = (b) => { let c = 0xffffffff; for (const y of b) c = T[(c ^ y) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const A = [], C = []; let off = 0, n = 0;
  for (const [k, v] of Object.entries(F)) { const nm = Buffer.from(k), d = Buffer.from(v), h = Buffer.alloc(30), c = Buffer.alloc(46), z = crc(d); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt32LE(z, 14); h.writeUInt32LE(d.length, 18); h.writeUInt32LE(d.length, 22); h.writeUInt16LE(nm.length, 26); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt32LE(z, 16); c.writeUInt32LE(d.length, 20); c.writeUInt32LE(d.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(off, 42); A.push(h, nm, d); C.push(c, nm); off += 30 + nm.length + d.length; n++; }
  const cd = Buffer.concat(C), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(n, 8); e.writeUInt16LE(n, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16); return Buffer.concat([...A, cd, e]);
}
const mt = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const form = (names) => xlsx([['고용·산재보험 노무제공자 월보수액신고 전자신고용'], ['보험구분', '성명', '주민(외국인)\n등록번호', '직종부호', '자격취득일', '월보수액']].concat(names.map((n) => ['5', n, '9001011234567', '944', '20260105', '1000000'])));
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const vw of [1440, 390]) {
    const T = vw + 'px ', ctx = await b.newContext({ viewport: { width: vw, height: 1000 } }), F = process.env.FONT && fs.readFileSync(process.env.FONT);
    await ctx.route('https://cdn.jsdelivr.net/**', (r) => !F ? r.abort() : /woff2/.test(r.request().url()) ? r.fulfill({ body: F, contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ contentType: 'text/css', body: '@font-face{font-family:Pretendard;src:url(https://cdn.jsdelivr.net/pv.woff2);font-weight:45 920}' }));
    const p = await ctx.newPage(), errs = [], dlg = []; let yes = true; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => { dlg.push(d.message()); return yes ? d.accept() : d.dismiss(); });
    await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
    await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
    await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn'); await p.waitForTimeout(4500); await p.addStyleTag({ content: '#instPop{display:none!important}' });
    const nav = async (v) => { await p.evaluate((v) => document.querySelector('.nav a[data-view="' + v + '"]').click(), v); };
    const D = () => ev(p, "JSON.stringify({ d: readAll_(SH.DRIVERS).map(function (o) { return [o.name, o.enr, o.enrAt]; }), e: docInsCfg_().enrolled || null, t: (docInsCfg_().tpl || {}).file || '' })");
    await ev(p, "readAll_(SH.DRIVERS).forEach(function (o) { writeFields_(SH.DRIVERS, o._row, { enr: '', enrAt: '' }); }); appSetPut_('insEnrolled', '', ''); appSetPut_('insTpl', '', ''); JSON.stringify(1)");
    await nav('insrep'); await p.waitForSelector('#irRows tr[data-acct]', { timeout: 30000 });
    const names = await p.$$eval('#irRows [data-irdrv]', (L) => [...new Set(L.map((x) => x.textContent.trim()))]);
    const up = await p.evaluate(() => { const v = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }; return { btn: v('#irTplPick'), st: [...document.querySelectorAll('#irSteps button')].map((x) => x.textContent).join('|'), nm: document.querySelector('#irTplName').textContent }; });
    ok(names.length > 3 && up.btn && /양식 대조/.test(up.st) && /아직/.test(up.nm), T + '1 산재/고용 화면에 [공단 엑셀 올려 대조] · 단계 1 · 4 를 누를 수 있음 (' + names.length + '명) ' + JSON.stringify(up));
    const put = (buf, n) => p.setInputFiles('#irTplFile', { name: n || 'ins.xlsx', mimeType: mt, buffer: buf }), wait = (ms) => p.waitForTimeout(ms || 2500), toast = () => p.evaluate(() => (document.querySelector('.toast') || document.querySelector('#toast') || {}).textContent || '');
    const have = names.slice(0, names.length - 2), miss = names.slice(-2);
    // 취소 → 아무것도 저장 안 됨
    yes = false; dlg.length = 0; await put(form(have)); await wait(); let d = await D();
    ok(dlg.length === 1 && dlg[0].includes('이름 없음 2명') && dlg[0].includes('이름 있음 ' + have.length + '명') && miss.every((n) => dlg[0].includes(n)) && !d.e && !d.t && d.d.every((x) => !x[1]), T + '2 대조 결과를 먼저 보여 주고 취소하면 저장 안 함'); if (vw > 1000) console.log(dlg[0]);
    ok(/아직/.test(await p.$eval('#irTplName', (x) => x.textContent)), T + '3 취소 뒤 화면 값도 그대로');
    // 저장
    yes = true; dlg.length = 0; await put(form(have)); await wait(4000); d = await D(); const by = Object.fromEntries(d.d.map((x) => [x[0], x]));
    ok(have.every((n) => by[n][1] === '완료' && by[n][2] === '2026-01-05') && miss.every((n) => by[n][1] === '대상') && d.e.names.length === have.length && !/9001011234567/.test(JSON.stringify(d.e)), T + '4 확인 → 완료(자격취득일) · 대상 저장 · 주민번호는 저장 안 됨');
    ok(new RegExp('마지막 대조 .* · ' + have.length + '명').test(await p.$eval('#irTplName', (x) => x.textContent)), T + '5 ' + await p.$eval('#irTplName', (x) => x.textContent));
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-ins' + vw + '.png' });
    // 잘못된 파일
    dlg.length = 0; await put(xlsx([['보험구분', '가입자정보', '', '고용보험'], ['', '*주민등록번호', '*성명', '*월보수', '*취득일', '*직종부호', '국적', '체류자격', '*입직일', '*직종부호', '*핸드폰번호1'], ['3', '9001011234567', names[0], '1000000', '20260105', '944']])); await wait(1200);
    ok(!dlg.length && /월보수액신고/.test(await toast()), T + '6 입직신고 양식은 거절: ' + await toast());
    await put(form([])); await wait(1200); ok(!dlg.length && /성명이 없습니다/.test(await toast()), T + '7 명단이 빈 파일은 거절 (모두 「대상」이 되는 것 막기)');
    ok(JSON.stringify((await D()).e) === JSON.stringify(d.e), T + '8 거절된 파일로는 저장된 것이 안 바뀜');
    if (vw > 1000) { // 자료 올리기 (PC 만 있음)
      await ev(p, "readAll_(SH.DRIVERS).forEach(function (o) { writeFields_(SH.DRIVERS, o._row, { enr: '', enrAt: '' }); }); JSON.stringify(1)");
      await nav('notice'); await wait(1200); dlg.length = 0; await p.click('#fhNav'); await wait(800); await p.setInputFiles('#fhFile', { name: 'a.xlsx', mimeType: mt, buffer: form(names) }); await wait(6000); d = await D();
      ok(dlg.length === 1 && /이름 없음 0명/.test(dlg[0]) && names.every((n) => d.d.find((x) => x[0] === n)[1] === '완료') && await p.evaluate(() => !document.querySelector('#view-insrep').classList.contains('hidden') && document.querySelector('#fhNavB').classList.contains('hidden')), T + '9 자료 올리기: 파일 이름과 상관없이 알아보고 산재/고용에서 바로 대조 · 저장');
      yes = false; await nav('insrep'); await wait(800); await p.click('#irMode [data-irm="year"]'); await wait(1500); await p.click('#fhNav'); await p.setInputFiles('#fhFile', { name: 'b.xlsx', mimeType: mt, buffer: form(have) }); await wait(5000);
      ok(await p.evaluate(() => /산재 · 고용/.test(document.querySelector('#fhList').textContent) && document.querySelector('#fhNavB').textContent === '1' && document.querySelector('#irBox').getClientRects().length > 0), T + '10 연간 보기에서도 월별로 넘어가 대조 · 취소하면 파일은 목록에 남음'); yes = true;
      await p.evaluate(() => { document.querySelector('#fhList [data-fhx]').click(); document.querySelector('#fhClose').click(); });
      await nav('uiset'); await wait(1000); await p.click('#cfgTabs [data-cfgt="ins"]'); await wait(2500);
      const c = await p.evaluate(() => { const b = document.querySelector('#cfgInsBox'); return { up: !!b.querySelector('input[type=file]'), job: !!b.querySelector('#irJob'), tx: b.innerText }; });
      ok(!c.up && c.job && /자료 올리기/.test(c.tx), T + '11 설정에는 직종부호 · 관리번호만');
      if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-cfg.png' });
      await p.fill('#irBizNo', '92406991087'); await p.click('#irCfgSave'); await wait(1500); const e2 = await D(); ok(e2.e && e2.e.names.length === names.length && (await ev(p, 'JSON.stringify(docInsCfg_().bizMgmtNo)')) === '92406991087', T + '12 설정 저장은 두 칸만 · 대조한 명단은 그대로');
    }
    await nav('insrep'); await wait(1000); ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), T + '13 옆으로 안 넘침'); ok(!errs.length, T + '14 화면 오류 없음 ' + errs.join(' / ')); await ctx.close();
  }
  await b.close();
})().catch((e) => { console.log('ERR ' + e.message.slice(0, 500)); process.exit(1); });
