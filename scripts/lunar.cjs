// Offline generator. Run with astronomy-engine@2.1.19 (MIT) on NODE_PATH.
const { Seasons, SearchMoonPhase, SunPosition } = require("astronomy-engine");
const { writeFileSync } = require("node:fs");
const DAY = 86400000,
  zone = 7 * 3600000;
const localDay = (t) => Math.floor((t.date.getTime() + zone) / DAY);
const starts = [];
let cursor = new Date("1998-10-01");
while (cursor.getUTCFullYear() < 2053) {
  const moon = SearchMoonPhase(0, cursor, 35);
  starts.push(localDay(moon));
  cursor = moon.AddDays(26).date;
}
const month11 = (y) =>
  starts.findLastIndex((d) => d <= localDay(Seasons(y).dec_solstice));
const sector = (i) =>
  Math.floor(SunPosition(new Date(starts[i] * DAY - zone)).elon / 30);
const rows = [];
for (let y = 1999; y <= 2050; y++) {
  const first = month11(y),
    end = month11(y + 1);
  let month = 11,
    leapFound = false;
  for (let i = first; i < end; i++) {
    const leap =
      i !== first &&
      end - first === 13 &&
      !leapFound &&
      sector(i) === sector(i + 1);
    if (leap) leapFound = true;
    else if (i !== first) month = (month % 12) + 1;
    rows.push([starts[i], month >= 11 ? y : y + 1, month, Number(leap)]);
  }
  if (end - first === 13 && !leapFound) throw Error(String(y));
}
writeFileSync(
  __dirname + "/../src/lib/lunar-months.json",
  JSON.stringify(rows) + "\n",
);
