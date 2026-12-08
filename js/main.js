/* ==========================================================
   뮤토룸 — 화면 동작
   내용(가격·문구·링크)은 js/config.js 에서 바꿔주세요.
   ========================================================== */
(function () {
  "use strict";

  const C = window.MUTOROOM;
  if (!C) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const won = (n) => (document.documentElement.lang === "en" ? "₩" + n.toLocaleString("en-US") : n.toLocaleString("ko-KR") + "원");
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const list = (arr) => (arr || []).map((x) => `<li>${esc(x)}</li>`).join("");

  /* ---------- 화면 문구 (영문 페이지는 config.en.js 의 ui 로 바뀌어요) ---------- */
  const LANG = document.documentElement.lang === "en" ? "en" : "ko";
  const UI = {
    inch: "인치",
    lgAria: "붙임머리 인치별 기장 그림",
    lgReach: (label) => `· ${label}까지 와요`,
    rtPick: "시술 받은 날을 골라 주세요",
    rtRange: "추천 리터치 기간",
    rtBefore: "추천 기간이 시작될 때까지 남은 날이에요",
    rtNowBadge: "지금",
    rtNow: "지금이 리터치하기 좋은 때예요. 예약을 서둘러 주세요",
    rtLateBadge: "지났어요",
    rtLate: "추천 기간이 지났어요. 엉킴이 생기기 전에 리터치해 주세요",
    rtIcsDone: "캘린더 파일을 받았어요. 열면 일정에 추가돼요",
    icsTitle: (name) => `${name} 붙임머리 리터치 추천일`,
    icsAlarm: "붙임머리 리터치 예약할 때예요",
    icsBook: "네이버 예약",
    icsKakao: "카톡 상담",
    addrCopied: "주소를 복사했어요",
    menuOpen: "메뉴 열기",
    menuClose: "메뉴 닫기",
    keep: "유지",
    recommend: "추천",
    extTitle: "붙임머리",
    extTypeTitle: (type) => `${type} 붙임머리`,
    packNote: (n) => `한 팩(${n}피스) 금액 · 숱을 추가하면 가닥당 금액이 붙어요`,
    extraPer: (p) => "숱 추가 가닥당 " + p,
    perStrand: "가닥당",
    volumeName: "숱증모",
    pointName: (inch) => `포인트 붙임머리 ${inch}인치`,
    volPointTitle: "숱증모 · 포인트",
    withRemoval: "제거포함",
    noRemoval: "제거미포함",
    rtNoteWith: (rem, ex) => `제거비 ${rem} · 예) 100가닥 ${ex}~ · 붙임머리가 되어 있는 상태`,
    rtNoteNo: (ex) => `예) 100가닥 ${ex}~ · 붙임머리가 안 되어 있는 상태`,
    retouchTitle: "리터치",
    removalTitle: "제거",
    piece: "피스",
    strand: "가닥",
    onePack: "1팩",
    fType: "종류",
    fLength: "길이",
    fStrands: "가닥수",
    fWhere: "어디서 붙이셨나요?",
    fAttached: "지금 붙임머리가 되어 있나요?",
    attachedYes: "되어 있어요",
    attachedNo: "안 되어 있어요",
    hintExt: (n) => `${n}피스(1팩)가 기본이에요. 숱을 더 추가하면 가닥당 금액이 붙어요.`,
    addonsLegend: "같이 하면 좋은 시술",
    addonInch: (label, inch) => `${label} ${inch}인치`,
    addonBase: (label, inch) => `${label} (${inch}인치 기준)`,
    kgCopied: "✓ 견적을 복사했어요",
    kgCopiedAgain: "견적을 다시 복사했어요",
    kgCopyFail: "복사가 안 됐어요. 아래 견적을 길게 눌러 복사해 주세요",
    sService: "시술",
    sAddons: "같이 할 시술",
    none: "없음",
    linePack: (name, inch, n) => `${name} ${inch}인치 1팩(${n}피스)`,
    lineExtra: (n, p) => `숱 추가 ${n}피스 × ${p}`,
    lineVolume: (n, p) => `숱증모 ${n}피스 × ${p}`,
    linePoint: (inch, n, p) => `포인트 붙임머리 ${inch}인치 ${n}피스 × ${p}`,
    lineRetouch: (label, n, p) => `${label} ${n}가닥 × ${p}`,
    lineRemoval: "제거비",
    estHello: "안녕하세요! 홈페이지에서 계산한 견적으로 상담 받고 싶어요 😊",
    estHeader: (name) => `[${name} 견적 상담]`,
    estTotal: "예상 금액",
    estPhoto: "현재 머리 사진도 함께 보내드릴게요!",
    baCompare: (title) => `${title} 전후 비교`,
    viewPost: "게시물 보기",
    before: "시술 전",
    after: "시술 후",
    careAlt: "붙임머리 매듭 부분",
    viewInstagram: "인스타그램 보기",
    ...(C.ui || {}),
  };
  const T = (k, ...a) => {
    const v = UI[k];
    return typeof v === "function" ? v(...a) : v == null ? k : v;
  };

  /* ---------- 사진: 파일이 있으면 사진, 없으면 자리표시 ---------- */
  function mountImage(container, src, label, alt) {
    const ph = () => {
      container.innerHTML = `<div class="ph">${esc(label)}</div>`;
    };
    if (!src) return ph();
    const img = new Image();
    img.alt = alt || "";
    img.loading = "lazy";
    img.decoding = "async";
    img.onerror = ph;
    img.src = src;
    container.innerHTML = "";
    container.appendChild(img);
  }

  /* ---------- 기본 정보 · 링크 연결 ---------- */
  function bindBasics() {
    const draft = $("#draftBar");
    if (draft) draft.hidden = !C.isDraft;

    $$("[data-logo]").forEach((img) => (img.src = C.shop.logo));

    $$("[data-link]").forEach((a) => {
      const url = C.links[a.dataset.link];
      if (url) a.href = url;
    });

    $$("[data-shop]").forEach((el) => {
      const v = C.shop[el.dataset.shop];
      if (v) el.textContent = v;
    });

    $("#hoursList").innerHTML = C.shop.hours
      .map((h) => `<li><span>${esc(h.day)}</span><span>${esc(h.time)}</span></li>`)
      .join("");

    const hn = $("#hoursNote");
    if (C.shop.hoursNote) hn.textContent = C.shop.hoursNote;
    else hn.remove();

    const dir = $("#directionsList");
    if (C.shop.directions && C.shop.directions.length) dir.innerHTML = list(C.shop.directions);
    else dir.closest("div").remove();

    if (C.extensionIntro) {
      $("#introTitle").textContent = C.extensionIntro.title;
      $("#introDesc").textContent = C.extensionIntro.desc;
    }

    const rs = $("#reviewSummary");
    if (C.reviews && C.reviews.summary) rs.textContent = C.reviews.summary;
    else rs.remove();

    $("#year").textContent = new Date().getFullYear();

    $("#copyAddr").addEventListener("click", () => {
      copyText(C.shop.address);
      toast(T("addrCopied"));
    });
  }

  /* ---------- 헤더 · 모바일 메뉴 ---------- */
  function bindHeader() {
    const header = $("#header");
    const btn = $("#menuBtn");
    const nav = $("#nav");

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? T("menuClose") : T("menuOpen"));
    };
    btn.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    $$("a", nav).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));

    // 지금 보고 있는 섹션 메뉴 강조
    const links = $$("a", nav);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          links.forEach((l) => l.classList.toggle("is-current", l.getAttribute("href") === "#" + en.target.id));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach((l) => {
      const sec = document.querySelector(l.getAttribute("href"));
      if (sec) io.observe(sec);
    });
  }

  /* ---------- 붙임 방식 ---------- */
  function renderMethods() {
    $("#methodGrid").innerHTML = C.extensionMethods
      .map(
        (m) => `
        <article class="method reveal">
          ${m.tag ? `<span class="method__tag">${esc(m.tag)}</span>` : ""}
          <h3 class="method__name">${esc(m.name)}</h3>
          <p class="method__desc">${esc(m.desc)}</p>
          <div class="method__meta">
            <span><b>${esc(T("keep"))}</b> ${esc(m.duration)}</span>
            <span><b>${esc(T("recommend"))}</b> ${esc(m.recommend)}</span>
          </div>
        </article>`
      )
      .join("");
  }

  /* ---------- 가격표 한 줄 / 한 카드 (붙임머리 · 헤어 공통) ---------- */
  function menuRow(it) {
    const subs = [];
    if (it.comp) subs.push(`<p class="comp">${esc(it.comp)}</p>`);
    if (it.desc) subs.push(`<p>${esc(it.desc)}</p>`);
    if (it.note) subs.push(`<p>${esc(it.note)}</p>`);
    return `
      <div class="menu-row">
        <div class="menu-row__top">
          <span class="menu-row__name">${esc(it.name)}</span>
          <span class="menu-row__price">
            ${it.was ? `<s>${won(it.was)}</s>` : ""}
            <b>${it.prefix ? esc(it.prefix) + " " : ""}${won(it.price)}${it.from ? "<small>~</small>" : ""}</b>
          </span>
        </div>
        ${subs.length ? `<div class="menu-row__sub">${subs.join("")}</div>` : ""}
        ${
          it.extra && it.extra.length
            ? `<div class="menu-row__extra">${it.extra.map((x) => `<span>+ ${esc(x)}</span>`).join("")}</div>`
            : ""
        }
      </div>`;
  }

  function menuCard(g) {
    return `
      <article class="menu-card reveal">
        <div class="menu-card__head">
          <h3 class="menu-card__title">${esc(g.title)}</h3>
          ${g.category ? `<span class="menu-card__cat">${esc(g.category)}</span>` : ""}
        </div>
        ${g.note ? `<p class="menu-card__note">${esc(g.note)}</p>` : ""}
        ${g.items.map(menuRow).join("")}
        ${g.foot && g.foot.length ? `<ul class="menu-card__foot">${list(g.foot)}</ul>` : ""}
      </article>`;
  }

  /* ---------- 붙임머리 가격표 (견적 계산기 숫자로 만들어요) ---------- */
  const E = C.estimator;
  const modeById = (id) => E.modes.find((m) => m.id === id);

  function renderExtPrice() {
    const groups = [];
    const ext = modeById("ext");
    if (ext) {
      ext.types.forEach((ty, ti) => {
        groups.push({
          title: ti === 0 ? T("extTitle") : T("extTypeTitle", ty.label),
          category: ti === 0 ? "Extension" : "Special Color",
          note: T("packNote", E.packSize),
          items: ty.lengths.map((l) => ({
            name: l.inch + T("inch"),
            price: l.pack,
            note: T("extraPer", won(l.extra)),
          })),
          foot: [ext.note],
        });
      });
    }
    const vol = modeById("volume");
    const pt = modeById("point");
    if (vol || pt) {
      const items = [];
      if (vol) items.push({ name: T("volumeName"), prefix: T("perStrand"), price: vol.perStrand, note: vol.note });
      if (pt)
        pt.lengths.forEach((l) =>
          items.push({ name: T("pointName", l.inch), prefix: T("perStrand"), price: l.perStrand })
        );
      groups.push({
        title: T("volPointTitle"),
        category: "Volume & Point",
        items,
        foot: pt ? [pt.note] : [],
      });
    }
    const rt = modeById("retouch");
    if (rt) {
      const items = [];
      rt.shops.forEach((s) => {
        items.push({
          name: `${s.label} (${T("withRemoval")})`,
          prefix: T("perStrand"),
          price: s.perStrand,
          note: T("rtNoteWith", won(s.removal), won(100 * s.perStrand + s.removal)),
        });
        items.push({
          name: `${s.label} (${T("noRemoval")})`,
          prefix: T("perStrand"),
          price: s.perStrand,
          note: T("rtNoteNo", won(100 * s.perStrand)),
        });
      });
      groups.push({ title: T("retouchTitle"), category: "Retouch", items, foot: [rt.note] });
    }
    if (E.removal) {
      groups.push({
        title: T("removalTitle"),
        category: "Removal",
        items: E.removal.items,
        foot: [E.removal.note],
      });
    }
    $("#extPrice").innerHTML = groups.map(menuCard).join("");
    $("#extNotice").innerHTML = list(E.notice);
  }

  /* ---------- 견적 계산기 ---------- */
  const est = { mode: 0, type: 0, length: 0, strands: null, shop: 0, attached: 1 };

  const chip = (type, name, value, label, sub, checked) => `
    <label class="chip">
      <input type="${type}" name="${name}" value="${value}" ${checked ? "checked" : ""} />
      <span>${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ""}</span>
    </label>`;

  function currentMode() {
    return E.modes[est.mode];
  }

  function renderEstFields() {
    const m = currentMode();
    if (!m.strands.includes(est.strands)) est.strands = m.defaultStrands || m.strands[0];

    let n = 2;
    const fs = (title, chipsHtml, hint) =>
      `<fieldset><legend>${n++}. ${esc(title)}</legend><div class="chips">${chipsHtml}</div>${
        hint ? `<p class="hint">${esc(hint)}</p>` : ""
      }</fieldset>`;
    const strandChips = (unit) =>
      m.strands
        .map((s) =>
          chip("radio", "strands", s, s + unit, m.id === "ext" && s === E.packSize ? T("onePack") : "", s === est.strands)
        )
        .join("");

    let html = "";
    if (m.id === "ext") {
      if (est.type >= m.types.length) est.type = 0;
      const cur = m.types[est.type];
      if (est.length >= cur.lengths.length) est.length = 0;
      if (m.types.length > 1)
        html += fs(T("fType"), m.types.map((ty, i) => chip("radio", "type", i, ty.label, "", i === est.type)).join(""));
      html += fs(T("fLength"), cur.lengths.map((l, i) => chip("radio", "length", i, l.inch + T("inch"), "", i === est.length)).join(""));
      html += fs(T("fStrands"), strandChips(T("piece")), T("hintExt", E.packSize));
    } else if (m.id === "volume") {
      html += fs(T("fStrands"), strandChips(T("piece")), `${T("perStrand")} ${won(m.perStrand)}`);
    } else if (m.id === "point") {
      if (est.length >= m.lengths.length) est.length = 0;
      html += fs(
        T("fLength"),
        m.lengths.map((l, i) => chip("radio", "length", i, l.inch + T("inch"), T("perStrand") + " " + won(l.perStrand), i === est.length)).join("")
      );
      html += fs(T("fStrands"), strandChips(T("piece")));
    } else if (m.id === "retouch") {
      if (est.shop >= m.shops.length) est.shop = 0;
      html += fs(
        T("fWhere"),
        m.shops.map((s, i) => chip("radio", "shop", i, s.sub || s.label, T("perStrand") + " " + won(s.perStrand), i === est.shop)).join("")
      );
      html += fs(
        T("fAttached"),
        chip("radio", "attached", 1, T("attachedYes"), T("withRemoval"), est.attached === 1) +
          chip("radio", "attached", 0, T("attachedNo"), T("noRemoval"), est.attached === 0)
      );
      html += fs(T("fStrands"), strandChips(T("strand")));
    }
    $("#estFields").innerHTML = html;
    $("#estAddonsLegend").textContent = `${n}. ${T("addonsLegend")}`;
  }

  /* 같이 하면 좋은 시술: 길이마다 가격이 다르면 고른 붙임머리 길이의 가격으로 */
  function addonPrice(a) {
    if (!a.byInch) return { label: a.label, price: a.price, was: a.was };
    const m = currentMode();
    if (m.id === "ext") {
      const inch = m.types[est.type].lengths[est.length].inch;
      const p = a.byInch.find((x) => x.inch === inch);
      if (p) return { label: T("addonInch", a.label, inch), price: p.price, was: p.was };
    }
    const p0 = a.byInch[0];
    return { label: T("addonBase", a.label, p0.inch), price: p0.price, was: p0.was, from: true };
  }

  function renderAddons() {
    const box = $("#estAddons");
    const checked = new Set($$("input:checked", box).map((i) => i.value));
    box.innerHTML = E.addons
      .map((a, i) => {
        const p = addonPrice(a);
        return `
        <label class="chip chip--addon">
          <input type="checkbox" name="addon" value="${i}" ${checked.has(String(i)) ? "checked" : ""} />
          <span>${esc(a.label)}<small>${p.was ? `<s>${won(p.was)}</s> ` : ""}+${won(p.price)}${p.from ? "~" : ""}</small></span>
        </label>`;
      })
      .join("");
  }

  function renderEstimator() {
    $("#estMode").innerHTML = E.modes.map((m, i) => chip("radio", "mode", i, m.label, "", i === est.mode)).join("");
    $("#estAddonNote").textContent = E.addonNote || "";
    renderEstFields();
    renderAddons();

    const form = $("#estimatorForm");
    form.addEventListener("change", (e) => {
      const t = e.target;
      const v = +t.value;
      let rerender = false;
      if (t.name === "mode") {
        est.mode = v;
        est.type = 0;
        est.length = 0;
        est.strands = null;
        rerender = true;
      } else if (t.name === "type") {
        est.type = v;
        est.length = 0;
        rerender = true;
      } else if (t.name === "length") est.length = v;
      else if (t.name === "strands") est.strands = v;
      else if (t.name === "shop") est.shop = v;
      else if (t.name === "attached") est.attached = v;

      if (rerender) {
        renderEstFields();
        // 키보드로 고르던 위치 유지
        const again = form.querySelector(`input[name="${t.name}"][value="${t.value}"]`);
        if (again && again !== t) again.focus();
      }
      if (t.name !== "addon") renderAddons();
      updateEstimate();
      const m = currentMode();
      if (m.id === "ext" && ["mode", "type", "length"].includes(t.name))
        setGuide(m.types[est.type].lengths[est.length].inch);
    });
    updateEstimate();

    // 휴대폰: 옵션을 고르는 동안 금액을 화면 아래에 띄워 보여줌
    if ("IntersectionObserver" in window) {
      const float = $("#estFloat");
      let formIn = false,
        resultIn = false;
      const sync = () => float.classList.toggle("is-show", formIn && !resultIn);
      new IntersectionObserver(([en]) => {
        formIn = en.isIntersecting;
        sync();
      }).observe(form);
      new IntersectionObserver(
        ([en]) => {
          resultIn = en.isIntersecting;
          sync();
        },
        { rootMargin: "0px 0px -35% 0px" }
      ).observe($("#estResult"));
    }

    /* 카카오톡 채널은 채팅창에 글을 미리 넣어 주는 기능이 없어요.
       그래서 견적을 복사해 두고, 붙여넣기 → 전송만 하면 되도록 안내 창을 보여줘요. */
    const dlg = $("#kakaoGuide");
    const showGuide = () => {
      const text = estimateText();
      const ok = copyText(text);
      $("#kgPreview").textContent = text;
      $("#kgBadge").textContent = ok ? T("kgCopied") : T("kgCopyFail");
      $("#kgBadge").classList.toggle("is-fail", !ok);
      if (dlg.showModal) dlg.showModal();
      else window.open(C.links.kakaoChat, "_blank", "noopener");
    };
    $("#estKakao").addEventListener("click", showGuide);
    $("#kgCopy").addEventListener("click", () => {
      const ok = copyText(estimateText());
      toast(ok ? T("kgCopiedAgain") : T("kgCopyFail"));
    });
    $("#kgOpen").addEventListener("click", () => {
      copyText(estimateText()); // 열기 직전에 한 번 더 복사 (다른 걸 복사했을 수도 있어서)
      setTimeout(() => dlg.close(), 300);
    });
    $("#kgClose").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => e.target === dlg && dlg.close());
  }

  function readEstimate() {
    const m = currentMode();
    const n = est.strands;
    const lines = [];
    const spec = [[T("sService"), m.label]];
    const notes = [];

    if (m.id === "ext") {
      const ty = m.types[est.type];
      const l = ty.lengths[est.length];
      const name = est.type === 0 ? T("extTitle") : T("extTypeTitle", ty.label);
      spec.push([T("fType"), name], [T("fLength"), l.inch + T("inch")], [T("fStrands"), n + T("piece")]);
      lines.push({ label: T("linePack", name, l.inch, E.packSize), price: l.pack });
      const more = n - E.packSize;
      if (more > 0) lines.push({ label: T("lineExtra", more, won(l.extra)), price: more * l.extra });
    } else if (m.id === "volume") {
      spec.push([T("fStrands"), n + T("piece")]);
      lines.push({ label: T("lineVolume", n, won(m.perStrand)), price: n * m.perStrand });
    } else if (m.id === "point") {
      const l = m.lengths[est.length];
      spec.push([T("fLength"), l.inch + T("inch")], [T("fStrands"), n + T("piece")]);
      lines.push({ label: T("linePoint", l.inch, n, won(l.perStrand)), price: n * l.perStrand });
    } else if (m.id === "retouch") {
      const s = m.shops[est.shop];
      const kind = `${s.label} (${est.attached ? T("withRemoval") : T("noRemoval")})`;
      spec.push([T("fType"), kind], [T("fStrands"), n + T("strand")]);
      lines.push({ label: T("lineRetouch", s.label, n, won(s.perStrand)), price: n * s.perStrand });
      if (est.attached) lines.push({ label: T("lineRemoval"), price: s.removal });
    }

    const addons = $$("#estAddons input:checked").map((i) => addonPrice(E.addons[+i.value]));
    addons.forEach((a) => lines.push(a));
    spec.push([T("sAddons"), addons.length ? addons.map((a) => a.label).join(", ") : T("none")]);

    if (m.note) notes.push(m.note);
    const total = lines.reduce((s, l) => s + l.price, 0);
    return { lines, total, spec, notes };
  }

  function updateEstimate() {
    const r = readEstimate();
    const totalText = won(r.total) + "~";
    $("#estTotal").textContent = totalText;
    $("#estFloatTotal").textContent = totalText;
    $("#estBreakdown").innerHTML = r.lines
      .map(
        (l) =>
          `<li><span>${esc(l.label)}</span><span>${l.was ? `<s>${won(l.was)}</s> ` : ""}${won(l.price)}${
            l.from ? "~" : ""
          }</span></li>`
      )
      .join("");
    $("#estModeNote").textContent = r.notes.join(" · ");
  }

  function estimateText() {
    const r = readEstimate();
    return [
      T("estHello"),
      ``,
      T("estHeader", C.shop.name),
      ...r.spec.map(([k, v]) => `· ${k}: ${v}`),
      `· ${T("estTotal")}: ${won(r.total)}~`,
      ``,
      T("estPhoto"),
    ].join("\n");
  }

  /* ---------- 헤어 메뉴 · 패키지 ---------- */
  function renderMenus() {
    $("#hairMenu").innerHTML = C.hairMenu.map(menuCard).join("");
    $("#hairMenuNotes").innerHTML = list(C.hairMenuNotes);

    if (!C.packages || !C.packages.length) {
      $("#package").remove();
      return;
    }
    $("#packageGrid").innerHTML = C.packages
      .map(
        (p) => `
        <article class="package reveal">
          <h3 class="package__name">${esc(p.name)}</h3>
          <p class="package__desc">${esc(p.desc)}</p>
          <p class="package__price">${p.was ? `<span class="package__was">${won(p.was)}</span>` : ""}${won(p.price)}</p>
        </article>`
      )
      .join("");
  }

  /* ---------- 포트폴리오 ---------- */
  function renderPortfolio() {
    const grid = $("#pfGrid");
    grid.innerHTML = C.portfolio
      .map((p, i) => {
        const media = p.before
          ? `<div class="ba" data-i="${i}">
              <div class="ba__layer ba__before"></div>
              <div class="ba__layer ba__after"></div>
              <span class="ba__tag ba__tag--before">Before</span>
              <span class="ba__tag ba__tag--after">After</span>
              <input class="ba__range" type="range" min="0" max="100" value="50" aria-label="${esc(T("baCompare", p.title))}" />
              <span class="ba__handle"></span>
            </div>`
          : `<div class="ba ba--single" data-i="${i}">
              <div class="ba__layer ba__after"></div>
            </div>`;
        return `
        <article class="pf-card reveal" data-cat="${esc(p.category)}">
          ${media}
          <div class="pf-card__foot">
            <p class="pf-card__title">${esc(p.title)}</p>
            ${p.link ? `<a class="pf-card__link" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(T("viewPost"))}</a>` : ""}
          </div>
        </article>`;
      })
      .join("");

    $$(".ba", grid).forEach((ba) => {
      const p = C.portfolio[+ba.dataset.i];
      if (p.before) mountImage($(".ba__before", ba), p.before, "BEFORE 사진\n" + p.before, p.title + " " + T("before"));
      mountImage($(".ba__after", ba), p.after, "사진\n" + p.after, p.title + (p.before ? " " + T("after") : ""));
      const range = $(".ba__range", ba);
      if (range) range.addEventListener("input", () => ba.style.setProperty("--pos", range.value + "%"));
    });

    // 사진이 없는 분류 버튼은 숨김
    $$(".filter", $("#pfFilters")).forEach((b) => {
      const f = b.dataset.filter;
      if (f !== "all" && !C.portfolio.some((p) => p.category === f)) b.remove();
    });
    const filters = $$(".filter", $("#pfFilters"));
    filters.forEach((btn) =>
      btn.addEventListener("click", () => {
        const f = btn.dataset.filter;
        filters.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        $$(".pf-card", grid).forEach((card) => {
          card.hidden = f !== "all" && card.dataset.cat !== f;
          if (!card.hidden) card.classList.add("is-in");
        });
      })
    );
  }

  /* ---------- 과정 · 관리 · 예약 안내 · FAQ · 디자이너 ---------- */
  function renderContent() {
    $("#processList").innerHTML = C.process
      .map((s) => `<li class="reveal"><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p></li>`)
      .join("");

    const A = C.aftercare;
    $("#careTitle").textContent = A.careTitle;
    $("#afterTitle").textContent = A.afterTitle;
    $("#careList").innerHTML = list(A.care);
    $("#afterList").innerHTML = list(A.after);
    const cp = $("#carePhoto");
    if (A.careImage) mountImage(cp, A.careImage, "", T("careAlt"));
    else cp.remove();

    $("#policyList").innerHTML = list(C.bookingPolicy);
    $("#bookingExtra").innerHTML = list(C.bookingExtra);

    $("#faqList").innerHTML = C.faq
      .map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
      .join("");

    const dg = $("#designerGrid");
    dg.innerHTML = C.designers
      .map(
        (d, i) => `
        <article class="designer reveal">
          <div class="designer__photo" data-i="${i}"></div>
          <div class="designer__body">
            <p class="designer__role">${esc(d.role)}</p>
            <h3 class="designer__name">${esc(d.name)}</h3>
            <p class="designer__bio">${esc(d.bio)}</p>
            ${
              d.instagram
                ? `<a class="designer__sns" href="${esc(d.instagram)}" target="_blank" rel="noopener">${esc(T("viewInstagram"))}</a>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");
    $$(".designer__photo", dg).forEach((el) => {
      const d = C.designers[+el.dataset.i];
      mountImage(el, d.photo, "", d.name);
    });
  }

  /* ---------- 기장 가이드 ---------- */
  // 그림 안의 높이(px) — 몸 위치에 맞춘 값이에요
  const LG_Y = { 18: 168, 20: 190, 22: 212, 24: 246, 26: 288, 28: 330 };
  let lgInch = null;

  function hairPath(L) {
    const m = (124 + L) / 2;
    return `M100 22C120 22 128 36 127 56C127 80 134 104 140 124C143 ${m} 140 ${L - 20} 136 ${L - 6}Q118 ${L + 6} 100 ${L + 2}Q82 ${L + 6} 64 ${L - 6}C60 ${L - 20} 57 ${m} 60 124C66 104 73 80 73 56C72 36 80 22 100 22Z`;
  }

  function renderLengthGuide() {
    const G = C.lengthGuide;
    const box = $("#lengthGuide");
    if (!G || !G.points || !G.points.length) return box.remove();
    const pts = G.points.filter((p) => LG_Y[p.inch]);

    const torso =
      "M90 92C80 100 58 100 52 112C46 124 50 150 56 175C61 200 67 222 68 240C69 258 58 282 56 305C55 322 58 342 62 362" +
      "L138 362C142 342 145 322 144 305C142 282 131 258 132 240C133 222 139 200 144 175C150 150 154 124 148 112C142 100 120 100 110 92Z";
    $("#lgFigure").innerHTML = `
      <svg viewBox="0 0 300 380" role="img" aria-label="${esc(T("lgAria"))}">
        <path class="lg-body" d="${torso}" />
        <ellipse class="lg-body" cx="100" cy="52" rx="24" ry="28" />
        <path class="lg-hair" id="lgHair" d="${hairPath(pts[0] ? LG_Y[pts[0].inch] : 200)}" />
        <path class="lg-strands" id="lgStrands" d="" />
        ${pts
          .map(
            (p) => `
          <g class="lg-mark" data-inch="${p.inch}">
            <line x1="36" x2="168" y1="${LG_Y[p.inch]}" y2="${LG_Y[p.inch]}" />
            <text x="176" y="${LG_Y[p.inch] + 4}"><tspan class="lg-inch">${p.inch}″</tspan> ${esc(p.label)}</text>
          </g>`
          )
          .join("")}
      </svg>`;

    $("#lgChips").innerHTML = pts.map((p) => chip("radio", "lgInch", p.inch, p.inch + T("inch"), "", false)).join("");
    $("#lgNote").textContent = G.note || "";

    $("#lgChips").addEventListener("change", (e) => {
      const inch = +e.target.value;
      setGuide(inch);
      // 견적 계산기가 '붙임머리'에 있으면 같은 길이로 맞춰줌
      const m = currentMode();
      if (m.id === "ext") {
        const i = m.types[est.type].lengths.findIndex((l) => l.inch === inch);
        if (i >= 0 && i !== est.length) {
          est.length = i;
          renderEstFields();
          renderAddons();
          updateEstimate();
        }
      }
    });

    // "이 길이로 견적 보기": 견적 계산기를 붙임머리 + 이 길이로 바꿔줌
    $("#lgToEstimate").addEventListener("click", () => {
      const mi = E.modes.findIndex((m) => m.id === "ext");
      if (mi < 0 || lgInch == null) return;
      const ext = E.modes[mi];
      let ti = ext.types[est.mode === mi ? est.type : 0].lengths.some((l) => l.inch === lgInch)
        ? est.mode === mi ? est.type : 0
        : ext.types.findIndex((ty) => ty.lengths.some((l) => l.inch === lgInch));
      if (ti < 0) ti = 0;
      const li = ext.types[ti].lengths.findIndex((l) => l.inch === lgInch);
      if (est.mode !== mi) est.strands = null;
      est.mode = mi;
      est.type = ti;
      est.length = li < 0 ? 0 : li;
      const modeInput = $(`#estMode input[value="${mi}"]`);
      if (modeInput) modeInput.checked = true;
      renderEstFields();
      renderAddons();
      updateEstimate();
    });

    const first = pts.find((p) => p.inch === 22) || pts[0];
    setGuide(first.inch);
  }

  function setGuide(inch) {
    const box = $("#lengthGuide");
    if (!box || !LG_Y[inch]) return;
    const G = C.lengthGuide;
    const p = G.points.find((x) => x.inch === inch);
    if (!p) return;
    lgInch = inch;
    const L = LG_Y[inch];
    $("#lgHair").setAttribute("d", hairPath(L));
    $("#lgStrands").setAttribute("d", `M86 40C82 100 84 ${L - 40} 80 ${L - 8}M100 30V${L - 2}M114 40C118 100 116 ${L - 40} 120 ${L - 8}`);
    $$(".lg-mark", box).forEach((g) => g.classList.toggle("is-on", +g.dataset.inch === inch));
    const input = $(`#lgChips input[value="${inch}"]`);
    if (input) input.checked = true;
    $("#lgNow").innerHTML = `<b>${inch}${esc(T("inch"))}</b> ${esc(T("lgReach", p.label))}`;
  }

  /* ---------- 카톡 상담 사진 가이드 ---------- */
  const ICONS = {
    front:
      '<circle cx="24" cy="19" r="7"/><path d="M17 17c-1 9-2 15-4 21M31 17c1 9 2 15 4 21"/><path d="M9 44c2-6 8-8 15-8s13 2 15 8"/>',
    back: '<path d="M24 11c5 0 8 4 8 9 0 7 3 13 4 22H12c1-9 4-15 4-22 0-5 3-9 8-9z"/><path d="M8 44c2-5 5-7 9-8M40 44c-2-5-5-7-9-8"/><path d="M24 20v16"/>',
    style:
      '<rect x="8" y="10" width="32" height="28" rx="2"/><path d="M8 32l9-9 7 7 5-5 11 11"/><circle cx="32" cy="18" r="3"/>',
  };

  function renderConsult() {
    const G = C.consultGuide;
    if (!G || !G.length) return $("#consult").remove();
    $("#consultGrid").innerHTML = G.map(
      (g, i) => `
      <article class="consult__card reveal">
        <span class="consult__num">${String(i + 1).padStart(2, "0")}</span>
        <svg class="consult__icon" viewBox="0 0 48 48" aria-hidden="true">${ICONS[g.icon] || ICONS.style}</svg>
        <h4>${esc(g.title)}</h4>
        <p>${esc(g.desc)}</p>
      </article>`
    ).join("");
    $("#consultTips").innerHTML = list(C.consultTips);
  }

  /* ---------- 손님 후기 ---------- */
  function renderReviews() {
    const R = C.reviews;
    if (!R || !R.items || !R.items.length) return $("#reviews").remove();
    $("#reviewGrid").innerHTML = R.items
      .map(
        (r) => `
        <figure class="review reveal">
          <blockquote${LANG === "en" ? ' lang="ko"' : ""}>${esc(r.text)}</blockquote>
          <figcaption><b${LANG === "en" ? ' lang="ko"' : ""}>${esc(r.name)}</b>${r.visit ? ` · ${esc(r.visit)}` : ""}${r.date ? ` · ${esc(r.date)}` : ""}</figcaption>
        </figure>`
      )
      .join("");
  }

  /* ---------- 리터치 날짜 계산기 ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYmd = (v) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || "");
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  const addSpan = (d, s) => new Date(d.getFullYear(), d.getMonth() + (s.months || 0), d.getDate() + (s.days || 0));
  const dayMs = 86400000;
  const todayStart = () => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  };

  let rtState = null;

  function renderRetouch() {
    const R = C.retouchCalc;
    if (!R || !R.length) return $("#retouch").remove();
    const input = $("#rtDate");
    const today = todayStart();
    input.value = ymd(today);
    input.max = ymd(today);
    $("#rtTypes").innerHTML = R.map((r, i) => chip("radio", "rtType", i, r.label, r.range, i === 0)).join("");

    const update = () => {
      const base = parseYmd(input.value);
      const r = R[+($("#rtTypes input:checked") || {}).value || 0];
      const out = $("#rtResult");
      if (!base) {
        rtState = null;
        out.innerHTML = `<p class="retouch__msg">${esc(T("rtPick"))}</p>`;
        return;
      }
      const from = addSpan(base, r.from);
      const to = addSpan(base, r.to);
      const now = todayStart();
      const dStart = Math.round((from - now) / dayMs);
      let badge, msg, cls;
      if (dStart > 0) {
        badge = "D-" + dStart;
        msg = T("rtBefore");
        cls = "";
      } else if (now <= to) {
        badge = T("rtNowBadge");
        msg = T("rtNow");
        cls = " is-now";
      } else {
        badge = T("rtLateBadge");
        msg = T("rtLate");
        cls = " is-late";
      }
      rtState = { base, from, to, r };
      out.innerHTML = `
        <div class="retouch__range">
          <span>${esc(T("rtRange"))}</span>
          <b>${esc(fmtDate(from))} ~ ${esc(fmtDate(to, from.getFullYear() === to.getFullYear()))}</b>
        </div>
        <div class="retouch__dday${cls}"><b>${esc(badge)}</b><span>${esc(msg)}</span></div>`;
    };
    $("#retouchForm").addEventListener("input", update);
    $("#retouchForm").addEventListener("change", update);
    update();

    $("#rtIcs").addEventListener("click", () => {
      if (!rtState) return toast(T("rtPick"));
      downloadIcs(rtState);
      toast(T("rtIcsDone"));
    });
  }

  function fmtDate(d, sameYear) {
    if (LANG === "en")
      return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }) });
    const w = "일월화수목금토"[d.getDay()];
    return `${sameYear ? "" : d.getFullYear() + "년 "}${d.getMonth() + 1}월 ${d.getDate()}일 (${w})`;
  }

  function downloadIcs({ from, to, r }) {
    const icsEsc = (x) => String(x).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    const dt = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const next = addSpan(from, { days: 1 });
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const desc = [
      `${T("rtRange")}: ${fmtDate(from)} ~ ${fmtDate(to)} (${r.label})`,
      `${T("icsBook")}: ${C.links.naverBooking}`,
      `${T("icsKakao")}: ${C.links.kakaoChat}`,
    ].join("\n");
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//MUTOROOM//Retouch Calendar//KO",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:retouch-${dt(from)}-${Date.now()}@mutoroom`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dt(from)}`,
      `DTEND;VALUE=DATE:${dt(next)}`,
      `SUMMARY:${icsEsc(T("icsTitle", C.shop.name))}`,
      `DESCRIPTION:${icsEsc(desc)}`,
      `LOCATION:${icsEsc(C.shop.address)}`,
      `URL:${C.links.naverBooking}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT15H",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEsc(T("icsAlarm"))}`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ];
    const blob = new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mutoroom-retouch.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  /* ---------- 방문 통계 (config 에 ID 를 넣었을 때만 켜져요) ---------- */
  function loadAnalytics() {
    const A = C.analytics || {};
    const addScript = (src, onload) => {
      const sc = document.createElement("script");
      sc.async = true;
      sc.src = src;
      if (onload) sc.onload = onload;
      document.head.appendChild(sc);
    };
    if (A.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", A.ga4);
      addScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(A.ga4));
    }
    if (A.naver) {
      addScript("https://wcs.naver.net/wcslog.js", () => {
        window.wcs_add = window.wcs_add || {};
        window.wcs_add.wa = A.naver;
        if (window.wcs) window.wcs_do();
      });
    }
    if (!A.ga4) return;
    const EVENTS = {
      naverBooking: "click_naver_booking",
      kakaoChat: "click_kakao_chat",
      naverMap: "click_naver_map",
      naverReview: "click_naver_review",
      instagram: "click_instagram",
    };
    document.addEventListener("click", (e) => {
      const el = e.target.closest("[data-link], #estKakao, #rtIcs");
      if (!el) return;
      const name = el.dataset.link ? EVENTS[el.dataset.link] : el.id === "estKakao" ? "estimate_to_kakao" : "retouch_calendar";
      if (!name) return;
      const sec = el.closest("section[id], header, nav.bottom-bar, footer");
      window.gtag("event", name, {
        link_place: sec ? sec.id || sec.className.split(" ")[0] : "",
        page_lang: LANG,
      });
    });
  }

  /* ---------- 스크롤 등장 효과 ---------- */
  function bindReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window)) return items.forEach((el) => el.classList.add("is-in"));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ---------- 도구 ---------- */
  function copyText(text) {
    // 버튼을 누른 바로 그 순간에 복사해야 브라우저가 허용해요
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    ta.remove();
    if (!ok && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      ok = true;
    }
    return ok;
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-show"), 2600);
  }

  bindBasics();
  bindHeader();
  renderMethods();
  renderExtPrice();
  renderEstimator();
  renderMenus();
  renderPortfolio();
  renderContent();
  renderLengthGuide();
  renderConsult();
  renderReviews();
  renderRetouch();
  bindReveal();
  loadAnalytics();
})();
