// 네이버 예약 시술메뉴 가격과 홈페이지(js/config.js) 가격을 비교해요.
//
//   node tools/sync-naver-prices.mjs           → 다른 곳만 보여줘요 (아무것도 안 바꿔요)
//   node tools/sync-naver-prices.mjs --apply   → 다른 가격을 config.js 에 바로 고쳐요
//
// 인터넷에 올린 뒤에는 GitHub 가 매주 월요일 자동으로 --apply 를 실행해요
// (.github/workflows/sync-prices.yml). 가격이 바뀌었으면 홈페이지도 알아서 바뀌어요.
//
// 바꾸는 건 '숫자(가격)'뿐이에요. 메뉴 이름·설명은 건드리지 않아요.
// 네이버에 새 메뉴가 생기거나 없어진 메뉴는 알려주기만 해요.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const API = "https://api.booking.naver.com/v3.0/businesses/559140/biz-items/4021117/options";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG = join(root, "js", "config.js");
const APPLY = process.argv.includes("--apply");

// 홈페이지에 일부러 안 넣은 네이버 메뉴
const IGNORE = new Set(["예약전필수사항", "남성디자인컷", "남성디자인펌", "두상맞춤다운펌+디자인컷"]);

const norm = (s) => String(s).replace(/^\[[^\]]*\]\s*/, "").replace(/\s+/g, "");
const manwon = (s) => Math.round(parseFloat(s) * 10000);

/* ---------- 1. 네이버 가격 가져오기 ---------- */
async function loadNaver() {
  const res = await fetch(API, { headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (price-sync)" } });
  if (!res.ok) throw new Error(`네이버 응답 오류 ${res.status}`);
  const list = await res.json();
  if (!Array.isArray(list) || !list.length) throw new Error("네이버 메뉴를 못 읽었어요");
  const map = new Map();
  for (const o of list) {
    if (o.isDeleted || o.isImp === false) continue;
    map.set(norm(o.name), {
      name: o.name,
      price: o.price ?? null,
      was: o.normalPrice && o.price != null && o.normalPrice > o.price ? o.normalPrice : null,
      desc: o.desc || "",
    });
  }
  return map;
}

/* ---------- 2. config.js 읽기 ---------- */
let src = readFileSync(CONFIG, "utf8");
const ctx = { window: {} };
vm.runInNewContext(src, ctx);
const C = ctx.window.MUTOROOM;

/* ---------- 3. 숫자 고치기 도구 ----------
   section: 이 글자 다음부터 찾기 시작 / anchor: 이 글자(또는 정규식) 다음에 나오는 / field: 첫 번째 숫자를 바꿔요 */
function patch({ section, anchor, field, value }) {
  let at = section ? src.indexOf(section, src.indexOf("window.MUTOROOM")) : 0;
  if (at < 0) return false;
  if (anchor) {
    const re = anchor instanceof RegExp ? new RegExp(anchor.source, "g") : null;
    if (re) {
      re.lastIndex = at;
      const m = re.exec(src);
      if (!m) return false;
      at = m.index + m[0].length;
    } else {
      const i = src.indexOf(anchor, at);
      if (i < 0) return false;
      at = i + anchor.length;
    }
  }
  const re = new RegExp(`(${field}:\\s*)(\\d+)`, "g");
  re.lastIndex = at;
  const m = re.exec(src);
  // 다음 항목으로 넘어가 버리면 안 돼요
  const between = src.slice(at, m ? m.index : at);
  if (!m || /[{}\[\]]/.test(between)) return false;
  src = src.slice(0, m.index) + m[1] + value + src.slice(m.index + m[0].length);
  return true;
}

/* ---------- 4. 비교 ---------- */
const diffs = []; // 고칠 수 있는 차이
const notes = []; // 직접 확인해야 하는 것
const used = new Set();

function cmp(label, current, naver, where) {
  if (naver == null) return;
  if (current !== naver) diffs.push({ label, current, naver, where });
}
function find(...names) {
  for (const n of names) {
    const k = norm(n);
    if (NAVER.has(k)) {
      used.add(k);
      return NAVER.get(k);
    }
  }
  return null;
}
const descNum = (desc, re) => {
  const m = re.exec(desc);
  return m ? +m[1] : null;
};

let NAVER;
try {
  NAVER = await loadNaver();
} catch (e) {
  console.error("❌ 네이버 가격을 못 가져왔어요:", e.message);
  process.exit(2);
}

const E = C.estimator;
const ext = E.modes.find((m) => m.id === "ext");
ext.types.forEach((ty, ti) => {
  ty.lengths.forEach((l) => {
    const n =
      ti === 0 ? find(`붙임머리 ${l.inch}인치`, `소프트팁 ${l.inch}인치`) : find(`${ty.label} ${l.inch}인치`);
    if (!n) return notes.push(`네이버에서 '${ty.label} ${l.inch}인치'를 못 찾았어요`);
    const section = `label: "${ty.label}"`;
    const anchor = new RegExp(`inch:\\s*${l.inch}\\b`);
    cmp(`붙임머리(${ty.label}) ${l.inch}인치 한 팩`, l.pack, n.price, { section, anchor, field: "pack" });
    cmp(`붙임머리(${ty.label}) ${l.inch}인치 숱추가 가닥당`, l.extra, descNum(n.desc, /숱추가\s*가닥당\s*([\d,]+)원/), {
      section,
      anchor,
      field: "extra",
    });
  });
});

const vol = E.modes.find((m) => m.id === "volume");
const pt = E.modes.find((m) => m.id === "point");
const vp = find("숱증모&포인트붙임머리");
if (vp) {
  if (vol) cmp("숱증모 가닥당", vol.perStrand, vp.price, { anchor: 'id: "volume"', field: "perStrand" });
  if (pt) {
    const pdesc = vp.desc.slice(vp.desc.indexOf("포인트"));
    pt.lengths.forEach((l) =>
      cmp(`포인트 붙임머리 ${l.inch}인치 가닥당`, l.perStrand, descNum(pdesc, new RegExp(`${l.inch}인치\\s*([\\d,]+)원`)), {
        section: 'id: "point"',
        anchor: new RegExp(`inch:\\s*${l.inch}\\b`),
        field: "perStrand",
      })
    );
  }
} else notes.push("네이버에서 '숱증모&포인트붙임머리'를 못 찾았어요");

const rt = E.modes.find((m) => m.id === "retouch");
rt.shops.forEach((s) => {
  const n = find(`${s.label} (제거포함)`);
  find(`${s.label} (제거미포함)`);
  if (!n) return notes.push(`네이버에서 '${s.label} (제거포함)'을 못 찾았어요`);
  const where = { section: 'id: "retouch"', anchor: `label: "${s.label}", sub:` };
  cmp(`${s.label} 가닥당`, s.perStrand, n.price, { ...where, field: "perStrand" });
  const fee = /제거비\s*([\d.]+)만원/.exec(n.desc);
  cmp(`${s.label} 제거비`, s.removal, fee ? manwon(fee[1]) : null, { ...where, field: "removal" });
});

const rm = find("제거");
if (rm && E.removal) {
  E.removal.items.forEach((it) => {
    const m = new RegExp(`${it.name}\\s*([\\d.]+)만원`).exec(rm.desc);
    cmp(it.name, it.price, m ? manwon(m[1]) : null, { section: "removal: {", anchor: `name: "${it.name}"`, field: "price" });
  });
}

// 같이 하면 좋은 시술
E.addons.forEach((a) => {
  if (a.byInch) {
    a.byInch.forEach((b) => {
      const n = find(`${a.label} ${b.inch}인치`, `${a.label.replace(/\s/g, "")}${b.inch}인치`);
      if (!n) return;
      const where = { section: `label: "${a.label}"`, anchor: new RegExp(`inch:\\s*${b.inch}\\b`) };
      cmp(`[계산기] ${a.label} ${b.inch}인치`, b.price, n.price, { ...where, field: "price" });
      if (b.was || n.was) cmp(`[계산기] ${a.label} ${b.inch}인치 정가`, b.was ?? null, n.was, b.was ? { ...where, field: "was" } : null);
    });
    return;
  }
  const n = find(a.label);
  if (!n) return notes.push(`[계산기] '${a.label}'을 네이버에서 못 찾았어요`);
  const where = { section: "addons: [", anchor: `label: "${a.label}"` };
  cmp(`[계산기] ${a.label}`, a.price, n.price, { ...where, field: "price" });
  if (a.was || n.was) cmp(`[계산기] ${a.label} 정가`, a.was ?? null, n.was, a.was ? { ...where, field: "was" } : null);
});

// 헤어 메뉴
C.hairMenu.forEach((g) =>
  g.items.forEach((it) => {
    const full = /^\d+인치$/.test(it.name) ? `${g.title}${it.name}` : it.name;
    const n = find(full);
    if (!n) return notes.push(`[헤어 메뉴] '${full}'은 네이버에 없어요 (홈페이지에만 있는 메뉴)`);
    // 같은 카테고리 안에서 그 메뉴 이름 다음의 price
    const itemAnchor = { section: `title: "${g.title}"`, anchor: `name: "${it.name}"` };
    cmp(`[헤어] ${g.title} › ${it.name}`, it.price, n.price, { ...itemAnchor, field: "price" });
    if (it.was || n.was)
      cmp(`[헤어] ${g.title} › ${it.name} 정가`, it.was ?? null, n.was, it.was ? { ...itemAnchor, field: "was" } : null);
  })
);

for (const [k, v] of NAVER) if (!used.has(k) && !IGNORE.has(k)) notes.push(`네이버에 새로 생긴 메뉴: '${v.name}' (${v.price ?? "-"}원)`);

/* ---------- 5. 결과 ---------- */
const won = (n) => (n == null ? "없음" : n.toLocaleString("ko-KR") + "원");
if (!diffs.length) console.log("✅ 홈페이지 가격이 네이버와 모두 같아요.");
else {
  console.log(`💡 네이버와 다른 가격 ${diffs.length}개:`);
  for (const d of diffs) console.log(`   - ${d.label}: 홈페이지 ${won(d.current)} → 네이버 ${won(d.naver)}`);
}
if (notes.length) {
  console.log("\n📝 확인해 주세요:");
  for (const n of notes) console.log("   - " + n);
}

if (APPLY && diffs.length) {
  const manual = [];
  let changed = 0;
  for (const d of diffs) {
    if (d.where && d.naver != null && d.current != null && patch({ ...d.where, value: d.naver })) changed++;
    else manual.push(d);
  }
  // 고친 결과가 맞는지 다시 읽어서 확인
  const check = { window: {} };
  vm.runInNewContext(src, check);
  writeFileSync(CONFIG, src);
  console.log(`\n✏️  config.js 에서 ${changed}개 가격을 고쳤어요.`);
  if (manual.length) {
    console.log("   자동으로 못 고친 것 (정가 표시를 새로 넣거나 빼야 해요):");
    for (const d of manual) console.log(`   - ${d.label}: ${won(d.current)} → ${won(d.naver)}`);
  }
}

// GitHub 자동 실행용 요약
if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = ["## 네이버 가격 비교", ""];
  lines.push(diffs.length ? diffs.map((d) => `- ${d.label}: ${won(d.current)} → ${won(d.naver)}`).join("\n") : "- 모두 같아요 ✅");
  if (notes.length) lines.push("", "### 확인해 주세요", ...notes.map((n) => "- " + n));
  writeFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n", { flag: "a" });
}
