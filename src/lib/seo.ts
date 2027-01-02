export type Candidate = { title: string; href: string; topic: string };
export const norm = (v: string) =>
  v
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const stop = new Set(
  "cua toi mot va cho trong voi ban nhung khi la co gi the nao nay truoc sau tren cach dang xem duoc thu".split(
    " ",
  ),
);
function tokens(str: string) {
  return new Set(
    norm(str)
      .split(" ")
      .filter((x) => x.length >= 2 && !stop.has(x)),
  );
}
export function related(
  title: string,
  topic: string,
  href: string,
  items: Candidate[],
) {
  const a = tokens(title);
  return items
    .filter((p) => p.href !== href)
    .map((p) => {
      const b = tokens(p.title);
      const shared = [...a].filter((x) => b.has(x)).length;
      const match = shared / Math.max(1, a.size + b.size - shared);
      return {
        ...p,
        duplicate:
          !!norm(title) &&
          (norm(title) === norm(p.title) || (shared >= 4 && match >= 0.7)),
        score: match + (topic && norm(topic) === norm(p.topic) ? 0.24 : 0),
      };
    })
    .sort((a, b) => b.score - a.score);
}
export function shorten(str: string, max: number) {
  const clean = str
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  const head = clean.slice(0, max - 1);
  return (head.replace(/\s+\S*$/, "") || head).replace(/[,.:–-]+$/, "") + "…";
}
export function suggestion(title: string, excerpt: string, content: string) {
  const short = title.split(/\s+[|–—]\s+|[?!.]\s+/)[0];
  return {
    title: shorten(
      title.length > 65 && short.length >= 30 && short.length <= 65
        ? short
        : title,
      65,
    ),
    description: shorten(
      excerpt.trim().length >= 60 ? excerpt : content.trim() || excerpt,
      155,
    ),
  };
}
