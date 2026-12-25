// 적던 글자가 다른 칸을 바꿀 때(바로 저장 · 다시 그리기) 사라지는 곳 찾기: 메뉴마다 글자 칸을 채우고 고르는 칸 · 체크를 하나씩 바꿔 본 뒤 남아 있는지 봄
//  MOD=1 = 창(모달)을 열어 그 안에서 봄
//  준비: _uisrv.js (SEED=./seed-big.js) · 사용: PORT=8765 node sbtest/keep-browser.js <폭> <초> [메뉴,메뉴]
const { chromium } = require('playwright'), [, , W = '1280', SEC = '100', ONLY = ''] = process.argv, base = 'http://127.0.0.1:' + (process.env.PORT || 8765);
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: +W, height: 900 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(); let n = 0, bad = 0; const T0 = Date.now(), said = {};
  q.on('dialog', (d) => d.accept('1').catch(() => {}));
  await q.goto(base + '/runner-sb/admin/'); await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(4000);
  const views = ONLY ? ONLY.split(',') : await q.evaluate(() => [...new Set([...document.querySelectorAll('.nav [data-view]')].map((e) => e.dataset.view))]);
  const ROOT = process.env.MOD ? "([...document.querySelectorAll('.modal:not(.hidden)')].filter((e)=>e.getBoundingClientRect().width>2).pop()||document.createElement('div'))" : "(document.querySelector('main [id^=\"view-\"]:not(.hidden)')||document.body)", VIS = '(e)=>{const c=e.getBoundingClientRect();return c.width>8&&c.height>8&&!e.disabled&&!e.readOnly&&!e.closest("[inert]")}';
  for (const v of views) {
    await q.evaluate((x) => { const e = document.querySelector('[data-view="' + x + '"]'); if (e) e.click(); }, v); await q.waitForTimeout(1500);
    const tabs = await q.evaluate(`[...${ROOT}.querySelectorAll('button')].filter(${VIS}).filter((e)=>Object.keys(e.dataset).some((k)=>/^(cfgt|tab|rtv|sst|stt|cfg|stab|t|pt|st)$/.test(k))).map((e)=>{const k=Object.keys(e.dataset)[0];return '[data-'+k.replace(/[A-Z]/g,(m)=>'-'+m.toLowerCase())+'="'+e.dataset[k]+'"]'}).filter((x,i,a)=>a.indexOf(x)===i).slice(0,16)`).catch(() => []);
    const opens = process.env.MOD ? await q.evaluate(() => { const r = document.querySelector('main [id^="view-"]:not(.hidden)') || document.body; return [...r.querySelectorAll('button,tr[data-id],td')].filter((e) => { const c = e.getBoundingClientRect(); return c.width > 8 && c.height > 8 && !e.disabled && (e.tagName !== 'BUTTON' || /＋|추가|등록|수정|설정|보내기|만들기|작성/.test(e.textContent)); }).filter((e, i, a) => a.findIndex((x) => x.tagName === e.tagName && (e.tagName !== 'BUTTON' || x.textContent === e.textContent)) === i).slice(0, 14).map((e, i) => { e.setAttribute('data-kp', 'K' + i); return (e.id || e.textContent).trim().slice(0, 24); }); }) : [];
    for (const t of process.env.MOD ? opens.map((x, i) => '@' + i + ' ' + x) : [''].concat(tabs)) {
      if (t[0] === '@') { await q.evaluate((i) => { document.querySelectorAll('.modal:not(.hidden)').forEach((x) => x.classList.add('hidden')); const e = document.querySelector('[data-kp="K' + i + '"]'); if (e) { e.click(); if (e.tagName !== 'BUTTON') e.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); } }, parseInt(t.slice(1), 10)).catch(() => {}); await q.waitForTimeout(1200); }
      if (Date.now() - T0 > +SEC * 1000) break;
      if (t && t[0] !== '@') { await q.evaluate(([r, s]) => { const e = eval(r).querySelector(s); if (e) e.click(); }, [ROOT, t]); await q.waitForTimeout(1500); }
      const m = await q.evaluate(`[...${ROOT}.querySelectorAll('select,input[type=checkbox]')].filter(${VIS}).length`).catch(() => 0);
      for (let i = 0; i < Math.min(m, 6); i++) {
        const r = await q.evaluate(async ([R, V, i]) => {
          const root = eval(R), vis = eval(V), key = (e) => e.id ? '#' + e.id : JSON.stringify(e.dataset), T = () => [...root.querySelectorAll('input,textarea')].filter((e) => vis(e) && !/checkbox|radio|button|submit|file|date|time|month|range|color|search/.test(e.type) && !/검색|찾기/.test(e.placeholder || ''));
          const L = T().slice(0, 12); L.forEach((e, j) => { const p = Object.getPrototypeOf(e); Object.getOwnPropertyDescriptor(p, 'value').set.call(e, /numeric|decimal/.test(e.inputMode) || e.type === 'number' ? '7' + j : '시험' + j); e.dispatchEvent(new Event('input', { bubbles: true })); });
          await new Promise((z) => setTimeout(z, 600)); const was = {}; T().forEach((e) => { was[key(e)] = e.value; });
          const S = [...root.querySelectorAll('select,input[type=checkbox]')].filter(vis)[i]; if (!S) return null; const nm = key(S);
          if (S.type === 'checkbox') S.click(); else { const o = [...S.options].find((x) => !x.selected && !x.disabled); if (!o) return null; S.value = o.value; S.dispatchEvent(new Event('input', { bubbles: true })); S.dispatchEvent(new Event('change', { bubbles: true })); }
          await new Promise((z) => setTimeout(z, 1600)); const now = {}; T().forEach((e) => { now[key(e)] = e.value; });
          return { nm, n: L.length, lost: Object.keys(was).filter((k) => /시험|^7\d$/.test(was[k]) && now[k] !== undefined && now[k] !== was[k]).map((k) => k + ' ' + was[k] + '→' + now[k]) };
        }, [ROOT, VIS, i]).catch(() => null);
        if (!r) continue; n += r.n; const k = v + r.nm + r.lost.map((x) => x.split(' ')[0]).join(); if (r.lost.length && !said[k]) { said[k] = 1; bad++; console.log('■ ' + v + ' ' + t + ' 바꾼 칸 ' + r.nm + ' → ' + r.lost.slice(0, 4).join(' · ').slice(0, 260)); }
      }
    }
  }
  console.log('채운 칸 ' + n + ' · 사라진 곳 ' + bad); await b.close();
})();
