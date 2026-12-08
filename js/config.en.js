/* ==========================================================
   뮤토룸 홈페이지 — 영어 페이지(en.html) 문구
   ----------------------------------------------------------
   가격·링크·사진은 js/config.js 것을 그대로 써요. (가격을 바꾸면 영어 페이지도 같이 바뀌어요)
   이 파일에는 영어로 보여줄 글자만 있어요.
   - 메뉴는 한국어 이름으로 찾아서 영어로 바꿔요. config.js 에서 메뉴 이름을 바꾸면
     여기 왼쪽(한국어 이름)도 같이 바꿔주세요.
   ========================================================== */
(function () {
  "use strict";
  const C = window.MUTOROOM;
  if (!C) return;

  const pick = (arr, key, map) =>
    (arr || []).forEach((it) => {
      const m = map[it[key]];
      if (m) Object.assign(it, m);
    });

  /* ---------- 기본 정보 ---------- */
  Object.assign(C.shop, {
    name: "MUTOROOM Hair & Extensions",
    tagline: "Hair extensions & full-service hair salon",
    address: "1F, 16 Nonhyeon-ro 151-gil, Gangnam-gu, Seoul",
    parking: "Valet parking (1688-9438)",
    hours: [
      { day: "Mon – Sat", time: "11:00 – 20:00" },
      { day: "Sunday", time: "Closed" },
    ],
    hoursNote: "By appointment only. We close when the last booking ends.",
    directions: [
      "Apgujeong Station Exit 4 → walk straight 500 m → turn right into the alley at Decarat Clinic, 100 m (about 10 min on foot)",
      "Sinsa Station Exit 8 → straight 500 m → go downhill past the Hyundai Oilbank gas station → turn right, it's on your left",
      "Ground floor, right next to the hand car wash",
    ],
  });

  C.extensionIntro = {
    title: "Braiding method · 100% natural human hair",
    desc: "Our extensions are attached with a braiding method using only 100% natural human hair. You can curl, perm and color them, and they blend naturally with your own hair.",
  };

  C.extensionMethods = [
    {
      name: "Soft-tip Extensions",
      tag: "BEST",
      desc: "The latest 3rd-generation tip extensions, made to fix the downsides of U-tip and no-tip.",
      duration: "Retouch every 6–8 weeks",
      recommend: "If you worry about extra bulk at the head or discomfort when lying down, and want the most natural look",
    },
    {
      name: "U-tip Extensions",
      tag: "With tips",
      desc: "The U-tip method that was the most popular before soft-tips arrived.",
      duration: "Retouch every 6–8 weeks",
      recommend: "If tips don't bother you when lying down and you want classic extensions",
    },
    {
      name: "No-tip Extensions",
      tag: "No tips",
      desc: "Best for adding volume rather than length, or for very fine hair where the scalp shows through.",
      duration: "Retouch every 6–8 weeks",
      recommend: "If thickness matters more than length, or your hair always felt too fine for extensions",
    },
    {
      name: "Volume Extensions",
      tag: "3rd-gen volume",
      desc: "For flat sides and a flat back of the head. Unlike regular extensions, these soft-tips have volume built in.",
      duration: "Retouch every 4–6 weeks",
      recommend: "If you want length and volume at the same time",
    },
  ];

  /* ---------- 붙임머리 가격 · 견적 계산기 ---------- */
  const E = C.estimator;
  pick(E.modes, "id", {
    ext: {
      label: "Extensions",
      sub: "Add length",
      note: "Takes 1.5–2.5 hours · last appointment at 6 pm",
    },
    volume: {
      label: "Volume add",
      sub: "Thickness only",
      note: "Pieces matched to your own hair length, just for thickness. Usually 20–40–60 pieces depending on density. Blow-dry is extra for 60 pieces or fewer · takes 1 hour+",
    },
    point: {
      label: "Color points",
      sub: "Color accents",
      note: "Usually 20–40 pieces depending on the design. Takes 1 hour+",
    },
    retouch: {
      label: "Retouch",
      sub: "Re-attach",
      note: "Extra charge if there's tangling at removal · Takes 2–2.5 hours with removal / 1.5–2 hours without · last appointment at 6 pm",
    },
  });
  const ext = E.modes.find((m) => m.id === "ext");
  if (ext) pick(ext.types, "label", { 일반: { label: "Regular" }, 특수컬러: { label: "Special color" } });
  const rt = E.modes.find((m) => m.id === "retouch");
  if (rt)
    pick(rt.shops, "label", {
      리터치: { label: "Retouch", sub: "Done at Mutoroom" },
      타샵리터치: { label: "Other-salon retouch", sub: "Done at another salon" },
    });

  pick(E.removal.items, "name", {
    자샵제거: { name: "Removal (done here)" },
    타샵제거: { name: "Removal (other salon)" },
    스킬제거: { name: "Removal (special methods)" },
  });
  E.removal.note = "Takes 15–30 min · ₩10,000–30,000 extra if tangled";
  E.notice = [
    "If you'd like color, a perm or other services too, please select all of them when booking on Naver.",
    "Extensions, volume add, retouch and removal are under the 'Event' menu in Naver booking.",
  ];
  pick(E.addons, "label", {
    "디자인 붙임머리 컷": { label: "Extension design cut" },
    "붙임머리 디자인펌": { label: "Extension design perm" },
    "붙임머리 염색": { label: "Extension color" },
    뿌리염색: { label: "Root color" },
    뿌리탈색: { label: "Root bleach" },
    뿌리매직: { label: "Root straightening" },
    볼륨매직: { label: "Volume straightening" },
    복구매직: { label: "Repair straightening" },
    "붙임머리 드라이": { label: "Extension blow-dry" },
    "붙임머리 샴푸": { label: "Extension shampoo" },
  });
  E.addonNote =
    "Root color and root bleach are +₩50,000 if you have extensions in. Extra charges may apply depending on length and hair condition.";

  /* ---------- 일반 헤어 메뉴 ---------- */
  const BY_LEN = (a, b, c, d) =>
    `By length: ${[a && "bob +" + a, b && "medium +" + b, c && "long +" + c, d && "extra long +" + d].filter(Boolean).join(" · ")}`;
  const CURLY = "Very curly hair +₩50,000";
  const NO_CUT = "Cut not included";
  const ROOT_LEN = (cm) => `Roots up to ${cm} cm; longer is charged as short length`;

  pick(C.hairMenu, "title", {
    커트: { title: "Cut" },
    "펌 · 매직": { title: "Perm · Straightening" },
    "컬러 · 탈색": { title: "Color · Bleach" },
    "붙임머리 염색": {
      title: "Extension Color",
      note: "[Includes] Scalp protector + premium dye + shampoo + styling · Colors your own hair and the extension pieces at the same time.",
    },
    클리닉: { title: "Treatment" },
    "샴푸 · 드라이": { title: "Shampoo · Blow-dry" },
  });

  const ITEMS = {
    "여성 디자인컷": {
      name: "Women's design cut",
      comp: "Design cut + styling",
      desc: "A custom cut tailored to your face shape and hair type.",
    },
    "디자인 붙임머리 컷": {
      name: "Extension design cut",
      comp: "Extension design cut + styling (shampoo extra)",
      desc: "A one-on-one cut for clients with extensions. If you get the cut here after your extensions, we keep the same design at your next retouch.",
    },
    앞머리커트: { name: "Bangs trim" },
    "앞머리펌 & 매직": {
      name: "Bangs perm or straightening",
      comp: "Bangs cut + bangs perm or straightening",
      desc: "For a perm on just the bangs or side bangs.",
    },
    뿌리펌: {
      name: "Root perm",
      comp: "Shampoo + root volume perm",
      desc: "Root volume designed to suit your head shape.",
      extra: ["Iron perm +₩50,000", NO_CUT],
    },
    뿌리매직: {
      name: "Root straightening",
      comp: "Shampoo + root straightening",
      desc: "Smooths frizzy, curly regrowth at the roots.",
      extra: [ROOT_LEN(4), CURLY, NO_CUT],
    },
    볼륨매직: {
      name: "Volume straightening",
      comp: "Shampoo + premium solution + volume straightening + styling",
      desc: "Smooth, glossy volume straightening for curly hair all over.",
      extra: [BY_LEN("₩20,000", "₩40,000", "₩60,000", "₩80,000"), CURLY],
    },
    복구매직: {
      name: "Repair straightening",
      comp: "Repair shampoo + repair straightening + repair essence",
      desc: "For bleached hair that can't take regular straightening, or anyone who wants a smooth finish with a treatment effect.",
      extra: [BY_LEN("", "₩20,000", "₩40,000", "₩60,000"), CURLY, NO_CUT],
    },
    매직셋팅펌: {
      name: "Straight + setting perm",
      comp: "Shampoo + design cut + design perm + straightening",
      desc: "Straightens the top and adds natural curls at the ends with a digital perm.",
      extra: [BY_LEN("", "₩20,000", "₩40,000", "₩60,000"), CURLY],
    },
    "붙임머리 디자인펌": {
      name: "Extension design perm",
      comp: "Shampoo + extension design perm",
      desc: "Waves, a hippie perm or C-curls for your extensions. (Takes longer when done together with extensions.)",
      extra: ["Hippie perm +₩50,000"],
    },
    뿌리염색: {
      name: "Root color",
      comp: "Scalp protector + premium dye + shampoo + styling",
      desc: "Careful root color that protects your scalp and blends naturally with your previous color.",
      extra: [ROOT_LEN(3), "With extensions in +₩50,000"],
    },
    전체염색: {
      name: "Full color",
      comp: "Scalp protector + premium dye + shampoo + styling",
      desc: "Done with top-grade products while protecting your scalp and hair.",
      extra: [BY_LEN("₩20,000", "₩40,000", "₩60,000", "₩80,000")],
    },
    뿌리탈색: {
      name: "Root bleach",
      comp: "Scalp protector + premium bleach + shampoo + styling",
      desc: "Careful root bleach that protects your scalp and blends naturally with your previous color.",
      extra: [ROOT_LEN(3), "With extensions in +₩50,000"],
    },
    전체탈색: {
      name: "Full bleach",
      comp: "Scalp protector + premium bleach + shampoo + styling",
      desc: "Done with top-grade products while protecting your scalp and hair.",
      extra: [BY_LEN("₩20,000", "₩40,000", "₩60,000", "₩80,000")],
    },
    "블랙빼기 패키지": {
      name: "Black removal package",
      comp: "Premium green bleach + stain removal + bleach + hair treatment",
      desc: "Not a regular bleach: three rounds of black-removal work to lift black pigment. Color is not included.",
      extra: [BY_LEN("₩50,000", "₩100,000", "₩170,000", "₩250,000")],
    },
    "아윤채 프리미엄 두피 클리닉": {
      name: "Ayunche premium scalp treatment",
      comp: "Shampoo + scaling + scalp nutrition + scalp mask",
      desc: "A premium scalp treatment that helps prevent hair loss and improve flaking.",
    },
    "카나토 모발 클리닉": {
      name: "Kanato hair treatment",
      comp: "Treatment shampoo + moisture + elasticity + protein",
      desc: "Intensive moisture and protein care for damaged, dry hair.",
    },
    샴푸: { name: "Shampoo", comp: "Shampoo + dry", desc: "A refreshing scalp shampoo." },
    "붙임머리 샴푸": { name: "Extension shampoo", comp: "Extension shampoo + dry", desc: "A refreshing scalp shampoo." },
    드라이: {
      name: "Blow-dry",
      comp: "Styling",
      desc: "Styled the way you like.",
      extra: ["Add shampoo +₩10,000"],
    },
    "붙임머리 드라이": {
      name: "Extension blow-dry",
      comp: "Extension styling",
      desc: "Styling for clients with extensions.",
      extra: ["Add shampoo +₩10,000"],
    },
  };
  C.hairMenu.forEach((g) =>
    g.items.forEach((it) => {
      const m = ITEMS[it.name] || (/^(\d+)인치$/.test(it.name) ? { name: it.name.replace("인치", " inch") } : null);
      if (m) Object.assign(it, m);
    })
  );
  C.hairMenuNotes = [
    "Crossed-out prices are regular prices. The lower price applies when you pay with Naver Pay and leave a review.",
    "For bookings under ₩100,000, please message us on KakaoTalk (Mutoroom).",
  ];

  /* ---------- 포트폴리오 ---------- */
  pick(C.portfolio, "title", {
    "애쉬핑크 · 슬릭컷 · 20인치 붙임머리": { title: "Ash pink · sleek cut · 20-inch extensions" },
    "베이지의 정석 밀크티베이지": { title: "Classic milk-tea beige" },
    "탈색 · 염색 · 붙임머리 한 번에": { title: "Bleach, color and extensions in one visit" },
    "붙임머리 + 히피펌": { title: "Extensions + hippie perm" },
  });

  /* ---------- 과정 · 예약 · 관리 · FAQ ---------- */
  C.process = [
    {
      title: "KakaoTalk consult",
      desc: "Send photos of your current hair (front and back) and the style you want to 'Mutoroom' on KakaoTalk. We also take booking questions and same-day bookings there.",
    },
    {
      title: "Book on Naver",
      desc: "Select every service you want when booking. Extensions, retouch and removal are under the 'Event' menu.",
    },
    { title: "Your appointment", desc: "We check your hair again before starting. Extensions usually take 1.5–2.5 hours." },
    { title: "Aftercare", desc: "We show you how to care for them at home and when to come back for a retouch." },
  ];

  C.bookingPolicy = [
    "Deposits are non-refundable for cancellations or changes made the day before. (Same-day cancellations or changes are non-refundable for any reason.)",
    "Cancellations and changes are possible up to 2 days before. (You can change a booking once.)",
    "If you're more than 20 minutes late, the booking is cancelled automatically and the deposit is non-refundable. Please be on time.",
    "Services can't be changed after you arrive, since the time is set aside for what you booked. Please book carefully.",
    "After two same-day cancellations or no-shows, the deposit doubles.",
  ];
  C.bookingExtra = [
    "For booking questions or same-day bookings, message 'Mutoroom' on KakaoTalk.",
    "An early start before 11 am or a late finish after 8 pm costs extra. Please ask on KakaoTalk.",
  ];

  Object.assign(C.aftercare, {
    careTitle: "Caring for your Mutoroom extensions",
    care: [
      "Brush through all your hair before shampooing, then wash while rubbing between the knots with your fingers.",
      "Apply treatment only to your hair and the extensions, not your scalp.",
      "You can wash leaning forward, but we recommend washing standing up if you can.",
      "Always dry your scalp completely.",
      "Finger-comb and brush the knot area often (with a tail comb or a fine-tipped brush) to prevent tangles and make them last longer.",
      "Before bed, braid your hair into two or tie it low to keep tangling to a minimum.",
      "We recommend a retouch every 6–8 weeks. It varies by person: when your fingers start catching or your scalp feels uncomfortable, it's time.",
      "When using a flat iron or curling iron, keep it away from the silicone (tip) near the knots. Silicone is weak to heat and can melt if the iron touches it.",
    ],
    afterTitle: "After your appointment",
    after: [
      "If pieces fall out within a month, come in and we'll fix them for free. One or two won't show, but if five or more fall out, please visit. (If you prefer, we can re-attach them at your retouch.)",
      "As your hair naturally sheds, you'll see roots (white bits) caught in the knots. This is normal. If it bothers you, come in and we'll remove them.",
      "Brushing too hard can pull out pieces along with your own hair. Lay a tail comb flat and gently brush the knot area; a fine-tipped brush works too. (Pieces tend to clump, so brushing often keeps them full and pretty.)",
      "Over time, sensitive scalps may get itchy or red. When it feels uncomfortable, we recommend coming in for removal or a retouch.",
      "If you go from a bob to extensions, short hair may stick out when you tie it up, so pin it with bobby pins. (If you pull everything forward, short hair may show from behind, so leave a little hair at the back.)",
      "We recommend waiting a week before tying your hair up. Ponytails and buns are fine, but tying too tight can hurt your scalp.",
      "Skin along the hairline is delicate and may get a small breakout. It usually clears in a few days, but come in if it's painful or uncomfortable.",
    ],
  });

  C.faq = [
    {
      q: "Will my extensions be obvious?",
      a: "We blend the pieces to match your hair color and texture and place them inward, so they're hard to see even when you tie or flip your hair. If you're worried about discomfort when lying down, we recommend soft-tips.",
    },
    { q: "What hair do you use?", a: "Only 100% natural human hair, so you can use a curling iron, perm and color." },
    {
      q: "How long do they last?",
      a: "We recommend a retouch every 6–8 weeks. It varies by person: when your fingers start catching or your scalp feels uncomfortable, it's time.",
    },
    {
      q: "How many pieces do I need?",
      a: "One pack of 80 pieces is standard for length. For volume add, think 20–40–60 pieces; for color points, about 20–40. Send us photos and we'll tell you exactly.",
    },
    {
      q: "Can extensions be permed or colored?",
      a: "Yes, they're natural human hair. We have separate extension design perm and extension color menus. If you want them with your extensions, please select both when booking.",
    },
    {
      q: "Can you retouch extensions done at another salon?",
      a: "Yes. Other-salon retouch is ₩2,800 per strand, plus ₩50,000 for removal if your extensions are still in. (e.g. 100 strands with removal from ₩330,000)",
    },
    {
      q: "How do I change or cancel a booking?",
      a: "You can cancel or change up to 2 days before, and change only once. Day-before or same-day cancellations and changes are non-refundable, and the booking is cancelled automatically if you're 20+ minutes late.",
    },
    {
      q: "Can I come early or late?",
      a: "The last extension appointment is at 6 pm. An early start before 11 am or a late finish after 8 pm costs extra, so please ask on KakaoTalk first.",
    },
  ];

  /* ---------- 기장 가이드 · 상담 · 후기 · 리터치 ---------- */
  C.lengthGuide.note = "Actual length varies a little with your height, build and current hair length.";
  pick(C.lengthGuide.points, "label", {
    가슴선: { label: "Upper chest" },
    가슴: { label: "Chest" },
    "가슴 아래": { label: "Below chest" },
    허리: { label: "Waist" },
    꼬리뼈: { label: "Tailbone" },
    엉덩이선: { label: "Hip line" },
  });

  C.consultGuide = [
    { icon: "front", title: "Front photo", desc: "With your hair down, from your face down to your chest." },
    { icon: "back", title: "Back photo", desc: "From behind, so we can see your current length and thickness." },
    { icon: "style", title: "The style you want", desc: "Send any photos of the length, color or style you like." },
  ];
  C.consultTips = [
    "Natural or bright light shows your hair color accurately.",
    "If you had extensions done at another salon, send one photo of the knots too.",
  ];

  // 후기는 손님이 쓴 글이라 번역하지 않고 원문(한국어) 그대로 보여줘요
  if (C.reviews) {
    C.reviews.summary = "1,700+ reviews on Naver";
    C.reviews.items.forEach((r) => {
      r.visit = (r.visit || "").replace(/(\d+)번째 방문/, "Visit #$1");
    });
  }

  pick(C.retouchCalc, "label", {
    붙임머리: { label: "Extensions", sub: "Soft-tip · U-tip · No-tip", range: "6–8 weeks" },
    "볼륨 붙임머리": { label: "Volume extensions", sub: "", range: "4–6 weeks" },
  });

  pick(C.designers, "name", {
    "지니 대표원장": {
      name: "Jini, Director",
      role: "Design extensions · bleach extensions · layered cuts · volume extensions",
      bio: "Our No. 1 stylist for return visits, known for expert bleaching and design extensions. Mutoroom is a full-service salon where you can get everything done in one visit.",
    },
  });

  /* ---------- 화면 문구 ---------- */
  C.ui = {
    inch: " inch",
    lgAria: "Illustration of extension lengths by inch",
    lgReach: (label) => `· reaches your ${label.toLowerCase()}`,
    rtPick: "Pick the date you had your extensions done",
    rtRange: "Recommended retouch window",
    rtBefore: "days until the recommended window starts",
    rtNowBadge: "Now",
    rtNow: "Now is a great time for a retouch. Book soon!",
    rtLateBadge: "Overdue",
    rtLate: "The recommended window has passed. Please book a retouch before tangles set in.",
    rtIcsDone: "Calendar file downloaded. Open it to add the date to your calendar.",
    icsTitle: (name) => `${name}: extension retouch`,
    icsAlarm: "Time to book your extension retouch",
    icsBook: "Book on Naver",
    icsKakao: "KakaoTalk",
    addrCopied: "Address copied",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    keep: "Lasts",
    recommend: "Best for",
    extTitle: "Extensions",
    extTypeTitle: (type) => `${type} extensions`,
    packNote: (n) => `Price per pack (${n} pieces) · extra pieces are charged per strand`,
    extraPer: (p) => "Extra pieces " + p + " each",
    perStrand: "per strand",
    volumeName: "Volume add",
    pointName: (inch) => `Color points, ${inch} inch`,
    volPointTitle: "Volume · Color points",
    withRemoval: "with removal",
    noRemoval: "no removal",
    rtNoteWith: (rem, ex) => `Removal ${rem} · e.g. 100 strands from ${ex} · if your extensions are still in`,
    rtNoteNo: (ex) => `e.g. 100 strands from ${ex} · if your extensions are already out`,
    retouchTitle: "Retouch",
    removalTitle: "Removal",
    piece: " pcs",
    strand: " strands",
    onePack: "1 pack",
    fType: "Type",
    fLength: "Length",
    fStrands: "Pieces",
    fWhere: "Where were they done?",
    fAttached: "Are your extensions still in?",
    attachedYes: "Yes, still in",
    attachedNo: "No, already out",
    hintExt: (n) => `${n} pieces (1 pack) is standard. Extra pieces are charged per strand.`,
    addonsLegend: "Add another service",
    addonInch: (label, inch) => `${label}, ${inch} inch`,
    addonBase: (label, inch) => `${label} (from ${inch} inch)`,
    kgCopied: "✓ Estimate copied",
    kgCopiedAgain: "Estimate copied again",
    kgCopyFail: "Couldn't copy. Press and hold the estimate below to copy it",
    sService: "Service",
    sAddons: "Add-ons",
    none: "None",
    linePack: (name, inch, n) => `${name} ${inch} inch, 1 pack (${n} pcs)`,
    lineExtra: (n, p) => `Extra ${n} pcs × ${p}`,
    lineVolume: (n, p) => `Volume add ${n} pcs × ${p}`,
    linePoint: (inch, n, p) => `Color points ${inch} inch ${n} pcs × ${p}`,
    lineRetouch: (label, n, p) => `${label} ${n} strands × ${p}`,
    lineRemoval: "Removal",
    estHello: "Hi! I'd like a consultation based on the estimate from your website 😊",
    estHeader: (name) => `[${name} estimate]`,
    estTotal: "Estimated total",
    estPhoto: "I'll send photos of my current hair too!",
    baCompare: (title) => `${title} before and after`,
    viewPost: "View post",
    before: "before",
    after: "after",
    careAlt: "Close-up of extension knots",
    viewInstagram: "View Instagram",
  };
})();
