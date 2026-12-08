// 영어 페이지(en.html)를 index.html 에서 만들어요.
//   node tools/build-en.mjs
// index.html 을 고친 뒤에 한 번 실행하면 en.html 이 같이 바뀌어요.
// 번역이 빠진 한국어 글자가 남아 있으면 알려주고 멈춰요.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let html = readFileSync(join(root, "index.html"), "utf8");

// [한국어, 영어] — 위에서부터 차례로 바꿔요 (긴 문장 먼저)
const PAIRS = [
  // ----- head -----
  ['<html lang="ko">', '<html lang="en">'],
  [
    "<title>뮤토룸헤어&amp;붙임머리 | 압구정 붙임머리 · 헤어 토탈샵</title>",
    "<title>MUTOROOM Hair &amp; Extensions | Hair Extensions in Apgujeong, Seoul</title>",
  ],
  [
    'content="압구정·신사 붙임머리 전문 뮤토룸헤어&붙임머리. 소프트팁·유팁·노팁·볼륨 붙임머리, 숱증모, 포인트 붙임머리부터 커트·펌·컬러까지. 가격표, 예상 견적, 네이버 예약, 카톡 상담."',
    'content="Hair extension salon in Apgujeong and Sinsa, Seoul. Soft-tip, U-tip, no-tip and volume extensions, volume add and color points, plus cuts, perms and color. Prices, estimates, Naver booking and KakaoTalk consults."',
  ],
  [
    'content="압구정 붙임머리, 신사 붙임머리, 강남 붙임머리, 소프트팁 붙임머리, 볼륨 붙임머리, 탈색 붙임머리, 붙임머리 리터치, 붙임머리 가격, 뮤토룸"',
    'content="hair extensions Seoul, Gangnam hair extensions, Apgujeong hair salon, Sinsa hair salon, soft-tip extensions, Korean hair salon English, extension retouch, Mutoroom"',
  ],
  ['<link rel="canonical" href="https://SITE_URL/" />', '<link rel="canonical" href="https://SITE_URL/en.html" />'],
  ['<meta property="og:locale" content="ko_KR" />', '<meta property="og:locale" content="en_US" />\n  <meta property="og:locale:alternate" content="ko_KR" />'],
  ['<meta property="og:site_name" content="뮤토룸헤어&붙임머리" />', '<meta property="og:site_name" content="MUTOROOM Hair &amp; Extensions" />'],
  [
    '<meta property="og:title" content="뮤토룸헤어&붙임머리 | 압구정 붙임머리 · 헤어 토탈샵" />',
    '<meta property="og:title" content="MUTOROOM Hair &amp; Extensions | Apgujeong, Seoul" />',
  ],
  [
    '<meta property="og:description" content="붙임머리 가격표와 예상 견적, 관리법까지 한 번에. 네이버 예약 · 카톡 상담" />',
    '<meta property="og:description" content="Extension prices, an instant estimate and aftercare tips in one place. Book on Naver or chat on KakaoTalk." />',
  ],
  ['<meta property="og:url" content="https://SITE_URL/" />', '<meta property="og:url" content="https://SITE_URL/en.html" />'],
  ['content="https://SITE_URL/images/og-image.jpg"', 'content="https://SITE_URL/images/og-image-en.jpg"'],
  [
    '"description": "압구정·신사 붙임머리 & 헤어 토탈샵. 소프트팁·유팁·노팁·볼륨 붙임머리, 숱증모, 포인트 붙임머리, 커트·펌·컬러·클리닉.",',
    '"description": "Hair extension and full-service hair salon in Apgujeong and Sinsa, Seoul. Soft-tip, U-tip, no-tip and volume extensions, volume add, color points, cuts, perms, color and treatments.",',
  ],
  ['"url": "https://SITE_URL/",', '"url": "https://SITE_URL/en.html",'],
  ['"streetAddress": "논현로151길 16, 1층",', '"streetAddress": "1F, 16 Nonhyeon-ro 151-gil",'],
  ['"addressLocality": "강남구",', '"addressLocality": "Gangnam-gu",'],
  ['"addressRegion": "서울특별시",', '"addressRegion": "Seoul",'],
  // ----- body -----
  [/<div class="draft-bar"[^\n]*<\/div>\n/, ""],
  ['aria-label="뮤토룸 홈"', 'aria-label="Mutoroom home"'],
  ['aria-label="주요 메뉴"', 'aria-label="Main menu"'],
  ['<a href="#extension">붙임머리</a>', '<a href="#extension">Extensions</a>'],
  ['<a href="#price">가격·견적</a>', '<a href="#price">Prices</a>'],
  ['<a href="#hair">헤어 메뉴</a>', '<a href="#hair">Hair Menu</a>'],
  ['<a href="#portfolio">포트폴리오</a>', '<a href="#portfolio">Portfolio</a>'],
  ['<a href="#care">관리법</a>', '<a href="#care">Aftercare</a>'],
  ['<a href="#booking">예약 안내</a>', '<a href="#booking">Booking</a>'],
  ['<a href="#visit">오시는 길</a>', '<a href="#visit">Location</a>'],
  [
    '<a class="lang-switch" href="en.html" hreflang="en" lang="en" title="English">EN</a>',
    '<a class="lang-switch" href="./" hreflang="ko" lang="ko" title="Korean">KR</a>',
  ],
  ['rel="noopener">예약하기</a>', 'rel="noopener">Book</a>'],
  ['aria-label="메뉴 열기"', 'aria-label="Open menu"'],
  ['alt="Mutoroom 뮤토룸헤어&붙임머리"', 'alt="Mutoroom Hair &amp; Extensions"'],
  [
    '<p class="hero__lead">붙임머리부터 커트 · 펌 · 컬러까지<br /><span data-shop="name"></span>에서 한 번에.</p>',
    '<p class="hero__lead">Hair extensions, cuts, perms and color<br />all in one place, in Apgujeong, Seoul.</p>',
  ],
  ['aria-label="아래로"', 'aria-label="Scroll down"'],
  ['<h2 class="section__title">붙임머리 시술 방식</h2>', '<h2 class="section__title">Extension methods</h2>'],
  [
    '모발 굵기, 숱, 원하는 스타일에 따라 방식이 달라요.<br class="br-pc" /> 사진으로 상담하면 딱 맞는 방식을 골라드려요.',
    'The right method depends on your hair thickness, density and the style you want.<br class="br-pc" /> Send us photos and we\'ll pick the one that suits you.',
  ],
  ['<h2 class="section__title">붙임머리 가격</h2>', '<h2 class="section__title">Extension prices</h2>'],
  [
    "네이버 예약 시술메뉴와 같은 가격이에요. 길이 연장은 80피스 한 팩 금액이고, 숱을 더 추가하면 가닥당 금액이 붙어요.",
    "Same prices as our Naver booking menu. Length extensions are priced per pack of 80 pieces, and extra pieces are charged per strand.",
  ],
  ['data-t="lgTitle">인치별 기장 가이드', 'data-t="lgTitle">Length guide by inch'],
  [
    'data-t="lgLead">인치를 눌러 보세요. 붙였을 때 대략 어디까지 오는지 보여드려요.',
    'data-t="lgLead">Tap a length to see roughly where your extensions will reach.',
  ],
  ['aria-label="붙임머리 길이"', 'aria-label="Extension length"'],
  ['data-t="lgToEstimate">이 길이로 견적 보기 →', 'data-t="lgToEstimate">Get an estimate for this length →'],
  ['<h2 class="section__title">예상 견적 계산기</h2>', '<h2 class="section__title">Price estimator</h2>'],
  [
    "시술, 길이, 가닥수를 고르면 예상 금액이 나와요. 계산된 견적 그대로 카톡 상담을 보낼 수 있어요.",
    "Choose the service, length and number of pieces to see an estimated price. You can send the estimate straight to us on KakaoTalk.",
  ],
  ["<legend>1. 시술</legend>", "<legend>1. Service</legend>"],
  ['<legend id="estAddonsLegend">같이 하면 좋은 시술</legend>', '<legend id="estAddonsLegend">Add another service</legend>'],
  ['<p class="estimator__label">예상 금액</p>', '<p class="estimator__label">Estimated total</p>'],
  ['id="estTotal">0원</p>', 'id="estTotal">₩0</p>'],
  [
    "모발 상태에 따라 가닥수와 금액이 달라질 수 있어 정확한 견적은 상담 후 안내드려요.",
    "The number of pieces and the price can change depending on your hair, so we'll confirm the exact price after a consult.",
  ],
  ['id="estKakao">이 견적으로 카톡 상담</button>', 'id="estKakao">Send this estimate on KakaoTalk</button>'],
  ['rel="noopener">바로 네이버 예약</a>', 'rel="noopener">Book on Naver</a>'],
  ['<h2 class="section__title">커트 · 펌 · 컬러 · 클리닉</h2>', '<h2 class="section__title">Cut · Perm · Color · Treatment</h2>'],
  ["붙임머리와 일반 헤어를 한 곳에서 같이 받을 수 있어요.", "Get your extensions and any other hair service in one place."],
  ['<h2 class="section__title">패키지</h2>', '<h2 class="section__title">Packages</h2>'],
  ['<h2 class="section__title">뮤토룸의 작업</h2>', '<h2 class="section__title">Our work</h2>'],
  ["전/후 사진은 가운데 막대를 좌우로 밀어서 비교해 보세요.", "Drag the bar in the middle to compare before and after."],
  ['aria-selected="true">전체</button>', 'aria-selected="true">All</button>'],
  ['data-filter="extension" role="tab" aria-selected="false">붙임머리</button>', 'data-filter="extension" role="tab" aria-selected="false">Extensions</button>'],
  ['data-filter="color" role="tab" aria-selected="false">컬러</button>', 'data-filter="color" role="tab" aria-selected="false">Color</button>'],
  ['data-filter="perm" role="tab" aria-selected="false">펌·커트</button>', 'data-filter="perm" role="tab" aria-selected="false">Perm · Cut</button>'],
  ['rel="noopener">인스타그램에서 더 보기</a>', 'rel="noopener">See more on Instagram</a>'],
  ['<h2 class="section__title">상담부터 관리까지</h2>', '<h2 class="section__title">From consult to aftercare</h2>'],
  ['data-t="consultTitle">카톡 상담, 사진은 이렇게 보내주세요', 'data-t="consultTitle">Photos to send for a KakaoTalk consult'],
  ['data-t="consultCta">카톡으로 사진 보내기', 'data-t="consultCta">Send photos on KakaoTalk'],
  ['<h2 class="section__title">붙임머리 관리법</h2>', '<h2 class="section__title">Extension aftercare</h2>'],
  ['data-t="rtTitle">리터치 날짜 계산기', 'data-t="rtTitle">Retouch date calculator'],
  [
    'data-t="rtLead">붙임머리 한 날짜를 넣으면 리터치하기 좋은 날을 알려드려요.',
    'data-t="rtLead">Enter the date you got your extensions and we\'ll tell you when to come back for a retouch.',
  ],
  ['data-t="rtDateLabel">시술 받은 날', 'data-t="rtDateLabel">Date of your appointment'],
  ['data-t="rtBook">리터치 예약하기', 'data-t="rtBook">Book a retouch'],
  ['data-t="rtIcs">내 캘린더에 추가', 'data-t="rtIcs">Add to my calendar'],
  [
    'data-t="rtHint">일요일은 정기휴무예요. 손가락이 끼기 시작하거나 두피가 불편하면 날짜와 상관없이 리터치해 주세요.',
    'data-t="rtHint">We\'re closed on Sundays. If your fingers start catching or your scalp feels uncomfortable, come in for a retouch whatever the date.',
  ],
  ['<h2 class="section__title">예약 전 필수사항</h2>', '<h2 class="section__title">Before you book</h2>'],
  ["네이버 예약 전에 꼭 확인해 주세요.", "Please read this before booking on Naver."],
  ['rel="noopener">네이버 예약하기</a>', 'rel="noopener">Book on Naver</a>'],
  ['<h2 class="section__title">자주 묻는 질문</h2>', '<h2 class="section__title">FAQ</h2>'],
  ['rel="noopener">다른 궁금한 점은 카톡으로</a>', 'rel="noopener">Other questions? Ask on KakaoTalk</a>'],
  ['<h2 class="section__title">디자이너</h2>', '<h2 class="section__title">Designer</h2>'],
  ['data-t="reviewsTitle">손님 후기', 'data-t="reviewsTitle">Client reviews'],
  ['data-t="reviewsSource">네이버 방문자 리뷰', 'data-t="reviewsSource">Naver visitor reviews, in the original Korean'],
  ['data-t="reviewsMore">더 많은 후기는 네이버 리뷰에서 확인하세요', 'data-t="reviewsMore">Read more reviews on Naver'],
  ['<h2 class="section__title">오시는 길</h2>', '<h2 class="section__title">Location</h2>'],
  ["<dt>주소</dt>", "<dt>Address</dt>"],
  ['type="button">주소 복사</button>', 'type="button">Copy</button>'],
  ["<dt>영업시간</dt>", "<dt>Hours</dt>"],
  ["<dt>찾아오는 길</dt>", "<dt>Directions</dt>"],
  ["<dt>주차</dt>", "<dt>Parking</dt>"],
  ['rel="noopener">네이버 지도로 길 찾기</a>', 'rel="noopener">Directions on Naver Map</a>'],
  ['rel="noopener">인스타그램</a>', 'rel="noopener">Instagram</a>'],
  ['aria-label="빠른 연락"', 'aria-label="Quick contact"'],
  ['class="bottom-bar__main">네이버 예약</a>', 'class="bottom-bar__main">Book on Naver</a>'],
  ["<span>예상 금액</span>", "<span>Estimate</span>"],
  ['id="estFloatTotal">0원</b>', 'id="estFloatTotal">₩0</b>'],
  ['aria-label="닫기">×</button>', 'aria-label="Close">×</button>'],
  ['id="kgBadge">✓ 견적을 복사했어요</p>', 'id="kgBadge">✓ Estimate copied</p>'],
  ['id="kgTitle">카톡 채팅창에 붙여넣기만 하면 돼요</h3>', 'id="kgTitle">Just paste it into the KakaoTalk chat</h3>'],
  ["<li><b>아래 버튼</b>을 누르면 카톡 '뮤토룸' 채팅창이 열려요</li>", "<li>Tap the <b>button below</b> to open our KakaoTalk chat</li>"],
  ["<li>메시지 입력칸을 <b>꾹 눌러 '붙여넣기'</b> (PC는 Ctrl/⌘ + V)</li>", "<li><b>Press and hold</b> the message box and tap <b>Paste</b> (Ctrl/⌘ + V on a computer)</li>"],
  ["<li><b>전송</b>을 누르면 견적 상담 끝!</li>", "<li>Tap <b>Send</b> and you're done!</li>"],
  ['target="_blank" rel="noopener">카톡 채팅창 열기</a>', 'target="_blank" rel="noopener">Open KakaoTalk chat</a>'],
  ['id="kgCopy">견적 다시 복사하기</button>', 'id="kgCopy">Copy the estimate again</button>'],
  // 여러 번 나오는 버튼
  [/>네이버 예약<\/a>/g, ">Book on Naver</a>"],
  [/>카톡 상담<\/a>/g, ">KakaoTalk</a>"],
  // 스크립트: 영어 문구 파일을 config.js 다음에 읽어요
  ['<script src="js/config.js"></script>', '<script src="js/config.js"></script>\n  <script src="js/config.en.js"></script>'],
];

// 실제 주소(site.json)를 넣은 뒤에도 같은 문구를 찾을 수 있게
const SITE = JSON.parse(readFileSync(join(root, "site.json"), "utf8")).url;
const withSite = (x) => (typeof x === "string" ? x.split("https://SITE_URL/").join(SITE) : x);

const missing = [];
for (const [rawFrom, rawTo] of PAIRS) {
  const from = withSite(rawFrom);
  const to = withSite(rawTo);
  if (from instanceof RegExp) {
    if (!from.test(html)) missing.push(String(from));
    html = html.replace(from, to);
  } else {
    if (!html.includes(from)) missing.push(from);
    html = html.split(from).join(to);
  }
}

html = html.replace(
  "<!-- 아래 https://SITE_URL/ 은 인터넷에 올릴 때 실제 주소로 자동으로 바뀌어요 (tools/set-site-url.mjs) -->",
  "<!-- This file is generated from index.html by tools/build-en.mjs — edit index.html / js/config.en.js instead -->"
);
// 한국어 주석은 지워요
html = html.replace(/<!--[^>]*[가-힣][^>]*-->\n?\s*/g, "");

// 남은 한국어 확인 (가게 이름이 들어간 구조화 데이터는 괜찮아요)
const check = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
const left = check.split("\n").filter((l) => /[가-힣]/.test(l));

if (missing.length) console.warn("⚠️  index.html 에서 못 찾은 문구 (index.html 이 바뀌었으면 PAIRS 도 고쳐주세요):\n - " + missing.join("\n - "));
if (left.length) {
  console.error("❌ 번역 안 된 한국어가 남았어요:\n" + left.map((l) => "   " + l.trim()).join("\n"));
  process.exit(1);
}
writeFileSync(join(root, "en.html"), html);
console.log("✅ en.html 을 만들었어요." + (missing.length ? " (못 찾은 문구 " + missing.length + "개)" : ""));
if (missing.length) process.exit(1);
