export type Row = {
  keys: string[];
  clicks: number;
  impressions: number;
  position: number;
};
export function windowsFor(now: number) {
  const day = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Los_Angeles",
  }).format(now);
  const date = (n: number) =>
    new Date(Date.parse(day) - n * 86400000).toISOString().slice(0, 10);
  return [
    { startDate: date(30), endDate: date(3) },
    { startDate: date(58), endDate: date(31) },
  ];
}
export function analyze(current: Row[], previous: Row[], pages: Row[]) {
  const before = new Map(previous.map((x) => [x.keys[0], x]));
  const rising = current
    .flatMap((x) => {
      const old = before.get(x.keys[0]);
      if (
        !old ||
        x.impressions < 20 ||
        x.impressions - old.impressions < 10 ||
        x.impressions < old.impressions * 1.2
      )
        return [];
      return [
        {
          term: x.keys[0],
          gain: x.impressions - old.impressions,
          clicks: x.clicks - old.clicks,
        },
      ];
    })
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 6);
  const opportunities = pages
    .flatMap((x) => {
      const [term, url] = x.keys;
      if (
        !url?.startsWith("https://tudencafe.com/") ||
        x.impressions < 20 ||
        x.position <= 10 ||
        x.position > 15
      )
        return [];
      return [
        {
          term,
          url,
          position: x.position,
          views: x.impressions,
          action:
            x.clicks / x.impressions < 0.02
              ? "Đối chiếu tiêu đề và mô tả với truy vấn. Nêu câu trả lời chính ngay đầu bài."
              : "Bổ sung phần trả lời đúng truy vấn và dẫn liên kết từ bài cùng chủ đề.",
        },
      ];
    })
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);
  return { rising, opportunities };
}
