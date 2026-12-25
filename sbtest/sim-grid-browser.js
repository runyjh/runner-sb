// 근무표를 진짜 마우스 · 키보드로 아무렇게나 고친 뒤(치기 · 지우기 · 끌어 고르기 · 복사 붙여넣기 · Ctrl+Z · 두 번 누르기 창) 화면을 새로 열어 모든 칸이 같은지 견줌
//  준비: monkey-browser.js 와 같은 서버 · 사용: node sbtest/sim-grid-browser.js <씨앗> <초>
const { chromium } = require('playwright'), [, , SD = '1', SEC = '50'] = process.argv; let sd = +SD * 7919 % 2147483647; const R = () => { sd = (sd * 48271) % 2147483647; return sd / 2147483647; }, pk = (a) => a[R() * a.length | 0];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1500, height: 900 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' }); await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const q = await ctx.newPage(), T0 = Date.now(); let bad = 0, rounds = 0, nop = 0, trail = [], dlg = [];
  q.on('pageerror', (e) => { bad++; console.log('■ 화면 오류', String(e.stack || e).slice(0, 300), trail.slice(-5).join(' › ')); });
  const net = []; q.on('request', (r) => { try { const j = JSON.parse(r.postData() || '{}'); if (j.fn === 'adm_schSave') net.push('보냄 ' + JSON.stringify(j.args[1]).replace(/[{}"]/g, '').slice(0, 900)); } catch (e) { /**/ } });
  q.on('response', async (r) => { try { const j = JSON.parse(r.request().postData() || '{}'); if (j.fn === 'adm_schSave') net.push('받음 ' + (await r.text()).slice(0, 500)); } catch (e) { /**/ } });
  q.on('dialog', (d) => { dlg.push(d.message().slice(0, 60).replace(/\n/g, ' ')); (R() < .7 ? d.accept() : d.dismiss()).catch(() => {}); });
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/'); await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(4000);
  const open = async () => { await q.evaluate(() => document.querySelector('[data-view="sched"]').click()); await q.waitForSelector('#sGrid td.c', { timeout: 20000 }); await q.waitForTimeout(1500); };
  const snap = () => q.evaluate(() => { const o = {}; document.querySelectorAll('#sGrid tr').forEach((tr) => { const c = tr.querySelectorAll('td.c'); if (!c.length) return; const nm = (tr.querySelector('td.fx.f3,td.f2,td.fx') || tr.children[0]).textContent.trim().slice(0, 30) + '#' + (tr.dataset.row || ''); c.forEach((td, i) => { const k = nm + '|' + i; o[o[k] === undefined ? k : k + '~' + td.dataset.r] = td.innerText.replace(/연속 \d+일|주7일/g, '').replace(/\s+/g, ' ').trim(); }); }); return o; });
  await open(); const V = ['출근', '휴무', '200A', '201B (D1)', '추가휴무', '병가', '200A 201A', '', '지원', '업무등록', '휴가'];
  while (Date.now() - T0 < +SEC * 1000 && bad < 6) {
    rounds++; trail = []; dlg = []; net.length = 0;
    const box = await q.evaluate(() => { const w = document.querySelector('#sWrap').getBoundingClientRect(); return [...document.querySelectorAll('#sGrid td.c')].map((t) => { const c = t.getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2, t.dataset.r + ',' + t.dataset.c]; }).filter((c) => c[0] > w.left + 380 && c[0] < w.right - 20 && c[1] > w.top + 90 && c[1] < Math.min(w.bottom, innerHeight) - 30); });
    if (box.length < 10) { console.log('칸이 안 보임', box.length); break; }
    for (let i = 0; i < 9; i++) { nop++; const c = pk(box), x = R();
      await q.mouse.click(c[0], c[1]); await q.waitForTimeout(60);
      if (x < .4) { const v = pk(V); trail.push(c[2] + '=' + v); if (!v) await q.keyboard.press('Delete'); else { await q.keyboard.press('F2'); await q.waitForTimeout(150); await q.keyboard.press('Escape'); await q.keyboard.type(v[0]); await q.waitForTimeout(80); await q.keyboard.press('Control+A'); await q.keyboard.type(v); await q.keyboard.press(pk(['Enter', 'Tab'])); } }
      else if (x < .55) { const d = pk(box); trail.push('끌기 ' + c[2] + '→' + d[2] + ' 지움'); await q.mouse.move(c[0], c[1]); await q.mouse.down(); await q.mouse.move(d[0], d[1], { steps: 4 }); await q.mouse.up(); if (R() < .5) await q.keyboard.press('Delete'); else { await q.keyboard.press('Control+C'); const e = pk(box); await q.mouse.click(e[0], e[1]); await q.keyboard.press('Control+V'); trail.push('복사→' + e[2]); } }
      else if (x < .7) { trail.push('Ctrl+Z'); await q.keyboard.press('Control+Z'); }
      else if (x < .8) { trail.push('Ctrl+C/V'); await q.keyboard.press('Control+C'); const e = pk(box); await q.mouse.click(e[0], e[1]); await q.keyboard.press('Control+V'); }
      else { trail.push('창 ' + c[2]); await q.mouse.dblclick(c[0], c[1]); await q.waitForTimeout(350); const s = await q.evaluate((r) => { const m = [...document.querySelectorAll('.modal:not(.hidden)')].pop(); if (!m) return ''; const B = [...m.querySelectorAll('button')].filter((y) => y.getClientRects().length && !y.disabled && !/품앗이|이슈|닫기|취소|✕|×/.test(y.textContent)); const y = B[r[0] * B.length | 0]; if (y) y.click(); const S = B.find((z) => /저장/.test(z.textContent)); if (S && r[1] < .8) setTimeout(() => S.click(), 120); return (y ? y.textContent.trim().slice(0, 12) : '') + (S ? '+저장' : ''); }, [R(), R()]); trail.push(s); await q.waitForTimeout(500); }
      await q.waitForTimeout(80 + R() * 500);
      const m = await q.evaluate(() => { const L = [...document.querySelectorAll('.modal:not(.hidden)')].filter((e) => e.getClientRects().length); return L.length; }); if (m) { await q.evaluate(() => document.querySelectorAll('.modal:not(.hidden)').forEach((e) => { const x = [...e.querySelectorAll('button')].find((y) => /닫기|취소|✕|×/.test(y.textContent)); if (x) x.click(); else e.classList.add('hidden'); })); await q.waitForTimeout(100); }
    }
    await q.waitForTimeout(2600); const a = await snap(); await q.reload(); await q.waitForSelector('[data-view="sched"]', { state: 'attached' }); await q.waitForTimeout(900); await open(); const c = await snap();
    const D = Object.keys(c).filter((k) => a[k] !== c[k]); if (D.length) { bad++; console.log('■ 다름', D.length, D.slice(0, 5).map((k) => k + ': 「' + a[k] + '」 → 새로 열면 「' + c[k] + '」').join(' / '), '\n    ' + trail.join(' › '), '\n    창: ' + dlg.join(' / '), process.env.V ? '\n    ' + net.join('\n    ') : ''); }
  }
  console.log('판', rounds, '손댄 수', nop, 'bad', bad); await b.close();
})();
