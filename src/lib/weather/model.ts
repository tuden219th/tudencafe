type Block = {
  summary: { symbol_code: string };
  details: { precipitation_amount?: number };
};
type Slot = {
  time: string;
  data: {
    instant: {
      details: {
        air_temperature: number;
        relative_humidity: number;
        wind_speed: number;
        air_pressure_at_sea_level: number;
      };
    };
    next_1_hours?: Block;
    next_6_hours?: Block;
  };
};
type Raw = { properties: { meta: { updated_at: string }; timeseries: Slot[] } };
export const local = (ms: number) => new Date(ms + 25200000).toISOString();
export function forecast(raw: Raw, now: number) {
  const updated = Date.parse(raw.properties.meta.updated_at);
  const start = Math.floor(now / 3600000) * 3600000;
  if (!Number.isFinite(updated) || now - updated > 86400000)
    throw Error("expired forecast");
  const samples = raw.properties.timeseries.map(({ time, data }) => {
    const t = Date.parse(time),
      d = data.instant.details;
    const h = data.next_1_hours;
    const block = h || data.next_6_hours;
    return {
      t,
      date: local(t).slice(0, 10),
      hour: local(t).slice(11, 13),
      temp: d.air_temperature,
      humidity: Math.round(d.relative_humidity),
      wind: Math.round(d.wind_speed * 3.6),
      pressure: Math.round(d.air_pressure_at_sea_level),
      symbol: block?.summary.symbol_code || "",
      rain: h?.details.precipitation_amount ?? null,
      short: !!h,
    };
  });
  const hours = samples.filter((x) => x.t >= start && x.short).slice(0, 24);
  if (
    hours.length < 12 ||
    hours[0].t !== start ||
    hours.some(
      (x, i) =>
        x.t !== start + i * 3600000 ||
        ![x.temp, x.pressure, x.humidity, x.wind].every(Number.isFinite),
    )
  )
    throw Error("missing hours");
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = local(now + (i + 1) * 86400000).slice(0, 10);
    const samplesForDay = samples.filter((x) => x.date === date);
    const temps = samplesForDay.map((x) => x.temp);
    const noon = samplesForDay.find((x) => x.hour === "13");
    if (!noon || temps.length < 4 || !temps.every(Number.isFinite))
      throw Error("missing day");
    return {
      date,
      symbol: noon.symbol,
      min: Math.round(Math.min(...temps)),
      max: Math.round(Math.max(...temps)),
    };
  });
  return { updated, hours, days };
}
export type Forecast = ReturnType<typeof forecast>;
export function condition(code: string) {
  const kind = code.split("_")[0];
  if (kind.includes("thunder")) return "Mưa dông";
  if (kind.includes("snow")) return "Tuyết";
  if (kind.includes("sleet")) return "Mưa tuyết";
  if (kind.includes("rain"))
    return kind.includes("heavy")
      ? "Mưa to"
      : kind.includes("light")
        ? "Mưa nhẹ"
        : kind.includes("showers")
          ? "Mưa rào"
          : "Mưa";
  if (kind === "fog") return "Sương mù";
  if (kind === "cloudy") return "Nhiều mây";
  if (kind === "partlycloudy") return "Mây rải rác";
  if (kind === "fair") return "Ít mây";
  if (kind === "clearsky")
    return code.endsWith("night") ? "Đêm quang" : "Trời quang";
  return "Chưa rõ";
}
