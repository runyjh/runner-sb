// 날짜 넘기기: 서버 시계를 앞으로 옮기며 정해진 시간 작업(5분 작업 · 새벽 정리 · 노선 예약 적용 등)을 돌리고, 달라진 자료 · 오류를 모음
//  준비: _uisrv.js (SEED=./seed-big.js) · 사용: PORT=8771 node sbtest/sim-days.js <시작 yyyy-MM-dd> <일수>
const [, , FROM = '2026-12-25', DAYS = '14'] = process.argv, B = 'http://127.0.0.1:' + (process.env.PORT || 8765);
const post = async (p, body) => (await fetch(B + p, { method: 'POST', body })).text();
const HRS = ['00:05', '02:30', '04:10', '07:00', '09:00', '12:30', '18:10', '20:05', '21:10', '23:55'];
const SNAP = "(function(){var o={};Object.keys(SH).forEach(function(k){try{var r=readAll_(SH[k]);o[k]=r.length+':'+sha256b64_(JSON.stringify(r)).slice(0,8);}catch(e){}});try{var sh=schSheet_();o.SCHED=sha256b64_(JSON.stringify(sh.getRange(1,1,sh.getLastRow(),sh.getLastColumn()).getValues())).slice(0,8);}catch(e){}return o;})()";
(async () => {
  let last = null; const t0 = Date.now(), J = (s) => { try { return JSON.parse(s); } catch (e) { return s; } };
  for (let i = 0; i < +DAYS; i++) { const day = new Date(Date.parse(FROM + 'T00:00:00Z') + i * 864e5).toISOString().slice(0, 10);
    for (const h of HRS) { await post('/__clock', day + 'T' + h + ':00+09:00');
      const fns = ['cafeAdTick', 'pushQuietFlush', 'firstRunNotify'].concat(h === '04:10' ? ['cleanupSessions'] : []);
      for (const f of fns) { const r = await post('/__eval', '(function(){try{return {r:' + f + '()};}catch(e){return {err:String(e&&e.stack||e).slice(0,400)};}})()'); if (/"err"/.test(r) || /"ok":false/.test(r)) console.log('■', day, h, f, r.slice(0, 400)); } }
    const s = J(await post('/__eval', SNAP)); if (last && s && typeof s === 'object') { const d = Object.keys(s).filter((k) => s[k] !== last[k]).map((k) => k + ' ' + last[k] + '→' + s[k]); if (d.length) console.log(day, d.join(' | ')); } else if (i) console.log(day, String(JSON.stringify(s)).slice(0, 300)); last = s;
  }
  console.log('끝', FROM, DAYS + '일', Math.round((Date.now() - t0) / 1000) + 's');
})();
