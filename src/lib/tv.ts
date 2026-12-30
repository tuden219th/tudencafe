export const channels = ["VTV3", "VTV1", "VTV2"] as const;
export type Channel = (typeof channels)[number];
export const watch = (channel: Channel) =>
  "https://vtvgo.vn/channel/" + channel.toLowerCase();
function stamp(ms: number) {
  return new Date(ms).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
}
export function calendar(
  channel: Channel,
  local: string,
  minutes: number,
  now: number,
) {
  const start = Date.parse(local + ":00+07:00");
  if (!Number.isFinite(start) || start - minutes * 60000 <= now) return null;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tu Den Coffee//TV//VI",
    "BEGIN:VEVENT",
    "UID:" + channel + "-" + start + "@tudencafe.com",
    "DTSTAMP:" + stamp(now),
    "DTSTART:" + stamp(start),
    "DURATION:PT15M",
    "SUMMARY:Xem " + channel,
    "DESCRIPTION:" + watch(channel),
    "URL:" + watch(channel),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Xem " + channel,
    "TRIGGER:-PT" + minutes + "M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
