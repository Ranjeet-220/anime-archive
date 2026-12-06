import { ImageResponse } from "next/og";
import { getStudioBySlug } from "@/lib/data";
import {
  STUDIO_OG_SIZE,
  buildStudioImageMetadata,
  buildStudioOgData,
} from "@/lib/studio-og";

const spaceGrotesk = loadSpaceGrotesk();

async function loadSpaceGrotesk(): Promise<ArrayBuffer | Buffer> {
  const { readFile } = await import("node:fs/promises");
  return readFile(process.cwd() + "/public/fonts/SpaceGrotesk-Static.ttf");
}

const STATUS_BADGE_COLORS = {
  ok: { border: "#2f9faf", color: "#7dd3df" },
  warn: { border: "#d9a94e", color: "#e8c47a" },
  neutral: { border: "#33333d", color: "#a39c94" },
} as const;

export async function generateImageMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const studio = slug ? await getStudioBySlug(slug) : null;
  return buildStudioImageMetadata(studio);
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const studio = await getStudioBySlug(slug);
  if (!studio) return null;

  const fontData = await spaceGrotesk;
  const data = buildStudioOgData(studio);
  const statusStyle = STATUS_BADGE_COLORS[data.statusTone];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#0a0a0c",
          padding: 48,
          fontFamily: "Space Grotesk",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -260,
            left: -220,
            width: 840,
            height: 840,
            borderRadius: "50%",
            backgroundImage:
              "radial-gradient(circle, rgba(200, 56, 63, 0.3) 0%, rgba(200, 56, 63, 0) 65%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -280,
            right: -240,
            width: 880,
            height: 880,
            borderRadius: "50%",
            backgroundImage:
              "radial-gradient(circle, rgba(47, 159, 175, 0.16) 0%, rgba(47, 159, 175, 0) 65%)",
          }}
        />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            border: "1px solid #26262e",
            padding: "44px 56px",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                color: "#d95c64",
                fontSize: 15,
                letterSpacing: "0.3em",
                textTransform: "uppercase",
              }}
            >
              <div style={{ width: 7, height: 7, backgroundColor: "#c8383f" }} />
              ANIME ARCHIVE
            </div>
            <div
              style={{
                color: "#6e6760",
                fontSize: 13,
                letterSpacing: "0.28em",
                textTransform: "uppercase",
              }}
            >
              STUDIO PROFILE
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              minHeight: 0,
            }}
          >
            <div
              style={{
                color: "#d95c64",
                fontSize: 18,
                letterSpacing: "0.32em",
                textTransform: "uppercase",
              }}
            >
              {data.eyebrow}
            </div>
            <div
              style={{
                color: "#f1ece5",
                fontSize: data.titleSize,
                lineHeight: 1.08,
                letterSpacing: "0.02em",
                textTransform: "uppercase",
                marginTop: 18,
                width: "100%",
              }}
            >
              {data.title}
            </div>
            {data.japaneseName ? (
              <div
                style={{
                  color: "#a39c94",
                  fontSize: 30,
                  letterSpacing: "0.02em",
                  marginTop: 14,
                  fontFamily: "'Noto Serif JP', serif",
                }}
              >
                {data.japaneseName}
              </div>
            ) : null}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                marginTop: 30,
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  border: "1px solid #33333d",
                  padding: "8px 18px",
                  color: "#f1ece5",
                  fontSize: 18,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                }}
              >
                {data.yearsLabel}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  border: "1px solid #c8383f",
                  padding: "8px 18px",
                  color: "#e88a8f",
                  fontSize: 18,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                }}
              >
                {data.catalogLabel}
              </div>
              {data.statusLabel ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    border: `1px solid ${statusStyle.border}`,
                    padding: "8px 18px",
                    color: statusStyle.color,
                    fontSize: 18,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                  }}
                >
                  {data.statusLabel}
                </div>
              ) : null}
            </div>
            {data.featuredWorks.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  marginTop: 14,
                  flexWrap: "wrap",
                }}
              >
                {data.featuredWorks.map((title, index) => (
                  <div
                    key={`${index}-${title}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      border: "1px solid #26262e",
                      padding: "6px 14px",
                      color: "#a39c94",
                      fontSize: 15,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                    }}
                  >
                    {title}
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                color: "#6e6760",
                fontSize: 13,
                letterSpacing: "0.26em",
                textTransform: "uppercase",
              }}
            >
              {data.footerYears}
            </div>
            <div
              style={{
                color: "#6e6760",
                fontSize: 13,
                letterSpacing: "0.26em",
                textTransform: "uppercase",
              }}
            >
              ANIME ARCHIVE
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...STUDIO_OG_SIZE,
      fonts: [
        {
          name: "Space Grotesk",
          data: fontData,
          style: "normal",
          weight: 400,
        },
      ],
    }
  );
}
