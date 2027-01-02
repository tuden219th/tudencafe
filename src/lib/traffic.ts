export type Count = {
  date: string;
  views: number;
  menu: number;
  call: number;
  map: number;
};
export function dates(now: number) {
  return Array.from({ length: 14 }, (_, i) =>
    new Date(now + 7 * 3600000 - i * 86400000).toISOString().slice(0, 10),
  );
}
export function summarize(
  days: { date: string; events: string[] }[],
  titles: Record<string, string>,
) {
  const articles = new Map<string, number>();
  const totals = days.map(({ date, events }, i) => {
    const count: Count = { date, views: 0, menu: 0, call: 0, map: 0 };
    for (const event of events) {
      if (event === "call" || event === "map") {
        count[event]++;
        continue;
      }
      count.views++;
      if (event === "/menu") count.menu++;
      if (i < 7 && /^\/(congnghe|tintuc)\//.test(event) && titles[event])
        articles.set(event, (articles.get(event) || 0) + 1);
    }
    return count;
  });
  const sum = (from: number) =>
    totals.slice(from, from + 7).reduce((n, d) => n + d.views, 0);
  return {
    days: totals.slice(0, 7),
    week: sum(0),
    previous: sum(7),
    top: [...articles]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([href, views]) => ({ href, views, title: titles[href] })),
  };
}
