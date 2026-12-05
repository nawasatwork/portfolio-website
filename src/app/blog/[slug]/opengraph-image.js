import { ImageResponse } from "next/og";
import { getAllPosts, getPost } from "@/lib/blog";
import { profile } from "@/data/portfolio";

/**
 * PER-POST SOCIAL IMAGE (1200×630)
 * Every post gets its own preview card with its title, generated from JSX at
 * build time. Sharing a post on LinkedIn shows THIS instead of the generic
 * site card.
 */
export const alt = "Blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  const posts = getAllPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__no-posts__" }];
}

export default async function PostImage({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  const title = post?.title ?? "Blog";
  const fontSize = title.length > 70 ? 58 : title.length > 40 ? 68 : 80;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#07080b",
          backgroundImage:
            "radial-gradient(circle at 10% 10%, rgba(110,242,194,0.2), transparent 45%), radial-gradient(circle at 95% 95%, rgba(157,140,255,0.22), transparent 45%)",
          color: "#eceef2",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#6ef2c2", letterSpacing: 2 }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: "#6ef2c2" }} />
          ~/blog
          {post?.tags?.length ? <span style={{ color: "#a1a5b0", marginLeft: 12 }}>{post.tags.slice(0, 3).join(" · ")}</span> : null}
        </div>
        <div style={{ display: "flex", fontSize, fontWeight: 700, letterSpacing: -2, lineHeight: 1.08, maxWidth: 1050 }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 26, color: "#a1a5b0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                display: "flex",
                width: 52,
                height: 52,
                borderRadius: 999,
                background: "#eceef2",
                color: "#07080b",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {profile.initials}
            </div>
            {profile.shortName}
          </div>
          {post ? <div style={{ display: "flex" }}>{`${post.dateLabel} · ${post.readingTime} min read`}</div> : null}
        </div>
      </div>
    ),
    size
  );
}
