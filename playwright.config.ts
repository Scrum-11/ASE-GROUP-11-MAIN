import { defineConfig } from "@playwright/test";

// These tests exercise the dashboard, not authentication. They sign in by
// sending the x-test-user header, which the app only honours outside
// production (see src/lib/engagement/fakeAuth.ts). Testing the real login
// would need a seeded account with a known password, which cannot be
// committed. Authentication itself is covered by the unit tests in
// tests/dashboardAccess.test.ts.
const TEST_SUPERVISOR = JSON.stringify({
  userId: 3,
  role: "SUPERVISOR",
  groupIds: [3],
});

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:3000",
    extraHTTPHeaders: { "x-test-user": TEST_SUPERVISOR },
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
});