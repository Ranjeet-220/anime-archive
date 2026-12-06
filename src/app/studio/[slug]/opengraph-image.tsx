import { ImageResponse } from "next/og";
import { getStudioBySlug } from "@/lib/data";
import { loadSpaceGrotesk } from "@/lib/og";
import { OgFrame } from "@/lib/og-frame";
import {
  STUDIO_OG_SIZE,
  buildStudioImageMetadata,
  buildStudioOgData,
} from "@/lib/studio-og";

const spaceGrotesk = loadSpaceGrotesk();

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
      <OgFrame
        sectionLabel="STUDIO PROFILE"
        eyebrow={data.eyebrow}
        title={data.title}
        titleSize={data.titleSize}
        japaneseName={data.japaneseName}
        footerLeft={data.footerYears}
      >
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
      </OgFrame>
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
