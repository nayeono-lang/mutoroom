// 홈페이지 자동 점검: 화면이 깨지지 않는지, 버튼과 계산기가 맞게 동작하는지 확인해요.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL("../js/config.js", import.meta.url), "utf8"), ctx);
const C = ctx.window.MUTOROOM;
const won = (n) => n.toLocaleString("ko-KR") + "원";

// 바깥 사이트(폰트·통계)는 막아서 점검을 빠르고 안정적으로
test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager|wcs\.naver|fonts\.(googleapis|gstatic)|cdn\.jsdelivr/, (r) => r.abort());
});

async function open(page, path = "/") {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(path === "/" ? "./" : path.replace(/^\//, ""));
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("is-in")));
  return errors;
}

for (const path of ["/", "/en.html"]) {
  test(`${path} 오류 없이 열리고 가로 스크롤이 없어요`, async ({ page }) => {
    const errors = await open(page, path);
    expect(errors).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    // 모든 섹션이 채워졌는지
    for (const id of ["#methodGrid", "#extPrice", "#estFields", "#hairMenu", "#pfGrid", "#processList", "#careList", "#policyList", "#faqList", "#designerGrid", "#reviewGrid", "#consultGrid", "#hoursList"])
      await expect(page.locator(id)).not.toBeEmpty();
    // 사진이 다 열리는지
    const broken = await page.evaluate(async () => {
      const imgs = [...document.images];
      imgs.forEach((i) => (i.loading = "eager"));
      await Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => ((i.onload = i.onerror = r))))));
      return imgs.filter((i) => !i.naturalWidth).map((i) => i.src);
    });
    expect(broken).toEqual([]);
  });
}

test("예약·카톡 버튼이 네이버 예약과 카카오 채널로 연결돼요", async ({ page }) => {
  await open(page);
  for (const a of await page.locator('[data-link="naverBooking"]').all()) await expect(a).toHaveAttribute("href", C.links.naverBooking);
  for (const a of await page.locator('[data-link="kakaoChat"]').all()) await expect(a).toHaveAttribute("href", C.links.kakaoChat);
  // 전화번호는 없어야 해요
  expect(await page.locator('a[href^="tel:"]').count()).toBe(0);
  expect(await page.locator("body").innerText()).not.toMatch(/010-\d{3,4}-\d{4}/);
});

test("견적 계산기: 붙임머리 22인치 + 붙임머리 염색 + 뿌리탈색 + 복구매직", async ({ page }) => {
  await open(page);
  const ext = C.estimator.modes.find((m) => m.id === "ext");
  const l22 = ext.types[0].lengths.find((l) => l.inch === 22);
  const add = (label) => C.estimator.addons.find((a) => a.label === label);
  await page.locator("#estFields label.chip", { hasText: "22인치" }).click();
  for (const label of ["붙임머리 염색", "뿌리탈색", "복구매직"]) await page.locator("#estAddons label.chip", { hasText: label }).first().click();
  const expected = l22.pack + add("붙임머리 염색").byInch.find((b) => b.inch === 22).price + add("뿌리탈색").price + add("복구매직").price;
  await expect(page.locator("#estTotal")).toHaveText(won(expected) + "~");
});

test("견적 계산기: 타샵리터치 100가닥 제거포함 = 네이버 예시 금액", async ({ page }) => {
  await open(page);
  const rt = C.estimator.modes.find((m) => m.id === "retouch");
  const other = rt.shops[1];
  await page.locator("#estMode label.chip", { hasText: rt.label }).click();
  await page.locator("#estFields label.chip", { hasText: other.sub }).click();
  await page.locator("#estFields label.chip", { hasText: "100가닥" }).click();
  await expect(page.locator("#estTotal")).toHaveText(won(100 * other.perStrand + other.removal) + "~");
});

test("기장 가이드를 누르면 그림과 견적 계산기 길이가 같이 바뀌어요", async ({ page }) => {
  await open(page);
  await page.locator("#lgChips label.chip", { hasText: "26인치" }).click();
  await expect(page.locator("#lgNow")).toContainText("26인치");
  await expect(page.locator(".lg-mark.is-on")).toHaveAttribute("data-inch", "26");
  await expect(page.locator('#estFields input[name="length"]:checked + span')).toHaveText("26인치");
  // 반대로 계산기에서 고르면 가이드도 바뀜
  await page.locator("#estFields label.chip", { hasText: "18인치" }).click();
  await expect(page.locator(".lg-mark.is-on")).toHaveAttribute("data-inch", "18");
});

test("리터치 계산기: 날짜를 넣으면 추천 기간과 캘린더 파일이 나와요", async ({ page }) => {
  await open(page);
  await page.fill("#rtDate", "2026-11-01");
  await expect(page.locator("#rtResult")).toContainText("12월 16일");
  await expect(page.locator("#rtResult")).toContainText("2027년 1월 1일");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#rtIcs")]);
  expect(dl.suggestedFilename()).toBe("mutoroom-retouch.ics");
  const ics = readFileSync(await dl.path(), "utf8");
  expect(ics).toContain("DTSTART;VALUE=DATE:20261216");
  expect(ics).toContain("BEGIN:VALARM");
  // 볼륨 붙임머리는 한달 ~ 한달반
  await page.locator("#rtTypes label.chip", { hasText: "볼륨 붙임머리" }).click();
  await expect(page.locator("#rtResult")).toContainText("12월 1일");
});

test("영어 페이지: 번역이 빠진 한국어가 없고 KR/EN 전환이 돼요", async ({ page }) => {
  await open(page, "/en.html");
  const leftovers = await page.evaluate(() => {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const el = n.parentElement;
      if (/[가-힣]/.test(n.textContent) && !el.closest('[lang="ko"], script')) out.push(n.textContent.trim().slice(0, 60));
    }
    return out;
  });
  expect(leftovers).toEqual([]);
  await expect(page.locator("#estTotal")).toHaveText(/^₩[\d,]+~$/);
  await page.click(".lang-switch");
  await expect(page).toHaveURL(/\/$|index\.html$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
});

test("방문 통계: ID 를 넣으면 예약·카톡 버튼 누른 걸 기록해요", async ({ page }) => {
  await page.route("**/js/config.js", async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()) + '\nwindow.MUTOROOM.analytics.ga4 = "G-TEST123";' });
  });
  await open(page);
  await page.evaluate(() => document.querySelectorAll("a[target=_blank]").forEach((a) => a.removeAttribute("target")));
  await page.evaluate(() => document.addEventListener("click", (e) => e.preventDefault()));
  await page.locator('#visit [data-link="kakaoChat"]').click();
  const events = await page.evaluate(() => window.dataLayer.map((a) => Array.from(a)));
  expect(events.find((e) => e[0] === "config")?.[1]).toBe("G-TEST123");
  const ev = events.find((e) => e[0] === "event");
  expect(ev[1]).toBe("click_kakao_chat");
  expect(ev[2].link_place).toBe("visit");
});

test("방문 통계: ID 가 비어 있으면 아무것도 안 불러와요", async ({ page }) => {
  const hits = [];
  page.on("request", (r) => /googletagmanager|wcs\.naver/.test(r.url()) && hits.push(r.url()));
  await open(page);
  expect(hits).toEqual([]);
  expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined");
});

test("견적 카톡 상담: 견적을 복사하고 붙여넣기 안내 창을 보여줘요", async ({ page, context, browserName }) => {
  await open(page);
  await page.locator("#estFields label.chip", { hasText: "22인치" }).click();
  await page.click("#estKakao");
  const dlg = page.locator("#kakaoGuide");
  await expect(dlg).toBeVisible();
  await expect(page.locator("#kgBadge")).toHaveText("✓ 견적을 복사했어요");
  await expect(page.locator("#kgPreview")).toContainText("안녕하세요!");
  await expect(page.locator("#kgPreview")).toContainText("22인치");
  await expect(page.locator("#kgOpen")).toHaveAttribute("href", C.links.kakaoChat);
  // 복사된 내용이 견적과 같은지
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => null));
  if (clip !== null) expect(clip).toBe(await page.locator("#kgPreview").textContent());
  // 카톡 열기 → 새 창 + 안내 창 닫힘
  const [popup] = await Promise.all([context.waitForEvent("page"), page.click("#kgOpen")]);
  expect(popup.url()).toContain("pf.kakao.com");
  await popup.close();
  await expect(dlg).toBeHidden();
});
