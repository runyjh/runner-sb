// (S377 · S378) 올인원 화면의 「받아 오는 함수」를 떼어 가짜 화면에서 돌려 봄: 끊김(reject) · 거절(ok:false) 뒤 빙글빙글이 남는지
const fs = require("fs"), path = require("path");
exports.load = (dir) => fs.readFileSync(path.join(dir, "src", "Admin.html"), "utf8");
const fnSrc = exports.fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
/** mode: 'cut' = 연결 끊김 · 'deny' = 서버 거절 · pre(scope) 로 처음 상태를 고침 · 돌려줌: 선택자별 innerHTML */
exports.run = async (ad, name, args, mode, pre) => {
  const els = {};
  const mk = (sel) => els[sel] || (els[sel] = { sel, innerHTML: "", value: "", textContent: "", className: "", dataset: {}, style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, addEventListener() {}, matches() { return false; },
    querySelector(q) { const el = this; if (q === ".spin") { const m = /<div class="spin"[^>]*><\/div>/.exec(el.innerHTML); return m ? { set outerHTML(v) { el.innerHTML = el.innerHTML.replace(m[0], v); } } : null; } return null; },
    querySelectorAll() { return []; } });
  const toasts = [];
  const base = { $: mk, $$: () => [], toast: (m) => { toasts.push(m); }, esc: (x) => String(x), console, Promise, Date, Object, Array, String, Number, Math, JSON, Set, Map, Symbol,
    api: () => mode === "cut" ? Promise.reject(new Error("끊김")) : Promise.resolve({ ok: false, msg: "거절" }),
    localStorage: { getItem() { return ""; }, setItem() {} }, document: { documentElement: { classList: { contains() { return false; } } } },
    STX: { paneSeq: 1, month: "2026-11", seq: 0, sum: null, cfg: "fbcut", sumAt: 1 }, AL: {}, DSB: {}, FB: {}, SDR: { files: [] }, PQ: { all: () => ({}), memo() {} }, admKeep: { get() { return null; }, set() {} },
    bapps: [], memoToday: "2026-12-01", memoMonth: "", selDate: "", dsLoad: '<div class="db-load">불러오는 중…</div>',
    ymOf: (d) => String(d).slice(0, 7), localToday: () => "2026-12-01", strpTabs: () => "<i>탭</i>" };
  const noop = () => undefined;
  const scope = new Proxy(base, { has: (t, k) => typeof k === "string" && k !== "args" && k !== "scope", get: (t, k) => (k in t ? t[k] : k === Symbol.unscopables ? undefined : noop), set: (t, k, v) => { t[k] = v; return true; } });
  const src = ["function spinFail(", "function stSpinFail(", "function dsMemoFail(", "function " + name + "("].map((s) => fnSrc(ad, s)).join("\n");
  if (pre) pre(base, mk);
  let err = "";
  try { new Function("scope", "args", "with (scope) { " + src + "\n " + name + ".apply(null, args); }")(scope, args || []); } catch (e) { err = String(e && e.message); }
  await new Promise((r) => setTimeout(r, 20));
  const out = {}; Object.keys(els).forEach((k) => { out[k] = els[k].innerHTML; });
  return { out, toasts, err, base };
};
exports.spin = (h) => /class="spin"/.test(h || "");
exports.failMsg = (h) => /불러오지 못했습니다/.test(h || "");
