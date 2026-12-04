// 홈페이지 자동 점검 설정 — `npm test` 로 실행해요.
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    // 올라간 홈페이지를 점검하려면: BASE_URL=https://nayeono-lang.github.io/mutoroom/ npx playwright test
    baseURL: process.env.BASE_URL || "http://localhost:5174/",
    trace: "retain-on-failure",
  },
  webServer: process.env.BASE_URL ? undefined : {
    command: "python3 -m http.server 5174",
    url: "http://localhost:5174/index.html",
    reuseExistingServer: true,
    stdout: "ignore",
    stderr: "ignore",
  },
  projects: [
    { name: "pc", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
