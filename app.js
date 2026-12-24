/*
 * 러너 올인원 기사앱 — 수파베이스판 (화면 쪽)
 *  - 기사앱 화면(Index.html)은 그대로. 서버(구글 앱스 스크립트)로 가던 호출만 수파베이스 서버 함수(api)로 보낸다.
 *  - 로그인은 원래대로 기사 아이디·비밀번호 (서버 코드가 확인). 이 화면은 표에 직접 닿지 않는다.
 *  - 같은 주소(runyjh.github.io)의 운영 앱과 보관함이 섞이지 않게 이름 앞에 'sbt:' 를 붙인다 (관리자 수파베이스판과는 함께 씀 · 원래 앱과 같은 방식)
 */
(function () {
  'use strict';
  var CFG = window.SB_CFG, API = 'https://sb.invalid/exec', FN = CFG.url + '/functions/v1/api';
  // (S653) 서버 함수를 DB 가 있는 서울(ap-northeast-2)에서 돌게 고정 — 가끔 미국 지역에서 돌아 DB 를 태평양 건너 읽느라 5~8초 걸렸음 · 서울 쪽이 안 닿으면(망 오류) 한 번은 고정 없이 다시
  var FNR = /\.supabase\.co$/.test((CFG.url.match(/^https?:\/\/([^/]+)/) || [])[1] || '') ? FN + '?forceFunctionRegion=ap-northeast-2' : FN;
  // (S942) 다시 보내도 되는 것 = 읽기만 하는 기능 (예전: 저장 답이 오다 끊기면 저장을 한 번 더 보내 두 번 저장될 수 있었음) · 모르는 이름은 다시 보내지 않음
  function canRetry(opt) { var fn = ''; try { fn = String(JSON.parse(opt.body).fn || ''); } catch (e) { fn = ''; } return /^(api|adm)_/.test(fn) && /(List|Lists|Month|Week|Range|View|Home|HomeStl|Live|Session|Mine|Schedule|mySettle|Slip|_notices|homeStl|_check|pmAlerts|pmJob|Recent|Map|listDrivers|getDriver|routeAll|uiText|_live|_home|_batch|myProfile|myInfo|myPerf|myPeak|myVol|myFb|myFake|stlTable|stlPnl|stlFund|stlBank|schUploadTable|schYear|teamsReport)$/.test(fn); }
  // (S947) 저장 단추를 빠르게 두 번 눌러 똑같은 저장이 1초 안에 또 오면 한 번만 보내고 같은 답을 씀 (예전: 두 줄로 저장될 수 있었음) · 읽기는 그대로
  //  같은 기능의 바로 앞 저장과 똑같을 때만 합침 (켬 → 끔 → 켬을 빨리 누르면 세 번째도 보냄)
  var SAME = {};
  function once(body, go) {
    if (canRetry({ body: body })) return go();
    var fn = String(JSON.parse(body).fn), h = SAME[fn]; if (h && h.body === body && Date.now() - h.at < 1000) return h.p;
    var p = go(), o = SAME[fn] = { at: Date.now(), p: p, body: body }, end = function () { if (SAME[fn] === o) delete SAME[fn]; };
    p.then(end, end); return p;
  }
  var fnFetch1 = function (opt) { return realFetch(FNR, opt).catch(function (e) { if (FNR === FN || (opt.signal && opt.signal.aborted) || !canRetry(opt)) throw e; return realFetch(FN, opt); }); };
  // (S951) 서버가 순간 멈춤(계산 한도 546 · 502~504)이면 읽기만 0.7초 뒤 한 번 더 (예전: 하루 한 번쯤 화면 몇 칸이 「서버 546」으로 비었음) · 저장은 다시 보내지 않음
  function fnFetch(opt) {
    return fnFetch1(opt).then(function (r) {
      if ([502, 503, 504, 546].indexOf(r.status) < 0 || !canRetry(opt) || (opt.signal && opt.signal.aborted)) return r;
      return new Promise(function (ok) { setTimeout(ok, 700); }).then(function () { return fnFetch1(opt); });
    });
  }
  var realLS = null, realSS = null;
  try { realLS = window.localStorage; realSS = window.sessionStorage; } catch (e) { /* 막혀 있으면 메모리로 */ }
  function fence(real, pre) {
    var mem = {};
    var keys = function () { var o = []; if (!real) return Object.keys(mem); for (var i = 0; i < real.length; i++) { var k = real.key(i); if (k && k.indexOf(pre) === 0) o.push(k.slice(pre.length)); } return o; };
    var api = {
      getItem: function (k) { if (!real) return k in mem ? mem[k] : null; return real.getItem(pre + k); },
      setItem: function (k, v) { if (!real) { mem[k] = String(v); return; } real.setItem(pre + k, String(v)); },
      removeItem: function (k) { if (!real) { delete mem[k]; return; } real.removeItem(pre + k); },
      clear: function () { keys().forEach(function (k) { api.removeItem(k); }); },
      key: function (i) { var ks = keys(); return i < ks.length ? ks[i] : null; }
    };
    return new Proxy(api, {
      get: function (t, k) { if (k === 'length') return keys().length; if (k in t) return t[k]; return typeof k === 'string' ? t.getItem(k) : undefined; },
      set: function (t, k, v) { t.setItem(k, v); return true; },
      deleteProperty: function (t, k) { t.removeItem(k); return true; },
      ownKeys: function () { return keys(); },
      has: function (t, k) { return k in t || t.getItem(k) !== null; },
      getOwnPropertyDescriptor: function (t, k) { var v = t.getItem(k); return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true }; }
    });
  }
  try {
    Object.defineProperty(window, 'localStorage', { value: fence(realLS, 'sbt:'), configurable: true });
    Object.defineProperty(window, 'sessionStorage', { value: fence(realSS, 'sbt:'), configurable: true });
  } catch (e) { /* 바꿀 수 없는 브라우저면 그대로 */ }
  // 파이어베이스 읽기 사본은 쓰지 않는다 (수파베이스가 충분히 빠름) → 기사앱이 사본을 찾지 않게
  try { window.localStorage.setItem('runner.fs.d', JSON.stringify({ off: Date.now() + 365 * 864e5 })); } catch (e) { /* 무시 */ }
  window.RUNNER_CONFIG = { api: API, ver: CFG.ver, upd: CFG.upd, vat: CFG.vat }; // (S108) vat = 이 버전을 만든 시각 (확인 기록 「다음에 열면 새 화면」)
  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url !== API) return realFetch(input, init);
    var req = {}; try { req = JSON.parse((init && init.body) || '{}'); } catch (e) { req = {}; }
    var body = JSON.stringify({ fn: String(req.fn || ''), args: Array.isArray(req.args) ? req.args : [] });
    return once(body, function () { return fnFetch({ method: 'POST', headers: { apikey: CFG.key, 'Content-Type': 'application/json' }, body: body, credentials: 'omit', cache: 'no-store', signal: init && init.signal }).then(function (r) { return r.text(); }); })
      .then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) { j = null; } var out = j && 'out' in j ? j.out : { ok: false, msg: (j && j.msg) || '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.' }; return new Response(JSON.stringify(out === undefined ? null : out), { status: 200, headers: { 'Content-Type': 'application/json' } }); });
  };
})();
