"use client";
import {
  automatic,
  choices,
  coverFor,
  type Subject,
} from "@/lib/editorial/illustrations";
import { EditorialPicture } from "@/components/technology/EditorialPicture";
import s from "./cover.module.css";
export function CoverPicker({
  post,
  onPick,
  compact = false,
}: {
  post: Subject;
  onPick?: (src: string) => void;
  compact?: boolean;
}) {
  const src = coverFor(post);
  const selection = post.cover_image && src === post.cover_image ? src : "";
  return (
    <div className={compact ? s.compact : s.box}>
      <div className={s.frame}>
        <EditorialPicture
          src={src}
          title={post.title}
          category={post.category || ""}
          slug={post.slug}
          sizes={
            compact
              ? "(max-width:560px) 84vw,180px"
              : "(max-width:640px) 83vw,520px"
          }
        />
      </div>
      {onPick && (
        <label>
          Ảnh minh họa
          <select value={selection} onChange={(e) => onPick(e.target.value)}>
            <option value="">
              Tự chọn theo chủ đề ·{" "}
              {choices.find((c) => c.src === automatic(post))?.label}
            </option>
            {choices.map((c) => (
              <option key={c.src} value={c.src}>
                {c.label}
              </option>
            ))}
            {selection && !choices.some((c) => c.src === selection) && (
              <option value={selection}>Ảnh bìa riêng</option>
            )}
          </select>
        </label>
      )}
    </div>
  );
}
