import test from "node:test";
import assert from "node:assert/strict";
import { forecast, condition } from "../src/lib/weather/model.ts";
import { places, fold } from "../src/lib/weather/places.ts";

test("Each point has its own URL and coordinates limited to four decimals", () => {
  assert.equal(new Set(places.map((p) => p.slug)).size, places.length);
  assert.equal(fold("Đà Nẵng"), "da nang");
  for (const { lat, lon } of places) {
    assert.ok(lat > 8 && lat < 24 && lon > 102 && lon < 110);
    assert.ok([lat, lon].every((n) => Number(n.toFixed(4)) === n));
  }
});
test("UTC+7 rollover, units, missing rainfall and stale data", () => {
  const start = Date.parse("2026-12-31T16:00:00Z");
  const timeseries = Array.from({ length: 201 }, (_, i) => ({
    time: new Date(start + i * 3600000).toISOString(),
    data: {
      instant: {
        details: {
          air_temperature: 20,
          relative_humidity: 72,
          wind_speed: 5,
          air_pressure_at_sea_level: 1012,
        },
      },
      next_1_hours: {
        summary: { symbol_code: "rain" },
        details: i ? { precipitation_amount: 0.7 } : {},
      },
    },
  }));
  const sample = {
    properties: { meta: { updated_at: timeseries[0].time }, timeseries },
  };
  const result = forecast(sample, start);
  assert.equal(result.hours[0].wind, 18);
  assert.equal(result.hours[0].rain, null);
  assert.equal(result.hours[1].rain, 0.7);
  assert.equal(result.days[0].date, "2027-01-01");
  assert.equal(result.days.length, 7);
  assert.equal(condition("heavyrainandthunder"), "Mưa dông");
  assert.throws(() => forecast(sample, start + 90000000));
});
