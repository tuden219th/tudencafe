"use client";
import Image from "next/image";
import { useState } from "react";
import { choices, automatic } from "@/lib/editorial/illustrations";
export function EditorialPicture({
  src,
  title,
  slug,
  category,
  sizes,
  lead = false,
  decorative = false,
}: {
  src: string;
  title: string;
  slug: string;
  category?: string;
  sizes: string;
  lead?: boolean;
  decorative?: boolean;
}) {
  const [broken, fail] = useState("");
  const current = broken === src ? automatic({ slug, title, category }) : src;
  return (
    <Image
      fill
      src={current}
      alt={
        decorative ? "" : choices.find((c) => c.src === current)?.label || title
      }
      sizes={sizes}
      style={{ objectFit: "cover" }}
      preload={lead}
      onError={() => fail(src)}
    />
  );
}
