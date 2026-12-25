// (S384~) 화면 코드 조각을 떼어 돌릴 때 쓰는 아주 작은 가짜 화면: 선택자마다 요소 하나 · 모르는 이름은 빈 함수
const fs = require("fs"), path = require("path");
exports.read = (dir, f) => fs.readFileSync(path.join(dir, "src", f), "utf8");
exports.fnSrc = require("./_spinlib.js").fnSrc;
exports.line = (src, re) => { const m = re.exec(src); return m ? m[0] : ""; };
exports.dom = () => {
  const els = {};
  const mk = (sel) => els[sel] || (els[sel] = (() => { const cls = new Set(); const ls = {}; return { sel, innerHTML: "", value: "", textContent: "", disabled: false, href: "", download: "", dataset: {}, style: {}, _cls: cls, _ls: ls,
    classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), toggle: (c, on) => { if (on === undefined ? !cls.has(c) : on) cls.add(c); else cls.delete(c); }, contains: (c) => cls.has(c) },
    addEventListener(ev, fn) { ls[ev] = fn; }, querySelector() { return null; }, querySelectorAll() { return []; }, focus() {}, scrollIntoView() {} }; })());
  return { $: mk, els };
};
/** 조각을 돌림: base 에 없는 이름은 빈 함수 */
exports.run = (src, base) => {
  const noop = () => undefined;
  // (S952) 화면 곳곳이 같이 쓰는 칸 글자 도우미 (시험이 따로 안 주면 기본)
  if (!('schMemoCut' in base)) base.schMemoCut = (v) => { const s = String(v || '').trim(); return s.replace(/\[[^\]]*\]/g, ' ').trim() || s; };
  if (!('SCH_OFFV' in base)) base.SCH_OFFV = /휴무|휴가|병가|퇴사|미입차|노쇼|용차/;
  if (!('document' in base)) base.document = Object.assign(() => undefined, { addEventListener() {} });
  const scope = new Proxy(base, { has: (t, k) => typeof k === "string" && k !== "scope", get: (t, k) => (k in t ? t[k] : k === Symbol.unscopables ? undefined : (k in globalThis ? globalThis[k] : noop)), set: (t, k, v) => { t[k] = v; return true; } });
  return new Function("scope", "with (scope) { " + src + " }")(scope);
};
exports.tick = (ms) => new Promise((r) => setTimeout(r, ms || 10));
exports.report = () => { let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } }; ok.end = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); }; return ok; };
