import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { BlogPost } from "@/data/blog";
export function articles(): BlogPost[] {
  const dir = path.join(process.cwd(), "src/content/blog");
  return fs
    .readdirSync(dir)
    .sort()
    .reverse()
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
      const { title, description, category, date, readingTime } = data;
      return {
        slug: file.slice(0, -3),
        title,
        description,
        category,
        date,
        readingTime,
      };
    })
    .sort((a, b) => iso(b.date).localeCompare(iso(a.date)));
}
export function iso(date: string) {
  return date.split("/").reverse().join("-");
}
