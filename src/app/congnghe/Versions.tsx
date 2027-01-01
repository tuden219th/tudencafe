import { ArrowUpRight, Radio } from "lucide-react";
import s from "./tech.module.css";
const releases = [
  [
    "Firefox",
    "https://product-details.mozilla.org/1.0/firefox_versions.json",
    "https://www.mozilla.org/firefox/releases/",
  ],
  [
    "Chrome for Testing",
    "https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions.json",
    "https://googlechromelabs.github.io/chrome-for-testing/",
  ],
  [
    "Node.js LTS",
    "https://nodejs.org/dist/index.json",
    "https://nodejs.org/en/download",
  ],
] as const;
async function version([name, url]: (typeof releases)[number]) {
  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const value =
      name === "Firefox"
        ? data.LATEST_FIREFOX_VERSION
        : name === "Chrome for Testing"
          ? data.channels.Stable.version
          : data.find((row: { lts: string | false }) => row.lts)?.version;
    return typeof value === "string" && /^v?[\d.]+$/.test(value) ? value : null;
  } catch {
    return null;
  }
}
export async function Versions() {
  const numbers = await Promise.all(releases.map(version));
  return (
    <aside className={s.panel}>
      <h2>
        <Radio size={20} /> Bản phát hành
      </h2>
      {releases.map(([name, , link], i) => (
        <a href={link} key={name} target="_blank" rel="noopener noreferrer">
          {name}
          <strong>{numbers[i] ?? "Xem tại hãng"}</strong>
          <ArrowUpRight size={16} />
        </a>
      ))}
      <p>Tra cứu từ nguồn của hãng, lưu đệm 1 giờ.</p>
    </aside>
  );
}
