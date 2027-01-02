import { Fragment } from "react";
import Image from "next/image";
import { inlineImage, type Subject } from "@/lib/editorial/illustrations";
export function StoryText({
  post,
  content,
}: {
  post: Subject;
  content: string;
}) {
  const art = inlineImage(post, content);
  return (
    <div style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
      {content.split("\n").map((line, i, lines) => (
        <Fragment key={i}>
          {art?.index === i && (
            <figure style={{ margin: "12px auto 22px", maxWidth: 600 }}>
              <Image
                src={art.src}
                width={1440}
                height={810}
                sizes="(max-width:660px) 88vw,600px"
                style={{ borderRadius: 16, width: "100%", height: "auto" }}
                alt={art.caption || ""}
              />
              <figcaption
                style={{ textAlign: "center", fontSize: 13, marginTop: 8 }}
              >
                Minh họa · {art.caption}
              </figcaption>
            </figure>
          )}
          {/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/tag\/[\w.%+-]+$/.test(
            line,
          ) ||
          /^https:\/\/(?:www\.apple\.com|blog\.google|news\.samsung\.com|blogs\.windows\.com|openai\.com|blog\.cloudflare\.com)\/[^\s]+$/.test(
            line,
          ) ? (
            <a
              style={{ color: "#16594b", textDecoration: "underline" }}
              href={line}
              target="_blank"
              rel="noopener noreferrer"
            >
              Xem nguồn gốc ↗
            </a>
          ) : (
            line
          )}
          {i < lines.length - 1 ? "\n" : ""}
        </Fragment>
      ))}
    </div>
  );
}
