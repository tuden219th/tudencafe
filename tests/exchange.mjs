import test from "node:test";
import assert from "node:assert/strict";
import { historyRows, rate, parseAmount } from "../src/lib/exchange.ts";
test("Rates agree on date, incomplete data is skipped and cross rates invert", () => {
  const rows = historyRows(
    Object.entries({
      EUR: 0.8,
      JPY: 160,
      KRW: 1300,
      CNY: 7,
      VND: 26000,
      GBP: 0.76,
    })
      .map(([quote, rate]) => ({
        base: "USD",
        date: "2026-12-30",
        quote,
        rate,
      }))
      .concat([{ date: "2026-12-31", base: "USD", quote: "VND", rate: 26099 }]),
  );
  assert.equal(rows.length, 1);
  assert.equal(rate(rows[0], "EUR", "VND"), 32500);
  assert.equal(rate(rows[0], "VND", "EUR"), 1 / 32500);
  assert.equal(parseAmount("1.234,56"), 1234.56);
  assert.equal(parseAmount("-1"), null);
  assert.equal(parseAmount("1.2.3"), null);
  assert.equal(parseAmount("0"), null);
});
