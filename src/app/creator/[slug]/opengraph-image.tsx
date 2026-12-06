import { ImageResponse } from "next/og";
import { getPersonBySlug } from "@/lib/data";
import {
  CREATOR_OG_SIZE,
  buildCreatorImageMetadata,
  buildCreatorOgData,
} from "@/lib/creator-og";
import { loadSpaceGrotesk } from "@/lib/og";
import { OgFrame } from "@/lib/og-frame";

const spaceGrotesk = loadSpaceGrotesk();

export async function generateImageMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const person = slug ? await getPersonBySlug(slug) : null;
  return buildCreatorImageMetadata(person);
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const person = await getPersonBySlug(slug);
  if (!person) return null;

  const fontData = await spaceGrotesk;
  const data = buildCreatorOgData(person);

  return new ImageResponse(
    (
      <OgFrame
        sectionLabel="CREATOR PROFILE"
        eyebrow={data.eyebrow}
        title={data.name}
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
          {data.yearsLabel ? (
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
          ) : null}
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
            {data.roleLabel}
          </div>
          {data.worksCountLabel ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #2f9faf",
                padding: "8px 18px",
                color: "#7dd3df",
                fontSize: 18,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
              }}
            >
              {data.worksCountLabel}
            </div>
          ) : null}
        </div>
        {data.majorWorks.length > 0 ? (
          <div
            style={{
              display: "flex",
              gap: 10,
              marginTop: 14,
              flexWrap: "wrap",
            }}
          >
            {data.majorWorks.map((title, index) => (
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
      ...CREATOR_OG_SIZE,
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
