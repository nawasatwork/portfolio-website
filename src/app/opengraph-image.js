import { ImageResponse } from "next/og";
import { profile } from "@/data/portfolio";

/**
 * GENERATED SOCIAL PREVIEW IMAGE (1200×630)
 * When the site link is shared on LinkedIn, Slack, WhatsApp, X…, this is the
 * card image. It's written as JSX and rendered to a PNG at build time by
 * next/og, so it always matches the data file and needs no design tool.
 */
export const alt = `${profile.shortName}: ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
            "radial-gradient(circle at 15% 20%, rgba(110,242,194,0.22), transparent 45%), radial-gradient(circle at 90% 90%, rgba(157,140,255,0.22), transparent 45%)",
          color: "#eceef2",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#a1a5b0" }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: "#6ef2c2" }} />
          {profile.availability} · {profile.location}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -5, lineHeight: 1 }}>{profile.shortName}</div>
          <div style={{ marginTop: 24, fontSize: 40, color: "#6ef2c2" }}>{profile.title}</div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 24, color: "#a1a5b0" }}>
          {["Next.js", "MERN", "Angular", "OpenAI · RAG", "Python automation"].map((t) => (
            <div key={t} style={{ display: "flex", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 999, padding: "8px 20px" }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
