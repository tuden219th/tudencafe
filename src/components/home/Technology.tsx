import Link from "next/link";
import { EditorialPicture } from "@/components/technology/EditorialPicture";
import { ArrowUpRight, MoveRight } from "lucide-react";
import { catalog } from "@/app/congnghe/catalog";
import { Art } from "@/app/congnghe/Art";
import s from "./technology.module.css";
export default async function Technology() {
  const posts = (await catalog()).slice(0, 3);
  return (
    <section id="cong-nghe" className={s.section} aria-labelledby="tech-title">
      <div className={s.wrap}>
        <header>
          <div>
            <span>GÓC ĐỌC · TỪ ĐẾN</span>
            <h2 id="tech-title">
              Công nghệ <em>nổi bật</em>
            </h2>
          </div>
          <Link href="/congnghe">
            Xem tất cả <MoveRight size={19} />
          </Link>
        </header>
        <div className={s.grid}>
          {posts.map((p) => (
            <Link key={p.href} href={p.href} prefetch={false}>
              <div className={s.cover}>
                {p.cover ? (
                  <EditorialPicture
                    src={p.cover}
                    title={p.title}
                    category={p.topic}
                    slug={p.href}
                    sizes="(max-width:700px) 92vw,380px"
                    decorative
                  />
                ) : (
                  <Art
                    art={p.art || (p.topic === "Máy tính" ? "desktop" : "chip")}
                  />
                )}
                <i className={s.arrow}>
                  <ArrowUpRight size={18} />
                </i>
              </div>
              <div className={s.copy}>
                <small>
                  <b>{p.topic}</b> · {p.date}
                </small>
                <h3>{p.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
