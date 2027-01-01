export function coverArt(url: string | null) {
  switch (url) {
    case "/images/blog/ai-2026.jpg":
      return "chip";
    case "/images/blog/cong-nghe-2026.jpg":
      return "desktop";
    case "/images/blog/tu-den-coffee-cover.jpg":
      return "layers";
  }
}
