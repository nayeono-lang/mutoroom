// 홈페이지 실제 주소를 검색·공유 설정에 한 번에 넣어주는 도구
// 사용법: node tools/set-site-url.mjs https://mutoroom.co.kr/
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let next = process.argv[2];
if (!next || !/^https?:\/\//.test(next)) {
  console.error("주소를 https:// 로 시작하게 적어주세요. 예) node tools/set-site-url.mjs https://mutoroom.co.kr/");
  process.exit(1);
}
if (!next.endsWith("/")) next += "/";

const sitePath = join(root, "site.json");
const prev = JSON.parse(readFileSync(sitePath, "utf8")).url;
const files = ["index.html", "en.html", "robots.txt", "sitemap.xml"];
for (const f of files) {
  const p = join(root, f);
  if (!existsSync(p)) continue;
  const before = readFileSync(p, "utf8");
  const after = before.split(prev).join(next);
  if (after !== before) {
    writeFileSync(p, after);
    console.log("바꿈:", f);
  }
}
writeFileSync(sitePath, JSON.stringify({ url: next }, null, 2) + "\n");
console.log(`주소 설정 완료: ${prev} → ${next}`);
