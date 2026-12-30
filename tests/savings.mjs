import { test } from "node:test";
import assert from "node:assert/strict";
import { interest, maturity, parseMoney } from "../src/lib/savings.ts";

test("Calendar terms clamp to the last day and count actual days", () => {
  assert.deepEqual(maturity("2028-01-31", 1), { days: 29, date: "2028-02-29" });
  assert.deepEqual(maturity("2027-01-31", 1), { days: 28, date: "2027-02-28" });
  assert.equal(maturity("2027-12-30", 12).days, 366);
  assert.equal(maturity("2028-02-29", 12).date, "2029-02-28");
  assert.equal(maturity("2027-02-29", 12), null);
  assert.equal(maturity("", 12), null);
  assert.equal(maturity("2028-01-01", 1.5), null);
});
test("Interest rounds once, accepts Vietnamese notation and rejects invalid data", () => {
  assert.equal(parseMoney("100.000.000"), 100000000);
  assert.equal(parseMoney("10,5"), null);
  assert.equal(parseMoney("-100"), null);
  assert.equal(interest(100000000, "5", 365), 5000000);
  assert.equal(interest(100000000, "5,5", 365), 5500000);
  assert.equal(interest(100000000, "5.5", 366), 5515068);
  assert.equal(interest(100, "0", 365), 0);
  assert.equal(interest(10, "5", 365), 1);
  assert.equal(interest(10, "", 365), null);
  assert.equal(interest(10, "5,50001", 365), null);
});
