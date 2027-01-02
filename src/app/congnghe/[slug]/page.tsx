import { Related } from "../Related";
import { Schema } from "../Schema";
import { cache } from "react";
import type { Metadata } from "next";
import { EditorialPicture } from "@/components/technology/EditorialPicture";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { coverFor } from "@/lib/editorial/illustrations";
import s from "../tech.module.css";

import Link from "next/link";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const getPost = cache(async (slug: string) => {
  const supabase = await createClient();

  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .eq("is_deleted", false)
    .single();

  return data;
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const post = await getPost(slug);

  if (!post) {
    return {
      title: "Không tìm thấy bài viết",
    };
  }

  const url = `https://tudencafe.com/congnghe/${post.slug}`;

  return {
    title: post.seo_title || post.title,

    description: post.seo_description || post.excerpt,

    alternates: {
      canonical: post.canonical_url || url,
    },

    openGraph: {
      title: post.seo_title || post.title,

      description: post.seo_description || post.excerpt,

      url,

      type: "article",
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at || undefined,
      locale: "vi_VN",

      images: [
        {
          url: coverFor(post),

          alt: post.title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",

      title: post.title,

      description: post.excerpt,

      images: [coverFor(post)],
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;

  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <>
      {" "}
      <Schema
        title={post.title}
        description={post.excerpt || post.seo_description}
        date={post.published_at}
        modified={post.updated_at}
        author={post.author}
        href={post.canonical_url || "/congnghe/" + post.slug}
        image={coverFor(post)}
      />{" "}
      <article
        className={s.read}
        style={{
          paddingTop: 32,
          width: "min(92%,730px)",
          overflowWrap: "anywhere",
        }}
      >
        <Link
          href="/congnghe"
          style={{ display: "inline-block", marginBottom: 20 }}
        >
          ← Công nghệ
        </Link>
        <div
          style={{
            position: "relative",
            aspectRatio: "16/9",
            marginBottom: 24,
            borderRadius: 18,
            overflow: "hidden",
          }}
        >
          <EditorialPicture
            src={coverFor(post)}
            title={post.title}
            slug={post.slug}
            category={post.category}
            sizes="(max-width:800px) 92vw,730px"
            lead
          />
        </div>

        <div className="mb-3 text-sm text-blue-600">{post.category}</div>

        <h1
          className="
            mb-4
            text-4xl
            font-bold
            leading-tight
          "
        >
          {post.title}
        </h1>

        <div
          className="
            mb-10
            text-sm
            text-neutral-500
          "
        >
          {post.author}

          {" • "}

          {post.published_at &&
            new Date(post.published_at).toLocaleDateString("vi-VN")}
        </div>

        {post.excerpt && (
          <p
            className="
              mb-8
              text-xl
              leading-8
              text-neutral-600
            "
          >
            {post.excerpt}
          </p>
        )}

        <div
          className="
            prose
            prose-neutral
            max-w-none
            whitespace-pre-line
          "
        >
          {String(post.content)
            .split("\n")
            .map((line, i, lines) => (
              <span key={i}>
                {/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/tag\/[\w.%+-]+$/.test(
                  line,
                ) ||
                /^https:\/\/(?:www\.apple\.com|blog\.google|news\.samsung\.com|blogs\.windows\.com|openai\.com)\/[^\s]+$/.test(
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
              </span>
            ))}
        </div>

        <Related
          href={"/congnghe/" + post.slug}
          title={post.title}
          topic={post.category || ""}
        />
      </article>
    </>
  );
}
