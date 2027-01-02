import test from "node:test";
import assert from "node:assert/strict";
import { windowsFor, analyze } from "../src/lib/seoDaily.ts";
test("adjacent 28 day windows across year boundary", () => {
  assert.deepEqual(windowsFor(Date.parse("2027-01-03T02:00Z")), [
    { startDate: "2026-12-03", endDate: "2026-12-30" },
    { startDate: "2026-11-05", endDate: "2026-12-02" },
  ]);
});
test("require comparable data and verified URLs", () => {
  const row = (
    impressions,
    position = 12,
    url = "https://tudencafe.com/menu",
  ) => ({ keys: ["menu", url], clicks: 1, impressions, position });
  assert.deepEqual(
    analyze(
      [row(40)],
      [],
      [row(19), row(50, 10), row(30, 16), row(20, 11, "https://other.example")],
    ),
    { rising: [], opportunities: [] },
  );
  const result = analyze([row(40)], [row(30)], [row(20, 15)]);
  assert.equal(result.rising[0].gain, 10);
  assert.equal(result.opportunities[0].views, 20);
});
