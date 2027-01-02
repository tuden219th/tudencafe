import { Related } from "../Related";
import { Schema } from "../Schema";
import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { coverArt } from "../covers";
import s from "../tech.module.css";
import { Art } from "../Art";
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
          url:
            (!coverArt(post.cover_image) && post.cover_image) ||
            "/chia-se/congnghe/" + post.slug,

          alt: post.title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",

      title: post.title,

      description: post.excerpt,

      images: [
        (!coverArt(post.cover_image) && post.cover_image) ||
          "/chia-se/congnghe/" + post.slug,
      ],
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
        image={
          (!coverArt(post.cover_image) && post.cover_image) ||
          "/chia-se/congnghe/" + post.slug
        }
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
        {coverArt(post.cover_image) ? (
          <div
            style={{
              aspectRatio: "2.1",
              marginBottom: 24,
              borderRadius: 18,
              overflow: "hidden",
            }}
          >
            <Art art={coverArt(post.cover_image)!} />
          </div>
        ) : (
          post.cover_image && (
            <div
              className="
              relative
              mb-8
              aspect-[16/9]
              overflow-hidden
              rounded-2xl
            "
            >
              <Image
                src={post.cover_image}

                alt={post.title}

                fill

                className="object-cover"

                priority
              />
            </div>
          )
        )}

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
